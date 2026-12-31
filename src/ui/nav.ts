import { to, type Route } from '../app/routes.ts';
import { el, ico } from './dom.ts';

const ITEMS: [label: string, icon: string, href: string, on: (r: Route) => boolean][] = [
  ['Bản đồ', 'map', to.map, (r) => r.view === 'map'],
  ['Khám phá', 'compass', to.page('kham-pha'), (r) => r.view === 'page' && r.page === 'kham-pha'],
  ['Lịch sử', 'history', to.page('lich-su'), (r) => r.view === 'page' && ['lich-su', 'su-kien', 'nhan-vat', 'hien-vat'].includes(r.page)],
  ['Hành trình', 'route', to.page('hanh-trinh'), (r) => r.view === 'page' && r.page === 'hanh-trinh'],
  ['Sổ tay', 'book', to.page('so-tay'), (r) => r.view === 'page' && ['so-tay', 'do-vui'].includes(r.page)],
];
/** Thanh điều hướng: nằm trên ở màn hình rộng, nằm dưới trong tầm ngón cái ở điện thoại. */
export function makeNav() {
  const brand = el('a', 'brand', 'Việt Nam 3D'); brand.href = to.home;
  const links = ITEMS.map(([label, icon, href]) => { const a = el('a', 'nav-i', ico(icon), el('span', '', label)); a.href = href; return a; }), nav = el('nav', 'nav', brand, ...links);
  nav.setAttribute('aria-label', 'Điều hướng chính');
  return { nav, set(r: Route) { ITEMS.forEach(([, , , on], i) => { if (on(r)) links[i].setAttribute('aria-current', 'page'); else links[i].removeAttribute('aria-current'); }); } };
}
