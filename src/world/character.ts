import * as THREE from 'three';
import { canvasTex } from './textures.ts';
import { NOISE2 } from './pbr.ts';
import { MOTION, body, sample, type BodyId, type Clip, type TenClip, type TenThem } from './people.ts';
import { LoXo, Xuong } from './cu-dong.ts';
import { MAU_GHE, doCam, gheNhua } from './do-cam.ts';

export interface Outfit {
  id: string; /** Biến thể màu, nối vào khoá vật liệu. */ mau?: string; name: string; note: string; region: string; f: boolean;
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
/** Màu áo, quần thường ngày để khách tham quan không ai giống ai; `id#n` là biến thể thứ n. */
const AO = [0xe9e4da, 0x4f6b7a, 0xc65b4e, 0xf0f0ec, 0x2f4a3c, 0xd8b26a, 0x7a92b4, 0xb87a92, 0x3a3f58, 0x8fa88a, 0xe0c8c0, 0x6a4a3c], QUAN = [0x3d526e, 0x3a3a3c, 0x24262c, 0x5b6f86, 0xa89a80, 0x4a4238], TA = [0xfbf8f2, 0xe8b8c8, 0xb8d4e8, 0xf0dc9a, 0xc8e0c0, 0xd8c4e8];
export const outfitById = (id: string): Outfit => {
  const [g, n] = id.split('#'), o = OUTFITS.find((q) => q.id === g) ?? OUTFITS[0]; if (!n) return o; const i = +n, a = o.style === 'aodai' ? TA[i % TA.length] : AO[i % AO.length];
  return { ...o, mau: '#' + i, top: a, trim: a, bottom: o.style === 'aodai' ? o.bottom : QUAN[(i * 5 + 1) % QUAN.length], hat: o.style === 'aodai' && i % 3 === 1 ? 'none' : o.style === 'modern' && !o.body && i % 5 === 3 ? 'non' : o.hat };
};

const pat = (kind: string) => canvasTex('pat-' + kind, 256, (c, s, r) => {
  c.fillStyle = '#e6e6e6'; c.fillRect(0, 0, s, s);
  if (kind === 'gam') for (const [x, y] of [[64, 64], [192, 192], [192, 64], [64, 192]]) { c.strokeStyle = '#fff'; c.lineWidth = 5; const big = (x + y) % 256 === 128; c.beginPath(); c.arc(x, y, big ? 34 : 14, 0, 7); c.stroke(); if (big) { c.beginPath(); c.arc(x, y, 18, 0.6, 5); c.stroke(); for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(x + Math.cos(i * 0.785) * 44, y + Math.sin(i * 0.785) * 44, 5, 0, 7); c.stroke(); } } }
  else if (kind === 'hoa') for (let i = 0; i < 26; i++) { const x = r() * s, y = r() * s; c.fillStyle = i % 3 ? '#fff' : '#ffd9ec'; for (let j = 0; j < 5; j++) { c.beginPath(); c.arc(x + Math.cos(j * 1.257) * 7, y + Math.sin(j * 1.257) * 7, 5, 0, 7); c.fill(); } }
  else if (kind === 'thocam') { const cs = ['#ffffff', '#ffe14d', '#ff5a4a', '#6fd0ff', '#ffffff']; for (let j = 0; j < 8; j += 2) for (let i = 0; i < 16; i++) { c.fillStyle = cs[(i + j) % 5]; c.beginPath(); c.moveTo(i * 16, j * 32 + 16); c.lineTo(i * 16 + 8, j * 32 + 3); c.lineTo(i * 16 + 16, j * 32 + 16); c.lineTo(i * 16 + 8, j * 32 + 29); c.fill(); } for (let j = 1; j < 8; j += 2) { c.fillStyle = cs[j % 5]; c.fillRect(0, j * 32 + 12, s, 5); } }
  else { c.fillStyle = '#555'; for (let i = 0; i < 8; i++) { c.globalAlpha = 0.55; c.fillRect(i * 32, 0, 15, s); c.fillRect(0, i * 32, s, 15); } c.globalAlpha = 1; }
});
const M = (color: number, o: { rough?: number; metal?: number; map?: THREE.Texture | null; side?: THREE.Side } = {}) => new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.72, metalness: o.metal ?? 0, map: o.map ?? null, side: o.side ?? THREE.FrontSide });
const lathe = (p: [number, number][], seg = 22, sz = 1) => { const g = new THREE.LatheGeometry(p.map((q) => new THREE.Vector2(...q)), seg); g.scale(1, 1, sz); return g; };

