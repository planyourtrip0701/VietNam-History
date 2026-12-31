import * as THREE from 'three';

/**
 * Khí trời áp vào mọi vật liệu được chiếu sáng bằng cách sửa các mảnh shader dùng chung của three:
 * sương dày ở thấp, loãng trên cao và ấm lên về phía mặt trời; bóng mây trôi trên mặt đất; mặt đường, mái ngói ướt và loang nước khi mưa.
 *
 * Tín hiệu từng khung hình đi nhờ `shadowIntensity` của đèn bóng tầm xa (đèn này không chiếu sáng nên ô đó vốn bỏ trống):
 * số không âm là giờ của mây đang trôi, số trong khoảng [-1, 0) là độ mưa. Nhờ vậy không phải gắn uniform vào từng vật liệu.
 */
export const MUA = { on: false };
const S = THREE.ShaderChunk;
const NHIEU = `
float ttH(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ttN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ttH(i),ttH(i+vec2(1.,0.)),f.x),mix(ttH(i+vec2(0.,1.)),ttH(i+vec2(1.,1.)),f.x),f.y);}
`;
/** Dev server có thể nạp module này hai lần sau khi sửa file; mảnh shader chỉ được vá một lần. */
const chuaVa = !S.lights_pars_begin.includes('float ttH');
if (chuaVa) S.lights_pars_begin += `${NHIEU}
float bongMay(vec3 vp,float t){if(t<0.)return mix(1.,.9,-t);vec2 w=(cameraPosition+(vec4(-vp,0.)*viewMatrix).xyz).xz,p=w*.0046+vec2(t*.011,t*.0045);float n=ttN(p)*.6+ttN(p*2.7+7.)*.27+ttN(p*7.1-3.)*.13;return 1.-.58*smoothstep(.5,.66,n);}
/** Gợn tròn của giọt mưa rơi xuống mặt nước đọng: trả về độ nghiêng của mặt nước. */
vec2 gonMua(vec2 p,float t){vec2 g=vec2(0.);for(int k=0;k<2;k++){vec2 q=p*(k==0?3.1:4.7)+float(k)*17.3,c=floor(q);float h=ttH(c),u=fract(t*(.9+h*.5)+h*9.);vec2 o=fract(q)-vec2(.3+.4*ttH(c+3.),.3+.4*ttH(c+8.));float d=length(o),r=u*.42;g+=o/max(d,.02)*sin((d-r)*42.)*exp(-abs(d-r)*22.)*(1.-u);}return g;}
`;
if (chuaVa) S.lights_physical_fragment = `
#if NUM_DIR_LIGHT_SHADOWS > 1 && defined( USE_SHADOWMAP ) && defined( STANDARD )
 float mua = - directionalLightShadows[ 1 ].shadowIntensity;
 if ( mua > 0. && mua <= 1. ) {
  vec3 mN = ( vec4( normal, 0. ) * viewMatrix ).xyz, mP = cameraPosition + ( vec4( - vViewPosition, 0. ) * viewMatrix ).xyz; float mS = 1.;
  // Nắng đang chiếu thẳng xuống khi mưa, nên bản đồ bóng cho biết chỗ nào có mái che.
  vec3 mQ = abs( vDirectionalShadowCoord[ 0 ].xyz - .5 );
  if ( receiveShadow && max( mQ.x, mQ.y ) < .49 ) mS = getShadow( directionalShadowMap[ 0 ], directionalLightShadows[ 0 ].shadowMapSize, 1., directionalLightShadows[ 0 ].shadowBias, 2.5, vDirectionalShadowCoord[ 0 ] );
  float mU = mua * mS * smoothstep( - .3, .7, mN.y ), mD = mU * smoothstep( .93, .985, mN.y ) * ( 1. - smoothstep( 16., 60., length( vViewPosition ) ) ) * smoothstep( .5, .62, ttN( mP.xz * .33 ) * .65 + ttN( mP.xz * 1.3 ) * .35 );
  #ifdef USE_ALPHATEST
  mD = 0.; mU *= .45;
  #endif
  #ifdef DAT
  mD *= vDong; mU *= mix( .55, 1., vDong );
  #endif
  diffuseColor.rgb *= mix( 1., .66, mU ) * mix( 1., .7, mD ); roughnessFactor = mix( mix( roughnessFactor, min( roughnessFactor, .38 ), mU ), .06, mD );
  if ( mD > .02 ) { vec2 g = gonMua( mP.xz, directionalLightShadows[ 1 ].shadowRadius - 1.4 ) * .16 * ( 1. - smoothstep( 9., 24., length( vViewPosition ) ) ); normal = normalize( mix( normal, ( viewMatrix * vec4( normalize( vec3( g.x, 1., g.y ) ), 0. ) ).xyz, mD ) ); }
 }
#endif
` + S.lights_physical_fragment;

