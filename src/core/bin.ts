/** Đọc mảng nhị phân gói trong JSON một chuỗi base64 (xem `dump` trong scripts/build_map.py). */
export async function fetchBin(url: string): Promise<ArrayBuffer> {
  const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`);
  const s = atob(((await r.json()) as [string])[0]), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
  return a.buffer;
}
