import * as THREE from 'three';
import { rng } from '../core/random.ts';
import { BIEN, VUONG } from '../kit/mat-tien.ts';

/** Độ sáng cửa sổ nhà phố: 0 ban ngày, lên dần khi chạng vạng và đêm. */
export const DEM = { value: 0 };

/**
 * Mặt tiền nhà Việt Nam vẽ thành ô lặp 4 gian × 4 tầng: cửa sổ khung nhôm, cửa cuốn, ban công, điều hoà, vệt ố.
 * Kênh alpha = chỗ là tường (nhận màu sơn của từng nhà); ảnh thứ hai chứa pháp tuyến và độ nhám.
 */
const cache = new Map<string, [THREE.Texture, THREE.Texture]>();
export function facade(kind: 'nha1' | 'nha2' | 'nha3'): [THREE.Texture, THREE.Texture] {
  const hit = cache.get(kind); if (hit) return hit; const S = 1024, B = S / 4, r = rng(kind.charCodeAt(3) * 77), mk = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c.getContext('2d', { willReadFrequently: true })!; };
  const c = mk(), a = mk(), h = mk(), q = mk(); c.fillStyle = '#e8e6e0'; c.fillRect(0, 0, S, S); a.fillStyle = '#fff'; a.fillRect(0, 0, S, S); h.fillStyle = 'rgb(150,150,150)'; h.fillRect(0, 0, S, S); q.fillStyle = 'rgb(215,215,215)'; q.fillRect(0, 0, S, S);
  const put = (x: number, y: number, w: number, d: number, col: string, ht: number, ro: number, wall = 0) => { c.fillStyle = col; c.fillRect(x, y, w, d); a.fillStyle = wall ? '#fff' : '#000'; a.fillRect(x, y, w, d); h.fillStyle = `rgb(${ht},${ht},${ht})`; h.fillRect(x, y, w, d); q.fillStyle = `rgb(${ro},${ro},${ro})`; q.fillRect(x, y, w, d); };
  const glass = (x: number, y: number, w: number, d: number) => { put(x, y, w, d, '#3c4850', 60, 40); const g = c.createLinearGradient(x, y, x + w, y + d); g.addColorStop(0, 'rgba(170,190,205,.75)'); g.addColorStop(0.45, 'rgba(70,84,96,.35)'); g.addColorStop(0.5, 'rgba(130,150,165,.5)'); g.addColorStop(1, 'rgba(30,38,44,.6)'); c.fillStyle = g; c.fillRect(x, y, w, d); if (r() < 0.5) { c.fillStyle = `rgba(${200 + r() * 40},${190 + r() * 40},${170 + r() * 40},.55)`; c.fillRect(x, y, w * (0.25 + r() * 0.4), d); } };
  const win = (x: number, y: number, w: number, d: number, frame: string) => { put(x - 7, y - 7, w + 14, d + 16, '#d8d4ca', 185, 200, 1); put(x - 3, y - 3, w + 6, d + 6, frame, 90, 150); const n = w > 90 ? 3 : 2; for (let i = 0; i < n; i++) glass(x + (i * w) / n + 2, y + 2, w / n - 4, d - 4); put(x - 10, y + d + 8, w + 20, 6, '#cfcabf', 215, 210, 1); };
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const x = i * B, y = (3 - j) * B; // j = 0 là tầng trệt
    if (kind === 'nha3') { for (const u of [18, 138]) { glass(x + u, y + 58, 100, 130); put(x + u + 49, y + 58, 3, 130, '#aab2b6', 120, 90); } put(x, y + B - 14, B, 14, '#c9c7c0', 185, 210, 1); continue; }
    if (j === 0) {
      const t = kind === 'nha1' ? (i % 2 ? 1 : 3) : i % 4; put(x, y + B - 22, B, 22, '#8d8478', 175, 220);
      if (t === 0) { put(x + 22, y + 62, 212, 172, '#8b9298', 90, 110); for (let k = 0; k < 21; k++) put(x + 22, y + 62 + k * 8.2, 212, 2, '#6a7177', 60, 130); put(x + 14, y + 26, 228, 34, ['#b03a2e', '#2d5f8a', '#d8d5cc'][i % 3], 205, 120); }
      else if (t === 1) { put(x + 64, y + 58, 128, 176, '#5b3f2b', 95, 130); for (const u of [0, 1]) for (const v of [0, 1, 2]) put(x + 72 + u * 60, y + 68 + v * 54, 50, 44, '#6e4d35', 75, 120); }
      else if (t === 2) { put(x + 20, y + 40, 216, 194, '#ced2d2', 100, 90); for (let k = 0; k < 4; k++) glass(x + 26 + k * 52, y + 46, 46, 184); }
      else { win(x + 28, y + 86, 74, 88, '#6b4a32'); put(x + 134, y + 58, 84, 176, '#6b4a32', 90, 130); put(x + 142, y + 66, 68, 78, '#7f5a3d', 75, 120); }
    } else {
      const bal = kind === 'nha2' && (i + j) % 3 !== 0; if (bal) { put(x + 40, y + 48, 176, 176, '#e4e0d6', 85, 160); for (let k = 0; k < 3; k++) glass(x + 46 + k * 57, y + 54, 51, 166); c.fillStyle = 'rgba(20,20,20,.28)'; c.fillRect(x + 40, y + 48, 176, 26); put(x + 12, y + 156, 232, 8, '#8f9498', 235, 90); for (let k = 0; k < 22; k++) put(x + 16 + k * 10.4, y + 160, 3, 78, k % 2 ? '#7d8286' : '#9a9fa2', 220, 90); put(x + 8, y + 236, 240, 16, '#d5d0c4', 245, 215, 1); c.fillStyle = 'rgba(20,20,20,.3)'; c.fillRect(x + 8, y + 252, 240, 4); }
      else { win(x + 34, y + 72, 84, 104, '#dfe2e2'); win(x + 146, y + 72, 78, 104, '#dfe2e2'); if (r() < 0.6) { put(x + 118, y + 196, 46, 32, '#dcdedd', 235, 130); c.strokeStyle = '#9aa0a2'; c.lineWidth = 2; c.beginPath(); c.arc(x + 134, y + 212, 11, 0, 7); c.stroke(); } }
      put(x, y + B - 6, B, 6, '#cfcabf', 190, 215, 1);
    }
  }
  // Vệt nước mưa và rêu mốc trên tường.
  for (let i = 0; i < 260; i++) { const x = r() * S, y = r() * S, l = 30 + r() * 190, g = c.createLinearGradient(0, y, 0, y + l), k = 0.05 + r() * 0.12; g.addColorStop(0, `rgba(58,54,44,${k})`); g.addColorStop(1, 'rgba(58,54,44,0)'); c.fillStyle = g; c.fillRect(x, y, 2 + r() * 14, l); }
  const ci = c.getImageData(0, 0, S, S), ai = a.getImageData(0, 0, S, S).data, hi = h.getImageData(0, 0, S, S).data, qi = q.getImageData(0, 0, S, S).data, rgba = new Uint8Array(S * S * 4), nr = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const s = (y * S + x) * 4, d = ((S - 1 - y) * S + x) * 4, H = (u: number, v: number) => hi[(((v + S) % S) * S + ((u + S) % S)) * 4], dx = (H(x - 1, y) - H(x + 1, y)) / 90, dy = (H(x, y + 1) - H(x, y - 1)) / 90, l = 1 / Math.hypot(dx, dy, 1), n = (r() - 0.5) * 9; for (let k = 0; k < 3; k++) rgba[d + k] = Math.max(0, Math.min(255, ci.data[s + k] + n)); rgba[d + 3] = ai[s]; nr[d] = 128 + dx * l * 127; nr[d + 1] = 128 + dy * l * 127; nr[d + 2] = qi[s]; nr[d + 3] = 255; }
  const tx = (p: Uint8Array, srgb: boolean) => { const t = new THREE.DataTexture(p, S, S, THREE.RGBAFormat); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; };
  const o: [THREE.Texture, THREE.Texture] = [tx(rgba, true), tx(nr, false)]; cache.set(kind, o); return o;
}

