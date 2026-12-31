import type { Input } from '../world/site.ts';

const DIR: Record<string, [number, number]> = { ArrowUp: [0, 1], KeyW: [0, 1], ArrowDown: [0, -1], KeyS: [0, -1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
export interface Handlers {
  /** Đang trong cảnh và không có hộp thoại hay trang nào che. */
  active(): boolean;
  /** Phím tắt; trả về true nếu đã xử lý. */
  key(code: string): boolean; escape(): void;
  drag(dx: number, dy: number): void; zoom(d: number): void; touch(): void;
}

/** Bàn phím, chuột, cảm ứng và cần điều khiển trên màn hình. */
export class Controls {
  private keys = new Set<string>(); private jump = false; private stick: [number, number] = [0, 0];

  bind(canvas: HTMLCanvasElement, h: Handlers) {
    addEventListener('blur', () => this.clear());
    addEventListener('keydown', (e) => {
      if (e.code === 'Escape') { h.escape(); return; }
      const t = e.target as HTMLElement; if (t.matches?.('input, select, textarea') || !h.active() || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === 'Space' && t.matches?.('button, a')) return; // để phím cách bấm nút đang chọn
      if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
      if (e.repeat) return;
      if (e.code === 'Space') this.jump = true;
      if (!h.key(e.code)) this.keys.add(e.code);
    });
    addEventListener('keyup', (e) => this.keys.delete(e.code));

    const at = new Map<number, [number, number]>(); let pinch = 0;
    canvas.addEventListener('pointerdown', (e) => { if (!h.active()) return; at.set(e.pointerId, [e.clientX, e.clientY]); try { canvas.setPointerCapture(e.pointerId); } catch { /* con trỏ đã nhả */ } pinch = 0; h.touch(); });
    canvas.addEventListener('pointermove', (e) => {
      const p = at.get(e.pointerId); if (!p || !h.active()) return;
      const dx = e.clientX - p[0], dy = e.clientY - p[1]; at.set(e.pointerId, [e.clientX, e.clientY]);
      if (at.size === 1) { h.drag(dx, dy); return; }
      const [a, b] = [...at.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) h.zoom((pinch - d) / 220); pinch = d;
    });
    for (const n of ['pointerup', 'pointercancel'] as const) canvas.addEventListener(n, (e) => { at.delete(e.pointerId); pinch = 0; });
    canvas.addEventListener('wheel', (e) => { if (!h.active()) return; e.preventDefault(); h.zoom(e.deltaY * 0.0011); }, { passive: false });
  }
  clear() { this.keys.clear(); this.stick = [0, 0]; this.jump = false; }
  press(code: string, on: boolean) { if (on) this.keys.add(code); else this.keys.delete(code); }
  /** Cần điều khiển: x, y trong khoảng -1…1; đẩy gần hết cỡ là chạy. */
  setStick(x: number, y: number) { this.stick = [x, y]; }
  requestJump() { this.jump = true; }
  /** Trạng thái cho khung hình này; lệnh nhảy chỉ dùng một lần. */
  take(): Input {
    let [x, y] = this.stick; const far = Math.hypot(x, y) > 0.92;
    for (const k of this.keys) { const d = DIR[k]; if (d) { x += d[0]; y += d[1]; } }
    const jump = this.jump; this.jump = false;
    return { x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)), run: far || this.keys.has('ShiftLeft') || this.keys.has('ShiftRight'), jump };
  }
}
