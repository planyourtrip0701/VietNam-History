/**
 * Mở từng địa điểm trong bản build thật và kiểm tự động: không lỗi, khung hình không đen, người chơi đứng được, tải trọng trong ngân sách.
 *   npm run build && node scripts/quet_371.mjs [phần/tổng] [mã ...]
 * Kết quả từng nơi: .cache/quet/<phần>.json. Đo bằng WebGL phần mềm nên không nói gì về FPS.
 */
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { preview } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright'), [phan = '1/1', ...ma] = process.argv.slice(2), [i, n] = phan.split('/').map(Number);
if (!(i >= 1 && i <= n)) { console.error('Cách dùng: node scripts/quet_371.mjs 1/3 [mã nơi …]'); process.exit(2); }
/** Ngân sách mức Thấp, mức của điện thoại. */
const TRAN = { tamGiac: 2.2e6, lenh: 900, anhMB: 140 };
/** Ngoại lệ đã xem xét. Quanh Nhà thờ Lớn Hà Nội có đủ ba kiểu nhà phố, biển hiệu và nhiều bảng tên nên ảnh lên 141 MB; đặt trần riêng để nó không tăng thêm. */
const NGOAI_LE = { 'nha-tho-lon': { anhMB: 145 } };
const sv = process.env.BASE_URL ? null : await preview({ preview: { port: 0, host: '127.0.0.1' }, logLevel: 'error' }), BASE = process.env.BASE_URL ?? sv.resolvedUrls.local[0];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), out = []; let p, loi = [];
const mo = async () => {
  await p?.context().close(); const c = await b.newContext({ viewport: { width: 320, height: 200 }, reducedMotion: 'reduce' }); p = await c.newPage(); p.on('pageerror', (e) => loi.push(e.message)); p.on('console', (m) => m.type() === 'error' && loi.push(m.text().slice(0, 300)));
  await p.addInitScript(() => localStorage.setItem('vn3d-1', JSON.stringify({ quality: 'low', onboarded: true }))); await p.goto(`${BASE}#/ban-do`); await p.waitForFunction(() => window.vn3d && !document.getElementById('boot'), null, { timeout: 90000 });
  await p.evaluate(() => { const r = window.vn3d.app.renderer; r.setAnimationLoop(null); r.compileAsync = () => Promise.resolve(); });
};
await mo(); const ds = ma.length ? ma : (await p.evaluate(() => window.vn3d.sites ?? [])).map((s) => s.id ?? s); if (!ds.length) throw new Error('không lấy được danh sách địa điểm');
let dem = 0;
for (const id of ds.filter((_, k) => k % n === i - 1)) {
  if (dem++ % 30 === 29) await mo(); loi = []; let r;
  try {
    r = await p.evaluate(async (id) => {
      const a = window.vn3d.app, t = performance.now(); await a.enter(id); const w = a.world; if (!w || a.site?.id !== id) return { loi: 'không dựng được cảnh' }; const vao = Math.round(performance.now() - t), idle = { x: 0, y: 0, run: false, jump: false };
      for (let k = 0; k < 6; k++) w.update(0.1, idle); const y0 = w.body.y, x0 = w.body.x, z0 = w.body.z; for (let k = 0; k < 12; k++) w.update(0.1, { x: 0, y: 1, run: false, jump: false }); const di = Math.hypot(w.body.x - x0, w.body.z - z0);
      const R = a.renderer; R.info.autoReset = false; R.info.reset(); a.stage.render(w); const lenh = R.info.render.calls, tamGiac = R.info.render.triangles; R.info.autoReset = true;
      const c = document.createElement('canvas'); c.width = 64; c.height = 40; const g = c.getContext('2d'); g.drawImage(R.domElement, 0, 0, 64, 40); const d = g.getImageData(0, 0, 64, 40).data; let s = 0, s2 = 0; for (let k = 0; k < d.length; k += 4) { const v = (d[k] + d[k + 1] + d[k + 2]) / 3; s += v; s2 += v * v; } const tb = s / 2560;
      const co = new Set(); let B = 0; w.scene.traverse((o) => { for (const m of [o.material].flat()) if (m) for (const v of Object.values(m)) if (v?.isTexture && !co.has(v.source)) { co.add(v.source); const q = v.image; B += v.isCompressedTexture && v.mipmaps[0]?.data ? v.mipmaps.reduce((e, z) => e + z.data.byteLength, 0) : (q?.width ?? 0) * (q?.height ?? 0) * (q?.depth ?? 1) * 5.33; } });
      return { vao, lenh, tamGiac, anhMB: Math.round(B / 1e6), sang: Math.round(tb), lech: Math.round(Math.sqrt(Math.max(0, s2 / 2560 - tb * tb))), di: +di.toFixed(2), y: +y0.toFixed(1), diem: w.kit.spots.length, cao: Number.isFinite(y0) };
    }, id);
  } catch (e) { r = { loi: e.message.split('\n')[0] }; await mo(); }
  const hong = []; if (r.loi) hong.push(r.loi); else { if (loi.length) hong.push(...new Set(loi)); if (r.sang < 6 || r.lech < 4) hong.push('khung hình gần như một màu'); if (!r.cao) hong.push('người chơi rơi khỏi cảnh'); if (r.di < 0.3) hong.push('không bước tới được từ chỗ bắt đầu'); if (!r.diem) hong.push('không có điểm dừng'); for (const [k, v] of Object.entries({ ...TRAN, ...NGOAI_LE[id] })) if (r[k] > v) hong.push(`${k} ${r[k]} vượt ${v}`); }
  out.push({ id, ...r, hong }); if (hong.length) console.log(id, hong.join('; '));
}
mkdirSync('.cache/quet', { recursive: true }); writeFileSync(`.cache/quet/${i}.json`, JSON.stringify(out)); console.log(`phần ${phan}: ${out.length} nơi, ${out.filter((o) => o.hong.length).length} nơi có vấn đề`);
await b.close(); await sv?.close(); process.exit(!out.length || out.some((o) => o.hong.length) ? 1 : 0);
