import * as THREE from 'three';
import { canvasTex } from './textures.ts';
import { NOISE2 } from './pbr.ts';
import { MOTION, body, sample, type BodyId, type Clip } from './people.ts';

export interface Outfit {
  id: string; name: string; note: string; region: string; f: boolean;
  body?: BodyId; hair?: string; npc?: boolean; style: 'modern' | 'aodai' | 'baba' | 'tuthan' | 'skirt' | 'nguthan' | 'loin' | 'cham' | 'monk' | 'soldier' | 'court';
  top: number; bottom: number; trim: number; hat: 'non' | 'khandong' | 'khanran' | 'quaithao' | 'hmong' | 'dao' | 'band' | 'cham' | 'taibeo' | 'royal' | 'shaved' | 'cap' | 'none'; pattern?: 'gam' | 'hoa' | 'ke' | 'thocam'; skin?: number; prop?: 'quat' | 'gui' | 'sen' | 'choi';
}
/** Trang phục dựng phỏng theo nét đặc trưng, đã giản lược để dễ nhận ra ở kích thước nhỏ. */
export const OUTFITS: Outfit[] = [
  { id: 'aodai', name: 'Áo dài trắng, nón lá', note: 'Áo dài nữ sinh với hai tà buông và chiếc nón lá quen thuộc.', region: 'Cả nước', f: true, style: 'aodai', top: 0xfbf8f2, bottom: 0xf4f0e8, trim: 0xf0e6d8, hat: 'non' },
  { id: 'aodaido', name: 'Áo dài gấm đỏ, khăn đóng', note: 'Áo gấm và khăn vành thường gặp trong lễ cưới, ngày Tết.', region: 'Cả nước', f: true, style: 'aodai', top: 0xc2261d, bottom: 0xf3ead8, trim: 0xf0bf3c, hat: 'khandong', pattern: 'gam', prop: 'sen' },
  { id: 'nguthan', name: 'Áo ngũ thân nam', note: 'Áo ngũ thân cổ đứng cài khuy bên phải, quần trắng, khăn đóng.', region: 'Bắc Bộ, Trung Bộ', f: false, style: 'nguthan', top: 0x1f3f78, bottom: 0xf4efe4, trim: 0xe8c878, hat: 'khandong', pattern: 'gam', prop: 'quat' },
  { id: 'baba', name: 'Áo bà ba, khăn rằn', note: 'Trang phục gọn nhẹ của cư dân miền sông nước.', region: 'Nam Bộ', f: true, style: 'baba', top: 0x7a3f8f, bottom: 0x1f1c20, trim: 0x5f2f72, hat: 'khanran', pattern: 'hoa' },
  { id: 'babanam', name: 'Áo bà ba nam', note: 'Áo bà ba nâu cài khuy giữa, khăn rằn quấn cổ, nón lá.', region: 'Nam Bộ', f: false, style: 'baba', top: 0x6d4a33, bottom: 0x2a2420, trim: 0x54382a, hat: 'non' },
  { id: 'tuthan', name: 'Áo tứ thân, nón quai thao', note: 'Áo tứ thân, yếm đào và nón ba tầm của liền chị Quan họ.', region: 'Kinh Bắc', f: true, style: 'tuthan', top: 0x6b3a26, bottom: 0x241c22, trim: 0xe2574c, hat: 'quaithao' },
  { id: 'hmong', name: "Váy xoè H'Mông", note: 'Váy lanh xếp ly, thắt lưng thêu và vòng bạc.', region: 'Tây Bắc, Hà Giang', f: true, style: 'skirt', top: 0x23305c, bottom: 0xc7325a, trim: 0xf2c33d, hat: 'hmong', pattern: 'thocam', prop: 'gui' },
  { id: 'dao', name: 'Áo Dao đỏ', note: 'Áo chàm thêu hoa văn, khăn đỏ lớn và bông len đỏ.', region: 'Đông Bắc, Tây Bắc', f: true, style: 'skirt', top: 0x1c2240, bottom: 0x20264a, trim: 0xd8262c, hat: 'dao', pattern: 'thocam' },
  { id: 'thai', name: 'Áo cóm Thái', note: 'Áo cóm hàng cúc bướm bạc, váy đen dài.', region: 'Tây Bắc', f: true, style: 'skirt', top: 0xf1e9ee, bottom: 0x1c1a24, trim: 0xdfe4ea, hat: 'taibeo' },
  { id: 'taynguyen', name: 'Trang phục Tây Nguyên', note: 'Áo dệt thổ cẩm đen đỏ và dải băng đầu.', region: 'Tây Nguyên', f: false, style: 'loin', top: 0x1d1a1c, bottom: 0x23191a, trim: 0xd0342c, hat: 'band', pattern: 'thocam', skin: 0xb77a50 },
  { id: 'ede', name: 'Váy áo Ê Đê', note: 'Áo chui đầu và váy quấn hoa văn thổ cẩm.', region: 'Tây Nguyên', f: true, style: 'skirt', top: 0x1d1a22, bottom: 0x2a1a22, trim: 0xe03c2e, hat: 'band', pattern: 'thocam', skin: 0xbd8258, prop: 'gui' },
  { id: 'cham', name: 'Áo dài Chăm', note: 'Áo dài chui đầu may liền thân, thắt lưng chéo và khăn trùm.', region: 'Nam Trung Bộ', f: true, style: 'cham', top: 0x2f8f6a, bottom: 0xf4efe4, trim: 0xe8b040, hat: 'cham', skin: 0xc68a5e },
  { id: 'khmer', name: 'Trang phục Khmer', note: 'Áo ôm và váy sampot ánh kim trong lễ hội.', region: 'Nam Bộ', f: true, style: 'skirt', top: 0xd88a28, bottom: 0x8a2a5e, trim: 0xf5d060, hat: 'band', pattern: 'gam', skin: 0xc28a60 },
  { id: 'court', name: 'Lễ phục cung đình', note: 'Phỏng theo áo mệnh phụ và khăn vành dây triều Nguyễn.', region: 'Huế', f: true, style: 'court', top: 0xe8b82c, bottom: 0xf6efe0, trim: 0xc8321f, hat: 'royal', pattern: 'gam', prop: 'quat' },
  { id: 'soldier', name: 'Bộ đội mũ tai bèo', note: 'Quân phục xanh và mũ tai bèo thời kháng chiến chống Mỹ.', region: 'Cả nước', f: false, style: 'soldier', top: 0x5c6b3c, bottom: 0x566438, trim: 0x474f2e, hat: 'taibeo' },
  { id: 'monk', name: 'Áo lam', note: 'Áo lam giản dị của người tu tại gia và phật tử.', region: 'Chùa', f: false, style: 'monk', top: 0x8c8f92, bottom: 0x85888b, trim: 0x707376, hat: 'shaved' },
  // Người đi lại trong cảnh, mặc đồ thường ngày.
  { id: 'kh1', name: 'Du khách nữ', note: '', region: '', npc: true, f: true, style: 'modern', top: 0xe9e4da, bottom: 0x3d526e, trim: 0xe9e4da, hat: 'none' },
  { id: 'kh2', name: 'Du khách nam', note: '', region: '', npc: true, f: false, style: 'modern', top: 0x4f6b7a, bottom: 0x3a3a3c, trim: 0x4f6b7a, hat: 'none' },
  { id: 'kh3', name: 'Du khách nữ', note: '', region: '', npc: true, f: true, style: 'modern', top: 0xc65b4e, bottom: 0x24262c, trim: 0xc65b4e, hat: 'none', hair: 'ponytail01' },
  { id: 'kh4', name: 'Du khách nam', note: '', region: '', npc: true, f: false, style: 'modern', top: 0xf0f0ec, bottom: 0x5b6f86, trim: 0xf0f0ec, hat: 'cap' },
  { id: 'ong', name: 'Ông cụ', note: '', region: '', npc: true, f: false, body: 'ong', style: 'baba', top: 0xe6e0d2, bottom: 0xd8d2c4, trim: 0xcfc7b6, hat: 'none', skin: 0xf0d8c4 },
  { id: 'ba', name: 'Bà cụ', note: '', region: '', npc: true, f: true, body: 'ba', style: 'baba', top: 0x5b3a30, bottom: 0x1d1a1b, trim: 0x4a2e26, hat: 'khanran' },
  { id: 'be', name: 'Em nhỏ', note: '', region: '', npc: true, f: true, body: 'be', style: 'modern', top: 0xf6f4ee, bottom: 0x2b3d6b, trim: 0xd8342c, hat: 'none' },
  { id: 'nongdan', name: 'Bác nông dân', note: '', region: '', npc: true, f: false, style: 'baba', top: 0x4d4238, bottom: 0x2c2824, trim: 0x3f362d, hat: 'non', skin: 0xdcb08c },
  { id: 'nongdannu', name: 'Cô nông dân', note: '', region: '', npc: true, f: true, style: 'baba', top: 0x9c6f86, bottom: 0x1e1b1e, trim: 0x7a5468, hat: 'non' },
  { id: 'sukhmer', name: 'Sư Nam tông Khmer', note: 'Áo cà sa vàng cam của sư sãi Nam tông.', region: '', npc: true, f: false, style: 'monk', top: 0xd8841e, bottom: 0xc87418, trim: 0xb0600f, hat: 'shaved' },
  { id: 'quet', name: 'Người quét sân', note: '', region: '', npc: true, f: false, body: 'ong', style: 'monk', top: 0x8d7a62, bottom: 0x85735c, trim: 0x75644e, hat: 'shaved', prop: 'choi' },
];
export const outfitById = (id: string) => OUTFITS.find((o) => o.id === id) ?? OUTFITS[0];

