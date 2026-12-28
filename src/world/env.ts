import * as THREE from 'three';

export type TimeOfDay = 'dawn' | 'day' | 'dusk' | 'night';
interface Preset { sun: [number, number]; sunC: number; sunI: number; top: number; mid: number; low: number; fog: number; hemiS: number; hemiG: number; hemi: number; exp: number; cloud: number; env: number }
export const PRESET: Record<TimeOfDay, Preset> = {
  dawn: { sun: [14, 105], sunC: 0xffc48a, sunI: 3.0, top: 0x5a8fc4, mid: 0xf3c9a8, low: 0xffdcb0, fog: 0xecd2bd, hemiS: 0xc4d4ea, hemiG: 0x8a7256, hemi: 1.0, exp: 0.95, cloud: 0xffe4cf, env: 0.45 },
  day: { sun: [52, 38], sunC: 0xfff1d6, sunI: 3.6, top: 0x2f7fd0, mid: 0x8cc4ea, low: 0xd8ecf2, fog: 0xc6dfe8, hemiS: 0xcfe6ff, hemiG: 0x8f8a62, hemi: 1.15, exp: 0.88, cloud: 0xffffff, env: 0.5 },
  dusk: { sun: [9, -68], sunC: 0xff9450, sunI: 3.1, top: 0x39497f, mid: 0xe58a62, low: 0xffc070, fog: 0xd99a78, hemiS: 0xb7a4cc, hemiG: 0x7a5a4a, hemi: 0.95, exp: 0.98, cloud: 0xffb48c, env: 0.4 },
  night: { sun: [42, 150], sunC: 0x9db8ff, sunI: 0.75, top: 0x060b1f, mid: 0x15244a, low: 0x2a3d63, fog: 0x14203c, hemiS: 0x5670b0, hemiG: 0x28283a, hemi: 0.62, exp: 1.15, cloud: 0x2c3a5e, env: 0.16 },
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
    this.mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: C(0) }, mid: { value: C(0) }, low: { value: C(0) }, cloud: { value: C(0) }, sun: { value: new THREE.Vector3() }, sunC: { value: C(0) }, night: { value: 0 }, t: { value: 0 } },
      vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 d;uniform vec3 top,mid,low,cloud,sun,sunC;uniform float night,t;${NOISE}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(low,mid,smoothstep(0.,.22,y));c=mix(c,top,smoothstep(.12,.75,y));
float s=max(dot(v,sun),0.);c+=sunC*(pow(s,8.)*.12+pow(s,64.)*.22)*(1.-night*.7);c+=sunC*smoothstep(.9994,.9998,s)*(night>.5?1.6:7.);
if(v.y>.01){vec2 p=v.xz/(v.y+.14)*1.5+t*.004;float n=fb(p+fb(p*1.7)*.6);float k=smoothstep(.48,.86,n)*smoothstep(.01,.2,v.y);vec3 cc=mix(cloud,cloud*.8+sunC*.25,smoothstep(.55,.95,n));c=mix(c,cc,k*.85);
if(night>.5){vec2 q=v.xz/(v.y+.35)*90.;float st=step(.9965,h21(floor(q)));c+=vec3(st)*smoothstep(.5,.1,length(fract(q)-.5))*(1.-k);}}
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 20), this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = -10;
  }
  set(p: TimeOfDay) { const q = PRESET[p], u = this.mat.uniforms; u.top.value = C(q.top); u.mid.value = C(q.mid); u.low.value = C(q.low); u.cloud.value = C(q.cloud); u.sunC.value = C(q.sunC); u.sun.value = sunDir(p); u.night.value = p === 'night' ? 1 : 0; }
}

/** Mặt nước: sóng pháp tuyến, phản chiếu trời giả lập, bọt ven bờ theo độ sâu. */
export function waterMaterial() {
  return new THREE.ShaderMaterial({ transparent: true, fog: true, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { t: { value: 0 }, deep: { value: C(0x1d6f7a) }, shallow: { value: C(0x6fc4b4) }, skyC: { value: C(0) }, sun: { value: new THREE.Vector3(0, 1, 0) }, sunC: { value: C(0xffffff) }, light: { value: 1 } }]),
    vertexShader: `attribute float depth;varying float vd;varying vec3 w;
#include <fog_pars_vertex>
void main(){vd=depth;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;vec4 mvPosition=viewMatrix*p;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
    fragmentShader: `uniform float t,light;uniform vec3 deep,shallow,skyC,sun,sunC;varying float vd;varying vec3 w;${NOISE}
#include <fog_pars_fragment>
float hh(vec2 p){return vn(p*.35+t*.25)*.6+vn(p*.9-t*.35)*.28+vn(p*2.3+vec2(t*.6,-t*.4))*.12;}
void main(){vec2 p=w.xz;float dist=length(cameraPosition-w);float e=.12+dist*.004;float a=hh(p),fade=1./(1.+dist*.012);
vec3 n=normalize(vec3((a-hh(p+vec2(e,0.)))/e*.32*fade,1.,(a-hh(p+vec2(0.,e)))/e*.32*fade));vec3 v=normalize(cameraPosition-w);
float f=.04+.96*pow(1.-max(dot(n,v),0.),5.);vec3 c=mix(shallow,deep,smoothstep(.1,3.2,vd))*light;c=mix(c,skyC,clamp(f*.9+.12,0.,1.));
vec3 r=reflect(-v,n);float s=max(dot(r,sun),0.);c+=sunC*(pow(s,220.)*2.2+pow(s,24.)*.12);
float fo=smoothstep(.62,.05,vd)*smoothstep(.42,.62,vn(p*1.6+t*.5)+.25*sin(vd*14.-t*1.6));c=mix(c,vec3(.96)*light,fo*.6);
gl_FragColor=vec4(c,mix(.62,.95,smoothstep(0.,1.6,vd)));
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
