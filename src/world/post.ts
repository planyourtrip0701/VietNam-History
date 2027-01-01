import * as THREE from 'three';
import { NHIN } from './che-do.ts';
import { FullScreenQuad, Pass } from 'three/addons/postprocessing/Pass.js';

const VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const DEPTH = /* glsl */ `
uniform sampler2D tD;uniform vec2 nf;uniform vec4 pj;
float lz(vec2 p){float d=texture2D(tD,p).r;return d>=1.?3e4:nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
vec3 vp(vec2 p,float z){return vec3((p*2.-1.)*pj.xy*z+pj.zw*z,-z);}`;
const quadMat = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>, defines: Record<string, number> = {}) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader, uniforms, defines, depthTest: false, depthWrite: false, toneMapped: false });

/**
 * Bóng tiếp xúc (SSAO) tính từ ảnh độ sâu ở nửa độ phân giải, không phải vẽ lại cảnh.
 * Pháp tuyến dựng lại từ độ sâu; khử nhiễu và phóng lên theo độ sâu nên mép vật không bị lem.
 */
export class ContactPass extends Pass {
  private ao: THREE.ShaderMaterial; private blur: THREE.ShaderMaterial; private mix: THREE.ShaderMaterial; private fs = new FullScreenQuad(); private a: THREE.WebGLRenderTarget; private b: THREE.WebGLRenderTarget; private cam: THREE.PerspectiveCamera; /** Ảnh độ sâu của cảnh; các lớp sau dùng lại vì khung kế tiếp không mang độ sâu. */ sau: THREE.DepthTexture | null = null;
  constructor(cam: THREE.PerspectiveCamera, samples: number, strength = 1) {
    super(); this.cam = cam; const o = { type: THREE.HalfFloatType, format: THREE.RGFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false } as const; this.a = new THREE.WebGLRenderTarget(4, 4, o); this.b = new THREE.WebGLRenderTarget(4, 4, o);
    const d = () => ({ tD: { value: null }, nf: { value: new THREE.Vector2() }, pj: { value: new THREE.Vector4() } });
    this.ao = quadMat(`varying vec2 u;uniform vec2 px;uniform float sc;${DEPTH}
vec3 at(vec2 p){return vp(p,lz(p));}
void main(){float z=lz(u);if(z>160.){gl_FragColor=vec4(1.,z,0.,1.);return;}vec3 P=vp(u,z);
 vec3 l=P-at(u-vec2(px.x,0.)),r=at(u+vec2(px.x,0.))-P,b=P-at(u-vec2(0.,px.y)),t=at(u+vec2(0.,px.y))-P;vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(b.z)<abs(t.z)?b:t));
 float R=clamp(.35+z*.035,.35,1.6),pr=min(R*sc/z,.16),nz=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),s=0.;vec2 asp=vec2(px.x/px.y,1.);
 for(int i=0;i<NS;i++){float k=(float(i)+nz)/float(NS),a=(float(i)+nz*2.)*2.39996;vec2 q=u+vec2(cos(a),sin(a))*asp*pr*(k*.96+.04);vec3 v=at(q)-P;float vv=dot(v,v),f=max(0.,1.-vv/(R*R));s+=f*f*max(0.,dot(v,n)-.012-z*.0014)/(sqrt(vv)+.02);}
 gl_FragColor=vec4(clamp(1.-s*2.3/float(NS),0.,1.),z,0.,1.);}`, { ...d(), px: { value: new THREE.Vector2() }, sc: { value: 1 } }, { NS: samples });
    this.blur = quadMat(`varying vec2 u;uniform sampler2D tA;uniform vec2 dir;
void main(){vec2 c=texture2D(tA,u).rg;float s=c.r,w=1.;for(int i=-3;i<=3;i++){if(i==0)continue;vec2 q=texture2D(tA,u+dir*float(i)).rg;float k=exp(-float(i*i)*.16)*max(0.,1.-abs(q.g-c.g)/(.05+c.g*.02));s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,c.g,0.,1.);}`, { tA: { value: null }, dir: { value: new THREE.Vector2() } });
    this.mix = quadMat(`varying vec2 u;uniform sampler2D tC,tA;uniform vec2 ha;uniform float k;${DEPTH}
void main(){vec4 c=texture2D(tC,u);float z=lz(u);if(z<160.){vec2 g=u/ha-.5,f=fract(g),o=(floor(g)+.5)*ha;float s=0.,w=0.;
 for(int j=0;j<2;j++)for(int i=0;i<2;i++){vec2 e=vec2(float(i),float(j)),q=texture2D(tA,o+e*ha).rg;float m=(i==0?1.-f.x:f.x)*(j==0?1.-f.y:f.y)*max(.0005,1.-abs(q.g-z)/(.06+z*.03))+1e-4;s+=q.r*m;w+=m;}
 float a=mix(s/w,1.,smoothstep(70.,155.,z)),lu=dot(c.rgb,vec3(.3,.6,.1));a=mix(1.,a,k*mix(1.,.62,smoothstep(.35,1.3,lu)));c.rgb*=mix(vec3(a),vec3(1.),(1.-a)*vec3(.10,.05,.0));}gl_FragColor=c;}`, { ...d(), tC: { value: null }, tA: { value: null }, ha: { value: new THREE.Vector2() }, k: { value: strength } });
  }
  override setSize(w: number, h: number) { const x = Math.max(2, Math.ceil(w / 2)), y = Math.max(2, Math.ceil(h / 2)); this.a.setSize(x, y); this.b.setSize(x, y); this.ao.uniforms.px.value.set(1 / w, 1 / h); this.mix.uniforms.ha.value.set(1 / x, 1 / y); }
  override render(r: THREE.WebGLRenderer, write: THREE.WebGLRenderTarget, read: THREE.WebGLRenderTarget) {
    const e = this.cam.projectionMatrix.elements, dt = (this.sau = read.depthTexture); for (const m of [this.ao, this.mix]) { m.uniforms.tD.value = dt; m.uniforms.nf.value.set(this.cam.near, this.cam.far); m.uniforms.pj.value.set(1 / e[0], 1 / e[5], e[8] / e[0], e[9] / e[5]); } this.ao.uniforms.sc.value = e[5] / 2;
    const go = (m: THREE.ShaderMaterial, t: THREE.WebGLRenderTarget | null) => { this.fs.material = m; r.setRenderTarget(t); this.fs.render(r); }, ac = r.autoClear; r.autoClear = false; go(this.ao, this.a);
    this.blur.uniforms.tA.value = this.a.texture; this.blur.uniforms.dir.value.set(1 / this.a.width, 0); go(this.blur, this.b); this.blur.uniforms.tA.value = this.b.texture; this.blur.uniforms.dir.value.set(0, 1 / this.a.height); go(this.blur, this.a);
    this.mix.uniforms.tC.value = read.texture; this.mix.uniforms.tA.value = this.a.texture; go(this.mix, this.renderToScreen ? null : write); r.autoClear = ac;
  }
  override dispose() { this.a.dispose(); this.b.dispose(); this.ao.dispose(); this.blur.dispose(); this.mix.dispose(); this.fs.dispose(); }
}