const pat = (kind: string) => canvasTex('pat-' + kind, 256, (c, s, r) => {
  c.fillStyle = '#e6e6e6'; c.fillRect(0, 0, s, s);
  if (kind === 'gam') for (const [x, y] of [[64, 64], [192, 192], [192, 64], [64, 192]]) { c.strokeStyle = '#fff'; c.lineWidth = 5; const big = (x + y) % 256 === 128; c.beginPath(); c.arc(x, y, big ? 34 : 14, 0, 7); c.stroke(); if (big) { c.beginPath(); c.arc(x, y, 18, 0.6, 5); c.stroke(); for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(x + Math.cos(i * 0.785) * 44, y + Math.sin(i * 0.785) * 44, 5, 0, 7); c.stroke(); } } }
  else if (kind === 'hoa') for (let i = 0; i < 26; i++) { const x = r() * s, y = r() * s; c.fillStyle = i % 3 ? '#fff' : '#ffd9ec'; for (let j = 0; j < 5; j++) { c.beginPath(); c.arc(x + Math.cos(j * 1.257) * 7, y + Math.sin(j * 1.257) * 7, 5, 0, 7); c.fill(); } }
  else if (kind === 'thocam') { const cs = ['#ffffff', '#ffe14d', '#ff5a4a', '#6fd0ff', '#ffffff']; for (let j = 0; j < 8; j += 2) for (let i = 0; i < 16; i++) { c.fillStyle = cs[(i + j) % 5]; c.beginPath(); c.moveTo(i * 16, j * 32 + 16); c.lineTo(i * 16 + 8, j * 32 + 3); c.lineTo(i * 16 + 16, j * 32 + 16); c.lineTo(i * 16 + 8, j * 32 + 29); c.fill(); } for (let j = 1; j < 8; j += 2) { c.fillStyle = cs[j % 5]; c.fillRect(0, j * 32 + 12, s, 5); } }
  else { c.fillStyle = '#555'; for (let i = 0; i < 8; i++) { c.globalAlpha = 0.55; c.fillRect(i * 32, 0, 15, s); c.fillRect(0, i * 32, s, 15); } c.globalAlpha = 1; }
});
const M = (color: number, o: { rough?: number; metal?: number; map?: THREE.Texture | null; side?: THREE.Side } = {}) => new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.72, metalness: o.metal ?? 0, map: o.map ?? null, side: o.side ?? THREE.FrontSide });
const lathe = (p: [number, number][], seg = 22, sz = 1) => { const g = new THREE.LatheGeometry(p.map((q) => new THREE.Vector2(...q)), seg); g.scale(1, 1, sz); return g; };

