import * as THREE from 'three';
import { MUA } from './thoi-tiet.ts';

/** Ảnh trời thật (Poly Haven HDRI), mặt trời nằm giữa ảnh. */
const skies = new Map<string, THREE.Texture>(); let skyBase = 'data/sky/';
export async function loadSky(p: TimeOfDay, url = skyBase) { skyBase = url; if (skies.has(p)) return; const t = await new THREE.TextureLoader().loadAsync(`${url}${p}.jpg`); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; skies.set(p, t); }
export const skyTex = (p: TimeOfDay) => skies.get(p) ?? null;
const SKY = /* glsl */ `
vec3 skyAt(sampler2D s,vec3 v,float az){float a=atan(v.x,v.z)-az;float e=asin(clamp(v.y,-1.,1.));return texture2D(s,vec2(.5-a/6.2831853,1.-clamp((1.5707963-e)/3.1415927/.52,0.,.995))).rgb;}`;

export type TimeOfDay = 'dawn' | 'morning' | 'day' | 'dusk' | 'night';
interface Preset { sun: [number, number]; sunC: number; sunI: number; top: number; mid: number; low: number; fog: number; hemiS: number; hemiG: number; hemi: number; exp: number; cloud: number; env: number }
export const PRESET: Record<TimeOfDay, Preset> = {
  dawn: { sun: [13, 105], sunC: 0xffc595, sunI: 3.4, top: 0x5a8fc4, mid: 0xc9cfd6, low: 0xe6dccf, fog: 0xd3cfcb, hemiS: 0xbfcfe6, hemiG: 0x6f6250, hemi: 0.35, exp: 0.95, cloud: 0xffe4cf, env: 0.75 },
  morning: { sun: [22, 82], sunC: 0xffe4c0, sunI: 4.1, top: 0x4a7fbd, mid: 0xb9c6d6, low: 0xd8dcdc, fog: 0xc3cad0, hemiS: 0xc8d8ee, hemiG: 0x6f6951, hemi: 0.38, exp: 0.9, cloud: 0xfff4e4, env: 0.82 },
  day: { sun: [48, 38], sunC: 0xfff3e2, sunI: 4.6, top: 0x2f7fd0, mid: 0xa8b7d2, low: 0xc4c9d3, fog: 0xbcc6d2, hemiS: 0xcfe0f6, hemiG: 0x6f6b52, hemi: 0.4, exp: 0.86, cloud: 0xffffff, env: 0.85 },
  dusk: { sun: [10, -68], sunC: 0xffa468, sunI: 3.4, top: 0x39497f, mid: 0xc9b8bc, low: 0xe0c0a8, fog: 0xbdb2b6, hemiS: 0xb7b0cc, hemiG: 0x6a5648, hemi: 0.35, exp: 0.95, cloud: 0xffb48c, env: 0.7 },
  night: { sun: [34, 150], sunC: 0xa9c0ff, sunI: 0.85, top: 0x060b1f, mid: 0x1c2c44, low: 0x2a3d53, fog: 0x1c2733, hemiS: 0x5670a0, hemiG: 0x3a3a42, hemi: 1.15, exp: 1.5, cloud: 0x2c3a5e, env: 0.8 },
};
/** Thông số theo giờ; trời mưa thì nắng tắt, mây xám toả sáng đều và sương kéo gần. */
export const preset = (p: TimeOfDay): Preset => { const q = PRESET[p]; if (!MUA.on) return q; const n = p === 'night'; return { ...q, sun: [82, q.sun[1]], sunC: n ? 0x8fa0c0 : 0xdfe6ee, sunI: n ? 0.3 : 0.75, mid: n ? 0x141c26 : 0x8f9aa4, low: n ? 0x1a222c : 0x9aa4ac, fog: n ? 0x161d26 : p === 'day' || p === 'morning' ? 0x98a2aa : 0x868c94, hemiS: n ? 0x4a5a78 : 0xc4ced8, hemi: n ? 1 : 0.95, exp: q.exp * 1.3, env: n ? 0.6 : 0.8 }; };
const NOISE = /* glsl */ `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}`;
export const sunDir = (p: TimeOfDay) => { const [e, a] = preset(p).sun.map((d) => (d * Math.PI) / 180); return new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)); };
const C = (h: number) => new THREE.Color(h);

