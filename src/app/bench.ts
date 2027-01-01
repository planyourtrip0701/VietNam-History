import { thongKe, type KetQua } from '../core/do-may.ts';
import { byId } from '../data/sites/index.ts';
import type { App } from './app.ts';
import { to } from './routes.ts';

/** Năm nơi chuẩn của dự án, đại diện kiến trúc Việt, tháp Chăm, karst, thác và hang. */
export const CANH_CHUAN = ['van-mieu', 'my-son', 'trang-an', 'thac-ban-gioc', 'son-doong'] as const;
export interface DongDo { id: string; ten: string; vao: number; lenh: number; tamGiac: number; kq: KetQua | null }
export interface PhieuDo { gpu: string; khung: string; muc: string; nhan: number; ram: number | null; trinhDuyet: string; phanMem: boolean; dong: DongDo[]; dung?: string }
/** Phiếu đo gần nhất, chỉ nằm trong bộ nhớ của trang. */
export const DO: { phieu: PhieuDo | null } = { phieu: null };

const khung = () => new Promise<number>((r) => requestAnimationFrame(r));
/** Chạy lần lượt năm cảnh, mỗi cảnh xoay một vòng trong `giay` giây rồi quay lại trang Đo máy. */
export async function doMay(app: App, giay = 8) {
  const st = app.stage; if (!st || app.dangDo) return; const g = st.renderer.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'), gpu = e ? String(g.getParameter(e.UNMASKED_RENDERER_WEBGL)) : 'không rõ', R = st.renderer;
  const p: PhieuDo = { gpu, khung: '', muc: st.quality, nhan: navigator.hardwareConcurrency ?? 0, ram: (navigator as { deviceMemory?: number }).deviceMemory ?? null, trinhDuyet: navigator.userAgent, phanMem: /swiftshader|llvmpipe|software|basic render/i.test(gpu), dong: [] };
  app.dangDo = true;
  try {
    for (const id of CANH_CHUAN) {
      const t0 = performance.now(); await app.enter(id); const w = app.world; if (!w || app.site?.id !== id) { p.dung = 'Dừng giữa chừng.'; break; } const vao = Math.round(performance.now() - t0);
      for (let i = 0; i < 20; i++) await khung(); // bỏ các khung đầu còn nạp ảnh lên GPU
      const c = R.domElement; p.khung = `${c.width}×${c.height}`; R.info.autoReset = false; R.info.reset(); await khung(); const lenh = R.info.render.calls, tamGiac = R.info.render.triangles; R.info.autoReset = true;
      const ms: number[] = [], y0 = w.yaw, t1 = performance.now(); let truoc = await khung();
      while (performance.now() - t1 < giay * 1000 && app.world === w && document.visibilityState === 'visible') { const t = await khung(); ms.push(t - truoc); truoc = t; w.yaw = y0 + ((performance.now() - t1) / (giay * 1000)) * Math.PI * 2; }
      if (app.world !== w) { p.dung = 'Dừng vì bạn rời cảnh.'; break; } if (document.visibilityState !== 'visible') { p.dung = 'Dừng vì trang bị ẩn.'; break; }
      p.dong.push({ id, ten: byId(id)!.name, vao, lenh, tamGiac, kq: thongKe(ms) });
    }
  } finally { app.dangDo = false; R.info.autoReset = true; DO.phieu = p; }
  if (!p.dung || app.world) location.hash = to.page('do-may');
}
