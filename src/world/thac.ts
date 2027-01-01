import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Fall } from '../kit/kit.ts';
import { rng } from '../core/random.ts';

const NOISE = /* glsl */ `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}`;

/**
 * Tấm nước đổ. Toạ độ dọc theo đường rơi được bẻ theo căn bậc hai của quãng rơi, nên hoa văn chạy đều trong toạ độ đó
 * chính là nước rơi nhanh dần; mép tấm và kẽ giữa các dòng tan ra để lộ vách đá, chỗ vừa qua mép đá thì nước còn trong.
 */
export function thacMat() {
  return new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, uniforms: { t: { value: 0 }, light: { value: 1 }, nang: { value: new THREE.Color(1, 1, 1) } },
    vertexShader: 'attribute vec3 co;varying vec2 u;varying vec3 w;varying vec3 vN;void main(){u=uv;w=co;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;varying vec3 w,vN;uniform float t,light;uniform vec3 nang;${NOISE}
void main(){float x=u.x*w.x,y=(1.-u.y)*w.y,s=w.z*37.,r=sqrt(max(y,0.)*1.4+.5)*2.2,cuon=smoothstep(.25,2.2,y);
// dòng rơi không thẳng như sợi chỉ: bề ngang lệch dần theo độ cao nên tia nhập vào rồi tách ra
x+=(vn(vec2(x*.5+s,r*.34-t*.7))-.5)*.5*cuon;
// lớn: chỗ nước dày, chỗ trơ đá đứng yên theo hình mép đá; tia và cuộn: nước đang rơi.
float lon=vn(vec2(x*.42+s,3.+r*.12))*.62+vn(vec2(x*1.15+s*2.,7.+r*.2))*.38,d=(fb(vec2(x*.55+s,r*.7-t*.55))-.5)*mix(.25,1.25,cuon);
float to=fb(vec2(x*1.05+d*.7+s,r*.5-t*1.45)),tia=vn(vec2(x*5.2+d*2.2+s,r*.62-t*2.2)),tia2=vn(vec2(x*5.2+.42+d*2.2+s,r*.62-t*2.2)),min0=vn(vec2(x*15.+d*4.,r*1.3-t*4.4)),bui=vn(vec2(x*31.+d*6.,r*4.-t*9.));
float n=to*.46+tia*.27+min0*.17+bui*.1,m=min(u.x,1.-u.x)*w.x,mep=smoothstep(0.,1.1,m*.75+(fb(vec2(r*.9+s,x*.5+3.))-.62)*2.1+(lon-.5)*.9);
float day=mix(.27,.06,smoothstep(.3,.7,lon)),a=mep*smoothstep(day,day+.27,n+(lon-.5)*.34);a*=mix(.72,1.,smoothstep(.34,.56,n+(lon-.5)*.2));a*=mix(.7,1.,cuon);
float tan0=smoothstep(0.,2.4,w.y-y);a*=mix(.2,1.,tan0);
/* búi nước: từng mảng trắng rơi nhanh dần, giữa các mảng nước thưa */ float bui2=smoothstep(.3,.7,fb(vec2(x*1.5+s*3.,r*.8-t*2.1)));n+=(bui2-.5)*.13*cuon;a*=mix(1.,.86+.14*bui2,cuon);
vec3 c=mix(vec3(.36,.5,.53),vec3(.96,.99,1.),smoothstep(.27,.55,n+(lon-.5)*.15));c*=1.+(tia-tia2)*.6;c=mix(c*vec3(.7,.86,.84),c,mix(.35,1.,cuon));
gl_FragColor=vec4(c*light*mix(vec3(1.),nang,.28),clamp(a,0.,1.));
#include <colorspace_fragment>
}` });
}
const suongMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, light: { value: 1 }, nang: { value: new THREE.Color(1, 1, 1) }, k: { value: 500 } },
  vertexShader: `attribute vec4 hat;attribute vec3 ra;uniform float t,k;varying float a;varying float g;void main(){float l=fract(t*hat.z+hat.x);g=hat.x*31.;
 vec3 p=position+ra*(1.+l*4.2)*hat.w+vec3(sin(t*.5+hat.x*40.)*.7+l*1.1,l*(1.6+hat.w*3.4)-l*l*1.2,cos(t*.43+hat.x*23.)*.6);
 vec4 q=modelViewMatrix*vec4(p,1.);a=sin(l*3.1416)*smoothstep(1.2,7.,-q.z);gl_Position=projectionMatrix*q;gl_PointSize=min(900.,hat.y*(.7+l*1.5)*k/max(.5,-q.z));}`,
  fragmentShader: `varying float a,g;uniform float light;uniform vec3 nang;${NOISE}
void main(){vec2 q=gl_PointCoord-.5;float r=length(q)*2.;if(r>1.)discard;float n=vn(q*4.+g)*.6+vn(q*9.+g*2.)*.4;float e=(1.-r*r);gl_FragColor=vec4(vec3(.93,.97,1.)*light*mix(vec3(1.),nang,.3),e*e*a*.3*smoothstep(.12,.75,n+.18*e));
#include <colorspace_fragment>
}` });

export interface Thac { mat: THREE.ShaderMaterial; suong: THREE.ShaderMaterial; vat: THREE.Object3D[]; /** Chân thác chạm mặt nước: x, z. */ chan: Float32Array; dispose(): void }
/** Dựng mọi dòng nước đổ của cảnh thành một lưới, kèm hơi nước bốc lên ở chân thác. */
export function dungThac(falls: Fall[]): Thac {
  // Tổng số hạt theo cỡ thác: thác nhỏ mà vẫn đủ 900 hạt thì hơi nước chồng thành mảng trắng đục.
  const r = rng(falls.length * 71 + 5), mat = thacMat(), suong = suongMat(), tam: THREE.BufferGeometry[] = [], chan: number[] = [], P: number[] = [], H: number[] = [], R: number[] = [], v = new THREE.Vector3(), v2 = new THREE.Vector3(), tong = falls.reduce((a, f) => a + f.w * Math.min(14, f.h) ** 0.5, 0), tongHat = Math.max(40, Math.min(900, tong * 2.4));
  for (const f of falls) {
    const nu = f.tam ? Math.max(4, Math.min(28, Math.round(f.w / 0.8))) : 14, nv = f.tam ? 16 : 12, g = new THREE.PlaneGeometry(f.w, f.h, nu, nv), p = g.getAttribute('position'), dai: THREE.Vector3[] = [];
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / f.w + 0.5, t = 0.5 - p.getY(i) / f.h; if (f.tam) { const q = f.tam(u, t); p.setXYZ(i, q[0], q[1], q[2]); } else { p.setZ(i, -1.6 * (1 - t) ** 3 + t * 0.9 + 0.25 * Math.sin(p.getX(i) * 1.7)); p.setY(i, p.getY(i) + f.h / 2); }
    }
    g.applyMatrix4(f.m); g.computeVertexNormals(); const k0 = r(), co = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) co.set([f.w, f.h, k0], i * 3); g.setAttribute('co', new THREE.BufferAttribute(co, 3)); tam.push(g);
    for (let i = 0; i <= nu; i++) dai.push(new THREE.Vector3().fromBufferAttribute(p, nv * (nu + 1) + i)); if (dai[0].y < 1.2) for (let i = 0; i <= nu; i += Math.max(1, Math.round(1.6 / (f.w / nu)))) chan.push(dai[i].x, dai[i].z);
    // Hơi nước: nhiều hay ít theo bề rộng và độ cao rơi, toả ra theo hướng nước đổ.
    v2.set(0, 0, 1).transformDirection(f.m); const n = Math.max(5, Math.round(((f.w * Math.min(14, f.h) ** 0.5) / tong) * tongHat)), to = Math.min(1, 0.35 + f.h / 14);
    for (let i = 0; i < n; i++) { v.copy(dai[Math.floor(r() * dai.length)]); P.push(v.x + (r() - 0.5) * 1.5, v.y + r() * Math.min(1.6, f.h * 0.12), v.z); H.push(r(), (1.6 + r() ** 2 * 8.5) * to, 0.07 + r() * 0.16, to * (0.4 + r() * 0.6)); R.push(v2.x, 0, v2.z); }
  }
  const gop = mergeGeometries(tam); tam.forEach((g) => g.dispose()); const luoi = new THREE.Mesh(gop, mat); luoi.renderOrder = 2;
  const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); mg.setAttribute('hat', new THREE.Float32BufferAttribute(H, 4)); mg.setAttribute('ra', new THREE.Float32BufferAttribute(R, 3)); const pts = new THREE.Points(mg, suong); pts.renderOrder = 3; pts.frustumCulled = false; const c = new THREE.Vector4();
  pts.onBeforeRender = (re, _s, cam) => { re.getCurrentViewport(c); suong.uniforms.k.value = c.w * 0.5 * (cam as THREE.PerspectiveCamera).projectionMatrix.elements[5]; suong.uniformsNeedUpdate = true; };
  return { mat, suong, vat: [luoi, pts], chan: new Float32Array(chan), dispose() { gop.dispose(); mg.dispose(); mat.dispose(); suong.dispose(); } };
}
/** Độ sôi của mặt nước tại một điểm: 1 ngay chân thác, tắt dần ngoài 14 m. */
export const doSoi = (chan: Float32Array, x: number, z: number) => { let d = 1e9; for (let i = 0; i < chan.length; i += 2) d = Math.min(d, (chan[i] - x) ** 2 + (chan[i + 1] - z) ** 2); return d > 260 ? 0 : Math.exp(-d / 62); };
