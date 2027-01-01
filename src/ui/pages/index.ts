import type { App } from '../../app/app.ts';
import { to, type Route } from '../../app/routes.ts';
import { byId } from '../../data/sites/index.ts';
import { provName } from '../../data/lookup.ts';
import { el, link, notice } from '../dom.ts';
import { siteCard } from '../site-card.ts';
import { aboutPage } from './about.ts';
import { benchPage } from './bench.ts';
import { explore } from './explore.ts';
import { artifactPage, artifactsPage, eventPage, figurePage, figuresPage, historyPage } from './history.ts';
import { landing, noWebgl } from './landing.ts';
import { journalPage, quizPage } from './play.ts';
import { tourPage, toursPage } from './tours.ts';

const TITLE = 'Việt Nam 3D';
/** Dựng nội dung cho một địa chỉ và đặt tên thẻ trình duyệt theo tiêu đề trang. */
export function renderPage(app: App, r: Route): HTMLElement {
  const e = pick(app, r), h = e.querySelector('h1')?.textContent; document.title = r.view === 'home' || !h ? `${TITLE}: Đi vào lịch sử Việt Nam` : `${h} · ${TITLE}`; return e;
}
function pick(app: App, r: Route): HTMLElement {
  if (r.view === 'home') return landing(app);
  if (r.view === 'site' || r.view === 'map') { // chỉ tới đây khi máy không có WebGL
    const s = r.view === 'site' ? byId(r.id)! : null, card = s && el('section', 'card flat-card', ...siteCard(s, () => { location.hash = to.page('kham-pha'); }, () => undefined)); card?.querySelector('.start')?.remove();
    return el('div', 'wrap read', el('h1', '', s ? `${s.name}, ${provName(s.prov)}` : 'Bản đồ'), noWebgl(), card, link(to.page('kham-pha'), 'Xem danh sách di sản', 'btn'));
  }
  if (r.view === 'lost') return el('div', 'wrap read', el('h1', '', 'Không tìm thấy trang'), notice('Đường dẫn này không còn đúng', `Không có trang hay địa điểm nào mang mã “${r.path.slice(0, 60)}”.`, link(to.page('kham-pha'), 'Tìm trong danh sách di sản', 'btn red')));
  switch (r.page) {
    case 'kham-pha': return explore(r.query);
    case 'lich-su': return historyPage(r.id);
    case 'su-kien': return r.id ? eventPage(r.id) : historyPage('');
    case 'nhan-vat': return r.id ? figurePage(r.id) : figuresPage();
    case 'hien-vat': return r.id ? artifactPage(r.id) : artifactsPage();
    case 'hanh-trinh': return r.id ? tourPage(app, r.id) : toursPage(app);
    case 'do-vui': return quizPage();
    case 'so-tay': return journalPage(app);
    case 'nguon': return aboutPage();
    case 'do-may': return benchPage(app);
  }
}
