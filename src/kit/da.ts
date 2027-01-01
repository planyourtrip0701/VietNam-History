import type { Mat } from './kit.ts';

/**
 * Loại đá của mảng tường lớn ở từng nơi. `stone` là đá đục phẳng, không mạch: hợp với bậc thềm, tảng kê cột, bia, bệ tượng.
 * Mảng lớn mặc định là khối đá đục có mạch (`dakhoi`). Nơi nào tường thật xây bằng đá hộc, đá ong hay đổ bê tông thì ghi ở đây.
 */
export const TUONG_DA: Record<string, Mat> = {
  // khối đá đã dựng bằng hình thật, không vẽ thêm mạch
  'thanh-nha-ho': 'stone',
  // tường đá hộc, đá đẽo xếp mạch
  'nha-tu-con-dao': 'dahoc', 'nha-tu-son-la': 'dahoc', 'nha-tho-nui': 'dahoc', 'nha-tho-sa-pa': 'dahoc', 'mau-son': 'dahoc', 'hai-dang-ke-ga': 'dahoc', 'khuoi-ky': 'dahoc', 'dinh-vua-meo': 'dahoc', fansipan: 'dahoc', 'hoanh-son-quan': 'dahoc', 'chua-phat-tich': 'dahoc', 'pho-co-dong-van': 'dahoc',
  // đá ong
  'duong-lam': 'daong',
  // bê tông, xi măng
  'mui-ca-mau': 'betong', 'cot-co-lung-cu': 'betong', 'tuong-chua-vung-tau': 'betong', 'lang-khai-dinh': 'betong', 'thuy-dien-hoa-binh': 'betong', 'thuy-dien-son-la': 'betong', 'nui-ba-den': 'betong', 'cau-ham-rong': 'betong', 'cau-hien-luong': 'betong', 'cau-truong-tien': 'betong',
};
/** Mảng đủ lớn để thấy mạch xây. */
export const laTuong = (ngang: number, cao: number) => cao >= 1.5 && ngang >= 3;
