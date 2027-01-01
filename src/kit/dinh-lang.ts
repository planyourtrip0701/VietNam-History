import * as THREE from 'three';
import { C, type Kit } from './kit.ts';
import * as A from './arch.ts';
import * as D from './detail.ts';
import * as X from './chua.ts';

/**
 * Đại đình làng Bắc Bộ dựng theo khung gỗ sáu hàng cột: cột cái, cột quân, cột hiên.
 * Khác với nhà thờ tự chung (`X.dien`): bước gian không đều, sàn gỗ nhấc khỏi nền, vách từng đình một kiểu.
 */
export interface DinhGo {
  /** Bề rộng từng gian từ trái sang phải, kể cả hai chái; gian giữa là lòng thuyền, không lát sàn. */ gian: number[];
  /** Lòng sâu tính tới hàng cột hiên. */ sau: number; ten: string;
  /** Thềm bó đá. */ nen: number; /** Sàn gỗ cao trên mặt thềm; 0 là không có sàn. */ san: number;
  /** Mép hiên cao trên mặt thềm. */ hien: number; rh: number; lift: number; ridge?: number;
  /** Vách giữa các cột hiên: ván bưng, chấn song, lan can thấp (để trống), cửa bức bàn, tường gạch. */ vach: 'van' | 'song' | 'ho' | 'cua' | 'tuong';
  /** Tường hoa gạch quét vôi chạy dưới gầm sàn. */ chan?: boolean;
  go?: number; voi?: number; rong?: boolean; hc?: [number, number]; ong?: [number, number];
  /** Gác lửng thờ thành hoàng ở gian giữa (đình không có hậu cung). */ gacTho?: boolean;
}
const hai = [-1, 1] as const, SAG = 0.45, DA = 0xb4b0a4, SON = 0x8a2a1a, VANG = 0xb08434;
const dam = (c: number, f: number) => new THREE.Color(c).multiplyScalar(f).getHex();

