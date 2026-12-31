/** Chuẩn bị văn bản cho giọng đọc: đổi số, năm, số La Mã, đơn vị, chữ tắt thành chữ đọc được. Dùng chung cho script dựng lời đọc và giọng của trình duyệt. */
const D = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];

function under100(n: number): string {
  const t = Math.floor(n / 10), u = n % 10; if (t === 0) return D[u];
  const unit = u === 0 ? '' : u === 5 ? ' lăm' : u === 1 && t > 1 ? ' mốt' : u === 4 && t > 1 ? ' tư' : ` ${D[u]}`;
  return (t === 1 ? 'mười' : `${D[t]} mươi`) + unit;
}
function under1000(n: number, full: boolean): string {
  const h = Math.floor(n / 100), r = n % 100; if (!h && !full) return under100(r);
  return `${D[h]} trăm` + (r === 0 ? '' : r < 10 ? ` linh ${D[r]}` : ` ${under100(r)}`);
}
/** Đọc số nguyên không âm tới hàng tỷ. */
export function readNumber(n: number): string {
  if (n < 1000) return under1000(n, false);
  const out: string[] = []; let rest = n, started = false;
  for (const [size, name] of [[1e9, ' tỷ'], [1e6, ' triệu'], [1e3, ' nghìn'], [1, '']] as const) {
    const g = Math.floor(rest / size); rest %= size;
    if (g || (size === 1 && !started)) { out.push(under1000(g, started) + name); started = true; }
  }
  return out.join(' ');
}
const R: Record<string, number> = { I: 1, V: 5, X: 10, L: 50 };
export const roman = (s: string) => [...s].reduce((a, c, i, l) => a + (R[c] < (R[l[i + 1]] ?? 0) ? -R[c] : R[c]), 0);

const UNITS: [RegExp, string][] = [
  [/(\d)\s?km²/g, '$1 ki lô mét vuông'], [/(\d)\s?m²/g, '$1 mét vuông'], [/(\d)\s?m³/g, '$1 mét khối'], [/(\d)\s?km\b/g, '$1 ki lô mét'], [/(\d)\s?cm\b/g, '$1 xăng ti mét'], [/(\d)\s?mm\b/g, '$1 mi li mét'],
  [/(\d)\s?kg\b/g, '$1 ki lô gam'], [/(\d)\s?ha\b/g, '$1 héc ta'], [/(\d)\s?m\b(?![\p{L}])/gu, '$1 mét'], [/(\d)\s?%/g, '$1 phần trăm'], [/(\d)\s?°C/g, '$1 độ C'], [/(\d)\s?MW\b/g, '$1 mê ga oát'],
];
const WORDS: [RegExp, string][] = [
  [/\bTCN\b/g, 'trước Công nguyên'], [/\bSCN\b/g, 'sau Công nguyên'], [/\bUNESCO\b/g, 'U-nét-xcô'], [/\bASEAN\b/g, 'A-xê-an'], [/\bTP\.?\s?HCM\b/g, 'Thành phố Hồ Chí Minh'], [/\bTP\.\s?/g, 'thành phố '],
  [/\bUBND\b/g, 'Uỷ ban nhân dân'], [/\bATK\b/g, 'A tê ca'], [/\bB-?52\b/g, 'B năm mươi hai'], [/\bVQG\b/g, 'Vườn quốc gia'], [/\bGS\.\s?/g, 'giáo sư '], [/\bTS\.\s?/g, 'tiến sĩ '], [/&/g, ' và '], [/\bvs\.?\b/g, 'và'],
];

export function speakable(text: string): string {
  let s = ` ${text.normalize('NFC')} `;
  s = s.replace(/(ngày\s+)?\b(\d{1,2})\/(\d{1,2})\/(\d{3,4})\b/gi, (_, _w, d, m, y) => `ngày ${+d} tháng ${+m} năm ${y}`);
  s = s.replace(/(tháng\s+)?\b(\d{1,2})\/(\d{4})\b/gi, (_, _w, m, y) => `tháng ${+m} năm ${y}`);
  s = s.replace(/(ngày|đêm|sáng|trưa|chiều|tối)\s+(\d{1,2})\/(\d{1,2})\b/gi, (_, w, d, m) => `${w} ${+d} tháng ${+m}`);
  for (const [re, to] of WORDS) s = s.replace(re, to);
  s = s.replace(/\b3D\b/g, 'ba đê').replace(/(\p{Lu})(?=\d)|(\d)(?=\p{Lu})/gu, '$1$2 '); // G4 thành "G bốn"
  s = s.replace(/\b[IVXL]{2,}\b/g, (m) => String(roman(m))).replace(/((?:thế kỷ|thứ|khoá|khóa|khu|loại|đợt|giai đoạn)\s+)([IVX])\b/gi, (_, a, b) => a + roman(b));
  s = s.replace(/(\d)\.(?=\d{3}(?!\d))/g, '$1');
  s = s.replace(/(\d)\s*[–—-]\s*(?=\d)/g, '$1 đến ').replace(/(\d+)\/(\d+)/g, '$1 $2');
  for (const [re, to] of UNITS) s = s.replace(re, to);
  s = s.replace(/(\d+),(\d+)/g, (_, a, b) => `${readNumber(+a)} phẩy ${b.length <= 2 && b[0] !== '0' ? readNumber(+b) : [...b as string].map((c) => D[+c]).join(' ')}`);
  s = s.replace(/\d+/g, (m) => (m.length > 1 && m[0] === '0' ? [...m].map((c) => D[+c]).join(' ') : readNumber(+m)));
  return s.replace(/[“”"«»()[\]]/g, ' ').replace(/\s+[–—-]\s+/g, ', ').replace(/\s*;\s*/g, ', ').replace(/\s+/g, ' ').replace(/ ([,.!?:])/g, '$1').trim();
}

/** Tách câu để làm phụ đề và mốc thời gian. Không tách ở chữ tắt hay số thứ tự. */
export function sentences(text: string): string[] {
  const parts = text.replace(/\s+/g, ' ').trim().split(/(?<=[.!?…])\s+(?=["“(]?[\p{Lu}\d])/u), out: string[] = [];
  for (const p of parts) { const prev = out[out.length - 1]; if (prev && /(?:^|\s)(?:TP|GS|TS|St|Mr|[A-Z])\.$/.test(prev)) out[out.length - 1] = `${prev} ${p}`; else if (p) out.push(p); }
  return out;
}
/** Ước lượng thời gian đọc bằng mắt khi không có giọng, tính bằng giây. */
export const readingTime = (s: string) => Math.max(1.8, 0.9 + s.length / 15);
