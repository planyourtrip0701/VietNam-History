import * as THREE from 'three';

/** Tính vị trí, hướng xương trong hệ của nhân vật và bẻ tay chân tới đích (IK hai đoạn). Thuần toán, không cần WebGL. */
const V = THREE.Vector3, Qn = THREE.Quaternion;
const t0 = new V(), t1 = new V(), t2 = new V(), t3 = new V(), t4 = new V(), qA = new Qn(), qB = new Qn(), qC = new Qn(), d1 = new Qn(), d2 = new Qn(), qp = new Qn();
export class Xuong {
  b: THREE.Bone[]; cha: number[];
  constructor(b: THREE.Bone[], cha: number[]) { this.b = b; this.cha = cha; }
  /** Vị trí khớp i trong hệ của gốc nhân vật. */
  p(i: number, o: THREE.Vector3) { o.copy(this.b[i].position); for (let k = this.cha[i]; k >= 0; k = this.cha[k]) o.applyQuaternion(this.b[k].quaternion).add(this.b[k].position); return o; }
  /** Hướng xương i trong hệ của gốc nhân vật. */
  q(i: number, o: THREE.Quaternion) { o.copy(this.b[i].quaternion); for (let k = this.cha[i]; k >= 0; k = this.cha[k]) o.premultiply(this.b[k].quaternion); return o; }
  /** Đặt hướng toàn cục cho xương i, xương cha giữ nguyên. */
  dat(i: number, g: THREE.Quaternion) { const k = this.cha[i]; if (k < 0) this.b[i].quaternion.copy(g); else this.b[i].quaternion.copy(this.q(k, qp).invert().multiply(g)); }
  /** Quay thêm một góc toàn cục quanh trục cho trước. */
  xoay(i: number, truc: THREE.Vector3, goc: number) { this.q(i, qC).premultiply(d1.setFromAxisAngle(truc, goc)); this.dat(i, qC); }
  /**
   * Đưa khớp cuối `c` tới `dich`: a là gốc (hông, vai), b là gối, khuỷu. `cuc` là hướng gối hoặc khuỷu nên chĩa ra; bỏ trống thì giữ mặt phẳng gập đang có.
   * Hướng của bàn chân, bàn tay được giữ nguyên.
   */
  ik(a: number, b: number, c: number, dich: THREE.Vector3, w = 1, cuc?: THREE.Vector3) {
    if (w < 0.01) return; const A = this.p(a, t0), B = this.p(b, t1), C = this.p(c, t2); this.q(a, qA); this.q(b, qB); this.q(c, qC); const T = t3.copy(C).lerp(dich, w), la = A.distanceTo(B), lb = B.distanceTo(C), n = t4.copy(T).sub(A); const d = Math.min(Math.max(n.length(), Math.abs(la - lb) + 1e-3), (la + lb) * 0.9995); n.normalize(); T.copy(A).addScaledVector(n, d);
    const k = (la * la + d * d - lb * lb) / (2 * la * d), s = Math.sqrt(Math.max(0, 1 - k * k)), e = B.clone().sub(A); if (cuc) { e.multiplyScalar(1 - w).addScaledVector(cuc, w * la); } e.addScaledVector(n, -e.dot(n)); if (e.lengthSq() < 1e-8) e.set(0, 0, 1).addScaledVector(n, -n.z); e.normalize();
    const B2 = A.clone().addScaledVector(n, la * k).addScaledVector(e, la * s); d1.setFromUnitVectors(B.clone().sub(A).normalize(), B2.clone().sub(A).normalize()); this.dat(a, qA.premultiply(d1));
    const C1 = C.clone().sub(B).applyQuaternion(d1); d2.setFromUnitVectors(C1.normalize(), T.clone().sub(B2).normalize()); this.dat(b, qB.premultiply(d1).premultiply(d2)); this.dat(c, qC);
  }
}
/** Lò xo tắt dần, dùng cho tà áo, tóc, đầu, thân: đuổi theo đích có quán tính. */
export class LoXo {
  x = 0; v = 0; k: number; c: number;
  constructor(tan: number, tat: number) { this.k = (tan * 6.2832) ** 2; this.c = 2 * tat * tan * 6.2832; }
  toi(d: number, dt: number) { for (let n = Math.max(1, Math.ceil(dt / 0.02)), i = 0, h = dt / n; i < n; i++) { this.v += ((d - this.x) * this.k - this.v * this.c) * h; this.x += this.v * h; } return this.x; }
}
