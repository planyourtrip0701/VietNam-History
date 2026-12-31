/** Hướng tới một điểm so với hướng nhìn, nói bằng lời. `yaw` là góc máy quay sau lưng nhân vật (nhìn về phía ngược lại). */
export function bearing(dx: number, dz: number, yaw: number): string {
  let a = Math.atan2(dx, dz) - (yaw + Math.PI); a = Math.atan2(Math.sin(a), Math.cos(a));
  const d = Math.abs(a); return d < 0.6 ? 'phía trước' : d > 2.5 ? 'phía sau' : a > 0 ? 'bên trái' : 'bên phải';
}