/** Ảnh chung cho mọi bảng hiệu: vẽ một lần, bố cục theo oBien/oVuong trong mat-tien.ts. */
let bien: THREE.Texture | null = null;
export function anhBien(): THREE.Texture {
  if (bien) return bien; const S = 2048, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d')!, r = rng(5), F = '"Phudu Variable", Phudu, "Be Vietnam Pro", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const vua = (t: string, f: number, w: number, nang = 700, ho = F) => { c.font = `${nang} ${f}px ${ho}`; const l = c.measureText(t).width; if (l > w) c.font = `${nang} ${(f * w) / l}px ${ho}`; };
  BIEN.forEach(([, lon, nho, nen, chu], i) => {
    const x = (i % 4) * 512, y = Math.floor(i / 4) * 128; c.save(); c.beginPath(); c.rect(x, y, 512, 128); c.clip(); const g = c.createLinearGradient(0, y, 0, y + 128); g.addColorStop(0, nen); g.addColorStop(1, nen); c.fillStyle = g; c.fillRect(x, y, 512, 128); const k = i % 5;
    if (k === 1) { c.fillStyle = chu; c.fillRect(x, y + 94, 512, 34); } else if (k === 2) { c.strokeStyle = chu; c.lineWidth = 4; c.strokeRect(x + 8, y + 8, 496, 112); } else if (k === 3) { c.fillStyle = chu; c.globalAlpha = 0.9; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 70, y); c.lineTo(x + 36, y + 128); c.lineTo(x, y + 128); c.fill(); c.globalAlpha = 1; } else if (k === 4) { c.fillStyle = chu; for (const e of [40, 472]) { c.beginPath(); c.arc(x + e, y + 48, 20, 0, 7); c.fill(); } }
    const cx = x + (k === 3 ? 284 : 256), W = k === 3 ? 410 : k === 4 ? 380 : 470; c.fillStyle = chu; vua(lon, 78, W); c.fillText(lon, cx, y + 52); c.fillStyle = k === 1 ? nen : chu; vua(nho, 24, W - 20, 600, '"Be Vietnam Pro", sans-serif'); c.fillText(nho, cx, y + 111); 
    for (let n = 0; n < 26; n++) { c.fillStyle = `rgba(40,34,26,${0.02 + r() * 0.06})`; c.fillRect(x + r() * 512, y, 1 + r() * 7, 20 + r() * 108); } c.restore();
  });
  VUONG.forEach(([t, nen, chu], i) => { const x = i * 256, y = S - 256; c.fillStyle = nen; c.fillRect(x, y, 256, 256); c.strokeStyle = chu; c.lineWidth = 8; c.strokeRect(x + 14, y + 14, 228, 228); c.fillStyle = chu; const l = t.split('\n'), f = t === '+' ? 240 : l.length > 1 ? 88 : 104; l.forEach((q, j) => { vua(q, f, 206); c.fillText(q, x + 128, y + 132 + (j - (l.length - 1) / 2) * 92); }); });
  bien = new THREE.CanvasTexture(cv); bien.colorSpace = THREE.SRGBColorSpace; bien.anisotropy = 16; return bien;
}
/**
 * Căn phòng sau ô cửa (interior mapping): tia nhìn được cắt với một hộp phòng ảo trong shader, nên đi ngang vẫn thấy chiều sâu mà không tốn tam giác.
 * Màu đỉnh chứa rộng/8 m, cao/5 m và hạt giống: 0–127 nhà ở, từ 128 là cửa hàng (128 + loại × 20 + ngẫu nhiên).
 */
