import type { Kit } from '../kit/kit.ts';
import type { TimeOfDay } from './env.ts';

/**
 * Giờ đẹp của từng nơi khi người chơi chưa tự chọn giờ. Chọn theo việc nắng có ích gì cho cảnh, không theo ngẫu nhiên:
 * nắng xiên thì gạch, chạm khắc và nếp núi nổi khối; thác và núi đá trên nước hợp sương sớm; hang có giếng trời cần nắng cao.
 */
export function gioDep(kit: Pick<Kit, 'hang' | 'cave' | 'falls' | 'water' | 'clouds'>, kind: string): TimeOfDay {
  if (kit.cave || kit.hang) return 'day';
  if (kit.clouds !== null) return 'morning'; // biển mây săn được lúc sớm
  if (kit.falls.length) return 'morning';
  switch (kind) {
    case 'thap-cham': case 'thanh': case 'bien-dao': case 'pho-lang': case 'cau': case 'cong-trinh': case 'nha-tho': return 'chieu';
    default: return kit.water === 'sea' ? 'chieu' : 'morning';
  }
}