export type Act = 'idle' | 'wave' | 'sit' | 'talk' | 'sweep' | 'bow' | 'walk';
/** Mảnh lưới của từng kiểu trang phục: áo, quần hoặc váy, tà, phần da lộ ra. */
const PIECES: Record<Outfit['style'], { top: string; low: string[]; flap?: string; skin: string[] }> = {
  aodai: { top: 'ao_om', low: ['quan_rong'], flap: 'ta_dai', skin: [] }, nguthan: { top: 'ao_rong', low: ['quan_rong'], flap: 'ta_lung', skin: [] }, baba: { top: 'ao_rong', low: ['quan_rong'], skin: [] },
  tuthan: { top: 'ao_rong', low: ['vay_dai'], flap: 'ta_mo', skin: [] }, skirt: { top: 'ao_ngan', low: ['vay_dai'], skin: ['legs'] }, loin: { top: 'ao_coc', low: ['quan_dui'], skin: ['arms', 'legs'] }, cham: { top: 'ao_ngan', low: ['vay_dai'], skin: [] },
  monk: { top: 'ao_rong', low: ['quan_thuong'], flap: 'ta_lung', skin: [] }, soldier: { top: 'ao_rong', low: ['quan_thuong'], skin: [] }, court: { top: 'ao_rong', low: ['quan_rong'], flap: 'ta_dai', skin: [] }, modern: { top: 'ao_coc', low: ['quan_thuong'], skin: ['arms'] },
};
const mats = new Map<string, THREE.Material>(); const once = (k: string, f: () => THREE.Material) => { let m = mats.get(k); if (!m) { m = f(); mats.set(k, m); } return m; };
/** Vải: hoa văn theo mét, viền cổ, thắt lưng và hàng khuy vẽ thẳng trong shader theo toạ độ trên người. */
function cloth(o: Outfit, color: number, isTop: boolean, waist: number, neck: number) {
  return once(`c${o.id}${isTop}`, () => {
    const pt = o.pattern && (isTop || o.style === 'skirt') && o.pattern !== 'thocam' ? pat(o.pattern) : null, silk = ['aodai', 'court', 'nguthan'].includes(o.style) || o.id === 'khmer';
    const m = new THREE.MeshStandardMaterial({ color, roughness: silk ? 0.52 : 0.86, side: THREE.DoubleSide, map: pt, normalMap: weave(), normalScale: new THREE.Vector2(0.38, 0.38) }); if (pt) pt.repeat.set(1, 1);
    const belt = ['skirt', 'cham', 'court', 'tuthan', 'loin', 'soldier'].includes(o.style) ? 0.028 : 0, tc = pat('thocam').clone(); tc.repeat.set(1, 1); const band = o.pattern === 'thocam', btn = ['baba', 'soldier', 'modern'].includes(o.style) && o.id !== 'kh1' && o.id !== 'kh3' && o.id !== 'be' ? 1 : o.id === 'thai' ? 2 : 0;
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uTrim: { value: new THREE.Color(o.style === 'soldier' ? 0x3c2f20 : o.trim) }, uY: { value: new THREE.Vector3(waist, neck, belt) }, uBand: { value: band ? tc : null }, uPush: { value: !isTop && PIECES[o.style].flap ? 0.055 : 0 }, uM: { value: new THREE.Vector4(isTop ? 1 : 0, band ? 1 : 0, btn, o.style === 'tuthan' ? 1 : 0) } });
      /* Quần lùi vào sau tà áo vài cm theo hướng nhìn để không bị lộ qua vải khi bước. */ s.vertexShader = 'varying vec3 vR;uniform float uPush;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=position;').replace('#include <project_vertex>', '#include <project_vertex>\n{vec4 q=mvPosition;q.xyz*=1.+uPush/max(.5,length(q.xyz));q=projectionMatrix*q;gl_Position.z=q.z/q.w*gl_Position.w;}');
      s.fragmentShader = `varying vec3 vR;uniform vec3 uTrim;uniform vec3 uY;uniform sampler2D uBand;uniform vec4 uM;\n` + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        float ax=abs(vR.x); bool torso=ax<.17;
        if(uM.x>.5){
          if(uM.w>.5&&torso&&vR.z>.0&&ax<.052+.1*max(0.,vR.y-uY.y+.12)&&vR.y>uY.x) diffuseColor.rgb=uTrim;
          if(uM.y>.5){ if(torso&&vR.y>uY.y-.19&&vR.y<uY.y-.10){diffuseColor.rgb=texture2D(uBand,vec2(atan(vR.x,vR.z)*1.3,(vR.y-uY.y)*4.)).rgb*mix(uTrim,vec3(1.),.35);} if(ax>.42&&ax<.47){diffuseColor.rgb=texture2D(uBand,vec2(vR.z*6.,vR.x*5.)).rgb*uTrim;} }
          if(torso&&vR.y>uY.y+.006) diffuseColor.rgb=mix(diffuseColor.rgb,uTrim,.55);
          if(uM.z>.5&&vR.z>0.&&vR.y>uY.x-.1&&vR.y<uY.y-.02){ float k=fract((vR.y-uY.x)/.072)-.5; float r=length(vec2(ax,k*.072)); if(r<(uM.z>1.5?.013:.0062)) diffuseColor.rgb=uM.z>1.5?vec3(.86):diffuseColor.rgb*.45; else if(ax<.0022) diffuseColor.rgb*=.62; }
        } else if(uM.y>.5){ float h=fract(vR.y*3.2); if(h<.34) diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(uBand,vec2(atan(vR.x,vR.z)*2.,h*1.5)).rgb*uTrim,.85); }
        if(uY.z>0.&&ax<.2&&abs(vR.y-uY.x)<uY.z) diffuseColor.rgb=uTrim;`);
    };
    m.customProgramCacheKey = () => 'vai'; return m;
  });
}
/** Nếp vải: nhiễu kéo dọc cộng sợi dệt mịn, đổi sang bản đồ pháp tuyến. */
const weave = () => canvasTex('vai', 512, (c, s, r) => {
  const N = 64, g = new Float32Array(N * N).map(() => r()), at = (x: number, y: number, fx: number, fy: number) => { const u = x * fx, v = y * fy, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, w = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b), G = (p: number, k: number) => g[((k % fy) * N + (p % fx)) % (N * N)]; return (G(i, j) * (1 - w) + G(i + 1, j) * w) * (1 - q) + (G(i, j + 1) * (1 - w) + G(i + 1, j + 1) * w) * q; };
  const h = new Float32Array(s * s); for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const u = x / s, v = y / s; h[y * s + x] = at(u, v, 10, 3) * 9 + at(u, v, 24, 9) * 3 + ((x >> 1) + (y >> 1)) % 2 * 0.12; }
  const im = c.createImageData(s, s); for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const dx = h[y * s + ((x + 1) % s)] - h[y * s + ((x + s - 1) % s)], dy = h[((y + 1) % s) * s + x] - h[((y + s - 1) % s) * s + x], l = 1 / Math.hypot(dx * 1.6, dy * 1.6, 1), i = (y * s + x) * 4; im.data[i] = 128 - dx * 1.6 * l * 127; im.data[i + 1] = 128 + dy * 1.6 * l * 127; im.data[i + 2] = 128 + l * 127; im.data[i + 3] = 255; } c.putImageData(im, 0, 0);
}, false);

/** Lỗ chân lông và vân da rất nhỏ, chỉ hiện khi đứng sát. */
const lanDa = (m: THREE.MeshStandardMaterial) => { m.onBeforeCompile = (s) => { s.vertexShader = 'varying vec3 vR;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=position;'); s.fragmentShader = `varying vec3 vR;${NOISE2}\n` + s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
 {vec2 q=vec2(vR.x+vR.z*.7,vR.y+vR.z*.6)*620.;float t=1.-smoothstep(.4,1.3,fwidth(q.y));if(t>.01){float lg=ns(q)*.6+ns(q*.37+3.)*.4;vec3 gx=dFdx(vViewPosition),gy=dFdy(vViewPosition),g1=cross(gy,normal),g2=cross(normal,gx);float gD=dot(gx,g1);normal=normalize(abs(gD)*normal-sign(gD)*(dFdx(lg)*g1+dFdy(lg)*g2)*.00035*t);}}`); }; m.customProgramCacheKey = () => 'da'; return m; };