export type Act = 'idle' | 'wave' | 'sit' | 'talk' | 'sweep' | 'bow' | 'walk' | 'nhin' | 'cho' | 'vuonvai' | 'cuoi' | 'chiduong' | 'ngoi' | 'ngoinoi' | 'ngoian' | 'ngoiuong' | 'nghe' | 'chup' | 'taodang' | 'thaicuc' | 'thaphuong' | 'cuoc' | 'cao' | 'cheo' | 'cau' | 'lau' | 'nhat' | 'uong' | 'ganh' | 'che';
/** Mỗi hành động: chuyển động thân trên, thân dưới (nếu khác), tay nắm chặt tới đâu, đồ cầm và nét mặt. */
interface Lam { u: TenClip | TenThem; d?: TenThem; nam?: [number, number]; do?: { ten: string; tay: 'l' | 'r' | 'hai' | 'dung' }[]; mat?: 'noi' | 'cuoi' | 'nhai'; /** Chăm chú vào việc, không ngoái nhìn. */ cham?: boolean; ghe?: boolean }
const LAM: Partial<Record<Act, Lam>> = {
  wave: { u: 'wave', nam: [0.3, 0.02], mat: 'cuoi' }, talk: { u: 'talk', mat: 'noi' }, sit: { u: 'sit' }, sweep: { u: 'sweep', nam: [1, 1], cham: true }, bow: { u: 'bow' },
  nhin: { u: 'cho_nu' }, cho: { u: 'cho' }, vuonvai: { u: 'vuonvai', nam: [0.8, 0.8] }, cuoi: { u: 'cuoi', mat: 'cuoi' }, chiduong: { u: 'chiduong', mat: 'noi' },
  ngoi: { u: 'ngoi', ghe: true }, ngoinoi: { u: 'noi2', d: 'ngoi', mat: 'noi', ghe: true }, ngoian: { u: 'an', d: 'ngoi', nam: [0.55, 0.8], do: [{ ten: 'bat', tay: 'l' }, { ten: 'dua', tay: 'r' }], mat: 'nhai', cham: true, ghe: true }, ngoiuong: { u: 'uong2', d: 'ngoi', nam: [0.3, 0.75], do: [{ ten: 'coc', tay: 'r' }], ghe: true },
  uong: { u: 'uong2', nam: [0.3, 0.75], do: [{ ten: 'coc', tay: 'r' }] }, nghe: { u: 'nghe', d: 'cho', nam: [0.3, 0.42], do: [{ ten: 'dtai', tay: 'r' }], mat: 'noi' }, chup: { u: 'idle2', nam: [0.6, 0.6], do: [{ ten: 'dt', tay: 'dung' }], cham: true }, taodang: { u: 'idle', mat: 'cuoi' },
  thaicuc: { u: 'thaicuc', nam: [0.12, 0.12], cham: true }, thaphuong: { u: 'idle2', nam: [0.35, 0.35], do: [{ ten: 'nhang', tay: 'dung' }], cham: true }, cuoc: { u: 'cuoc', nam: [1, 1], do: [{ ten: 'cuoc', tay: 'hai' }], cham: true }, cao: { u: 'cao', nam: [1, 1], do: [{ ten: 'cao', tay: 'hai' }], cham: true },
  cheo: { u: 'cheo', nam: [1, 1], do: [{ ten: 'cheo', tay: 'hai' }], cham: true }, cau: { u: 'cau', nam: [1, 1], do: [{ ten: 'can', tay: 'hai' }], cham: true }, lau: { u: 'lau', nam: [0.4, 0.45], do: [{ ten: 'khan', tay: 'r' }], cham: true }, nhat: { u: 'nhat' }, ganh: { u: 'idle', nam: [0.4, 1], do: [{ ten: 'ganh', tay: 'dung' }], cham: true },
};
/** Che ô, mỗi người một màu. */
const CHE: Lam[] = [0, 1, 2, 3].map((i) => ({ u: 'cho', nam: [0.25, 0.92], do: [{ ten: 'o' + i, tay: 'dung' }] }));
export const laViecNgoi = (a: Act) => !!LAM[a]?.ghe;
/** Mảnh lưới của từng kiểu trang phục: áo, quần hoặc váy, tà, phần da lộ ra. */
const PIECES: Record<Outfit['style'], { top: string; low: string[]; flap?: string; skin: string[] }> = {
  aodai: { top: 'ao_om', low: ['quan_rong'], flap: 'ta_dai', skin: [] }, nguthan: { top: 'ao_rong', low: ['quan_rong'], flap: 'ta_lung', skin: [] }, baba: { top: 'ao_baba', low: ['quan_rong'], skin: [] },
  tuthan: { top: 'ao_baba', low: ['vay_dai'], flap: 'ta_mo', skin: [] }, skirt: { top: 'ao_ngan', low: ['vay_dai'], skin: ['legs'] }, loin: { top: 'ao_coc', low: ['quan_dui'], skin: ['arms', 'legs'] }, cham: { top: 'ao_ngan', low: ['vay_dai'], skin: [] },
  monk: { top: 'ao_rong', low: ['quan_thuong'], flap: 'ta_lung', skin: [] }, soldier: { top: 'ao_rong', low: ['quan_thuong'], skin: [] }, court: { top: 'ao_rong', low: ['quan_rong'], flap: 'ta_dai', skin: [] }, modern: { top: 'ao_coc', low: ['quan_thuong'], skin: ['arms'] },
};
const mats = new Map<string, THREE.Material>(); const once = (k: string, f: () => THREE.Material) => { let m = mats.get(k); if (!m) { m = f(); mats.set(k, m); } return m; };
/** Vải: hoa văn theo mét, viền cổ, thắt lưng và hàng khuy vẽ thẳng trong shader theo toạ độ trên người. */
function cloth(o: Outfit, color: number, isTop: boolean, waist: number, neck: number) {
  return once(`c${o.id}${o.mau ?? ''}${isTop}`, () => {
    const pt = o.pattern && (isTop || o.style === 'skirt') && o.pattern !== 'thocam' ? pat(o.pattern) : null, silk = ['aodai', 'court', 'nguthan'].includes(o.style) || o.id === 'khmer';
    const m = new THREE.MeshStandardMaterial({ color, roughness: silk ? 0.52 : 0.86, side: THREE.DoubleSide, map: pt, normalMap: weave(), normalScale: new THREE.Vector2(0.24, 0.24) }); if (pt) pt.repeat.set(1, 1);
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
    m.customProgramCacheKey = () => 'vai'; return song(m);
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
/**
 * Mắt, miệng, tà áo và tóc: tham số riêng từng người đi nhờ ma trận xương thứ 28, nên mọi người vẫn chung vật liệu.
 * Cột 0: nhắm mắt, mở miệng, cười, nhịp thở. Cột 1: độ lệch của vải (mét). Cột 2: đồng hồ gió, sức gió, hướng liếc mắt.
 */
const SONG = 28;
const song = <T extends THREE.Material>(m: T, mat = false): T => { const cu = m.onBeforeCompile, key = m.customProgramCacheKey?.call(m) ?? ''; m.onBeforeCompile = (s, r) => { cu?.call(m, s, r); s.vertexShader = 'attribute vec4 bdA;attribute vec4 bdB;\n' + s.vertexShader
  .replace('#include <begin_vertex>', `#include <begin_vertex>\n#ifdef USE_SKINNING\nmat4 bS=getBoneMatrix(${SONG}.);transformed+=(bdA.xyz*mix(bS[0].x,bS[0].y,step(.5,bdA.w))+bdB.xyz*bS[0].z)*.32767;\n#endif`)
  .replace('#include <skinning_vertex>', '#include <skinning_vertex>\n#ifdef USE_SKINNING\n{float dg=bdB.w;if(dg>0.){transformed+=bS[1].xyz*dg*dg+vec3(sin(bS[2].x*2.3+position.y*6.+position.x*8.),0.,cos(bS[2].x*1.9+position.y*7.+position.x*5.))*(.012*bS[2].y*dg);}}\n#endif')
  .replace('#include <uv_vertex>', mat ? `#include <uv_vertex>\n#ifdef USE_SKINNING\nvMapUv+=getBoneMatrix(${SONG}.)[2].zw;\n#endif` : '#include <uv_vertex>'); }; m.customProgramCacheKey = () => key + 'song' + mat; return m; };
/** Bộ xương kèm một ma trận tham số, ghi lại sau mỗi lần three tính xương. */
class Khung extends THREE.Skeleton { ts = new Float32Array(16); update() { super.update(); this.boneMatrices?.set(this.ts, SONG * 16); } }
const Q = new THREE.Quaternion(), TQ = new THREE.Quaternion(), V = new THREE.Vector3(), V2 = new THREE.Vector3();
export class Character {
  root = new THREE.Group(); outfit: Outfit; bones: THREE.Bone[] = []; h: number;
  private near = new THREE.Group(); private far = new THREE.Group(); private phase = 0; private amp = 0; private runK = 0; private airK = 0; private seed = Math.random() * 20; private act: Act = 'idle'; private actK = 0; private actT = 0; private idle: Clip; private own: THREE.BufferGeometry[] = [];
  private x!: Xuong; private khung!: Khung; private ten: BodyId; private do = new Map<string, THREE.Object3D>(); private ghe: THREE.Object3D | null = null; private gheK = 0; private nam: [number, number] = [0.25, 0.25];
  private chop = 1 + Math.random() * 4; private lx = [new LoXo(1.5, 0.28), new LoXo(1.5, 0.28)]; private ngoai = [new LoXo(1.1, 0.8), new LoXo(1.1, 0.8)]; private cu = new THREE.Vector3(1e9); private cuG = 0; private vc = new THREE.Vector3(); private cg = [0, 0, 0]; private ngh = [new LoXo(1.6, 0.9), new LoXo(1.6, 0.9)];
  /** Điểm trong cảnh mà người này đang nhìn. */ nhinToi: THREE.Vector3 | null = null; /** Độ cao mặt đất tại (x, z), để bàn chân bám bậc và dốc. */ dat: ((x: number, z: number) => number) | null = null; /** Dáng đi riêng. */ dang: TenThem | null;
  private qa = new Float32Array(88); private qb = new Float32Array(88); private pa = new Float32Array(3); private pb = new Float32Array(3);

  constructor(outfit: Outfit) {
    this.outfit = outfit; const o = outfit; this.ten = o.body ?? (o.f ? 'nu' : 'nam'); this.dang = this.ten === 'ong' || this.ten === 'ba' ? 'di_gia' : this.ten === 'nu' ? 'di_nu' : null; const b = body(this.ten), J = b.joints, pc = PIECES[o.style]; this.h = b.meta.h; this.idle = Math.random() < 0.5 && !o.npc ? MOTION.clips.idle : MOTION.clips.idle2;
    for (const j of J) { const q = new THREE.Bone(), p = j.p >= 0 ? J[j.p].x : [0, 0, 0]; q.position.set(j.x[0] - p[0], j.x[1] - p[1], j.x[2] - p[2]); if (j.p >= 0) this.bones[j.p].add(q); this.bones.push(q); }
    const inv = J.map((j) => new THREE.Matrix4().makeTranslation(-j.x[0], -j.x[1], -j.x[2])), sk = (this.khung = new Khung([...this.bones, new THREE.Bone()], [...inv, new THREE.Matrix4()])), neck = J[4].x[1], w = b.meta.waist; this.root.add(this.bones[0], this.near, this.far);
    this.x = new Xuong(this.bones, J.map((j) => j.p)); const hair = o.hat === 'shaved' ? null : (o.hair ?? { nu: ['aodai', 'cham', 'khmer', 'kh1'].includes(o.id) ? 'long01' : 'ponytail01', nam: 'short02', ba: 'ponytail01', ong: 'short04', be: 'ponytail01' }[o.body ?? (o.f ? 'nu' : 'nam')]!);
    const mesh = (parts: string[], m: THREE.Material, shadow = true) => { for (const lod of [0, 1] as const) { const q = new THREE.SkinnedMesh(b.geo(parts, lod), m); q.castShadow = shadow; q.receiveShadow = true; q.frustumCulled = false; q.bind(sk, new THREE.Matrix4()); (lod ? this.far : this.near).add(q); } };
    const pantsOut = o.id === 'dao' || o.id === 'hmong', low = o.id === 'hmong' ? ['vay_ngan'] : o.id === 'dao' ? ['quan_thuong'] : pc.low, flap = o.id === 'dao' ? 'ta_lung' : pc.flap;
    mesh(['head', 'hands', 'feet', ...(o.id === 'hmong' ? [] : pc.skin)], once(`s${b.meta.skin}${o.skin ?? 0}`, () => { const c = new THREE.Color(o.skin ?? 0xffffff); if (o.body === 'ong' || o.body === 'ba') c.setRGB(1.12, 1.2, 1.3); else if (o.skin) c.lerp(new THREE.Color(1, 1, 1), 0.35); else c.set(0xfff0e0); return song(lanDa(new THREE.MeshStandardMaterial({ map: b.tex(b.meta.skin + '.jpg'), color: c, roughness: 0.56 }))); }));
    mesh([pc.top, ...(flap ? [flap] : [])], cloth(o, o.top, true, w, neck)); mesh(low, cloth(o, o.bottom, false, w, neck)); if (o.id === 'hmong') mesh(['quan_thuong'], once('xacap', () => song(M(0x1c1f33, { rough: 0.9 }))));
    void pantsOut;
    const alpha = (file: string, color: number, t = 0.35) => once(`a${file}${color}`, () => song(new THREE.MeshStandardMaterial({ map: b.tex(file), color, alphaTest: t, side: THREE.DoubleSide, roughness: 0.5, alphaToCoverage: true })));
    const grey = o.body === 'ba' || o.body === 'ong'; mesh(['eyes'], once('eye', () => song(new THREE.MeshStandardMaterial({ map: b.tex('eye.webp'), roughness: 0.12 }), true)), false); mesh(['brow'], alpha('brow.webp', grey ? 0x9a9088 : 0x4a3a32, 0.3), false); mesh(['lash'], alpha('lash.webp', 0x2a201c, 0.3), false); if (hair) mesh(['hair_' + hair], alpha(`hair_${hair}.webp`, grey ? 0xe8e4de : 0x3b2f2b));
    // dép: phần dưới bàn chân sậm màu
    const add = (p: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = true; p.add(q); this.own.push(g); return q; };
    for (const i of [17, 21]) { const f = this.bones[i - 1], L = J[i - 1].x, B = J[i].x, g = new THREE.CapsuleGeometry(0.042, 0.17, 4, 12); g.scale(1, 1, 0.24).rotateX(Math.PI / 2); add(f, g, once('dep' + (o.style === 'soldier' || o.style === 'modern'), () => M(o.style === 'soldier' || o.style === 'modern' ? 0x26241f : 0x5a3a26, { rough: 0.8 })), (B[0] - L[0]) * 0.6, -L[1] + 0.004, (B[2] - L[2]) * 0.55); }
    const trim = M(o.trim, { rough: 0.6 }), H = new THREE.Group(), hb = this.bones[5], hr = (b.meta.headR[0] + 0.012) / 0.128; H.position.set(0, b.meta.headTop - (o.hat === 'khanran' ? 0.118 : 0.098) * (this.h / 1.6) - J[5].x[1], b.meta.headC[0] - J[5].x[2] - 0.004); H.scale.set(hr, hr, hr * (b.meta.headR[1] / b.meta.headR[0]) * 0.93); hb.add(H); if (o.hat === 'khanran' && (o.body === 'ba' || o.body === 'ong')) { H.scale.multiplyScalar(1.07); H.position.y += 0.012; } this.hat(o, H, add, trim, o.pattern ? pat(o.pattern) : null);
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
  /** Đội nón hay mũ rộng vành nên đi mưa không cần ô. */
  get coNon() { return ['non', 'taibeo', 'quaithao'].includes(this.outfit.hat); }
  /** Nhập cuộc ngay ở nhịp cho trước, để cả nhóm tập đều nhau. */
  vao(a: Act, t: number) { this.act = a; this.actK = 1; this.actT = t; }
  /** Chọn mức chi tiết theo khoảng cách tới camera. */
  lod(d: number) { const f = d > 9; if (this.far.visible !== f) { this.far.visible = f; this.near.visible = !f; } }
  private sh = true;
  shadow(on: boolean) { if (on === this.sh) return; this.sh = on; this.root.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; if (m.userData.cs === undefined) m.userData.cs = m.castShadow; m.castShadow = on && m.userData.cs; }); }
  private day = 0;
  /** Đưa hai tay ra trước đẩy cánh cửa rồi dang sang hai bên. */
  moCua() { if (this.day <= 0) this.day = 1; }
  private dayCua(dt: number) {
    this.day = Math.max(0, this.day - dt / 1.15); const u = 1 - this.day, k = Math.min(1, u / 0.22) * Math.min(1, (1 - u) / 0.3), e = k * k * (3 - 2 * k), dang = 0.1 + 0.75 * Math.min(1, Math.max(0, (u - 0.25) / 0.5)), J = body(this.ten).joints;
    for (const i of [7, 8, 11, 12]) { // cánh tay rồi cẳng tay: quay từng xương cho hướng ra trước trong hệ của thân
      const a = J[i].x, c = J[i + 1].x, s = i < 9 === J[7].x[0] > J[11].x[0] ? 1 : -1, P = TQ.identity(); for (let p = J[i].p; p >= 0; p = J[p].p) P.premultiply(this.bones[p].quaternion); const cang = i % 4 === 0;
      Q.setFromUnitVectors(V.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]).normalize(), V2.set(s * dang * (cang ? 0.8 : 1.1), cang ? 0.05 : -0.42, 1).normalize().applyQuaternion(P.invert())); this.bones[i].quaternion.slerp(Q, e);
    }
  }
  /** Khung nắm tay trong hệ xương bàn tay: trục Y chạy qua nắm tay về phía ngón cái, trục Z theo ngón tay, gốc ở lòng bàn tay. */
  private tamTay(l: boolean, g: THREE.Object3D) {
    const J = body(this.ten).joints, h = J[l ? 9 : 13].x, n1 = J[l ? 22 : 25], n2 = J[l ? 23 : 26], a = new THREE.Vector3(...n1.a!), k = new THREE.Vector3(n1.x[0] - h[0], n1.x[1] - h[1], n1.x[2] - h[2]), z = new THREE.Vector3(n2.x[0] - n1.x[0], n2.x[1] - n1.x[1], n2.x[2] - n1.x[2]).addScaledVector(k, 0.6).normalize(), y = new THREE.Vector3(...J[l ? 24 : 27].x).sub(V.set(...n1.x)).normalize(); y.copy(a).multiplyScalar(Math.sign(a.dot(y)) || 1); z.addScaledVector(y, -z.dot(y)).normalize();
    const x = new THREE.Vector3().crossVectors(y, z), long = new THREE.Vector3().crossVectors(a, z); /* gập ngón đưa đầu ngón về phía lòng bàn tay */ g.quaternion.setFromRotationMatrix(M4.makeBasis(x, y, z)); g.position.copy(k).multiplyScalar(0.92).addScaledVector(long, 0.03 * (this.h / 1.6));
  }
  /** Tạo hoặc ẩn đồ cầm theo việc đang làm. */
  private capDo(L: Lam | undefined, on: number) {
    for (const [k, g] of this.do) g.visible = on > 0.35 && !!L?.do?.some((d) => d.ten + d.tay === k); if (!L?.do || on <= 0.35) return;
    for (const d of L.do) if (!this.do.has(d.ten + d.tay)) { const g = doCam(d.ten); if (d.tay === 'l' || d.tay === 'r') { this.tamTay(d.tay === 'l', g); this.bones[d.tay === 'l' ? 9 : 13].add(g); } else this.root.add(g); this.do.set(d.ten + d.tay, g); }
  }
  private lam(a: Act): Lam | undefined { return a === 'che' ? CHE[this.oSo] : LAM[a]; }
  private oSo = Math.floor(Math.random() * 4);
  /** Độ cao mặt ghế ứng với tư thế ngồi, tính từ đất. */
  private matGhe() { const c = MOTION.clips.ngoi; if (!c) return 0.45; return (body(this.ten).joints[0].x[1] + (c.p[1] / 10000) * (this.h / 1.68)) - 0.085 * (this.h / 1.6); }

  /** speed: m/s. Bước chân khớp quãng đường vì nhịp đi tính theo tốc độ thật của bản ghi. */
  update(dt: number, speed: number, act: Act = 'idle', air = false) {
    this.seed += dt; const C = MOTION.clips, s = this.h / 1.68, k = (c: number, r: number, n = 7) => (dt ? c + (r - c) * Math.min(1, dt * n) : r), W = (this.dang && C[this.dang]) || C.walk;
    this.amp = k(this.amp, Math.min(1, speed / 0.7)); this.runK = k(this.runK, Math.min(1, Math.max(0, (speed - 2.1) / 1.1))); this.airK = k(this.airK, air ? 1 : 0);
    if (act !== this.act) { if (this.actK > 0.02 && act !== 'idle') this.actK = k(this.actK, 0); else if (act !== 'idle') { this.act = act; this.actT = Math.random() * (LAM[act]?.u === 'wave' ? 0 : 8); } }
    const want = act !== 'idle' && act !== 'walk' && act === this.act ? 1 : 0; this.actK = dt ? k(this.actK, want) : want; this.actT += dt;
    const dw = (W.v * W.n * s) / W.f, dr = (C.run.v * C.run.n * s) / C.run.f, stride = dw + (dr - dw) * this.runK; if (speed > 0.05) this.phase = (this.phase + (speed * dt) / (stride * (0.82 + 0.18 * Math.min(1.35, speed / (this.runK > 0.5 ? C.run.v : W.v))))) % 1;
    const { qa, qb, pa, pb } = this; sample(this.idle, (this.seed / (this.idle.n / this.idle.f)) % 1, qa, pa);
    if (this.amp > 0.01) { sample(W, (this.phase + W.o) % 1, qb, pb); if (this.runK > 0.01) { const q2 = tmpQ, p2 = tmpP; sample(C.run, (this.phase + C.run.o) % 1, q2, p2); mix(qb, q2, this.runK); for (let i = 0; i < 3; i++) pb[i] += (p2[i] - pb[i]) * this.runK; } mix(qa, qb, this.amp); for (let i = 0; i < 3; i++) pa[i] += (pb[i] - pa[i]) * this.amp; }
    const L = this.act !== 'idle' && this.act !== 'walk' ? this.lam(this.act) : undefined, ac = L ? C[L.u] : undefined, ad = L?.d ? C[L.d] : undefined, on = ac && (!L?.d || ad) ? this.actK : 0;
    if (ac && on > 0.01) {
      sample(ac, (this.actT / (ac.n / ac.f)) % 1, qb, pb);
      if (ad) { // chân và hông theo một bản ghi, thân trên theo bản ghi khác; giữ độ nghiêng thân của bản ghi thân trên
        sample(ad, ((this.actT * 0.93 + 3) / (ad.n / ad.f)) % 1, tmpQ, tmpP); TQ.set(tmpQ[0], tmpQ[1], tmpQ[2], tmpQ[3]).normalize().invert(); Q.set(qb[0], qb[1], qb[2], qb[3]).normalize(); TQ.multiply(Q).slerp(I4, 0.35); Q.set(qb[4], qb[5], qb[6], qb[7]).normalize().premultiply(TQ); Q.toArray(qb, 4); for (let i = 0; i < 4; i++) qb[i] = tmpQ[i]; for (let i = 56; i < 88; i++) qb[i] = tmpQ[i]; pb.set(tmpP);
      }
      // Vừa đi vừa làm thì chân vẫn theo dáng đi.
      const di = this.amp, w = on * (1 - di); mix(qa, qb, w); for (let i = 0; i < 3; i++) pa[i] += (pb[i] - pa[i]) * w;
    }
    const j = this.bones[0], base = body(this.ten).joints[0].x; j.position.set(base[0] + pa[0] * s, base[1] + pa[1] * s, base[2] + pa[2] * s);
    for (let i = 0; i < 22; i++) this.bones[i].quaternion.set(qa[i * 4], qa[i * 4 + 1], qa[i * 4 + 2], qa[i * 4 + 3]).normalize();
    this.quan(dt, speed, air); if (this.day > 0) this.dayCua(dt);
    if (this.airK > 0.01) for (const [i, x] of [[14, -0.6], [15, 0.9], [18, -0.15], [19, 0.55], [7, 0.3], [11, 0.3]] as const) { Q.setFromAxisAngle(V.set(1, 0, 0), x * this.airK); this.bones[i].quaternion.multiply(Q); }
    if (this.dat && !air && this.near.visible) this.bamDat(dt); this.capDo(L, on); if (on > 0.02) this.tayLam(on); this.ngoaiNhin(dt, L, on); this.ngon(dt, L, on, speed); this.mat(dt, L, on);
    const g = this.gheK = L?.ghe ? on : 0; if (g > 0.5 && !this.ghe) { this.ghe = gheNhua(MAU_GHE[Math.floor(this.seed * 7) % 4]); this.root.add(this.ghe); } if (this.ghe) { this.ghe.visible = g > 0.5; const y = this.matGhe(); this.ghe.position.set(j.position.x, y, j.position.z - 0.02); this.ghe.scale.set(1, y / 0.46, 1); }
  }
  /** Quán tính: thân ngả theo gia tốc và khi rẽ; tà áo, tóc trễ lại sau rồi đung đưa. */
  private quan(dt: number, speed: number, air: boolean) {
    const p = this.root.position, g = this.root.rotation.y, e = Math.min(0.1, dt); if (this.cu.x > 1e8 || p.distanceToSquared(this.cu) > 9) { this.cu.copy(p); this.cuG = g; this.vc.set(0, 0, 0); } if (dt <= 0) return;
    V.copy(p).sub(this.cu).divideScalar(e); this.cu.copy(p); let xg = g - this.cuG; xg = Math.atan2(Math.sin(xg), Math.cos(xg)) / e; this.cuG = g; const c = Math.cos(g), s = Math.sin(g), vx = V.x * c - V.z * s, vz = V.x * s + V.z * c, gia = (vz - this.vc.z) / e; this.vc.lerp(V2.set(vx, V.y, vz), Math.min(1, e * 12));
    const nga = this.ngh[0].toi(Math.max(-0.16, Math.min(0.2, gia * 0.018)), e), re = this.ngh[1].toi(Math.max(-0.2, Math.min(0.2, -xg * speed * 0.016)), e); if (Math.abs(nga) + Math.abs(re) > 0.002) { this.bones[0].quaternion.premultiply(Q.setFromEuler(EU.set(nga * 0.6, 0, re * 0.6))); this.bones[1].quaternion.premultiply(Q.setFromEuler(EU.set(nga * 0.4, 0, re * 0.5))); }
    const gio = 0.5 + 0.5 * Math.sin(this.seed * 0.7) * Math.sin(this.seed * 0.31 + 1), gx = Math.sin(1.1 - g) * 0.05 * gio, gz = Math.cos(1.1 - g) * 0.05 * gio, x = this.lx[0].toi(Math.max(-0.28, Math.min(0.28, -vx * 0.09 - xg * 0.05 + gx)), e), z = this.lx[1].toi(Math.max(-0.3, Math.min(0.2, -vz * 0.075 + gz)), e), t = this.khung.ts, im = this.gheK > 0.4 ? 0.15 : 1;
    t[4] = x * im; t[5] = (Math.hypot(x, z) * 0.35 + (air ? Math.max(-0.05, Math.min(0.25, -V.y * 0.05)) : 0)) * im; t[6] = z * im; t[8] = this.seed; t[9] = im * (0.6 + gio + Math.min(1.5, speed * 0.6));
  }
  /** Bàn chân bám đất: hạ hông theo chân thấp, co gối chân cao, ngửa bàn chân theo dốc. */
  private bamDat(dt: number) {
    const p = this.root.position, g = this.root.rotation.y, c = Math.cos(g), s = Math.sin(g), X = this.x, F = [CT, CP], H = this.cg;
    for (const e of [0, 1]) { X.p(e ? 20 : 16, F[e]); const x = p.x + F[e].x * c + F[e].z * s, z = p.z - F[e].x * s + F[e].z * c, h = this.dat!(x, z) - p.y, d = Math.max(-0.42, Math.min(0.42, h)); H[e] += (d - H[e]) * Math.min(1, dt * 14 || 1); }
    const ha = Math.min(H[0], H[1], 0), nh = Math.abs(H[0]) + Math.abs(H[1]); H[2] = ha; if (nh < 0.006) return; this.bones[0].position.y += ha;
    for (const e of [0, 1]) { const f = e ? 20 : 16, t = F[e]; t.y += H[e]; X.ik(e ? 18 : 14, e ? 19 : 15, f, t); const x = p.x + t.x * c + t.z * s, z = p.z - t.x * s + t.z * c, l = 0.13, m = this.dat!(x + s * l, z + c * l) - this.dat!(x - s * l * 0.5, z - c * l * 0.5), a = Math.atan2(m, l * 1.5); if (Math.abs(a) < 0.5) X.xoay(f, TX, -a); }
  }
  /** Các tư thế tay không có trong kho ghi hình: giơ máy chụp ảnh, chắp tay khấn, vịn đòn gánh, cầm cán dài. */
  private tayLam(on: number) {
    const X = this.x, k = this.h / 1.6, a = this.act, nguc = X.p(4, V3), d = this.do;
    if (a === 'chup') { const z = 0.36 * k, y = nguc.y + 0.13 * k; for (const l of [1, -1]) X.ik(l > 0 ? 7 : 11, l > 0 ? 8 : 12, l > 0 ? 9 : 13, V.set(nguc.x + l * 0.068 * k, y - 0.12 * k, nguc.z + z), on, CUC.set(l * 0.55, -1, -0.1)); for (const l of [true, false]) this.huongTay(l, CUC.set(l ? -0.25 : 0.25, 0.9, 0.35), on); const g = d.get('dtdung'); if (g) { g.position.set(nguc.x, y + 0.02 * k, nguc.z + z + 0.055 * k); g.rotation.set(-0.06, Math.PI, 0); } }
    if (a === 'nghe') { X.p(5, V3); const f = X.q(5, NO); V.set(-0.115 * k, -0.075 * k, 0.045 * k).applyQuaternion(f).add(V3); X.ik(11, 12, 13, V, on, CUC.set(-0.8, -0.9, 0.25)); this.huongTay(false, V.set(0.22, 0.95, -0.12), on); }
    if (a === 'che') { const g = d.get(`o${this.oSo}dung`), z = 0.21 * k, y = nguc.y - 0.06 * k + Math.sin(this.phase * Math.PI * 4) * 0.008 * this.amp; X.ik(11, 12, 13, V.set(nguc.x - 0.15 * k, y, nguc.z + z), on, CUC.set(-0.5, -1, -0.1)); this.huongTay(false, CUC.set(0.75, 0.25, 0.6), on); if (g) { this.nam2(false, V); g.position.copy(V); g.rotation.set(0.1 + 0.06 * this.amp + Math.sin(this.seed * 1.3) * 0.02, 0, -0.1 + Math.sin(this.seed * 0.9) * 0.02); g.scale.setScalar(k); } }
    if (a === 'thaphuong') { // khấn: chắp tay trước ngực, ba lần đưa lên trán rồi cúi người
      const T = this.actT % 14, v = T < 9 ? Math.sin((Math.min(1, (T % 3) / 2.2)) * Math.PI) : 0, e = v * v * (3 - 2 * v); X.xoay(1, TX, 0.24 * e * on); X.xoay(3, TX, 0.2 * e * on); X.xoay(4, TX, 0.12 * e * on); X.xoay(5, TX, 0.1 * on); X.p(4, nguc); const y = nguc.y - 0.17 * k + e * 0.16 * k, z = nguc.z + (0.25 + 0.05 * e) * k;
      for (const l of [1, -1]) X.ik(l > 0 ? 7 : 11, l > 0 ? 8 : 12, l > 0 ? 9 : 13, V.set(nguc.x + l * 0.03 * k, y - 0.03 * k, z), on, CUC.set(l, -0.55, -0.1)); for (const l of [1, -1]) { this.huongTay(l > 0, CUC.set(-l * 0.12, 0.93, 0.34), on); }
      const g = d.get('nhangdung'); if (g) { g.position.set(nguc.x, y + 0.055 * k, z + 0.035 * k); g.rotation.set(0.3 + e * 0.25, 0, 0); }
    }
    if (a === 'ganh') { const u = Math.sin(this.phase * Math.PI * 4) * 0.016 * this.amp, g = d.get('ganhdung'); X.p(11, V2); const vai = [V2.x * 0.82, V2.y + 0.085 * k, V2.z - 0.01]; if (g) { g.position.set(vai[0], vai[1] + u * 0.6, vai[2]); g.rotation.set(Math.sin(this.phase * Math.PI * 4 + 0.8) * 0.018 * this.amp, 0, 0); g.scale.y = 1 + u * 1.6; } X.ik(11, 12, 13, V.set(vai[0] - 0.02, vai[1] - 0.02, vai[2] + 0.3 * k), on, CUC.set(-0.75, -0.8, 0.35)); }
    for (const t of ['cuochai', 'caohai', 'cheohai', 'canhai']) { const g = d.get(t); if (!g?.visible) continue; // cán dài đi qua hai nắm tay
      this.nam2(true, V); this.nam2(false, V2); CUC.copy(V).sub(V2); const l = CUC.length(); if (l < 0.05) continue; CUC.divideScalar(l); const len = CUC.y < 0 ? -1 : 1; g.position.copy(len > 0 ? V2 : V); g.quaternion.setFromUnitVectors(TY, CUC.multiplyScalar(len)); if (t === 'canhai') g.quaternion.slerp(Q.setFromEuler(EU.set(0.75, 0, 0)), 0.5); else g.quaternion.multiply(Q.setFromAxisAngle(TY, Math.atan2(CUC.x, CUC.z + 1e-4) * 0)); }
    const b = d.get('batl'); if (b?.visible) { this.nam2(true, V); X.p(9, V2); X.q(9, Q).invert(); b.quaternion.copy(Q); b.position.copy(V.sub(V2).add(CUC.set(-0.02, 0.005, 0.035))).applyQuaternion(Q); }
  }
  /** Xoay bàn tay cho các ngón chỉ về hướng cho trước. */
  private huongTay(l: boolean, d: THREE.Vector3, w: number) { const h = l ? 9 : 13, J = body(this.ten).joints, o = J[h].x, n = J[l ? 22 : 25].x; this.x.q(h, Q); TQ.setFromUnitVectors(V2.set(n[0] - o[0], n[1] - o[1], n[2] - o[2]).normalize().applyQuaternion(Q), d.normalize()); this.x.dat(h, Q.premultiply(NO.identity().slerp(TQ, w))); }
  /** Tâm nắm tay trong hệ của nhân vật. */
  private nam2(l: boolean, o: THREE.Vector3) { const J = body(this.ten).joints, h = l ? 9 : 13, a = J[h].x, n = J[l ? 22 : 25].x; o.set((n[0] - a[0]) * 0.92, (n[1] - a[1]) * 0.92, (n[2] - a[2]) * 0.92).applyQuaternion(this.x.q(h, Q)); return o.add(this.x.p(h, NV)); }
  /** Đầu và cổ quay về phía người đang nói chuyện hoặc vật đáng nhìn, có quán tính, không quá tầm xoay của cổ. */
  private ngoaiNhin(dt: number, L: Lam | undefined, on: number) {
    let y = 0, x = 0; const X = this.x, q = this.nhinToi; if (q && !(L?.cham && on > 0.3)) { X.p(5, V); const g = this.root.rotation.y, dx = q.x - this.root.position.x, dz = q.z - this.root.position.z, lx = dx * Math.cos(g) - dz * Math.sin(g) - V.x, lz = dx * Math.sin(g) + dz * Math.cos(g) - V.z; y = Math.atan2(lx, lz); if (Math.abs(y) > 1.9) y = 0; else { x = -Math.atan2(q.y - this.root.position.y - V.y - 0.08, Math.hypot(lx, lz)); y = Math.max(-1.05, Math.min(1.05, y)); x = Math.max(-0.45, Math.min(0.45, x)); } }
    const a = this.ngoai[0].toi(y, Math.min(0.1, dt)), b = this.ngoai[1].toi(x, Math.min(0.1, dt)), t = this.khung.ts; t[10] = Math.max(-0.035, Math.min(0.035, (y - a) * 0.05 + Math.sin(Math.floor(this.seed / 1.7) * 7.3) * 0.008)); t[11] = 0; if (Math.abs(a) + Math.abs(b) < 0.01) return;
    for (const [i, w] of [[3, 0.12], [4, 0.33], [5, 0.55]] as const) { X.xoay(i, TY, a * w); V2.set(Math.cos(this.ngoai[0].x), 0, -Math.sin(this.ngoai[0].x)); if (i > 3) X.xoay(i, V2, b * w); }
  }
  /** Ngón tay: buông hơi cong tự nhiên, nắm khi chạy hoặc cầm đồ. */
  private ngon(dt: number, L: Lam | undefined, on: number, speed: number) {
    const J = body(this.ten).joints; if (this.bones.length < 28) return;
    for (const e of [0, 1] as const) { const nghi = 0.24 + 0.05 * Math.sin(this.seed * 0.6 + e * 2) + 0.4 * this.runK + Math.min(0.08, speed * 0.05), d = L?.nam && on > 0.3 ? L.nam[e] : this.day > 0 ? 0.05 : this.outfit.prop && e && this.outfit.prop !== 'gui' ? 0.85 : nghi, v = (this.nam[e] += (d - this.nam[e]) * Math.min(1, dt * 8 || 1)), b = 22 + e * 3;
      for (const [i, a] of [[0, 1.25], [1, 1.55], [2, 0.85]]) { const q = J[b + i].a!; this.bones[b + i].quaternion.setFromAxisAngle(V.set(q[0], q[1], q[2]), a * v); } }
  }
  /** Chớp mắt vài giây một lần, miệng mấp máy khi nói, nhai khi ăn, cười khi vui. */
  private mat(dt: number, L: Lam | undefined, on: number) {
    this.chop -= dt; if (this.chop < 0) this.chop = Math.random() < 0.18 ? 0.28 : 1.8 + Math.random() * 4.2; const u = this.chop, m = u < 0.17 ? Math.sin((u / 0.17) * Math.PI) : 0; const t = this.khung.ts, T = this.seed, M = on > 0.4 ? L?.mat : undefined, noi = M === 'noi' ? Math.max(0, Math.sin(T * 0.9 + 1) + 0.55) : 0;
    const ha = M === 'noi' ? noi * (0.07 + 0.15 * Math.abs(Math.sin(T * 9.1) * Math.sin(T * 5.3 + 1))) : M === 'nhai' ? 0.1 * Math.max(0, Math.sin(T * 7)) : M === 'cuoi' ? 0.14 : 0, cuoi = M === 'cuoi' ? 0.85 : M === 'noi' ? 0.3 : 0.16, e = Math.min(1, dt * 14 || 1); t[0] = Math.max(m, M === 'cuoi' ? 0.22 : 0.05); t[1] += (ha - t[1]) * e; t[2] += (cuoi - t[2]) * e * 0.4;
  }
  dispose() { this.own.forEach((g) => g.dispose()); this.do.clear(); this.bones.length && this.root.traverse((o) => { if (o instanceof THREE.SkinnedMesh) o.skeleton.dispose(); }); }
}
const M4 = new THREE.Matrix4(), V3 = new THREE.Vector3(), NV = new THREE.Vector3(), CUC = new THREE.Vector3(), CT = new THREE.Vector3(), CP = new THREE.Vector3(), TX = new THREE.Vector3(1, 0, 0), TY = new THREE.Vector3(0, 1, 0), I4 = new THREE.Quaternion(), NO = new THREE.Quaternion(), EU = new THREE.Euler();
const tmpQ = new Float32Array(88), tmpP = new Float32Array(3);
/** Trộn hai tư thế (nlerp từng xương). */
function mix(a: Float32Array, b: Float32Array, t: number) { for (let i = 0; i < a.length; i += 4) { const d = a[i] * b[i] + a[i + 1] * b[i + 1] + a[i + 2] * b[i + 2] + a[i + 3] * b[i + 3] < 0 ? -1 : 1; let l = 0; for (let j = 0; j < 4; j++) { a[i + j] += (b[i + j] * d - a[i + j]) * t; l += a[i + j] ** 2; } l = 1 / Math.sqrt(l); for (let j = 0; j < 4; j++) a[i + j] *= l; } }
