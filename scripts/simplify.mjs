// Phụ trợ cho build_scans.py: rút gọn lưới (Float32 vị trí + Uint32 chỉ số) bằng meshoptimizer.
import { readFileSync, writeFileSync } from 'node:fs'; import { MeshoptSimplifier as S } from 'meshoptimizer';
const [, , p, i, out, ...t] = process.argv, u = (f, C) => { const b = readFileSync(f); return new C(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }, P = u(p, Float32Array), I = u(i, Uint32Array); await S.ready;
t.forEach((n, k) => { const [J, e] = S.simplify(I, P, 3, +n * 3, 1, ['Prune', 'Regularize']); writeFileSync(out + k, Buffer.from(J.buffer, J.byteOffset, J.byteLength)); console.log(+n, '→', J.length / 3, 'sai số', e.toFixed(5)); });
