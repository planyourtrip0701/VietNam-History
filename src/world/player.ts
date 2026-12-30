import type { Kit } from '../kit/kit.ts';
import { RONG } from '../kit/vung.ts';
import type { HeightFn } from './realize.ts';

const R = 0.32, STEP = 0.55;
/** Va chạm thuần toán học, không phụ thuộc WebGL để kiểm thử được. */
export class Body {
  x = 0; y = 0; z = 0; vy = 0; grounded = true;
  kit: Kit; height: HeightFn;
  constructor(kit: Kit, height: HeightFn) { this.kit = kit; this.height = height; }
  /** Độ cao đứng được cao nhất không vượt quá tầm bước từ y. */
  support(x: number, z: number, y: number): number {
    let h = this.height(x, z); const q = this.kit.field?.h(x, z); if (q != null && (q <= y + STEP + 0.12 || h < -0.5)) h = Math.max(h, q);
    for (const f of this.kit.gan(x, z).floors) { const dx = x - f.x, dz = z - f.z, lx = dx * f.c - dz * f.s, lz = dx * f.s + dz * f.c; if (Math.abs(lx) > f.hw || Math.abs(lz) > f.hd) continue; const t = (lz / f.hd + 1) / 2, fy = f.y0 + (f.y1 - f.y0) * t; if (fy <= y + STEP && fy > h) h = fy; }
    return h;
  }
  free(x: number, z: number, y: number): boolean {
    if (Math.hypot(x, z / (this.kit.cave?.long ?? 1)) > (this.kit.cave ? this.kit.cave.r * 0.88 : this.kit.vung ? RONG : this.kit.radius)) return false;
    if (this.kit.hang?.dac(x, z)) return false;
    const q = this.kit.field?.h(x, z); if (this.kit.field?.wall(x, z) || (q != null && this.grounded && q > y + STEP + 0.12)) return false; const h = this.support(x, z, y); if (h < -0.95 && (this.kit.water !== 'none' || (this.kit.vung?.uot(x, z) ?? 0) > 0.1)) return false; if (this.grounded && h < y - 5) return false;
    if (h - y > STEP + 0.35 && this.grounded) return false;
    return true;
  }
  spawn(x: number, z: number, y = this.height(x, z) + 1) { this.x = x; this.z = z; this.vy = 0; this.grounded = true; this.y = this.support(x, z, y); this.push(); }
  private push() {
    const g = this.kit.gan(this.x, this.z);
    for (let n = 0; n < 2; n++) {
      for (const b of g.boxes) {
        if (this.y + STEP * 0.8 > b.y1 || this.y + 1.5 < b.y0) continue; const dx = this.x - b.x, dz = this.z - b.z, lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c, px = b.hw + R - Math.abs(lx), pz = b.hd + R - Math.abs(lz); if (px <= 0 || pz <= 0) continue;
        let ox = 0, oz = 0; if (px < pz) ox = px * Math.sign(lx || 1); else oz = pz * Math.sign(lz || 1); this.x += ox * b.c + oz * b.s; this.z += -ox * b.s + oz * b.c;
      }
      for (const p of g.posts) { if (this.y + STEP * 0.8 > p.y1 || this.y + 1.5 < p.y0) continue; const dx = this.x - p.x, dz = this.z - p.z, d = Math.hypot(dx, dz), q = p.r + R - d; if (q > 0) { const s = d || 1; this.x += ((dx || 1) / s) * q; this.z += (dz / s) * q; } }
    }
  }
  private doi = 0; private xong = false;
  /** Buồng thang máy: đứng yên trong buồng đủ một nhịp thì đổi tầng; phải bước ra mới đi tiếp được. */
  lift(dt: number, still: boolean): boolean {
    const y = this.kit.lifts.length ? this.kit.liftAt(this.x, this.y, this.z) : null; if (y === null) { this.doi = 0; this.xong = false; return false; } if (this.xong || !still) return false;
    this.doi += dt; if (this.doi < 0.9) return false; this.doi = 0; this.xong = true; this.y = y + 0.05; this.vy = 0; this.grounded = true; return true;
  }
  /** Di chuyển mong muốn (mét) trong khoảng dt; trả về quãng đường thật. */
  move(mx: number, mz: number, dt: number): number {
    const ox = this.x, oz = this.z, n = Math.max(1, Math.ceil(Math.hypot(mx, mz) / 0.25));
    for (let i = 0; i < n; i++) {
      const px = this.x, pz = this.z, sx = mx / n, sz = mz / n;
      const go = (a: number, b: number) => { this.x = px + a; this.z = pz + b; this.push(); return this.free(this.x, this.z, this.y); };
      if (!go(sx, sz) && !go(sx, 0) && !go(0, sz)) { this.x = px; this.z = pz; break; }
      const h = this.support(this.x, this.z, this.y); if (this.grounded && h > this.y) this.y = h;
    }
    const h = this.support(this.x, this.z, this.y); this.vy -= 18 * dt; const ny = this.y + this.vy * dt;
    if (ny <= h || (this.grounded && this.vy <= 0 && this.y - h < 0.5)) { this.y = this.grounded ? this.y + (h - this.y) * Math.min(1, dt * 16) : h; this.vy = 0; this.grounded = true; } else { this.y = ny; this.grounded = false; }
    return Math.hypot(this.x - ox, this.z - oz);
  }
  jump() { if (this.grounded) { this.vy = 6.4; this.grounded = false; this.y += 0.06; } }
  /** Khoảng cách tới vật cản đầu tiên trên tia (để camera không xuyên tường). */
  ray(x: number, y: number, z: number, dx: number, dy: number, dz: number, max: number): number {
    let best = max;
    for (const b of this.kit.boxes) {
      const ax = x - b.x, az = z - b.z, o = [ax * b.c - az * b.s, y - (b.y0 + b.y1) / 2, ax * b.s + az * b.c], d = [dx * b.c - dz * b.s, dy, dx * b.s + dz * b.c], e = [b.hw, (b.y1 - b.y0) / 2, b.hd];
      let t0 = 0, t1 = best, ok = true; for (let i = 0; i < 3; i++) { if (Math.abs(d[i]) < 1e-6) { if (Math.abs(o[i]) > e[i]) { ok = false; break; } } else { let a = (-e[i] - o[i]) / d[i], c = (e[i] - o[i]) / d[i]; if (a > c) [a, c] = [c, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, c); if (t0 > t1) { ok = false; break; } } }
      if (ok && t0 > 0.05) best = Math.min(best, t0);
    }
    for (let t = 0.5; t < best; t += 0.4) if (this.height(x + dx * t, z + dz * t) + 0.3 > y + dy * t) { best = t; break; }
    return best;
  }
}
