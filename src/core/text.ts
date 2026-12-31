/** Bỏ dấu tiếng Việt để tìm kiếm không cần gõ dấu. */
export const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
export interface Doc { key: string; name: string; extra: string; /** Nơi quan trọng hơn được xếp trước khi tên khớp như nhau. */ weight?: number }
/** Xếp hạng: khớp đầu tên > khớp đầu từ > chứa trong tên > khớp trong thông tin phụ. */
export function search<T extends Doc>(docs: T[], q: string, limit = 30): T[] {
  const f = fold(q); if (!f) return []; const words = f.split(' ');
  return docs.map((d) => { const n = fold(d.name), e = fold(d.extra); if (!words.every((w) => n.includes(w) || e.includes(w))) return null; let s = 0; if (n === f) s += 100; if (n.startsWith(f)) s += 50; if ((' ' + n).includes(' ' + f)) s += 30; if (n.includes(f)) s += 15; for (const w of words) s += (' ' + n).includes(' ' + w) ? 6 : n.includes(w) ? 3 : (' ' + e).includes(' ' + w) ? 1.5 : 0.5; return { d, s: s + (d.weight ?? 0) - n.length * 0.02 }; }).filter((x) => x !== null).sort((a, b) => b!.s - a!.s).slice(0, limit).map((x) => x!.d);
}