export function dinhGo(k: Kit, z0: number, o: DinhGo, hauCung: (w: number, d: number) => (k: Kit) => void) {
  const cw = o.gian.reduce((a, b) => a + b, 0), cd = o.sau, xs = [-cw / 2]; for (const g of o.gian) xs.push(xs[xs.length - 1] + g);
  const m = o.gian.length >> 1, giua = o.gian[m], go = o.go ?? 0x5f4230, ov = 1.15, w = cw + 1.3, d = cd + 1.3, hw = cw / 2 + ov, hd = cd / 2 + ov, e = o.hien, ridge = o.ridge ?? 0.62, rl = hw * ridge, y = o.san;
  const top = (x: number, z: number) => { const v = Math.max(0, Math.min(1, 1 - Math.abs(z) / hd, (hw - Math.abs(x)) / (hw - rl))); return e + o.rh * ((1 - SAG) * v + SAG * v * v); };
  const zs = [cd / 2, cd * 0.335, cd * 0.15], tien = o.hc ? [...(o.ong ? [{ w: o.ong[0], d: o.ong[1], t: 'ong' as const, o: { base: o.nen } }] : []), { w: o.hc[0], d: o.hc[1], o: { bays: 3, h: 2.9, base: o.nen, front: 'tuong' as const, gapF: 3, steps: 0, orn: 'plain' as const, wall: o.voi }, in: hauCung(o.hc[0], o.hc[1]) }] : [];
  k.at(0, 0, z0 - d / 2, 0, () => {
    A.plinth(k, w, d, o.nen, { steps: o.nen > 0.3 ? giua * 1.15 : 0, color: DA });
    k.at(0, o.nen, 0, 0, () => {
      k.box('brick', 0x94604a, w - 0.3, 0.03, d - 0.3); k.room(cw - 0.6, cd - 0.8, e + o.rh * 0.6, 0, 0, 0, 'Đại đình', 0, cd / 2 - 1.4);
      // chân tảng cao tới mặt sàn, cột thượng thu hạ thách
      xs.forEach((x, i) => zs.forEach((z, r) => { for (const s of hai) { if (r === 2 && (i === 0 || i === xs.length - 1)) continue; const R = [0.17, 0.23, 0.29][r], t = r ? 0.24 : Math.max(0.24, y * 0.86); k.box('stone', r ? 0xaaa698 : 0xc2beb0, R * 3.1, t, R * 3.1, x, 0, s * z); k.cyl('wood', go, R * 0.82, R, top(x, z) - 0.28 - t, x, t, s * z, 14); k.post(x, s * z, R * 1.5, 4); } }));
      if (y) sanGo(k, xs, m, cd, y, go, o.chan);
      vach(k, o, xs, m, cd, go);
      k.fine(() => {
        const F = dam(go, 0.88), G = dam(go, 1.2);
        for (const x of xs) { // vì nóc chồng rường, cốn nách, kẻ bẩy vươn đỡ tàu mái
          const H = (z: number) => top(x, z) - 0.34, hoi = x === xs[0] || x === xs[xs.length - 1];
          for (const s of hai) {
            k.beam('wood', G, [x, H(zs[1]) - 0.3, s * zs[1]], [x, e - 0.02, s * (hd - 0.28)], 0.15, 0.24); k.beam('wood', F, [x, H(zs[0]) - 0.1, s * zs[0]], [x, H(zs[0]) + 0.02, s * zs[1]], 0.15, 0.24);
            k.slab('wood', G, [[0, 0], [0.3, 0.05], [0.5, 0.24], [0.42, 0.42], [0.2, 0.36], [0, 0.46]], 0.12, x, e - 0.32, s * (hd - 0.75), [], { ry: -s * 90 }); // đầu bẩy chạm
            if (!hoi) for (let j = 0; j < 5; j++) { const a = zs[1] + (zs[2] - zs[1]) * (j / 5); k.box('wood', j % 2 ? G : F, 0.14, 0.2, Math.max(0.3, a - zs[2] + 0.2), x, H(a) - 0.26, s * (a + zs[2]) / 2); k.box('wood', G, 0.22, 0.13, 0.26, x, H(a) - 0.06, s * a); }
          }
          if (hoi) continue;
          const c0 = H(zs[2]) - 0.5; k.box('wood', F, 0.26, 0.36, zs[2] * 2 + 0.6, x, c0, 0);
          for (let j = 0; j < 5; j++) { const a = zs[2] * (1 - j / 5.5), q = H(a) - 0.2; k.box('wood', j % 2 ? F : G, 0.17, 0.17, a * 2 + 0.3, x, q, 0); for (const s of hai) k.box('wood', G, 0.26, 0.13, 0.28, x, q - 0.14, s * (a - 0.05)); }
          for (const s of hai) for (const q of hai) dauDu(k, x + q * 0.2, c0 + 0.1, s * (zs[2] - 0.05), q * 90, G); // đầu dư chạm đầu rồng
        }
        for (const s of hai) { for (const z of zs) k.box('wood', F, cw - (z === zs[2] ? o.gian[0] * 2 : 0), 0.22, 0.14, 0, top(0, z) - 0.6, s * z); for (let j = 1, n = Math.round(hd / 0.62); j <= n; j++) { const v = j / n, z = hd * (1 - v), L = hw + (rl - hw) * v - 0.35; k.beam('wood', 0x664630, [-L, top(0, z) - 0.17, s * z], [L, top(0, z) - 0.17, s * z], 0.1); } }
        for (let i = 0; i < o.gian.length; i++) for (const s of hai) k.at((xs[i] + xs[i + 1]) / 2, 0, 0, s > 0 ? 0 : 180, () => D.frieze(k, 'wood', G, o.gian[i] * 0.82, 0.22, top(0, zs[1]) - 0.92, zs[1] + 0.02));
      });
      banTho(k, o, giua, cd, e);
      k.at(0, e, 0, 0, () => A.roof(k, hw * 2, hd * 2, o.rh, { color: X.NAU, orn: o.rong ? 'dragon' : 'plain', ridge, lift: o.lift, ridgeColor: 0xbcb6a8 }));
      for (const s of hai) { // bờ nóc dày, đấu hai đầu và khúc nguỷnh giật cấp trên bờ dải
        k.box('plaster', 0xbcb6a8, 0.62, 0.95, 0.62, s * (rl - 0.05), e + o.rh - 0.3, 0);
        k.fine(() => { for (const q of hai) { const a = 0.34, x = s * (rl + (hw - rl) * a), z = q * hd * a, yy = e + o.rh * ((1 - SAG) * (1 - a) + SAG * (1 - a) ** 2); k.box('plaster', 0xbcb6a8, 0.5, 0.62, 0.5, x, yy, z); k.ball('plaster', 0xa8a294, 0.24, x, yy + 0.78, z); } });
      }
      k.box('plaster', 0xbcb6a8, rl * 2, 0.5, 0.34, 0, e + o.rh - 0.12, 0);
    });
  });
  if (tien.length) X.lienHoan(k, z0 - d, tien);
}
/** Đầu dư: khúc gỗ tròn vươn từ đầu cột cái vào gian, chạm đầu rồng. */
function dauDu(k: Kit, x: number, y: number, z: number, ry: number, c: number) {
  k.at(x, y, z, ry, () => { k.beam('wood', c, [0, 0, 0], [0, 0.06, 0.5], 0.15, 0.2); k.ball('wood', c, 0.11, 0, 0.07, 0.48, 1.1, 9); for (const s of hai) { k.ball('wood', dam(c, 1.3), 0.035, s * 0.07, 0.14, 0.32); k.tube('wood', dam(c, 1.1), [[s * 0.06, 0.12, 0.24], [s * 0.13, 0.24, 0.1], [s * 0.1, 0.34, -0.05]], 0.02, 5); } });
}
/** Hai cánh sàn gỗ kê trên chân tảng, lòng thuyền ở giữa; gầm sàn rỗng nhìn thấu. */
function sanGo(k: Kit, xs: number[], m: number, cd: number, y: number, go: number, hoa?: boolean) {
  const x0 = xs[m + 1] - 0.15, x1 = xs[xs.length - 1] + 0.12, W = x1 - x0;
  for (const s of hai) k.at(s * (x0 + W / 2), 0, 0, 0, () => {
    k.box('wood', dam(go, 1.15), W, 0.07, cd + 0.1, 0, y - 0.07, 0); k.floor(W, cd + 0.1, y); for (const z of hai) k.solid(W, 0.2, y - 0.1, 0, z * cd / 2); k.solid(0.2, cd, y - 0.1, s * W / 2, 0);
    k.at(-s * (W / 2 + 0.24), 0, cd * 0.12, 0, () => { k.box('wood', go, 0.48, y / 2, 1.7, 0, 0, 0); k.floor(0.48, 1.7, y / 2); }); // bục bước lên sàn
    k.fine(() => {
      for (let z = -cd / 2; z <= cd / 2 + 0.01; z += cd / 6) k.box('wood', dam(go, 0.8), W, 0.16, 0.13, 0, y - 0.23, z);
      for (let i = 0, n = Math.round(W / 0.9); i <= n; i++) k.box('wood', dam(go, 0.7), 0.08, 0.1, cd, (i / n - 0.5) * W, y - 0.17, 0);
      for (let i = 1, n = Math.round(cd / 0.34); i < n; i++) k.box('wood', dam(go, 0.5), W - 0.1, 0.004, 0.012, 0, y, (i / n - 0.5) * cd); // khe ván
      for (const [x, z] of [[-W * 0.22, -cd * 0.2], [W * 0.2, cd * 0.12]] as const) k.at(x, y, z, 0, () => { k.box('thatch', 0xc2a468, 1.8, 0.015, 1.3); k.cyl('metal', C.bronze, 0.26, 0.22, 0.04, 0, 0.02, 0, 16); k.lathe('smooth', 0xdfe4e6, [[0.07, 0.06], [0.1, 0.12], [0.08, 0.2], [0.03, 0.22]], 12); for (let i = 0; i < 4; i++) k.cyl('smooth', 0xdfe4e6, 0.035, 0.025, 0.045, Math.cos(i * 1.57) * 0.16, 0.06, Math.sin(i * 1.57) * 0.16, 8); });
    });
    if (hoa) for (const z of hai) k.at(0, 0, z * cd / 2, 0, () => { k.box('plaster', 0xd6d2c6, W, 0.12, 0.16); k.box('plaster', 0xd6d2c6, W, 0.08, 0.16, 0, y - 0.3, 0); k.fine(() => { for (let i = 0, n = Math.round(W / 0.34); i < n; i++) { const x = ((i + 0.5) / n - 0.5) * W; k.box('plaster', 0xcfcabc, 0.07, y - 0.36, 0.12, x, 0.1, 0); k.box('plaster', 0xcfcabc, 0.24, 0.07, 0.12, x, y * 0.4, 0); } }); });
  });
}
/** Vách bao quanh hàng cột hiên. Gian giữa phía trước luôn để trống làm lối vào. */
function vach(k: Kit, o: DinhGo, xs: number[], m: number, cd: number, go: number) {
  const y = o.san, H = o.hien - 0.32, F = dam(go, 0.86), G = dam(go, 1.08);
  /** Một khoang dài L, mặt ngoài quay về +z cục bộ; `mo` là khoang có cửa sổ mở. */
  const khoang = (L: number, mo: boolean, sauLung: boolean) => {
    const a = L - 0.3; k.solid(a, 0.16, H - y, 0, 0, y); k.box('wood', F, a, 0.16, 0.14, 0, y - 0.05, 0); k.box('wood', F, a, 0.15, 0.13, 0, H - 0.15, 0);
    if (o.vach === 'tuong' || (sauLung && o.vach === 'cua')) { k.box('plaster', o.voi ?? 0xd2c8b0, a, H - y, 0.26, 0, y, 0); return; }
    if (o.vach === 'ho') { k.box('wood', G, a, 0.09, 0.1, 0, y + 0.72, 0); k.fine(() => { for (let i = 0, n = Math.round(a / 0.2); i < n; i++) k.lathe('wood', G, [[0.022, 0], [0.04, 0.15], [0.02, 0.3], [0.04, 0.48], [0.022, 0.62]], 7, ((i + 0.5) / n - 0.5) * a, y + 0.1, 0); }); return; }
    if (o.vach === 'cua') { A.doors(k, a, H - y - 0.2, 0, Math.max(2, Math.round(a / 0.8)), go); return; }
    const h1 = o.vach === 'song' ? 0.8 : 1.02, n = Math.max(2, Math.round(a / 1.1)), p = a / n;
    for (let i = 0; i < n; i++) { const x = (i + 0.5 - n / 2) * p; k.box('wood', i % 2 ? go : G, p - 0.05, h1 - 0.1, 0.055, x, y + 0.1, 0); k.fine(() => { k.box('wood', F, 0.09, H - y - 0.2, 0.11, x - p / 2 + 0.02, y + 0.08, 0); k.box('wood', G, p - 0.34, h1 - 0.42, 0.085, x, y + 0.26, 0); }); }
    k.box('wood', F, a, 0.1, 0.12, 0, y + h1, 0); const h2 = H - y - h1 - 0.24;
    if (o.vach === 'song' || mo) k.fine(() => { for (let i = 0, q = Math.round(a / 0.13); i < q; i++) if (!mo || o.vach === 'song') k.box('wood', G, 0.045, h2, 0.045, ((i + 0.5) / q - 0.5) * a, y + h1 + 0.09, 0); });
    else for (let i = 0; i < n; i++) { const x = (i + 0.5 - n / 2) * p; k.box('wood', i % 2 ? G : go, p - 0.06, h2, 0.045, x, y + h1 + 0.09, 0); k.fine(() => { for (const t of hai) k.box('wood', F, p - 0.1, 0.05, 0.075, x, y + h1 + 0.09 + h2 * (0.5 + t * 0.36), 0); }); }
  };
  for (const s of hai) for (let i = 0; i < o.gian.length; i++) { if (i === m && (s > 0 || o.hc)) continue; if (s < 0 && o.hc && Math.abs((xs[i] + xs[i + 1]) / 2) < ((o.ong?.[0] ?? 3) + 0.4) / 2) continue; k.at((xs[i] + xs[i + 1]) / 2, 0, s * cd / 2, s > 0 ? 0 : 180, () => khoang(o.gian[i], s > 0 && (i + m) % 3 === 1, s < 0)); }
  const zh = [-cd / 2, -cd * 0.335, -cd * 0.15, cd * 0.15, cd * 0.335, cd / 2];
  for (const s of hai) for (let j = 0; j < 5; j++) k.at(s * xs[xs.length - 1], 0, (zh[j] + zh[j + 1]) / 2, s * 90, () => khoang(zh[j + 1] - zh[j], j === 2, true));
}
function banTho(k: Kit, o: DinhGo, giua: number, cd: number, e: number) {
  const W = Math.min(3, giua - 1.1);
  if (o.gacTho) { // gác lửng ở nửa sau gian giữa, bàn thờ đặt trên gác
    k.at(0, 0, -cd * 0.24, 0, () => { const y = 1.75, G = giua - 0.5, S = cd * 0.17; for (const x of hai) for (const z of hai) k.box('wood', 0x553826, 0.16, y, 0.16, x * (G / 2 - 0.1), 0, z * S / 2, { solid: true }); k.box('wood', 0x6a4630, G, 0.12, S, 0, y, 0); k.solid(G, S, 2.4); k.box('wood', SON, W * 0.8, 0.7, 0.8, 0, y + 0.12, -S * 0.15); k.box('wood', SON, G, y - 0.1, 0.06, 0, 0, S / 2); k.fine(() => { D.frieze(k, 'gold', VANG, G * 0.8, 0.26, y * 0.6, S / 2 + 0.04); D.offerings(k, W * 0.7, y + 0.82, -S * 0.15); k.box('wood', 0x553826, G, 0.08, 0.08, 0, y + 0.7, S / 2); for (let i = 0; i < 16; i++) k.box('wood', 0x6a4630, 0.05, 0.6, 0.05, ((i + 0.5) / 16 - 0.5) * G, y + 0.1, S / 2); }); });
  }
  k.at(0, 0.03, o.gacTho ? -cd * 0.05 : -cd * 0.2, 0, () => { k.box('wood', SON, W, 1.12, 1); k.box('gold', VANG, W + 0.1, 0.08, 1.1, 0, 1.1, 0); k.solid(W, 1.1, 1.6); k.fine(() => { D.offerings(k, W - 0.3, 1.18, 0); D.frieze(k, 'gold', VANG, W - 0.2, 0.26, 0.6, 0.52); D.frieze(k, 'gold', VANG, W - 0.2, 0.2, 0.2, 0.52); }); });
  k.fine(() => { D.cuaVong(k, giua - 0.5, e + 0.2, -cd * 0.15 + 0.34); for (const s of hai) D.cauDoi(k, s * giua / 2, 0.9, cd * 0.15 + 0.32, 1.9, 0.3); k.sign(o.ten, Math.min(2.2, giua * 0.6), 0.55, 0, e + 0.42, cd * 0.335 + 0.2, { bg: '#5a1a12' }); });
  for (const s of hai) A.crane(k, s * (W / 2 + 0.25), -cd * 0.06, 1.7); k.lamp(0, 2.5, 0.4, 0xffb060, 1.1);
}
