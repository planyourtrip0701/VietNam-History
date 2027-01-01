/**
 * Địa chỉ trong trang: `#` trang mở đầu, `#ma-dia-diem` vào cảnh 3D (giữ như bản cũ), `#/ten-trang[/ma][?loc]` các trang còn lại.
 */
export type PageName = 'kham-pha' | 'lich-su' | 'su-kien' | 'nhan-vat' | 'hien-vat' | 'hanh-trinh' | 'do-vui' | 'so-tay' | 'nguon' | 'do-may';
export type Route = { view: 'home' } | { view: 'map' } | { view: 'site'; id: string } | { view: 'page'; page: PageName; id: string; query: string } | { view: 'lost'; path: string };
const PAGES: readonly string[] = ['kham-pha', 'lich-su', 'su-kien', 'nhan-vat', 'hien-vat', 'hanh-trinh', 'do-vui', 'so-tay', 'nguon', 'do-may'] satisfies PageName[];

export function parseRoute(hash: string, isSite: (id: string) => boolean): Route {
  let s = hash.replace(/^#/, ''); try { s = decodeURIComponent(s); } catch { /* giữ nguyên chuỗi hỏng, sẽ rơi vào trang không tìm thấy */ }
  if (!s || s === '/') return { view: 'home' };
  if (!s.startsWith('/')) return isSite(s) ? { view: 'site', id: s } : { view: 'lost', path: s };
  const cut = s.indexOf('?'), path = cut < 0 ? s : s.slice(0, cut), query = cut < 0 ? '' : s.slice(cut + 1), [page, id = '', extra] = path.slice(1).split('/');
  if (page === 'ban-do' && !id) return { view: 'map' };
  return PAGES.includes(page) && extra === undefined ? { view: 'page', page: page as PageName, id, query } : { view: 'lost', path };
}
export const to = {
  home: '#', map: '#/ban-do', site: (id: string) => `#${id}`,
  page: (p: PageName, id = '', query = '') => `#/${p}${id ? `/${id}` : ''}${query ? `?${query}` : ''}`,
};
