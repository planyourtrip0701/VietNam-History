// Nướng thú từ các mô hình .glb (giấy phép CC BY, xem ANIMALS) thành lưới nhẹ + khung chuyển động.
//   npx vite --port 5199 & node scripts/bake_animals.mjs <thư mục chứa glb> [loài…]
import { createRequire } from 'node:module'; import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright'), src = process.argv[2], only = process.argv.slice(3), dir = 'public/data/animals/'; mkdirSync(dir, { recursive: true });
const A = JSON.parse(readFileSync(new URL('./animals.json', import.meta.url), 'utf8')), ids = Object.keys(A).filter((k) => !only.length || only.includes(k));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
await Promise.all([0, 1, 2].map(async () => { const p = await b.newPage(); await p.route('**/glb/*', (r) => r.fulfill({ body: readFileSync(`${src}/${r.request().url().split('/').pop()}`), contentType: 'model/gltf-binary' })); await p.goto((process.env.BASE ?? 'http://127.0.0.1:5199/') + 'scripts/bake_animals.html'); await p.waitForFunction('window.ok', null, { timeout: 40000 });
  while (ids.length) { const k = ids.shift(), o = A[k]; try { const r = await p.evaluate(([u, o]) => bake(u, o), [`/glb/${o.src}.glb`, { ...o, info: !!process.env.INFO }]); if (process.env.INFO) { console.log(k, JSON.stringify(r)); continue; } writeFileSync(`${dir}${k}.json`, JSON.stringify(r.json)); writeFileSync(`${dir}${k}.webp`, Buffer.from(r.img.split(',')[1], 'base64')); console.log(k, 'đỉnh', r.json.n, 'tam giác', r.tri, 'cao', r.json.H.toFixed(2), 'dài', r.json.L.toFixed(2)); } catch (e) { console.log(k, 'LỖI', e.message.slice(0, 200)); } } }));
await b.close();
