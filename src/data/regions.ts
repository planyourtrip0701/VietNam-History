/** Nhóm tỉnh theo vùng để lọc. Tỉnh sau sắp xếp 7/2025 có thể nằm vắt qua hai vùng, khi đó xếp theo trung tâm hành chính mới. */
export const REGIONS: { id: string; name: string; provs: string[] }[] = [
  { id: 'nam-bo', name: 'Nam Bộ', provs: ['ca-mau', 'an-giang', 'can-tho', 'vinh-long', 'dong-thap', 'tay-ninh', 'ho-chi-minh', 'dong-nai'] },
  { id: 'nam-trung-bo', name: 'Nam Trung Bộ và Tây Nguyên', provs: ['lam-dong', 'khanh-hoa', 'dak-lak', 'gia-lai', 'quang-ngai', 'da-nang'] },
  { id: 'bac-trung-bo', name: 'Bắc Trung Bộ', provs: ['hue', 'quang-tri', 'ha-tinh', 'nghe-an', 'thanh-hoa'] },
  { id: 'song-hong', name: 'Đồng bằng sông Hồng', provs: ['ninh-binh', 'hung-yen', 'hai-phong', 'bac-ninh', 'quang-ninh', 'ha-noi'] },
  { id: 'mien-nui-bac', name: 'Trung du, miền núi phía Bắc', provs: ['phu-tho', 'thai-nguyen', 'lang-son', 'cao-bang', 'tuyen-quang', 'lao-cai', 'lai-chau', 'son-la', 'dien-bien'] },
];
export const regionOf = (prov: string) => REGIONS.find((r) => r.provs.includes(prov))!;
