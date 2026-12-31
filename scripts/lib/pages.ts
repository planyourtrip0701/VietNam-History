/** Tải trang nguồn về `.cache/sources` dưới dạng chữ thuần, để các script kiểm chứng dùng chung. */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';

const CACHE = '.cache/sources', UA = { 'user-agent': 'heritage-check/1.0' };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
mkdirSync(CACHE, { recursive: true });

const file = (id: string) => `${CACHE}/${createHash('sha1').update(id).digest('hex').slice(0, 16)}.txt`;

/** Bỏ khác biệt cách đặt dấu (hoà/hòa), khoảng trắng, gạch nối, hoa thường. */
export function norm(s: string) {
  const tone: [RegExp, string][] = [[/([ou])([̣̀́̃̉])([ae])(?![a-zà-ỹ])/giu, '$1$3$2'], [/u([̣̀́̃̉])y(?![a-z])/giu, 'uy$1']];
  let t = s.normalize('NFD');
  for (const [re, to] of tone) t = t.replace(re, to);
  return t.normalize('NFC').replace(/[–—−‑]/g, '-').replace(/[“”"']/g, '').replace(/\s+/g, ' ').toLowerCase();
}
const ENT: Record<string, string> = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', ndash: '–', mdash: '—', agrave: 'à', aacute: 'á', acirc: 'â', atilde: 'ã', egrave: 'è', eacute: 'é', ecirc: 'ê', igrave: 'ì', iacute: 'í', ograve: 'ò', oacute: 'ó', ocirc: 'ô', otilde: 'õ', ugrave: 'ù', uacute: 'ú', yacute: 'ý' };
const unescape = (s: string) => s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
  .replace(/&([A-Za-z]+);/g, (m, n: string) => { const v = ENT[n.toLowerCase()]; return v ? (n[0] === n[0].toUpperCase() && v.length === 1 ? v.toUpperCase() : v) : m; });
const text = (html: string) => unescape(html.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' '));
const wikitext = (s: string) => unescape(s.replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>/g, ' ').replace(/\{\{(?:date|ngày sinh|ngày mất[^|}]*|birth date|death date[^|}]*)\|([^}]*)\}\}/gi, ' $1 ').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/'{2,}/g, '').replace(/<[^>]+>/g, ' '));

/** Vài máy chủ cũ không bắt tay được với TLS của Node, thử lại bằng curl. */
const curl = (url: string) => execFileSync('curl', ['-sSfL', '-A', UA['user-agent'], '-m', '40', '--', url], { encoding: 'utf8', maxBuffer: 3e7 });

async function get(url: string, tries = 3): Promise<string> {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(40000) });
      if (r.ok) return await r.text();
      if (r.status === 503) return curl(url);
      if (r.status !== 429 && r.status < 500) throw new Error(`HTTP ${r.status}`);
      if (i >= tries) throw new Error(`HTTP ${r.status}`);
      await sleep(r.status === 429 ? 25000 : 3000);
    } catch (e) { if (i >= tries) throw e; await sleep(3000); }
  }
}

/** Tải những nguồn chưa có trong bộ đệm. Mã `wiki:Tên bài` lấy qua API Wikipedia, mã khác lấy theo `urlOf`. Trả về nguồn nào hỏng và vì sao. */
export async function ensure(ids: readonly string[], urlOf: (id: string) => string, refresh = false): Promise<Record<string, string>> {
  const fail: Record<string, string> = {}, need = [...new Set(ids)].filter((id) => refresh || !existsSync(file(id)));
  // Wikipedia: gộp 40 bài một lượt để không gọi dồn.
  const wiki = need.filter((i) => i.startsWith('wiki:')).map((i) => i.slice(5));
  for (let i = 0; i < wiki.length; i += 40) {
    const batch = wiki.slice(i, i + 40), alias = new Map<string, string>(), got = new Map<string, string>();
    let cont = '';
    do {
      const u = `https://vi.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(batch.join('|'))}${cont}`;
      const j = JSON.parse(await get(u));
      for (const m of [...(j.query?.normalized ?? []), ...(j.query?.redirects ?? [])]) alias.set(m.from, m.to);
      for (const p of j.query?.pages ?? []) { const t = p.revisions?.[0]?.slots?.main?.content; if (t) got.set(p.title, t); }
      cont = j.continue ? '&' + new URLSearchParams(j.continue).toString() : '';
      await sleep(4000);
    } while (cont);
    for (const t of batch) {
      let k = t; for (let n = 0; n < 3 && !got.has(k) && alias.has(k); n++) k = alias.get(k)!;
      const v = got.get(k); if (v) writeFileSync(file('wiki:' + t), wikitext(v)); else fail['wiki:' + t] = 'không có bài';
    }
  }
  // Mỗi máy chủ gọi tuần tự, nghỉ giữa hai lần để không gây quá tải.
  const byHost = new Map<string, string[]>();
  for (const id of need.filter((i) => !i.startsWith('wiki:'))) { const h = new URL(urlOf(id)).host.toLowerCase(); byHost.set(h, [...(byHost.get(h) ?? []), id]); }
  await Promise.all([...byHost.values()].map(async (list) => {
    for (const id of list) {
      try { writeFileSync(file(id), text(await get(urlOf(id)))); } catch (e) { fail[id] = (e as Error).message; }
      await sleep(1200);
    }
  }));
  return fail;
}
const cache = new Map<string, string>();
/** Nội dung đã chuẩn hoá của một nguồn, rỗng nếu chưa tải được. */
export function page(id: string): string {
  if (!cache.has(id)) cache.set(id, existsSync(file(id)) ? norm(readFileSync(file(id), 'utf8')) : '');
  return cache.get(id)!;
}
export const accessed = (id: string) => (existsSync(file(id)) ? statSync(file(id)).mtime.toISOString().slice(0, 10) : null);
