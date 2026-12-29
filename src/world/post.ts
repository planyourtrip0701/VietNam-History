import * as THREE from 'three';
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
  private ao: THREE.ShaderMaterial; private blur: THREE.ShaderMaterial; private mix: THREE.ShaderMaterial; private fs = new FullScreenQuad(); private a: THREE.WebGLRenderTarget; private b: THREE.WebGLRenderTarget; private cam: THREE.PerspectiveCamera;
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
    const e = this.cam.projectionMatrix.elements, dt = read.depthTexture; for (const m of [this.ao, this.mix]) { m.uniforms.tD.value = dt; m.uniforms.nf.value.set(this.cam.near, this.cam.far); m.uniforms.pj.value.set(1 / e[0], 1 / e[5], e[8] / e[0], e[9] / e[5]); } this.ao.uniforms.sc.value = e[5] / 2;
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
    super(); this.m = quadMat(`varying vec2 u;uniform sampler2D tC;uniform vec2 px;uniform float k;
void main(){vec3 e=texture2D(tC,u).rgb,b=texture2D(tC,u-vec2(0.,px.y)).rgb,d=texture2D(tC,u-vec2(px.x,0.)).rgb,f=texture2D(tC,u+vec2(px.x,0.)).rgb,h=texture2D(tC,u+vec2(0.,px.y)).rgb;
 vec3 mn=min(e,min(min(b,d),min(f,h))),mx=max(e,max(max(b,d),max(f,h))),a=sqrt(clamp(min(mn,1.-mx)/max(mx,vec3(1e-4)),0.,1.)),w=-a*k;gl_FragColor=vec4(clamp((e+(b+d+f+h)*w)/(1.+4.*w),0.,1.),1.);}`, { tC: { value: null }, px: { value: new THREE.Vector2() }, k: { value: k } }); this.fs = new FullScreenQuad(this.m);
  }
  override setSize(w: number, h: number) { this.m.uniforms.px.value.set(1 / w, 1 / h); }
  override render(r: THREE.WebGLRenderer, write: THREE.WebGLRenderTarget, read: THREE.WebGLRenderTarget) { this.m.uniforms.tC.value = read.texture; r.setRenderTarget(this.renderToScreen ? null : write); this.fs.render(r); }
  override dispose() { this.m.dispose(); this.fs.dispose(); }
}
