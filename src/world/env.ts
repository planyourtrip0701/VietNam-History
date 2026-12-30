import * as THREE from 'three';

/** Ảnh trời thật (Poly Haven HDRI), mặt trời nằm giữa ảnh. */
const skies = new Map<string, THREE.Texture>(); let skyBase = 'data/sky/';
export async function loadSky(p: TimeOfDay, url = skyBase) { skyBase = url; if (skies.has(p)) return; const t = await new THREE.TextureLoader().loadAsync(`${url}${p}.jpg`); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; skies.set(p, t); }
export const skyTex = (p: TimeOfDay) => skies.get(p) ?? null;
const SKY = /* glsl */ `
vec3 skyAt(sampler2D s,vec3 v,float az){float a=atan(v.x,v.z)-az;float e=asin(clamp(v.y,-1.,1.));return texture2D(s,vec2(.5-a/6.2831853,1.-clamp((1.5707963-e)/3.1415927/.52,0.,.995))).rgb;}`;

export type TimeOfDay = 'dawn' | 'day' | 'dusk' | 'night';
interface Preset { sun: [number, number]; sunC: number; sunI: number; top: number; mid: number; low: number; fog: number; hemiS: number; hemiG: number; hemi: number; exp: number; cloud: number; env: number }
export const PRESET: Record<TimeOfDay, Preset> = {
  dawn: { sun: [13, 105], sunC: 0xffc595, sunI: 3.4, top: 0x5a8fc4, mid: 0xc9cfd6, low: 0xe6dccf, fog: 0xd3cfcb, hemiS: 0xbfcfe6, hemiG: 0x6f6250, hemi: 0.35, exp: 0.95, cloud: 0xffe4cf, env: 0.75 },
  day: { sun: [48, 38], sunC: 0xfff3e2, sunI: 4.6, top: 0x2f7fd0, mid: 0xa8b7d2, low: 0xc4c9d3, fog: 0xbcc6d2, hemiS: 0xcfe0f6, hemiG: 0x6f6b52, hemi: 0.4, exp: 0.86, cloud: 0xffffff, env: 0.85 },
  dusk: { sun: [10, -68], sunC: 0xffa468, sunI: 3.4, top: 0x39497f, mid: 0xc9b8bc, low: 0xe0c0a8, fog: 0xbdb2b6, hemiS: 0xb7b0cc, hemiG: 0x6a5648, hemi: 0.35, exp: 0.95, cloud: 0xffb48c, env: 0.7 },
  night: { sun: [34, 150], sunC: 0xa9c0ff, sunI: 0.85, top: 0x060b1f, mid: 0x1c2c44, low: 0x2a3d53, fog: 0x1c2733, hemiS: 0x5670a0, hemiG: 0x3a3a42, hemi: 1.15, exp: 1.5, cloud: 0x2c3a5e, env: 0.8 },
};
const NOISE = /* glsl */ `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}`;
export const sunDir = (p: TimeOfDay) => { const [e, a] = PRESET[p].sun.map((d) => (d * Math.PI) / 180); return new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)); };
const C = (h: number) => new THREE.Color(h);

export class Sky {
  mat: THREE.ShaderMaterial; mesh: THREE.Mesh;
  constructor(radius = 4000) {
    this.mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { s: { value: null }, az: { value: 0 }, low: { value: C(0) }, gr: { value: C(0) }, env: { value: 0 }, sun: { value: new THREE.Vector3() }, sunC: { value: C(0) }, t: { value: 0 } },
      vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 d;uniform sampler2D s;uniform vec3 low,gr,sun,sunC;uniform float az,env,t;${SKY}
void main(){vec3 v=normalize(d);vec3 c=skyAt(s,vec3(v.x,max(v.y,.004),v.z)/length(vec3(v.x,max(v.y,.004),v.z)),az+t*.0006*(1.-env));
c=mix(low,c,smoothstep(-.005,.075,v.y));if(env>.5)c=mix(c*c*.6+c*.75,gr,smoothstep(.0,-.12,v.y));
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 24), this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = -10;
  }
  set(p: TimeOfDay, env = false) { const q = PRESET[p], u = this.mat.uniforms, d = sunDir(p); u.s.value = skyTex(p); u.az.value = Math.atan2(d.x, d.z); u.low.value = C(q.fog); u.gr.value = C(q.hemiG).multiplyScalar(p === 'night' ? 0.3 : 0.75); u.env.value = env ? 1 : 0; u.sunC.value = C(q.sunC); u.sun.value = d; }
}