/** Làm nét thích nghi theo độ tương phản (phỏng theo AMD CAS): chi tiết mờ được kéo rõ, mép đã gắt giữ nguyên nên không viền sáng. */
export class SharpenPass extends Pass {
  private m: THREE.ShaderMaterial; private fs: FullScreenQuad;
  constructor(k: number) {
    super(); this.m = quadMat(`varying vec2 u;uniform sampler2D tC;uniform vec2 px;uniform float k,phim;
void main(){vec3 e=texture2D(tC,u).rgb,b=texture2D(tC,u-vec2(0.,px.y)).rgb,d=texture2D(tC,u-vec2(px.x,0.)).rgb,f=texture2D(tC,u+vec2(px.x,0.)).rgb,h=texture2D(tC,u+vec2(0.,px.y)).rgb;
 vec3 mn=min(e,min(min(b,d),min(f,h))),mx=max(e,max(max(b,d),max(f,h))),a=sqrt(clamp(min(mn,1.-mx)/max(mx,vec3(1e-4)),0.,1.)),w=-a*k;vec3 o=clamp((e+(b+d+f+h)*w)/(1.+4.*w),0.,1.);
 // Chế độ điện ảnh mới chỉnh màu kiểu phim (phim = 1); chế độ di sản giữ nguyên màu vật liệu. Vùng tối ngả lam nhẹ, vùng sáng ấm, tương phản cong chữ S, góc khung tối dần.
 float l=dot(o,vec3(.3,.6,.1));o=mix(o,o*o*(3.-2.*o),.32*phim);o+=phim*1.5*mix(vec3(-.006,.0,.012),vec3(.014,.005,-.012),smoothstep(.08,.8,l))*4.*l*(1.-l);o=mix(vec3(dot(o,vec3(.3,.6,.1))),o,1.+.07*phim);vec2 g=u-.5;o*=1.-dot(g,g)*.5*phim;gl_FragColor=vec4(clamp(o,0.,1.),1.);}`, { tC: { value: null }, px: { value: new THREE.Vector2() }, k: { value: k }, phim: { value: 0 } }); this.fs = new FullScreenQuad(this.m);
  }
  override setSize(w: number, h: number) { this.m.uniforms.px.value.set(1 / w, 1 / h); }
  override render(r: THREE.WebGLRenderer, write: THREE.WebGLRenderTarget, read: THREE.WebGLRenderTarget) { this.m.uniforms.tC.value = read.texture; this.m.uniforms.phim.value = NHIN.phim; r.setRenderTarget(this.renderToScreen ? null : write); this.fs.render(r); }
  override dispose() { this.m.dispose(); this.fs.dispose(); }
}

