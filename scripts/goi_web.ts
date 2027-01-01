/**
 * Gộp ảnh thu nhỏ và lời đọc của `dist/` thành ít tệp, cho nơi lưu trữ giới hạn số tệp (trang artifact: 512).
 *   npm run build && node --no-warnings --experimental-strip-types scripts/goi_web.ts   → .cache/web/
 * Mã ứng dụng giữ nguyên: `g/goi.js` nạp trước, đổi đường dẫn ảnh và lời đọc sang phần tương ứng trong gói.
 */
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { SITES } from '../src/data/sites/index.ts';
const O = '.cache/web/', MOI = 5; rmSync(O, { recursive: true, force: true });
cpSync('dist', O, { recursive: true, filter: (f) => !/data\/(anh|loi)\/.+\.(jpg|mp3)$/.test(f) && !f.includes('.phan') }); mkdirSync(O + 'g');
const tinh = [...new Set(SITES.map((s) => s.prov))], anh: Record<string, number> = {}, loi: Record<string, [number, number, number]> = {};
tinh.forEach((p, i) => { const g: Record<string, string> = {}; for (const s of SITES) if (s.prov === p) { g[s.id] = readFileSync(`dist/data/anh/${s.id}.jpg`, 'base64'); anh[s.id] = i; } writeFileSync(`${O}g/a${i}.json`, JSON.stringify(g)); });
const mp3 = readdirSync('dist/data/loi').filter((f) => f.endsWith('.mp3')).sort(); let so = 0;
for (; so * MOI < mp3.length; so++) { const b = mp3.slice(so * MOI, (so + 1) * MOI).map((f) => [f.slice(0, -4), readFileSync(`dist/data/loi/${f}`)] as const); let at = 0; for (const [k, d] of b) { loi[k] = [so, at, at += d.length]; } writeFileSync(`${O}g/l${so}.mp3`, Buffer.concat(b.map((x) => x[1]))); }
writeFileSync(O + 'g/goi.js', `(() => {
  const ANH = ${JSON.stringify(anh)}, LOI = ${JSON.stringify(loi)}, goi = {}, url = {}, tai = window.fetch.bind(window);
  const lay = (f, kieu) => goi[f] ??= tai('./g/' + f).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r[kieu](); }).catch((e) => { delete goi[f]; throw e; });
  window.fetch = async (u, o) => {
    const k = /data\\/loi\\/([^/]+)\\.mp3$/.exec(String(u?.url ?? u))?.[1], v = k && LOI[k]; if (!v) return tai(u, o);
    const f = 'l' + v[0] + '.mp3', b = await lay(f, 'arrayBuffer'); delete goi[f]; return new Response(b.slice(v[1], v[2]), { headers: { 'Content-Type': 'audio/mpeg' } });
  };
  const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  Object.defineProperty(HTMLImageElement.prototype, 'src', { ...src, set(u) {
    const k = /data\\/anh\\/([^/]+)\\.jpg$/.exec(String(u))?.[1]; if (k === undefined || ANH[k] === undefined) return src.set.call(this, u);
    lay('a' + ANH[k] + '.json', 'json').then((g) => src.set.call(this, url[k] ??= URL.createObjectURL(new Blob([Uint8Array.from(atob(g[k]), (c) => c.charCodeAt(0))], { type: 'image/jpeg' }))), () => src.set.call(this, u));
  } });
})();
`);
const h = readFileSync(O + 'index.html', 'utf8'); if (!h.includes('  <script type="module"')) throw new Error('index.html đổi cấu trúc'); writeFileSync(O + 'index.html', h.replace('  <script type="module"', '  <script src="./g/goi.js"></script>\n  <script type="module"'));
console.log('gói ảnh', tinh.length, 'gói lời', so, 'tổng tệp', readdirSync(O, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).length);
