/** Thống kê thời gian khung hình của một cảnh. `ms` là khoảng cách giữa hai khung liên tiếp. */
export interface KetQua { khung: number; fps: number; p50: number; p95: number; cham: number }
export function thongKe(ms: readonly number[]): KetQua | null {
  const l = ms.filter((v) => v > 0 && Number.isFinite(v)).sort((a, b) => a - b); if (l.length < 10) return null;
  const q = (p: number) => l[Math.min(l.length - 1, Math.floor(l.length * p))], r = (v: number) => Math.round(v * 10) / 10, duoi = l.slice(-Math.max(1, Math.ceil(l.length * 0.01)));
  return { khung: l.length, fps: r(1000 / (l.reduce((a, b) => a + b, 0) / l.length)), p50: r(q(0.5)), p95: r(q(0.95)), /** FPS của 1 % khung chậm nhất. */ cham: r(1000 / (duoi.reduce((a, b) => a + b, 0) / duoi.length)) };
}