/** Nguồn sáng cho lớp không khí: đèn mang bản đồ bóng tầm xa và mặt trời. */
export interface Nang { den: THREE.DirectionalLight; sun: THREE.DirectionalLight; time: string; suong: number; tam: { x: number; y: number; z: number }; /** Hang có giếng trời: cột nắng hiện rõ trong hơi ẩm trên nền tối. */ gieng?: boolean }
/**
 * Tia nắng và hơi ẩm trong không khí: đi dọc tia nhìn ở nửa độ phân giải, mỗi bước hỏi bản đồ bóng tầm xa xem chỗ đó có nắng không,
 * nên nắng xuyên tán cây, khe nhà thành vệt thật chứ không phải hiệu ứng dán trên màn hình.
 */
export class KhongKhiPass extends Pass {
  private tia: THREE.ShaderMaterial; private mo: THREE.ShaderMaterial; private tron: THREE.ShaderMaterial; private fs = new FullScreenQuad(); private a: THREE.WebGLRenderTarget; private b: THREE.WebGLRenderTarget; private cam: THREE.PerspectiveCamera; private lay: () => Nang | null; private truoc: ContactPass;
  constructor(cam: THREE.PerspectiveCamera, steps: number, truoc: ContactPass, lay: () => Nang | null) {
    super(); this.cam = cam; this.truoc = truoc; this.lay = lay; const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false } as const; this.a = new THREE.WebGLRenderTarget(4, 4, o); this.b = new THREE.WebGLRenderTarget(4, 4, o);
    const d = () => ({ tD: { value: null }, nf: { value: new THREE.Vector2() }, pj: { value: new THREE.Vector4() } });
    this.tia = quadMat(`varying vec2 u;uniform highp sampler2DShadow tS;uniform mat4 mS,mC;uniform vec3 huong,mau,cam;uniform float k,day;${DEPTH}
void main(){float z=lz(u);vec3 v=vp(u,min(z,240.)),w=(mC*vec4(v,1.)).xyz,t=w-cam;float L=length(t);vec3 r=t/L;float nz=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),s=0.,c=dot(r,huong),g=.62,hg=(1.-g*g)/pow(1.+g*g-2.*g*c,1.5)*.25+.22;
 for(int i=0;i<NS;i++){float e=(float(i)+nz)/float(NS);e*=e;float st=2.*sqrt(e)/float(NS)*L;vec3 p=cam+r*L*e;vec4 q=mS*vec4(p,1.);vec3 x=q.xyz/q.w;x.z-=.0008;vec2 m=abs(x.xy-.5);float li=max(m.x,m.y)<.498&&x.z<1.?texture(tS,x):1.;s+=li*st*exp(-max(0.,p.y-day)*.028);}
 gl_FragColor=vec4(mau*s*hg*k,z);}`, { ...d(), tS: { value: null }, mS: { value: new THREE.Matrix4() }, mC: { value: new THREE.Matrix4() }, huong: { value: new THREE.Vector3() }, mau: { value: new THREE.Color() }, cam: { value: new THREE.Vector3() }, k: { value: 0 }, day: { value: 0 } }, { NS: steps });
    this.mo = quadMat(`varying vec2 u;uniform sampler2D tA;uniform vec2 dir;void main(){vec4 c=texture2D(tA,u);vec3 s=c.rgb;float w=1.;for(int i=-3;i<=3;i++){if(i==0)continue;vec4 q=texture2D(tA,u+dir*float(i));float k=exp(-float(i*i)*.12)*max(0.,1.-abs(q.a-c.a)/(.4+c.a*.12));s+=q.rgb*k;w+=k;}gl_FragColor=vec4(s/w,c.a);}`, { tA: { value: null }, dir: { value: new THREE.Vector2() } });
    this.tron = quadMat(`varying vec2 u;uniform sampler2D tC,tA;uniform vec2 ha;${DEPTH}
void main(){vec4 c=texture2D(tC,u);float z=lz(u);vec2 g=u/ha-.5,f=fract(g),o=(floor(g)+.5)*ha;vec3 s=vec3(0.);float w=0.;for(int j=0;j<2;j++)for(int i=0;i<2;i++){vec2 e=vec2(float(i),float(j));vec4 q=texture2D(tA,o+e*ha);float m=(i==0?1.-f.x:f.x)*(j==0?1.-f.y:f.y)*max(.0005,1.-abs(min(q.a,300.)-min(z,300.))/(.3+min(z,300.)*.1))+1e-4;s+=q.rgb*m;w+=m;}s/=w;gl_FragColor=vec4(c.rgb*(1.-clamp(dot(s,vec3(.33))*.35,0.,.4))+s,c.a);}`, { ...d(), tC: { value: null }, tA: { value: null }, ha: { value: new THREE.Vector2() } });
  }
  override setSize(w: number, h: number) { const x = Math.max(2, Math.ceil(w / 2)), y = Math.max(2, Math.ceil(h / 2)); this.a.setSize(x, y); this.b.setSize(x, y); this.tron.uniforms.ha.value.set(1 / x, 1 / y); }
  override render(r: THREE.WebGLRenderer, write: THREE.WebGLRenderTarget, read: THREE.WebGLRenderTarget) {
    const n = this.lay(), map = n?.den.shadow.map?.depthTexture; if (!n || !map) { this.needsSwap = false; return; } this.needsSwap = true; const e = this.cam.projectionMatrix.elements, T = this.tia.uniforms; for (const m of [this.tia, this.tron]) { m.uniforms.tD.value = this.truoc.sau; m.uniforms.nf.value.set(this.cam.near, this.cam.far); m.uniforms.pj.value.set(1 / e[0], 1 / e[5], e[8] / e[0], e[9] / e[5]); }
    T.tS.value = map; T.mS.value.copy(n.den.shadow.matrix); T.mC.value.copy(this.cam.matrixWorld); T.cam.value.setFromMatrixPosition(this.cam.matrixWorld); T.huong.value.copy(n.sun.position).sub(n.sun.target.position).normalize(); T.mau.value.copy(n.sun.color); T.day.value = n.gieng ? 1e4 : n.tam.y; T.k.value = NHIN.tia * Math.min(3, n.sun.intensity) * (n.time === 'day' ? 0.00042 : n.time === 'night' ? 0.0005 : n.time === 'morning' ? 0.00075 : 0.001) * (n.gieng ? 13 : 1 + n.suong * 1.5);
    const go = (m: THREE.ShaderMaterial, t: THREE.WebGLRenderTarget | null) => { this.fs.material = m; r.setRenderTarget(t); this.fs.render(r); }, ac = r.autoClear; r.autoClear = false; go(this.tia, this.a); this.mo.uniforms.tA.value = this.a.texture; this.mo.uniforms.dir.value.set(1 / this.a.width, 0); go(this.mo, this.b); this.mo.uniforms.tA.value = this.b.texture; this.mo.uniforms.dir.value.set(0, 1 / this.a.height); go(this.mo, this.a);
    this.tron.uniforms.tC.value = read.texture; this.tron.uniforms.tA.value = this.a.texture; go(this.tron, this.renderToScreen ? null : write); r.autoClear = ac;
  }
  override dispose() { this.a.dispose(); this.b.dispose(); this.tia.dispose(); this.mo.dispose(); this.tron.dispose(); this.fs.dispose(); }
}