/** Mặt nước: sóng pháp tuyến, phản chiếu trời giả lập, bọt ven bờ theo độ sâu. */
export function waterMaterial() {
  return new THREE.ShaderMaterial({ transparent: true, fog: true, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { t: { value: 0 }, deep: { value: C(0x1d6f7a) }, shallow: { value: C(0x6fc4b4) }, skyC: { value: C(0) }, sky: { value: null }, az: { value: 0 }, sun: { value: new THREE.Vector3(0, 1, 0) }, sunC: { value: C(0xffffff) }, light: { value: 1 }, duc: { value: 0 }, tR: { value: null }, mR: { value: new THREE.Matrix4() }, coR: { value: 0 } }]),
    vertexShader: `attribute float depth;varying float vd;varying vec3 w;uniform mat4 mR;varying vec4 vR;
#include <fog_pars_vertex>
void main(){vd=depth;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;vR=mR*p;vec4 mvPosition=viewMatrix*p;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
    fragmentShader: `uniform float t,light,duc,coR;uniform sampler2D tR;varying vec4 vR;uniform vec3 deep,shallow,skyC,sun,sunC;uniform sampler2D sky;uniform float az;varying float vd;varying vec3 w;${NOISE}${SKY}
#include <fog_pars_fragment>
float hh(vec2 p){vec2 q=p+vec2(vn(p*.21+t*.09),vn(p*.19-t*.07))*2.2;return vn(q*.33+t*vec2(.21,.14))*.5+vn(mat2(.8,-.6,.6,.8)*q*.83-t*vec2(.3,.21))*.27+vn(mat2(.6,.8,-.8,.6)*q*2.1+vec2(t*.6,-t*.42))*.14+vn(q*5.3-vec2(t*.8,t*.5))*.055;}
void main(){vec2 p=w.xz;float dist=length(cameraPosition-w);float e=.12+dist*.004;float a=hh(p),fade=1./(1.+dist*.012);
vec3 n=normalize(vec3((a-hh(p+vec2(e,0.)))/e*.32*fade,1.,(a-hh(p+vec2(0.,e)))/e*.32*fade));vec3 v=normalize(cameraPosition-w);
float f=.04+.96*pow(1.-max(dot(n,v),0.),5.);vec3 c=mix(shallow,deep,smoothstep(.1,3.2,vd))*light;vec3 r=reflect(-v,n);r.y=abs(r.y)+.015;vec3 rs=skyC.g>=0.?skyAt(sky,normalize(r),az):vec3(.1);if(coR>.5&&vR.w>0.){vec2 ru=vR.xy/vR.w+n.xz*vec2(.55,.9)*(.12+.5/(1.+dist*.06));vec4 rc=texture2D(tR,clamp(ru,.002,.998))*.6+(texture2D(tR,clamp(ru+vec2(0.,.006),.002,.998))+texture2D(tR,clamp(ru-vec2(0.,.006),.002,.998)))*.2;rs=mix(rs,rc.rgb/max(rc.a,.01),clamp(rc.a,0.,1.)*(1.-smoothstep(170.,250.,dist)));}float bong=duc*(.72+.5*vn(p*3.1)*vn(p*.7+3.));c*=1.+duc*.35*(vn(p*7.)-.5);c=mix(c,rs,clamp(f*1.02+.03,0.,1.)*clamp(1.-bong,0.,1.));
float s=max(dot(r,sun),0.);c+=sunC*(pow(s,420.)*2.6+pow(s,60.)*.1);
float fo=smoothstep(.62,.05,vd)*smoothstep(.42,.62,vn(p*1.6+t*.5)+.25*sin(vd*14.-t*1.6));c=mix(c,vec3(.96)*light,fo*.6);
gl_FragColor=vec4(c,mix(.62+.33*duc,.95+.05*duc,smoothstep(0.,1.6-duc,vd)));
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}` });
}
export function fallMaterial() {
  return new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, uniforms: { t: { value: 0 }, light: { value: 1 } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;uniform float t,light;${NOISE}
void main(){float x=u.x*14.;float n=fb(vec2(x*2.2,u.y*3.+t*1.7))*.6+vn(vec2(x*7.,u.y*7.+t*3.4))*.4;float e=smoothstep(0.,.07,u.x+(n-.5)*.09)*smoothstep(0.,.07,1.-u.x+(n-.5)*.09);
vec3 c=mix(vec3(.62,.8,.84),vec3(1.),smoothstep(.3,.68,n));gl_FragColor=vec4(c*light,e*(.5+.5*smoothstep(.25,.6,n))*smoothstep(0.,.03,u.y+.02));
#include <colorspace_fragment>
}` });
}
