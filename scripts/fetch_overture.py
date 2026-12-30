"""Rút nhà, đường, mặt nước, đất quanh từng địa điểm từ Overture Maps (S3 công khai, không cần tài khoản).

    node --no-warnings scripts/export_sites.ts > sites.json
    python3 scripts/fetch_overture.py sites.json <thư mục ra> [building segment water land_use land]

Bước một chỉ đọc phần chân các tệp parquet để biết nhóm dòng nào chạm Việt Nam, bước hai chỉ tải đúng các nhóm đó.
Cần requests, pyarrow, numpy, shapely. Đầu ra là đầu vào của build_vung.py.
"""
import requests,re,json,sys,io,os,math,numpy as np,shapely,pyarrow as pa,pyarrow.parquet as pq,concurrent.futures as cf,time
S=os.path.join(sys.argv[2],'');os.makedirs(S,exist_ok=True);B='https://overturemaps-us-west-2.s3.amazonaws.com/';R='release/2026-12-16.0/'
s=requests.Session();a=requests.adapters.HTTPAdapter(pool_maxsize=48,max_retries=3);s.mount('https://',a)
def ls(p):
  o=[];t=''
  while 1:
    x=s.get(B,params={'list-type':'2','prefix':R+p,**({'continuation-token':t} if t else {})},timeout=30).text
    o+=re.findall(r'<Key>(.*?)</Key>.*?<Size>(\d+)</Size>',x);m=re.search(r'<NextContinuationToken>(.*?)<',x)
    if not m:return [(k,int(n)) for k,n in o if k.endswith('.parquet')]
    t=m[1]
class F(io.RawIOBase):
  def __init__(q,k,n):q.k=k;q.n=n;q.p=0;q.c={}
  def readable(q):return True
  def seekable(q):return True
  def tell(q):return q.p
  def seek(q,o,w=0):q.p=o if w==0 else q.p+o if w==1 else q.n+o;return q.p
  def read(q,m=-1):
    if m<0:m=q.n-q.p
    if m==0:return b''
    r=s.get(B+q.k,headers={'Range':f'bytes={q.p}-{q.p+m-1}'},timeout=90);r.raise_for_status();q.p+=len(r.content);return r.content
def foot(kn):
  k,n=kn
  t=s.get(B+k,headers={'Range':f'bytes={max(0,n-262144)}-{n-1}'},timeout=60).content;L=int.from_bytes(t[-8:-4],'little')
  if L+8>len(t):t=s.get(B+k,headers={'Range':f'bytes={n-L-8}-{n-1}'},timeout=60).content
  md=pq.read_metadata(io.BytesIO(t[-L-8:]));c={md.schema.column(i).path:i for i in range(md.num_columns)};o=[]
  for g in range(md.num_row_groups):
    q=md.row_group(g);st=lambda p:q.column(c['bbox.'+p]).statistics;x0,x1,y0,y1=st('xmin').min,st('xmax').max,st('ymin').min,st('ymax').max
    if x1>102 and x0<117.5 and y1>6.5 and y0<23.6:o.append([k,n,g,x0,y0,x1,y1,q.num_rows,q.total_byte_size])
  return o
for th,p in [q for q in [('building','theme=buildings/type=building/'),('segment','theme=transportation/type=segment/'),('water','theme=base/type=water/'),('land_use','theme=base/type=land_use/'),('land','theme=base/type=land/')] if not sys.argv[3:] or q[0] in sys.argv[3:]]:
  if os.path.exists(S+th+'.rg.json'):continue
  t=time.time();l=ls(p)
  with cf.ThreadPoolExecutor(32) as e:o=[x for r in e.map(foot,l) for x in r]
  json.dump(o,open(S+th+'.rg.json','w'));print(th,len(l),'tệp →',len(o),'row group',sum(x[7] for x in o),'dòng',round(sum(x[8] for x in o)/1e6),'MB',round(time.time()-t),'s',flush=True)

# Rút hình quanh từng địa điểm (nửa cạnh 460 m).
si=json.load(open(sys.argv[1]));R=460
bx=[(s['id'],s['lon']-R/(111320*math.cos(math.radians(s['lat']))),s['lat']-R/110574,s['lon']+R/(111320*math.cos(math.radians(s['lat']))),s['lat']+R/110574) for s in si]
BX={b[0]:b[1:] for b in bx}
COL={'building':['height','num_floors','class','subtype','roof_shape'],'segment':['class','subtype','subclass'],'water':['class','subtype'],'land_use':['class','subtype'],'land':['class','subtype']}
def job(a):
  th,(k,n,g,x0,y0,x1,y1,nr,sz)=a;hit=[b for b in bx if b[1]<x1 and b[3]>x0 and b[2]<y1 and b[4]>y0]
  if not hit:return []
  f=pq.ParquetFile(pa.PythonFile(F(k,n),mode='r'),pre_buffer=True)
  bb=f.read_row_group(g,columns=['bbox']).column('bbox').combine_chunks();B4={q:np.asarray(bb.field(q)) for q in('xmin','xmax','ymin','ymax')}
  need=[(b[0],np.nonzero((B4['xmin']<b[3])&(B4['xmax']>b[1])&(B4['ymin']<b[4])&(B4['ymax']>b[2]))[0]) for b in hit];need=[(i,v) for i,v in need if len(v)]
  if not need:return []
  t=f.read_row_group(g,columns=['geometry','sources']+COL[th]);al=np.unique(np.concatenate([v for _,v in need]));sub=t.take(pa.array(al)).to_pylist();m=dict(zip(al.tolist(),sub));o=[];G0={}
  for i,v in need:
    for j in v.tolist():
      r=m[j];ge=G0.setdefault(j,None) or shapely.from_wkb(r['geometry']);G0[j]=ge;
      if th in('water','land','land_use'):
        bb1=BX[i];ge=shapely.clip_by_rect(ge,*bb1)
        if ge.is_empty:continue
      q={c:r[c] for c in COL[th] if r[c] is not None};q['s']=(r['sources'] or [{}])[0].get('dataset');q['g']=json.loads(shapely.to_geojson(shapely.set_precision(ge,1e-7)));o.append((i,q))
  return o
ths=sys.argv[3:] or list(COL)
for th in ths:
  t=time.time();rg=json.load(open(S+th+'.rg.json'));out={};n=0
  with cf.ThreadPoolExecutor(6 if th=='building' else 4) as e:
    for r in e.map(job,[(th,x) for x in rg]):
      for i,q in r:out.setdefault(i,[]).append(q);n+=1
  json.dump(out,open(S+th+'.json','w'));print(th,n,'hình',len(out),'nơi',round(time.time()-t),'s',flush=True)
