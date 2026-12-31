import type { Kit } from '../kit/kit.ts';

/** Các lớp âm thanh nền của một cảnh, 0–1. Mọi tiếng đều do máy tổng hợp, không phải thu tại chỗ. */
export interface NenAm { gio: number; song: number; suoi: number; thac: number; la: number; xe: number; ve: number; chim: number; ech: number; ga: number; chuong: 'chua' | 'nha-tho' | null; hang: number }
const RONG: NenAm = { gio: 0, song: 0, suoi: 0, thac: 0, la: 0, xe: 0, ve: 0, chim: 0, ech: 0, ga: 0, chuong: null, hang: 0 };
type Canh = Pick<Kit, 'biome' | 'water' | 'cave' | 'falls' | 'plants' | 'paves' | 'mist'>;

/** Suy lớp âm từ chính những gì có trong cảnh: có thác mới có tiếng thác, có ruộng mới có ếch, ở phố mới có xe. */
export function nenAm(k: Canh, kind: string, dem = false): NenAm {
  if (k.cave) return { ...RONG, hang: 1, suoi: k.water === 'none' ? 0 : 0.25 };
  const cay = k.plants.filter((p) => p.kind !== 'bush' && p.kind !== 'rice' && p.kind !== 'hedge').length, rung = Math.min(1, cay / 420), pho = k.biome === 'city', ruong = k.paves.some((p) => p.s === 'rice' || p.s === 'riceripe'), bien = k.water === 'sea', caoThac = k.falls.reduce((s, f) => s + f.w * f.h, 0), lang = kind === 'pho-lang' && !pho;
  return {
    gio: Math.min(1, 0.18 + (bien ? 0.35 : 0) + (k.mist > 0.4 ? 0.2 : 0) + (k.biome === 'sand' || k.biome === 'dry' ? 0.2 : 0)), song: bien ? 0.8 : 0, suoi: k.water === 'local' && !caoThac ? 0.16 : 0, thac: caoThac ? Math.min(1, 0.35 + caoThac / 2600) : 0,
    la: 0.12 + rung * 0.5, xe: pho ? (dem ? 0.2 : 0.42) : 0, ve: dem || pho || bien ? 0 : k.biome === 'dry' || k.biome === 'red' ? 0.5 : rung > 0.45 ? 0.32 : 0,
    chim: dem ? 0 : pho ? 0.35 : 0.5 + rung * 0.5, ech: dem && (ruong || k.water === 'local') ? 0.7 : 0, ga: !dem && (ruong || lang) ? 0.5 : 0, chuong: kind === 'chua' ? 'chua' : kind === 'nha-tho' ? 'nha-tho' : null, hang: 0,
  };
}

/** Đi vào hang: tiếng ngoài trời lùi dần theo độ sâu (0 ngoài cửa, 1 trong lòng núi), tiếng giọt nước hiện lên. Nước chảy trong hang vẫn nghe. */
export function vaoHang(a: NenAm, sau: number): NenAm {
  const n = 1 - Math.min(1, Math.max(0, sau)), n2 = n * n; if (n === 1) return a;
  return { gio: a.gio * n, song: a.song * n2, suoi: a.suoi * (1 + sau * 0.6), thac: a.thac, la: a.la * n2, xe: a.xe * n2, ve: a.ve * n2, chim: sau > 0.6 ? 0 : a.chim * n, ech: a.ech * n2, ga: sau > 0.3 ? 0 : a.ga, chuong: sau > 0.5 ? null : a.chuong, hang: Math.max(a.hang, sau > 0.4 ? sau : 0) };
}