export class Sky {
  mat: THREE.ShaderMaterial; mesh: THREE.Mesh;
  constructor(radius = 4000) {
    this.mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { s: { value: null }, az: { value: 0 }, low: { value: C(0) }, gr: { value: C(0) }, env: { value: 0 }, sun: { value: new THREE.Vector3() }, sunC: { value: C(0) }, t: { value: 0 }, mua: { value: 0 } },
      vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 d;uniform sampler2D s;uniform vec3 low,gr,sun,sunC;uniform float az,env,t,mua;${NOISE}${SKY}
void main(){vec3 v=normalize(d);vec3 c=skyAt(s,vec3(v.x,max(v.y,.004),v.z)/length(vec3(v.x,max(v.y,.004),v.z)),az+t*.0006*(1.-env));
if(mua>0.){vec2 q=v.xz/(max(v.y,0.)+.18)*.9+t*vec2(.012,.004);float n=fb(q)*.65+fb(q*2.3+9.)*.35;c=low*mix(.62,1.2,smoothstep(.25,.7,n))*mix(1.,.8,smoothstep(.0,.8,v.y));}
c=mix(low,c,smoothstep(-.005,.075,v.y));if(env>.5)c=mix(c*c*.6+c*.75,gr,smoothstep(.0,-.12,v.y));
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 24), this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = -10;
  }
  set(p: TimeOfDay, env = false) { const q = preset(p), u = this.mat.uniforms, d = sunDir(p); u.s.value = skyTex(p); u.az.value = Math.atan2(d.x, d.z); u.low.value = C(q.fog); u.gr.value = C(q.hemiG).multiplyScalar(p === 'night' ? 0.3 : 0.75); u.env.value = env ? 1 : 0; u.mua.value = MUA.on ? 1 : 0; u.sunC.value = C(q.sunC); u.sun.value = d; }
}

