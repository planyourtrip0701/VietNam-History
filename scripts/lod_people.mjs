// Thêm chỉ số tam giác rút gọn (l1) cho từng mảnh lưới, dùng chung đỉnh với bản đầy đủ.
import { readFileSync, writeFileSync } from 'node:fs';
import { MeshoptSimplifier as S } from 'meshoptimizer';
await S.ready; const dir = process.argv[2] ?? 'public/data/people';
const buf = (s) => { const b = Buffer.from(s, 'base64'); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
const R = { head: 0.28, hands: 0.1, arms: 0.4, feet: 0.12, legs: 0.35, brow: 0.5, lash: 0.3, eyes: 0.6 };
for (const n of ['nu', 'nam', 'ba', 'ong', 'be']) {
  const f = `${dir}/${n}.json`, d = JSON.parse(readFileSync(f, 'utf8')); let a = 0, b = 0;
  for (const [k, p] of Object.entries(d.parts)) {
    const pos = Float32Array.from(new Int16Array(buf(p.p)), (v) => v / 10000), idx = Uint32Array.from(new Uint16Array(buf(p.i))); const r = R[k] ?? (k.startsWith('hair') ? 0.45 : 0.45);
    const [out] = S.simplify(idx, pos, 3, Math.floor((idx.length * r) / 3) * 3, 0.06); p.l = Buffer.from(Uint16Array.from(out).buffer).toString('base64'); a += idx.length / 3; b += out.length / 3;
  }
  writeFileSync(f, JSON.stringify(d)); console.log(n, a, '→', b);
}
