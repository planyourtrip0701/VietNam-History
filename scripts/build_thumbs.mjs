/**
 * Chụp ảnh thu nhỏ từ chính cảnh 3D của ứng dụng. Cần Playwright và máy chủ phát triển đang chạy.
 *   node scripts/build_thumbs.mjs http://127.0.0.1:5199/ [phần/tổng] [mã địa điểm…]
 * Bỏ qua ảnh đã có; xoá tệp cũ hoặc nêu đích danh mã để chụp lại.
 */
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [url, share = '0/1', ...only] = process.argv.slice(2), [part, total] = share.split('/').map(Number), OUT = new URL('../public/data/anh/', import.meta.url).pathname; mkdirSync(OUT, { recursive: true });
/** Góc chụp riêng khi hướng mặc định không thấy công trình: [x, z, góc máy quay, độ cúi, khoảng cách, góc mở]. */
const VIEW = JSON.parse((await import('node:fs')).readFileSync(new URL('./thumb_views.json', import.meta.url), 'utf8'));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let p = null, n = 0;
const open = async () => {
  await p?.close(); p = await b.newPage({ viewport: { width: 768, height: 432 }, reducedMotion: 'reduce' /* vào thẳng góc đi bộ, không lượn máy quay */ }); p.on('pageerror', (e) => console.log('LỖI', e.message.slice(0, 200))); p.on('console', (m) => m.type() === 'error' && console.log('LỖI', m.text().slice(0, 400)));
  await p.addInitScript(() => localStorage.setItem('vn3d-1', JSON.stringify({ quality: 'medium', diem: false, onboarded: true }))); await p.goto(url + '#/ban-do'); await p.waitForFunction(() => window.vn3d && !document.getElementById('boot'), null, { timeout: 90000 });
  await p.evaluate(() => { const a = window.vn3d.app; a.renderer.setAnimationLoop(null); a.renderer.compileAsync = () => Promise.resolve(); });
};
await open(); const ids = (await p.evaluate(() => window.vn3d.sites.map((s) => s.id))).filter((id, i) => (only.length ? only.includes(id) : i % total === part && !existsSync(`${OUT}${id}.jpg`)));
for (const id of ids) {
  if (n && n % 40 === 0) await open(); // tránh dồn bộ nhớ đồ hoạ
  const t = Date.now(), data = await p.evaluate(async ({ id, v }) => {
    const a = window.vn3d.app, idle = { x: 0, y: 0, run: false, jump: false }; await a.enter(id); const w = a.world; if (a.site?.id !== id) return null; await new Promise((r) => setTimeout(r, 500));
    if (v) { w.body.spawn(v[0], v[1]); w.yaw = (v[2] * Math.PI) / 180; w.heading = w.yaw + Math.PI; w.pitch = v[3]; w.dist = v[4]; } else { w.dist = Math.min(w.dist, 6); w.pitch = 0.02; }
    w.camera.fov = v?.[5] ?? 38; w.camera.updateProjectionMatrix();
    w.showSpots(false); for (let i = 0; i < 12; i++) w.update(0.1, idle); w.hero.root.visible = false; for (const q of w.npcs) if (w.guide && q.hx === w.guide.x && q.hz === w.guide.z) q.c.root.visible = false; a.stage.render(w);
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 480; c.height = 270; g.imageSmoothingQuality = 'high'; g.drawImage(a.renderer.domElement, 0, 0, 480, 270); return c.toDataURL('image/jpeg', 0.8);
  }, { id, v: VIEW[id] ?? null }).catch((e) => (console.log(id, 'HỎNG', e.message.slice(0, 200)), null));
  if (data) { writeFileSync(`${OUT}${id}.jpg`, Buffer.from(data.split(',')[1], 'base64')); console.log(++n, id, Date.now() - t); } else await open();
}
await b.close();
