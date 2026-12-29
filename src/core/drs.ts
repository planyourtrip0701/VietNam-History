/**
 * Độ phân giải động: khi khung hình chậm thì vẽ ít điểm ảnh hơn, khi máy rảnh thì tăng lại.
 * Trả về tỉ lệ mới khi cần đổi, `null` khi giữ nguyên. `exhausted` báo đã giảm hết mức mà vẫn chậm.
 */
export class Drs {
  scale = 1; exhausted = false; private sum = 0; private n = 0; private calm = 0; private ceil = 1; private raised = 1e9; private skip = 20;
  readonly min = 0.55; readonly slowMs = 21; readonly fastMs = 17.6;
  reset() { this.scale = this.ceil = 1; this.exhausted = false; this.sum = this.n = this.calm = 0; this.raised = 1e9; this.skip = 20; }
  push(ms: number): number | null {
    // Bỏ vài khung đầu sau mỗi lần đổi và các khung đứng do chuyển thẻ, nạp dữ liệu.
    if (this.skip > 0) { this.skip--; return null; } if (ms > 250 || ms <= 0) return null;
    this.sum += ms; this.n++; this.raised++; if (this.n < 40) return null;
    const avg = this.sum / this.n; this.sum = this.n = 0;
    if (avg > this.slowMs) {
      this.calm = 0; if (this.raised < 200) this.ceil = Math.max(this.min, this.scale / 1.12);
      const s = Math.max(this.min, this.scale * (avg > this.slowMs * 1.6 ? 0.75 : 0.87)); if (s >= this.scale - 1e-3) { this.exhausted = true; return null; } return this.set(s);
    }
    this.exhausted = false; if (avg < this.fastMs && this.scale < this.ceil - 1e-3) { if (++this.calm >= 5) { this.calm = 0; this.raised = 0; return this.set(Math.min(this.ceil, this.scale * 1.12)); } } else this.calm = 0;
    return null;
  }
  private set(s: number) { this.scale = s; this.skip = 8; return s; }
}
