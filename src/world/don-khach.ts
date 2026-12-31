/**
 * Máy quay đón khách: khi vừa tới nơi, máy quay bắt đầu ở xa và cao phía sau nhân vật, thấy cả công trình chính,
 * rồi lượn về góc nhìn đi bộ. Chỉ là phần lệch cộng thêm vào góc nhìn của người chơi, nên người chơi luôn giữ quyền điều khiển.
 */
export interface ChoDung { /** Lệch hướng so với sau lưng nhân vật, góc ngẩng (rad), khoảng cách (m). */ lech: number; cao: number; xa: number }
export const DAI = 5.2;

/** Chọn chỗ bắt đầu thoáng nhất. `thong` trả về khoảng cách đi được theo hướng đó; `vuong` cho biết chỗ đó có vướng tán cây không. */
export function chonCho(thong: (c: ChoDung) => number, vuong: (c: ChoDung) => boolean): ChoDung | null {
  let best: ChoDung | null = null, diem = 9; // dưới 9 m thì lượn máy không còn ý nghĩa
  for (const xa of [26, 18, 12]) for (const cao of [0.42, 0.62, 0.26]) for (const lech of [0.32, -0.32, 0.7, -0.7, 0]) {
    const c = { lech, cao, xa }, d = Math.min(xa, thong(c)), s = d * (1 - Math.abs(lech) * 0.12) - (cao === 0.42 ? 0 : 1); if (s <= diem || vuong({ ...c, xa: d })) continue; diem = s; best = { ...c, xa: d };
  }
  return best;
}

export class DonKhach {
  readonly c: ChoDung; private t = 0; private nhanh = false; private luc = 0;
  constructor(c: ChoDung) { this.c = c; }
  /** Người chơi chạm điều khiển: về góc đi bộ trong chưa tới nửa giây. */
  bo() { this.nhanh = true; }
  /** `gio` là giờ thật (giây). Trả về phần lệch còn lại, 1 lúc đầu và 0 khi đã về chỗ. */
  buoc(gio: number): number {
    const dt = this.luc ? Math.min(0.25, Math.max(0, gio - this.luc)) : 0; this.luc = gio; this.t = Math.min(1, this.t + dt / (this.nhanh ? 0.45 : DAI)); const t = this.t;
    return 1 - t * t * t * (t * (t * 6 - 15) + 10);
  }
  get xong() { return this.t >= 1; }
}