S.fog_pars_vertex = `#ifdef USE_FOG
 varying vec3 vFogV; varying float vFogY;
#endif`;
S.fog_vertex = `#ifdef USE_FOG
 vFogV = mvPosition.xyz; vFogY = cameraPosition.y + dot( mvPosition.xyz, ( viewMatrix * vec4( 0., 1., 0., 0. ) ).xyz );
#endif`;
S.fog_pars_fragment = S.fog_pars_fragment.replace('varying float vFogDepth;', 'varying vec3 vFogV; varying float vFogY;');
S.fog_fragment = `#ifdef USE_FOG
 { float fD = length( vFogV ), fF = smoothstep( fogNear, fogFar, fD ) * mix( 1., .66, smoothstep( 18., 260., vFogY ) );
 // Phối cảnh không khí: ngoài 35 m vật đã nhạt màu rất nhẹ, nhờ vậy cảnh có lớp gần, giữa, xa thay vì trong veo tới chân trời.
 fF = max( fF, 1. - exp( - 1.7 * max( 0., fD - 35. ) / fogFar ) );
 // Hơi ẩm đọng ở thung lũng, mặt ruộng: lớp mỏng sát đất nhìn từ xa.
 fF = max( fF, .3 * smoothstep( fogNear * .8, fogNear * 5., fD ) * smoothstep( 30., - 2., vFogY ) ); vec3 fC = fogColor;
 #if defined( STANDARD ) && NUM_DIR_LIGHTS > 0
  fC += directionalLights[ 0 ].color * .05 * pow( max( dot( vFogV / fD, directionalLights[ 0 ].direction ), 0. ), 7. );
 #endif
 gl_FragColor.rgb = mix( gl_FragColor.rgb, fC, clamp( fF * vec3( .9, 1., 1.13 ), 0., 1. ) ); }
#endif`;

const HOP = new THREE.Vector3(30, 16, 30);
/** Hạt mưa quanh camera: mỗi hạt một vệt mảnh, cuộn trong một khối hộp nên số hạt không đổi dù đi đâu. */
export class MuaRoi {
  mesh: THREE.Mesh; private m: THREE.ShaderMaterial;
  constructor(n: number) {
    const g = new THREE.InstancedBufferGeometry(), a = new Float32Array(n * 4); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < a.length; i++) a[i] = r();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('hat', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, mau: { value: new THREE.Color(0.62, 0.68, 0.74) }, hop: { value: HOP } },
      vertexShader: `attribute vec4 hat;uniform float t;uniform vec3 hop;varying float a;varying vec2 q;
void main(){vec3 v=vec3(1.1,-9.5-hat.w*2.5,.5),p=hat.xyz*hop+v*t;p=mod(p-cameraPosition,hop)-hop*.5+cameraPosition;vec3 d=normalize(v),e=normalize(cross(d,p-cameraPosition));float D=distance(p,cameraPosition),w=.0022+D*.00032;
p+=d*(position.y-.5)*(.34+hat.w*.22)+e*position.x*w;q=position.xy;a=smoothstep(.8,2.4,D)*(1.-smoothstep(9.,15.,D))*(.35+.65*hat.w);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: `uniform vec3 mau;varying float a;varying vec2 q;void main(){gl_FragColor=vec4(mau,a*.3*(1.-q.x*q.x)*smoothstep(0.,.25,q.y)*smoothstep(1.,.6,q.y));
#include <colorspace_fragment>
}` });
    this.mesh = new THREE.Mesh(g, this.m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 5;
  }
  update(t: number, sang: number) { this.m.uniforms.t.value = t % 2000; (this.m.uniforms.mau.value as THREE.Color).setRGB(0.62, 0.68, 0.74).multiplyScalar(sang); }
  dispose() { this.mesh.geometry.dispose(); this.m.dispose(); }
}
