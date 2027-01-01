/**
 * Hai cách nhìn cùng một cảnh. Chỉ đổi ánh sáng, không khí, ống kính và chỉnh màu; không tệp nào trong `src/kit` được đọc tới đây,
 * nên hình khối, kích thước và nội dung lịch sử của công trình y hệt nhau ở cả hai chế độ.
 *  - `di-san`: màu trung tính, không chỉnh kiểu phim, để màu vật liệu ra đúng như đã dựng.
 *  - `dien-anh`: nắng xiên, không khí dày hơn theo chiều sâu, ống kính dài hơn, chỉnh màu kiểu phim.
 */
export type CheDo = 'di-san' | 'dien-anh';
export const LA_CHE_DO = (v: unknown): v is CheDo => v === 'di-san' || v === 'dien-anh';
export const NHIN = {
  cheDo: 'di-san' as CheDo, /** Mức chỉnh màu đang hiện, trôi dần tới mức của chế độ. */ phim: 0,
  get dich() { return this.cheDo === 'dien-anh' ? 1 : 0; },
  /** Sương xa thêm vào, hệ số tia nắng, góc mở ống kính dọc theo khung ngang hoặc dọc. */
  get suong() { return this.cheDo === 'dien-anh' ? 0.3 : 0; }, get tia() { return this.cheDo === 'dien-anh' ? 1.9 : 0.55; },
  goc(doc: boolean) { return this.cheDo === 'dien-anh' ? (doc ? 60 : 45) : doc ? 68 : 56; },
  /** Chuyển mượt trong khoảng một giây. */
  troi(dt: number) { this.phim += (this.dich - this.phim) * Math.min(1, dt * 3); if (Math.abs(this.dich - this.phim) < 0.004) this.phim = this.dich; },
};