/** Mặt nước: sóng pháp tuyến, phản chiếu trời giả lập, bọt ven bờ theo độ sâu. */
export function waterMaterial() {
  return new THREE.ShaderMaterial({ transparent: true, fog: true, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { t: { value: 0 }, deep: { value: C(0x1d6f7a) }, shallow: { value: C(0x6fc4b4) }, skyC: { value: C(0) }, sky: { value: null }, az: { value: 0 }, sun: { value: new THREE.Vector3(0, 1, 0) }, sunC: { value: C(0xffffff) }, light: { value: 1 }, duc: { value: 0 }, tR: { value: null }, mR: { value: new THREE.Matrix4() }, coR: { value: 0 }, mua: { value: 0 } }]),
    vertexShader: `attribute float depth;varying float vd;varying vec3 w;uniform mat4 mR;varying vec4 vR;
#include <fog_pars_vertex>
void main(){vd=depth;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;vR=mR*p;vec4 mvPosition=viewMatrix*p;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
    fragmentShader: `uniform float t,light,duc,coR,mua;uniform sampler2D tR;varying vec4 vR;uniform vec3 deep,shallow,skyC,sun,sunC;uniform sampler2D sky;uniform float az;varying float vd;varying vec3 w;${NOISE}${SKY}
#include <fog_pars_fragment>
float hh(vec2 p){vec2 q=p+vec2(vn(p*.21+t*.09),vn(p*.19-t*.07))*2.2;return vn(q*.33+t*vec2(.21,.14))*.5+vn(mat2(.8,-.6,.6,.8)*q*.83-t*vec2(.3,.21))*.27+vn(mat2(.6,.8,-.8,.6)*q*2.1+vec2(t*.6,-t*.42))*.14+vn(q*5.3-vec2(t*.8,t*.5))*.055;}
void main(){vec2 p=w.xz;float dist=length(cameraPosition-w);float e=.12+dist*.004;float a=hh(p),fade=1./(1.+dist*.012);
vec3 n=normalize(vec3((a-hh(p+vec2(e,0.)))/e*.32*fade,1.,(a-hh(p+vec2(0.,e)))/e*.32*fade));if(mua>0.){vec2 gm=vec2(0.);for(int k=0;k<3;k++){vec2 q=p*(1.9+float(k)*1.3)+float(k)*17.3,c0=floor(q);float hh0=h21(c0),u0=fract(t*(.8+hh0*.5)+hh0*9.);vec2 o=fract(q)-vec2(.3+.4*h21(c0+3.),.3+.4*h21(c0+8.));float d0=length(o),r0=u0*.42;gm+=o/max(d0,.02)*sin((d0-r0)*40.)*exp(-abs(d0-r0)*20.)*(1.-u0);}n=normalize(n+vec3(gm.x,0.,gm.y)*.35/(1.+dist*.05));}vec3 v=normalize(cameraPosition-w);
float f=.04+.96*pow(1.-max(dot(n,v),0.),5.);vec3 c=mix(shallow,deep,smoothstep(.1,3.2,vd))*light;vec3 r=reflect(-v,n);r.y=abs(r.y)+.015;vec3 rs=skyC.g>=0.?mix(skyAt(sky,normalize(r),az),skyC*mix(1.25,.7,r.y),mua):vec3(.1);if(coR>.5&&vR.w>0.){vec2 ru=vR.xy/vR.w+n.xz*vec2(.55,.9)*(.12+.5/(1.+dist*.06));vec4 rc=texture2D(tR,clamp(ru,.002,.998))*.6+(texture2D(tR,clamp(ru+vec2(0.,.006),.002,.998))+texture2D(tR,clamp(ru-vec2(0.,.006),.002,.998)))*.2;rs=mix(rs,rc.rgb/max(rc.a,.01),clamp(rc.a,0.,1.)*(1.-smoothstep(170.,250.,dist)));}float bong=duc*(.72+.5*vn(p*3.1)*vn(p*.7+3.));c*=1.+duc*.35*(vn(p*7.)-.5);c=mix(c,rs,clamp(f*1.02+.03,0.,1.)*clamp(1.-bong,0.,1.));
float s=max(dot(r,sun),0.);c+=sunC*(pow(s,420.)*2.6+pow(s,60.)*.1);
// Bọt ven bờ: mạng bọt mảnh như ren theo từng lượt sóng vỗ, không phải mảng trắng; nước đục, lặng thì gần như không có.
float ven=smoothstep(.7,.04,vd);if(ven>.001){vec2 bp=p+vec2(vn(p*1.3+t*.2),vn(p*1.1-t*.17))*.5;float b1=abs(vn(bp*2.4)-.5)*2.,b2=abs(vn(bp*5.3+7.)-.5)*2.,ren=max(smoothstep(.26,.0,b1),smoothstep(.3,.0,b2)*.75),luot=smoothstep(-.2,.95,sin(vd*13.-t*1.5+vn(p*.35)*5.)),hat=smoothstep(.55,.8,vn(bp*17.));
float fo=ven*(ren*(.35+.65*luot)+hat*.35*luot)*mix(1.,.22,duc);c=mix(c,vec3(.94)*light,min(fo,1.)*.75);}
gl_FragColor=vec4(c,mix(.62+.33*duc,.95+.05*duc,smoothstep(0.,1.6-duc,vd)));
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}` });
}
export function fallMaterial() {
  return new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, uniforms: { t: { value: 0 }, light: { value: 1 } },
    vertexShader: 'attribute vec3 co;varying vec2 u;varying vec3 w;void main(){u=uv;w=co;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;varying vec3 w;uniform float t,light;${NOISE}
// w = (rộng, cao, số riêng của dải). Nước rơi nhanh dần nên tia nước bị kéo dài khi xuống thấp; mép dải và kẽ giữa các tia để lộ vách đá.
void main(){float x=u.x*w.x,y=(1.-u.y)*w.y,s=w.z*37.,r=sqrt(y*1.4+.6)*2.2,d=(fb(vec2(x*.55+s,r*.8-t*.5))-.5)*1.1;
float to=fb(vec2(x*1.1+d*.6+s,r*.62-t*1.5)),tia=vn(vec2(x*5.5+d*2.+s,r*.8-t*2.4)),min0=vn(vec2(x*17.+d*3.,r*1.5-t*4.6));float n=to*.5+tia*.3+min0*.2;
float m=min(u.x,1.-u.x)*w.x,bo=smoothstep(.05,1.,m+(fb(vec2(r*1.1+s,x*.6+3.))-.5)*1.5+(tia-.5)*.5),day=smoothstep(0.,.9,w.y-y),dinh=smoothstep(0.,.35,y);
float a=bo*smoothstep(.1,.42,n+.12*(1.-u.y))*mix(.68,.98,smoothstep(.35,.62,n));vec3 c=mix(vec3(.5,.66,.68),vec3(.98,1.,1.),smoothstep(.34,.64,n))*mix(.72,1.,dinh);
gl_FragColor=vec4(c*light,a*mix(.45,1.,day)*mix(.6,1.,dinh));
#include <colorspace_fragment>
}` });
}
