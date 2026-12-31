import type { Site } from '../../data/types.ts';
import { el } from '../dom.ts';

const NS = 'http://www.w3.org/2000/svg';
const svg = (tag: string, attrs: Record<string, string | number>) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v)); return e; };
/** Sơ đồ thứ tự các chặng theo toạ độ thật. Chặng gần nhau được tách ra vừa đủ để đọc số. */
export function routeMap(sites: readonly Site[], done: readonly string[]): HTMLElement {
  const W = 720, H = 300, pad = 34, k = Math.cos((16 * Math.PI) / 180), xs = sites.map((s) => s.lon * k), ys = sites.map((s) => -s.lat), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0 || 1, h = Math.max(...ys) - y0 || 1, z = Math.min((W - 2 * pad) / w, (H - 2 * pad) / h);
  const p = sites.map((_, i) => [W / 2 + (xs[i] - x0 - w / 2) * z, H / 2 + (ys[i] - y0 - h / 2) * z]);
  for (let t = 0; t < 60; t++) for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) { const dx = p[j][0] - p[i][0] || 0.1, dy = p[j][1] - p[i][1], d = Math.hypot(dx, dy); if (d < 40) { const m = (40 - d) / 2 / d; p[i][0] -= dx * m; p[i][1] -= dy * m; p[j][0] += dx * m; p[j][1] += dy * m; } }
  for (const q of p) { q[0] = Math.max(18, Math.min(W - 18, q[0])); q[1] = Math.max(18, Math.min(H - 18, q[1])); }
  const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `Sơ đồ các chặng: ${sites.map((q) => q.name).join(', ')}` }); s.append(svg('polyline', { points: p.map((q) => q.join(',')).join(' '), class: 'rt' }));
  p.forEach(([x, y], i) => { const g = svg('g', { class: done.includes(sites[i].id) ? 'ok' : '' }), t = svg('text', { x, y: y + 5, 'text-anchor': 'middle' }), title = svg('title', {}); t.textContent = String(i + 1); title.textContent = sites[i].name; g.append(title, svg('circle', { cx: x, cy: y, r: 15 }), t); s.append(g); });
  return el('figure', 'rmap', s, el('figcaption', '', 'Sơ đồ thứ tự các chặng, đặt theo toạ độ. Đường nối không phải đường đi thật.'));
}
