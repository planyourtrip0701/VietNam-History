import type { DiaSu, Moc, NguonMoc } from '../data/moc.ts';

/** Chia mốc cho các điểm dừng theo đúng thứ tự thời gian: đi từ điểm đầu tới điểm cuối là đi hết dòng lịch sử. */
export function chiaMoc(moc: readonly Moc[], diem: number): Moc[][] {
  const out: Moc[][] = Array.from({ length: diem }, () => []); if (!diem) return out;
  const n = moc.length; moc.forEach((m, i) => out[n >= diem ? Math.floor((i * diem) / n) : Math.round((i * (diem - 1)) / Math.max(1, n - 1))].push(m)); return out;
}

const LA: Record<string, number> = { I: 1, V: 5, X: 10 };
/** Năm để so thứ tự; âm là trước Công nguyên, null khi thời điểm không có con số nào. */
export function namCua(khi: string): number | null {
  const tk = /thế kỷ (\d+|[IVX]+)( TCN)?/i.exec(khi);
  if (tk) { const v = /\d/.test(tk[1]) ? +tk[1] : [...tk[1]].reduce((a, c, i, l) => a + (LA[c] < (LA[l[i + 1]] ?? 0) ? -LA[c] : LA[c]), 0); return tk[2] ? -v * 100 : (v - 1) * 100 + (/cuối/i.test(khi.slice(0, tk.index + 1)) ? 70 : /giữa/i.test(khi.slice(0, tk.index + 1)) ? 40 : 0); }
  const s = khi.replace(/(\d)\.(\d{3})\b/g, '$1$2').match(/\d+/g); if (!s) return null; const y = s.find((x) => x.length >= 3) ?? s[s.length - 1]; return /TCN/.test(khi) ? -+y : +y;
}

export const lienKet = (n: NguonMoc): [string, string] => typeof n === 'string' ? [`Wikipedia: ${n}`, `https://vi.wikipedia.org/wiki/${encodeURIComponent(n.replace(/ /g, '_'))}`] : n;
export const nguonCua = (d: DiaSu, wiki?: string): [string, string][] => (d.nguon ?? (wiki ? [wiki] : [])).map(lienKet);