export function vatPhong(): THREE.MeshStandardMaterial {
  const q = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.07, metalness: 0, envMapIntensity: 1.5 }); q.defines = { USE_UV: '' };
  q.onBeforeCompile = (s) => {
    s.uniforms.uDem = DEM; s.vertexShader = 'varying vec3 vPw;varying vec3 vPn;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vPw=(modelMatrix*vec4(position,1.)).xyz;vPn=mat3(modelMatrix)*normal;');
    s.fragmentShader = `uniform float uDem;varying vec3 vPw;varying vec3 vPn;vec3 phongSang;
float ph(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 mauHang(float h){return .5+.45*cos(6.2832*(h+vec3(0.,.35,.62)));}
// Kệ hàng: từng món theo ô, có ván kệ và khe tối.
vec3 ke(vec2 p,float sd,float loai){
 if(loai==3.){ // quần áo treo hai tầng sào
  vec2 o=vec2(.16,1.02),i=floor(p/o),f=fract(p/o);float h=ph(i+sd*.37),dai=.35+.4*ph(i*1.7+sd),r=abs(f.x-.5);vec3 c=mix(mix(vec3(.75,.7,.62),mauHang(h),.42),vec3(.1,.11,.14),step(.72,h))*(.62+.38*sin(f.x*9.));float co=step(1.-dai,f.y)*step(f.y,.93)*step(r,.46-.12*smoothstep(.84,.93,f.y));return mix(vec3(.5,.46,.4),c,co)*(f.y>.95?.5:1.);}
 if(loai==4.){vec2 o=vec2(.9,.46),i=floor(p/o),f=fract(p/o),g=fract(p/vec2(.13,.46));float h=ph(floor(p/vec2(.13,.46))+sd);vec3 c=mix(vec3(.86,.88,.88),mauHang(h),.22)*step(.12,g.x);return mix(vec3(.62,.66,.68),c,step(g.y,.35+.3*h)*step(.06,f.y)*step(.03,f.x));}
 vec2 o=loai==5.?vec2(.24,.36):vec2(.115+.06*ph(vec2(floor(p.x/1.1),floor(p.y/.42))+sd),.42),i=floor(p/o),f=fract(p/o);vec2 nh=vec2(floor(i.x/4.),i.y);float h=ph(nh+sd*.37),hn=ph(i*1.7+sd),cao=(.5+.38*ph(nh*3.1+sd))*(.94+.06*hn),chai=step(.55,ph(nh*5.3+sd));
 vec3 c=loai==5.?mix(vec3(.42,.44,.46),mauHang(h),.28):mix(vec3(.8,.76,.68),mauHang(h),.55);float r=abs(f.x-.5),than=chai>.5?mix(.42,.14,smoothstep(cao*.62,cao*.78,f.y)):.45;c*=.55+.45*sqrt(max(0.,1.-r*r*3.4*chai));c=mix(c,vec3(.9,.88,.82),step(abs(f.y-cao*.36),cao*.13)*.75);
 float co=step(f.y,cao)*step(r,than)*step(.09,f.y)*step(.1,hn);return mix(vec3(.12,.105,.09)*(.6+f.y),c,co)+step(f.y,.09)*vec3(.4,.34,.27);}
vec3 phong(vec2 uv,vec3 mau,vec3 V,vec3 N,float dem,out float kinh){
 vec2 S=vec2(mau.r*8.,mau.g*5.);float sd=floor(mau.b*255.+.5),shop=step(127.5,sd),loai=floor((sd-128.)/20.),h1=ph(vec2(sd,3.)+floor(vPw.xz*.31)),h2=ph(vec2(h1*91.,sd)),h3=ph(vec2(h2*57.,7.));vec3 T=normalize(vec3(N.z,0.,-N.x)),d=vec3(dot(V,T),V.y,max(-dot(V,N),.02));vec2 w=(uv-.5)*S;
 float cua=step(1.95,S.y),hx=max(S.x*.5+.3,1.9),y0=-S.y*.5-(cua>.5?0.:.85),y1=S.y*.5+.4,D=shop>.5?5.5:3.6;vec3 o=vec3(w,0.),t=vec3(((d.x>0.?hx:-hx)-o.x)/(abs(d.x)<1e-4?1e-4:d.x),((d.y>0.?y1:y0)-o.y)/(abs(d.y)<1e-4?1e-4:d.y),D/d.z);float m=min(t.x,min(t.y,t.z));vec3 p=o+d*m,c;
 vec3 son=mix(vec3(.72,.70,.62),mix(vec3(.45,.62,.60),vec3(.74,.60,.42),h2),.55);
 if(m==t.z){c=son;float yy=p.y-y0;if(shop>.5){if(loai==0.){vec2 g=fract(vec2(p.x,yy)/.3);c=yy<1.6?vec3(.78,.8,.78)*(.82+.18*step(.04,g.x)*step(.04,g.y)):son;vec2 a=vec2(p.x-(h1-.5)*1.6,yy-1.95);if(abs(a.x)<.75&&abs(a.y)<.3){c=vec3(.62,.12,.08);if(abs(a.x)<.65&&abs(fract(a.y*11.)-.5)<.22&&ph(floor(a*vec2(26.,11.)))>.25)c=vec3(.95,.85,.55);}}else if(loai!=2.)c=yy<2.1?ke(vec2(p.x+9.,yy),sd,loai):son;else{c=mix(son*.5,vec3(.33,.2,.12),step(yy,1.1));c=mix(c,vec3(.05,.07,.06),step(abs(p.x),.9)*step(1.35,yy)*step(yy,2.1));}}
  else{vec2 a=vec2(p.x-(h1-.5)*1.4,yy-1.75);if(abs(a.x)<.42&&abs(a.y)<.3)c=abs(a.x)<.37&&abs(a.y)<.25?mauHang(h2+floor(a.x*7.)*.03+floor(a.y*9.)*.05)*.6:vec3(.2,.13,.08);float tu=abs(p.x-(h2-.5)*2.4);if(tu<.6&&yy<2.)c=vec3(.3,.18,.1)*(.8+.2*step(.02,abs(tu-.02)));}}
 else if(m==t.y){if(d.y>0.){c=vec3(.85);}else{vec2 g=fract(p.xz/.6);c=mix(vec3(.62,.58,.52),vec3(.5,.3,.22),step(.6,h3))*(.75+.25*step(.03,g.x)*step(.03,g.y));}}
 else{c=son;float yy=p.y-y0;if(shop>.5&&loai!=2.&&loai!=0.&&yy<2.1)c=ke(vec2(p.z+3.,yy),sd+5.,loai);else c*=yy<1.?.8:1.;}
 // Bàn, quầy giữa phòng: cắt tia với mặt phẳng ngang cao 0,78 m.
 if(shop>.5&&d.y<0.){float tb=(y0+.78-o.y)/d.y;if(tb>0.&&tb<m){vec3 b=o+d*tb;vec2 bi=vec2(b.x+.2,b.z-.9),bf=abs(fract(bi/vec2(1.5,1.6))-.5);if(bf.x<.3&&bf.y<.22&&b.z>.8){c=loai==0.?vec3(.62,.66,.68):loai==2.?vec3(.36,.22,.13):mix(vec3(.5,.4,.3),mauHang(ph(floor(b.xz*9.))),.5);m=tb;p=b;}}}
 float den=shop>.5?1.:step(.42,h3),am=mix(1.,.55,h1);vec3 mden=mix(vec3(1.,.72,.42),vec3(.92,.97,1.),shop>.5?step(.35,h1):step(.75,h1));
 float ngay=(.05+.5*exp(-p.z*.62))*(1.-dem),toi=(shop>.5?.17*(1.-dem):0.)+dem*den*(shop>.5?.72:.7)*am;float ao=mix(.55,1.,smoothstep(0.,.5,min(hx-abs(p.x),min(p.y-y0,y1-p.y))));vec3 r=c*(vec3(.62,.72,.85)*ngay*.42+mden*toi)*ao;
 if(d.y>0.&&m==t.y&&abs(p.x)<.12&&fract(p.z*.5)>.35)r+=mden*(den*dem*1.4+(shop>.5?.5:0.));
 kinh=1.;if(shop<.5){ // rèm che một phần cửa, gần mặt kính
  float tr=.1/d.z,x=o.x+d.x*tr,ho=S.x*(.12+.4*h2),kc=h1<.25?S.x:h1<.8?ho:0.,ben=h3>.5?x+S.x*.5:S.x*.5-x;if(ben<kc||S.x*.5-abs(x)<kc*.25){float n=sin(x*46.)*.5+.5;vec3 rem=mix(vec3(.82,.78,.7),mauHang(h2)*.8+.1,step(.5,h1));r=mix(r*.35,rem*(vec3(.75,.85,1.)*.17*(1.-dem)+mden*den*dem*.42),.86)*(.6+.4*n);}}
 return r;}
` + s.fragmentShader.replace('#include <color_fragment>', `vec3 mM=mix(vColor.rgb*12.92,1.055*pow(max(vColor.rgb,vec3(1e-5)),vec3(1./2.4))-.055,step(vec3(.0031308),vColor.rgb));float kK;phongSang=phong(vUv,mM,normalize(vPw-cameraPosition),normalize(vPn),clamp(uDem*1.25,0.,1.),kK);diffuseColor.rgb=vec3(.012);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=phongSang;');
  }; q.customProgramCacheKey = () => 'phong'; return q;
}