const Q = new THREE.Quaternion(), TQ = new THREE.Quaternion(), V = new THREE.Vector3(), V2 = new THREE.Vector3();
export class Character {
  root = new THREE.Group(); outfit: Outfit; bones: THREE.Bone[] = []; h: number;
  private near = new THREE.Group(); private far = new THREE.Group(); private phase = 0; private amp = 0; private runK = 0; private airK = 0; private seed = Math.random() * 20; private act: Act = 'idle'; private actK = 0; private actT = 0; private idle: Clip; private own: THREE.BufferGeometry[] = [];
  private qa = new Float32Array(88); private qb = new Float32Array(88); private pa = new Float32Array(3); private pb = new Float32Array(3);

  constructor(outfit: Outfit) {
    this.outfit = outfit; const o = outfit, b = body(o.body ?? (o.f ? 'nu' : 'nam')), J = b.joints, pc = PIECES[o.style]; this.h = b.meta.h; this.idle = Math.random() < 0.5 && !o.npc ? MOTION.clips.idle : MOTION.clips.idle2;
    for (const j of J) { const q = new THREE.Bone(), p = j.p >= 0 ? J[j.p].x : [0, 0, 0]; q.position.set(j.x[0] - p[0], j.x[1] - p[1], j.x[2] - p[2]); if (j.p >= 0) this.bones[j.p].add(q); this.bones.push(q); }
    const inv = J.map((j) => new THREE.Matrix4().makeTranslation(-j.x[0], -j.x[1], -j.x[2])), sk = new THREE.Skeleton(this.bones, inv), neck = J[4].x[1], w = b.meta.waist; this.root.add(this.bones[0], this.near, this.far);
    const hair = o.hat === 'shaved' ? null : (o.hair ?? { nu: ['aodai', 'cham', 'khmer', 'kh1'].includes(o.id) ? 'long01' : 'ponytail01', nam: 'short02', ba: 'ponytail01', ong: 'short04', be: 'ponytail01' }[o.body ?? (o.f ? 'nu' : 'nam')]!);
    const mesh = (parts: string[], m: THREE.Material, shadow = true) => { for (const lod of [0, 1] as const) { const q = new THREE.SkinnedMesh(b.geo(parts, lod), m); q.castShadow = shadow; q.receiveShadow = true; q.frustumCulled = false; q.bind(sk, new THREE.Matrix4()); (lod ? this.far : this.near).add(q); } };
    const pantsOut = o.id === 'dao' || o.id === 'hmong', low = o.id === 'hmong' ? ['vay_ngan'] : o.id === 'dao' ? ['quan_thuong'] : pc.low, flap = o.id === 'dao' ? 'ta_lung' : pc.flap;
    mesh(['head', 'hands', 'feet', ...(o.id === 'hmong' ? [] : pc.skin)], once(`s${b.meta.skin}${o.skin ?? 0}`, () => { const c = new THREE.Color(o.skin ?? 0xffffff); if (o.body === 'ong' || o.body === 'ba') c.setRGB(1.25, 1.22, 1.24); else if (o.skin) c.lerp(new THREE.Color(1, 1, 1), 0.35); else c.set(0xfff0e0); return lanDa(new THREE.MeshStandardMaterial({ map: b.tex(b.meta.skin + '.jpg'), color: c, roughness: 0.56 })); }));
    mesh([pc.top, ...(flap ? [flap] : [])], cloth(o, o.top, true, w, neck)); mesh(low, cloth(o, o.bottom, false, w, neck)); if (o.id === 'hmong') mesh(['quan_thuong'], once('xacap', () => M(0x1c1f33, { rough: 0.9 })));
    void pantsOut;
    const alpha = (file: string, color: number, t = 0.35) => once(`a${file}${color}`, () => new THREE.MeshStandardMaterial({ map: b.tex(file), color, alphaTest: t, side: THREE.DoubleSide, roughness: 0.5, alphaToCoverage: true }));
    const grey = o.body === 'ba' || o.body === 'ong'; mesh(['eyes'], once('eye', () => new THREE.MeshStandardMaterial({ map: b.tex('eye.webp'), roughness: 0.12 })), false); mesh(['brow'], alpha('brow.webp', grey ? 0x9a9088 : 0x4a3a32, 0.3), false); mesh(['lash'], alpha('lash.webp', 0x2a201c, 0.3), false); if (hair) mesh(['hair_' + hair], alpha(`hair_${hair}.webp`, grey ? 0xe8e4de : 0x3b2f2b));
    // dép: phần dưới bàn chân sậm màu
    const add = (p: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = true; p.add(q); this.own.push(g); return q; };
    for (const i of [17, 21]) { const f = this.bones[i - 1], L = J[i - 1].x, B = J[i].x, g = new THREE.CapsuleGeometry(0.042, 0.17, 4, 12); g.scale(1, 1, 0.24).rotateX(Math.PI / 2); add(f, g, once('dep' + (o.style === 'soldier' || o.style === 'modern'), () => M(o.style === 'soldier' || o.style === 'modern' ? 0x26241f : 0x5a3a26, { rough: 0.8 })), (B[0] - L[0]) * 0.6, -L[1] + 0.004, (B[2] - L[2]) * 0.55); }
    const trim = M(o.trim, { rough: 0.6 }), H = new THREE.Group(), hb = this.bones[5], hr = (b.meta.headR[0] + 0.012) / 0.128; H.position.set(0, b.meta.headTop - (o.hat === 'khanran' ? 0.118 : 0.098) * (this.h / 1.6) - J[5].x[1], b.meta.headC[0] - J[5].x[2] - 0.004); H.scale.set(hr, hr, hr * (b.meta.headR[1] / b.meta.headR[0]) * 0.93); hb.add(H); this.hat(o, H, add, trim, o.pattern ? pat(o.pattern) : null);
    if (o.hat === 'cap') { add(H, new THREE.SphereGeometry(0.15, 22, 12, 0, 6.283, 0, 1.35), M(0x2f4a68), 0, 0.035, -0.008); const v = add(H, new THREE.CylinderGeometry(0.13, 0.13, 0.008, 22, 1, false, -1.1, 2.2), M(0x2f4a68), 0, 0.065, 0.075); v.rotation.x = 0.12; v.scale.z = 1.1; }
    if (['hmong', 'thai', 'dao', 'court'].includes(o.id)) { const n = add(this.bones[3], new THREE.TorusGeometry(0.075, 0.0055, 6, 28), M(o.id === 'court' ? 0xf0bf3c : 0xdfe4ea, { metal: 0.85, rough: 0.25 }), 0, neck - J[3].x[1] - 0.012, 0.03); n.rotation.x = 1.15; }
    const R = this.bones[13], hp = 0.085;
    if (o.prop === 'quat') { const f = add(R, new THREE.CircleGeometry(0.2, 18, 0.35, 2.45), M(o.id === 'court' ? 0xf7e9c0 : 0xf3e4c4, { side: THREE.DoubleSide }), -hp * 0.5, -hp, 0.02); f.rotation.set(0.3, 0, 3.6); }
    if (o.prop === 'sen') { const g = new THREE.Group(); g.position.set(-hp * 0.5, -hp + 0.03, 0.03); R.add(g); add(g, new THREE.CylinderGeometry(0.004, 0.005, 0.3, 6), M(0x4f7a3c), 0, -0.05, 0); for (let i = 0; i < 11; i++) { const p = add(g, new THREE.SphereGeometry(0.02, 8, 8), M(i % 2 ? 0xf28db0 : 0xf7b6cc), Math.cos(i * 1.15) * (i < 5 ? 0.012 : 0.026), 0.12, Math.sin(i * 1.15) * (i < 5 ? 0.012 : 0.026)); p.scale.set(0.7, 2, 0.5); p.rotation.set(Math.sin(i * 1.15) * 0.35, 0, -Math.cos(i * 1.15) * 0.35); } }
    if (o.prop === 'choi') { const g = new THREE.Group(); g.position.set(-hp * 0.4, -hp, 0.02); g.rotation.set(-0.5, 0, 0.5); R.add(g); add(g, new THREE.CylinderGeometry(0.012, 0.014, 1.25, 8), M(0xa9875a), 0, -0.05, 0); add(g, new THREE.ConeGeometry(0.16, 0.5, 14, 1, true), M(0x8a6b3c, { side: THREE.DoubleSide, rough: 1 }), 0, -0.86, 0); }
    if (o.prop === 'gui') { const g = add(this.bones[3], new THREE.CylinderGeometry(0.15, 0.1, 0.4, 18, 1, true), M(0xb48a4c, { side: THREE.DoubleSide, map: canvasTex('gui', 128, (c, s) => { c.fillStyle = '#ddd'; c.fillRect(0, 0, s, s); for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { c.fillStyle = (i + j) % 2 ? '#fff' : '#999'; c.fillRect(i * 8, j * 8, 7, 7); } }) }), 0, 0.03, -0.25); g.rotation.x = -0.06; }
    this.far.visible = false; this.update(0, 0);
  }
  private hat(o: Outfit, H: THREE.Group, add: (p: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x?: number, y?: number, z?: number) => THREE.Mesh, trim: THREE.Material, tex: THREE.Texture | null) {
    const straw = M(0xeadcae, { side: THREE.DoubleSide, map: canvasTex('non', 256, (c, s) => { c.fillStyle = '#f2f2f2'; c.fillRect(0, 0, s, s); c.strokeStyle = 'rgba(120,100,60,.45)'; for (let i = 0; i < 16; i++) { c.lineWidth = 2; c.beginPath(); c.moveTo(0, i * 16); c.lineTo(s, i * 16); c.stroke(); } c.strokeStyle = 'rgba(150,130,90,.25)'; for (let i = 0; i < 64; i++) { c.lineWidth = 1; c.beginPath(); c.moveTo(i * 4, 0); c.lineTo(i * 4, s); c.stroke(); } }) });
    if (o.hat === 'non') { const n = add(H, lathe([[0.285, 0.055], [0.2, 0.135], [0.1, 0.228], [0.004, 0.3]], 36), straw); n.rotation.x = -0.09; for (const s of [-1, 1]) { const b = add(H, new THREE.CylinderGeometry(0.005, 0.005, 0.24, 5), M(0xe58aa0), s * 0.115, -0.03, 0.035); b.rotation.z = s * 0.28; } }
    if (o.hat === 'quaithao') { add(H, lathe([[0.3, 0.12], [0.31, 0.17], [0.27, 0.19], [0.002, 0.2]], 40), straw); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) add(H, new THREE.CylinderGeometry(0.004, 0.006, 0.42, 5), M(0x2a1c18), s * (0.2 + i * 0.012), -0.06, 0.01 * i); }
    if (o.hat === 'khandong' || o.hat === 'royal') { const n = o.hat === 'royal' ? 5 : 3; for (let i = 0; i < n; i++) { const t = add(H, new THREE.TorusGeometry(0.133 + i * (o.hat === 'royal' ? 0.024 : 0.006), 0.021, 10, 32), o.hat === 'royal' ? M(i % 2 ? 0xd8a024 : 0xf0c440, { rough: 0.5 }) : M(o.f ? 0xc2261d : 0x16161c), 0, 0.056 + i * 0.026, -0.01); t.rotation.x = Math.PI / 2 - 0.16; } }
    if (o.hat === 'khanran') { const k = pat('ke').clone(); k.repeat.set(4, 2); const s = add(H, new THREE.SphereGeometry(0.153, 22, 12, 0, 6.283, 0, 1.25), M(0xffffff, { map: k }), 0, 0.03, -0.014); s.rotation.x = -0.32; add(H, new THREE.SphereGeometry(0.035, 10, 8), M(0xffffff, { map: k }), 0, 0.02, -0.16); }
    if (o.hat === 'hmong') { const t2 = tex!.clone(); t2.repeat.set(3, 0.3); add(H, new THREE.CylinderGeometry(0.17, 0.148, 0.11, 28), M(0xffffff, { map: t2 }), 0, 0.12, -0.01); add(H, new THREE.CylinderGeometry(0.1, 0.17, 0.03, 28), M(0x23305c), 0, 0.185, -0.01); for (let i = 0; i < 12; i++) add(H, new THREE.SphereGeometry(0.011, 6, 5), M(0xe8ecf0, { metal: 0.8, rough: 0.3 }), Math.cos(i * 0.524) * 0.152, 0.055, Math.sin(i * 0.524) * 0.152 - 0.01); }
    if (o.hat === 'dao') { add(H, lathe([[0.146, 0.035], [0.185, 0.09], [0.18, 0.16], [0.09, 0.215], [0, 0.22]], 26), trim); for (const s of [-1, 1]) add(H, new THREE.SphereGeometry(0.032, 10, 8), M(0xf2c33d), s * 0.165, 0.06, 0.04); }
    if (o.hat === 'band') { const t = add(H, new THREE.TorusGeometry(0.139, 0.0135, 8, 30), trim, 0, 0.066, -0.004); t.rotation.x = Math.PI / 2 - 0.12; if (o.id === 'taynguyen') for (const s of [-0.5, 0, 0.5]) { const p = add(H, new THREE.ConeGeometry(0.014, 0.17, 5), M(s ? 0xf2ead8 : 0xd0342c), s * 0.06, 0.19, -0.13); p.rotation.set(-0.35, 0, -s * 0.5); } if (o.id === 'khmer') add(H, new THREE.ConeGeometry(0.035, 0.11, 8), M(0xf5d060, { metal: 0.7, rough: 0.3 }), 0, 0.16, 0.05); }
    if (o.hat === 'cham') { const v = add(H, new THREE.SphereGeometry(0.158, 22, 16, 0, 6.283, 0, 1.5), M(0xf4ead8, { side: THREE.DoubleSide }), 0, 0.022, -0.018); v.rotation.x = -0.5; const d = add(H, new THREE.CapsuleGeometry(0.1, 0.22, 6, 14), M(0xf4ead8), 0, -0.13, -0.1); d.scale.set(1.15, 1, 0.45); }
    if (o.hat === 'taibeo') { const m = o.id === 'thai' ? M(0x1b1a26) : M(0x5c6b3c, { side: THREE.DoubleSide }); if (o.id === 'thai') { const p = add(H, new THREE.BoxGeometry(0.25, 0.035, 0.27), m, 0, 0.15, -0.01); p.rotation.x = -0.12; const e = add(H, new THREE.BoxGeometry(0.255, 0.02, 0.06), M(0xe2574c), 0, 0.152, 0.11); e.rotation.x = -0.12; } else { add(H, lathe([[0.148, 0.06], [0.146, 0.13], [0.11, 0.175], [0, 0.182]], 24), m); const b = lathe([[0.145, 0.07], [0.24, 0.045]], 36), p = b.getAttribute('position'); for (let i = 0; i < p.count; i++) if (Math.hypot(p.getX(i), p.getZ(i)) > 0.2) p.setY(i, p.getY(i) + Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 5) * 0.014); add(H, b, m); } }
  }
  /** Chọn mức chi tiết theo khoảng cách tới camera. */
  lod(d: number) { const f = d > 9; if (this.far.visible !== f) { this.far.visible = f; this.near.visible = !f; } }
  private sh = true;
  shadow(on: boolean) { if (on === this.sh) return; this.sh = on; this.root.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; if (m.userData.cs === undefined) m.userData.cs = m.castShadow; m.castShadow = on && m.userData.cs; }); }
  private day = 0;
  /** Đưa hai tay ra trước đẩy cánh cửa rồi dang sang hai bên. */
  moCua() { if (this.day <= 0) this.day = 1; }
  private dayCua(dt: number) {
    this.day = Math.max(0, this.day - dt / 1.15); const u = 1 - this.day, k = Math.min(1, u / 0.22) * Math.min(1, (1 - u) / 0.3), e = k * k * (3 - 2 * k), dang = 0.1 + 0.75 * Math.min(1, Math.max(0, (u - 0.25) / 0.5)), J = body(this.outfit.body ?? (this.outfit.f ? 'nu' : 'nam')).joints;
    for (const i of [7, 8, 11, 12]) { // cánh tay rồi cẳng tay: quay từng xương cho hướng ra trước trong hệ của thân
      const a = J[i].x, c = J[i + 1].x, s = i < 9 === J[7].x[0] > J[11].x[0] ? 1 : -1, P = TQ.identity(); for (let p = J[i].p; p >= 0; p = J[p].p) P.premultiply(this.bones[p].quaternion); const cang = i % 4 === 0;
      Q.setFromUnitVectors(V.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]).normalize(), V2.set(s * dang * (cang ? 0.8 : 1.1), cang ? 0.05 : -0.42, 1).normalize().applyQuaternion(P.invert())); this.bones[i].quaternion.slerp(Q, e);
    }
  }
  /** speed: m/s. Bước chân khớp quãng đường vì nhịp đi tính theo tốc độ thật của bản ghi. */
  update(dt: number, speed: number, act: Act = 'idle', air = false) {
    this.seed += dt; const C = MOTION.clips, s = this.h / 1.68, k = (c: number, r: number) => (dt ? c + (r - c) * Math.min(1, dt * 7) : r);
    this.amp = k(this.amp, Math.min(1, speed / 0.7)); this.runK = k(this.runK, Math.min(1, Math.max(0, (speed - 2.1) / 1.1))); this.airK = k(this.airK, air ? 1 : 0);
    if (act !== this.act) { if (this.actK > 0.02 && act !== 'idle') this.actK = k(this.actK, 0); else if (act !== 'idle') { this.act = act; this.actT = 0; } }
    const want = act !== 'idle' && act !== 'walk' && act === this.act ? 1 : 0; this.actK = dt ? k(this.actK, want) : want; this.actT += dt;
    const vw = (C.walk.v * s) / (C.walk.n / 30), vr = (C.run.v * s) / (C.run.n / 30); void vw; void vr; const dw = (C.walk.v * C.walk.n * s) / 30, dr = (C.run.v * C.run.n * s) / 30, stride = dw + (dr - dw) * this.runK; if (speed > 0.05) this.phase = (this.phase + (speed * dt) / (stride * (0.82 + 0.18 * Math.min(1.35, speed / (this.runK > 0.5 ? C.run.v : C.walk.v))))) % 1;
    const { qa, qb, pa, pb } = this; sample(this.idle, (this.seed / (this.idle.n / 30)) % 1, qa, pa);
    if (this.amp > 0.01) { sample(C.walk, (this.phase + C.walk.o) % 1, qb, pb); if (this.runK > 0.01) { const q2 = tmpQ, p2 = tmpP; sample(C.run, (this.phase + C.run.o) % 1, q2, p2); mix(qb, q2, this.runK); for (let i = 0; i < 3; i++) pb[i] += (p2[i] - pb[i]) * this.runK; } mix(qa, qb, this.amp); for (let i = 0; i < 3; i++) pa[i] += (pb[i] - pa[i]) * this.amp; }
    const ac = this.act !== 'idle' && this.act !== 'walk' ? C[this.act] : null; if (ac && this.actK > 0.01) { const u = this.actT / (ac.n / 30); sample(ac, u % 1, qb, pb); mix(qa, qb, this.actK); for (let i = 0; i < 3; i++) pa[i] += (pb[i] - pa[i]) * this.actK; }
    const j = this.bones[0], base = body(this.outfit.body ?? (this.outfit.f ? 'nu' : 'nam')).joints[0].x; j.position.set(base[0] + pa[0] * s, base[1] + pa[1] * s, base[2] + pa[2] * s);
    for (let i = 0; i < 22; i++) this.bones[i].quaternion.set(qa[i * 4], qa[i * 4 + 1], qa[i * 4 + 2], qa[i * 4 + 3]).normalize();
    if (this.day > 0) this.dayCua(dt);
    if (this.airK > 0.01) for (const [i, x] of [[14, -0.6], [15, 0.9], [18, -0.15], [19, 0.55], [7, 0.3], [11, 0.3]] as const) { Q.setFromAxisAngle(V.set(1, 0, 0), x * this.airK); this.bones[i].quaternion.multiply(Q); }
  }
  dispose() { this.own.forEach((g) => g.dispose()); this.bones.length && this.root.traverse((o) => { if (o instanceof THREE.SkinnedMesh) o.skeleton.dispose(); }); }
}
const tmpQ = new Float32Array(88), tmpP = new Float32Array(3);
/** Trộn hai tư thế (nlerp từng xương). */
function mix(a: Float32Array, b: Float32Array, t: number) { for (let i = 0; i < a.length; i += 4) { const d = a[i] * b[i] + a[i + 1] * b[i + 1] + a[i + 2] * b[i + 2] + a[i + 3] * b[i + 3] < 0 ? -1 : 1; let l = 0; for (let j = 0; j < 4; j++) { a[i + j] += (b[i + j] * d - a[i + j]) * t; l += a[i + j] ** 2; } l = 1 / Math.sqrt(l); for (let j = 0; j < 4; j++) a[i + j] *= l; } }
