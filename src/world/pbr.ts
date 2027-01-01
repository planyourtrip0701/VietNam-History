import * as THREE from 'three';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { Kit } from '../kit/kit.ts';

/** Vật liệu quét thật (Poly Haven, CC0) đóng gói bởi scripts/build_textures.py, nén cho GPU bởi scripts/build_ktx2.py. */
let base = 'data/tex/', hd = false; const loader = new THREE.TextureLoader(), cache = new Map<string, THREE.Texture>();
/** Bản nét gấp đôi mỗi chiều cho máy đủ mạnh; máy yếu dùng bản nhẹ. */
const HD = /^(tile|plaster|brick|stone|dahoc|daong|betong|wood|thatch|rock)_[cn]\.jpg$/; export const isHd = () => hd;
/** Bộ giải KTX2; null thì dùng ảnh JPG. `net` giữ ảnh pháp tuyến gốc, không nén, cho mức Cao trở lên. */
let ktx: KTX2Loader | null = null, net = false;
const nen = (f: string) => ktx && /_c\.jpg$|_n\.jpg$/.test(f) && !(net && f.endsWith('_n.jpg'));
const duong = (f: string) => base + (hd && HD.test(f) ? 'hd/' : '') + f, ktxUrl = (u: string) => u.replace(/\.jpg$/, '.ktx2');
/** Ảnh nén chưa tải xong thì các bản nhân của nó chờ ở đây. */
const cho = new Map<string, THREE.Texture[]>();
const lap = (t: THREE.Texture, i: number, l: number) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = i; t.colorSpace = l ? THREE.SRGBColorSpace : THREE.NoColorSpace; };
export const tex = (f: string, srgb = true, repeat = true): THREE.Texture => {
  let t = cache.get(f); if (t) return t;
  if (nen(f)) {
    const q: THREE.Texture = (t = new THREE.CompressedTexture([], 4, 4, THREE.RGB_ETC1_Format)); cho.set(f, [q]);
    ktx!.load(ktxUrl(duong(f)), (r) => { for (const x of cho.get(f)!) gan(x as THREE.CompressedTexture, r); cho.delete(f); }, undefined, () => console.error(`Không mở được ảnh vật liệu ${f}`));
  } else t = loader.load(duong(f));
  lap(t, hd ? 16 : 8, +srgb); if (!repeat) t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; cache.set(f, t); return t;
};
/** Chép ảnh nén vừa tải vào một ảnh đang chờ; cùng `source` nên GPU chỉ giữ một bản. */
function gan(x: THREE.CompressedTexture, r: THREE.CompressedTexture) { x.source = r.source; x.mipmaps = r.mipmaps; x.format = r.format; x.type = r.type; x.minFilter = r.minFilter; x.magFilter = r.magFilter; x.generateMipmaps = false; x.needsUpdate = true; }
/** Bản nhân của một ảnh để đặt cỡ lặp riêng. */
export const texRieng = (f: string, srgb = true): THREE.Texture => {
  const t = tex(f, srgb), l = cho.get(f); if (!l) return t.clone();
  const q = new THREE.CompressedTexture([], 4, 4, THREE.RGB_ETC1_Format); lap(q, t.anisotropy, +srgb); l.push(q); return q; // không clone(): ảnh chưa có mà bản nhân đã đòi nạp lên GPU
};
/** Mở bộ giải KTX2 và thử một ảnh nhỏ. Trình duyệt chặn worker hoặc WebAssembly thì quay về JPG. */
export async function moKtx(r: THREE.WebGLRenderer, url: string, duongBasis: string, giuPhapTuyen: boolean) {
  base = url; net = giuPhapTuyen; if (ktx) return;
  const k = new KTX2Loader().setTranscoderPath(duongBasis).setWorkerLimit(2).detectSupport(r);
  try { const t = await Promise.race([k.loadAsync(`${base}palmbark_c.ktx2`), new Promise<never>((_, no) => setTimeout(() => no(new Error('quá 8 giây')), 8000))]); if (!t.isCompressedTexture) throw new Error('máy không đọc ảnh nén'); t.dispose(); ktx = k; } catch (e) { console.info('Dùng ảnh JPG thay KTX2:', (e as Error).message); k.dispose(); }
}
/** Lớp nền: thứ tự trong ảnh dải dọc, số mét một ô và màu trung bình (linear). */
export const LAYER = { grass: 0, forest: 1, sand: 2, dry: 3, rock: 4, red: 5, mud: 6, brick: 7, stone: 8, concrete: 9, asphalt: 10, dirt: 11, wood: 12, beach: 13 } as const;
export const LSIZE = [2.3, 2.4, 6, 2.2, 11, 2.4, 1.8, 2.1, 2.4, 3.2, 3, 2.6, 2, 2.6];
/** Bù màu từng lớp về màu thường gặp ở Việt Nam (cỏ xanh hơn, gạch Bát Tràng đỏ hơn, cát sáng hơn). */
export const LGAIN: [number, number, number][] = [[0.4, 0.68, 0.4], [0.34, 0.5, 0.3], [2, 2.2, 2.6], [0.72, 0.8, 0.62], [1.25, 1.55, 2.5], [2, 1.9, 1.5], [1.1, 1.4, 1.1], [3, 4.4, 5], [1.7, 1.8, 2], [1.5, 1.6, 1.9], [1.1, 1.1, 1.15], [0.66, 0.78, 0.9], [2, 2, 2], [2.2, 2.35, 2.7]];
export const NL = 14; export const ground: { c: THREE.Texture | null; n: THREE.Texture | null; mean: THREE.Color[] } = { c: null, n: null, mean: [] };
export interface TreeData { H: number; cell: number; P: number[]; N: number[]; U: number[]; I: number[]; I1: number[]; C: [number, number, number, number][] }
export const trees: Partial<Record<'co' | 'cong' | 'phuong', TreeData>> = {};
const img = (u: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(u)); i.src = u; });
export async function loadPbr(url: string, sac = false) {
  base = url; hd = sac; Kit.vat = sac; const strip = async (f: string, srgb: boolean): Promise<THREE.Texture> => {
    if (nen(f)) { const t = await ktx!.loadAsync(ktxUrl(url + (hd ? 'hd/' : '') + f)); lap(t, hd ? 16 : 8, +srgb); if (srgb) { const m = await (await fetch(`${url}ground.json`)).json() as [number, number, number][]; m.forEach((v, k) => (ground.mean[k] = new THREE.Color().setRGB(...v, THREE.LinearSRGBColorSpace).multiply(new THREE.Color(...LGAIN[k])))); } return t; }
    const i = await img(url + (hd ? 'hd/' : '') + f), s = i.width, cv = document.createElement('canvas'); cv.width = s; cv.height = s; const c = cv.getContext('2d', { willReadFrequently: true })!, a = new Uint8Array(s * s * 4 * NL);
    for (let k = 0; k < NL; k++) { c.drawImage(i, 0, -k * s); a.set(c.getImageData(0, 0, s, s).data, k * s * s * 4); }
    const t = new THREE.DataArrayTexture(a, s, s, NL); t.format = THREE.RGBAFormat; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = hd ? 16 : 8; t.needsUpdate = true;
    if (srgb) for (let k = 0; k < NL; k++) { const m = new THREE.Color(0, 0, 0), q = new THREE.Color(); let n = 0; for (let p = 0; p < s * s; p += 97, n++) { const o = (k * s * s + p) * 4; m.add(q.setRGB(a[o] / 255, a[o + 1] / 255, a[o + 2] / 255, THREE.SRGBColorSpace)); } ground.mean[k] = m.multiplyScalar(1 / n).multiply(new THREE.Color(...LGAIN[k])); }
    return t;
  };
  const js = async (k: 'co' | 'cong' | 'phuong') => { const r = await fetch(`${url}tree_${k}.json`); if (!r.ok) throw new Error(k); trees[k] = await r.json(); };
  const leaf = async () => { tex('leaf_broad.webp', true, false); await img(url + 'leaf_broad.webp'); for (let i = 0; i < 40 && !(tex('leaf_broad.webp').image as HTMLImageElement | undefined)?.width; i++) await new Promise((r) => setTimeout(r, 50)); };
  [ground.c, ground.n] = await Promise.all([strip('ground_c.jpg', true), strip('ground_n.jpg', false), js('co'), js('cong'), js('phuong'), leaf()]) as unknown as [THREE.Texture, THREE.Texture];
}
export const NOISE2 = /* glsl */ `
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}`;
/** Ảnh pháp tuyến chỉ giữ x, y; kênh xanh dương chứa độ nhám. */
export const packedNormal = (s: { fragmentShader: string }) => {
  s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replace('vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;', 'vec3 mapN; mapN.xy = texture2D( normalMap, vNormalMapUv ).xy * 2.0 - 1.0; mapN.z = sqrt(max(0.05, 1.0 - dot(mapN.xy, mapN.xy)));')).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness * mix(.35, 1.25, texture2D( normalMap, vNormalMapUv ).b);');
};
