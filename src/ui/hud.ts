import type { App } from '../app/app.ts';
import { to } from '../app/routes.ts';
import { bearing } from '../core/direction.ts';
import { persist, save } from '../core/store.ts';
import { taskProgress } from '../core/tour.ts';
import { provName } from '../data/lookup.ts';
import type { Moc } from '../data/moc.ts';
import { SITES } from '../data/sites/index.ts';
import type { Room, Spot } from '../kit/kit.ts';
import type { SiteWorld } from '../world/site.ts';
import type { TimeOfDay } from '../world/env.ts';
import { MUA } from '../world/thoi-tiet.ts';
import { button, dialog, el, ico, iconButton, toast } from './dom.ts';

export const TIMES: [TimeOfDay, string][] = [['dawn', 'Bình minh'], ['morning', 'Buổi sáng'], ['day', 'Buổi trưa'], ['chieu', 'Nắng chiều'], ['dusk', 'Hoàng hôn'], ['night', 'Ban đêm']];
const NHIN_MENU = [['di-san', 'Chế độ di sản: màu trung thực'], ['dien-anh', 'Chế độ điện ảnh: nắng xiên']] as const;
const GRAPHICS = [['auto', 'Tự động'], ['low', 'Nhẹ'], ['medium', 'Vừa'], ['high', 'Đẹp'], ['ultra', 'Siêu nét 4K']] as const;
/** Góc nhìn: tên, khoảng cách (m), độ ngẩng (rad). */
const GOC: [string, number, number][] = [['Gần', 3.2, 0.12], ['Vừa', 5.6, 0.2], ['Xa', 12, 0.3], ['Toàn cảnh', 24, 0.52]];
const narrow = () => innerWidth <= 760;

export function mocList(l: readonly Moc[]): HTMLElement { return el('ol', 'moc', ...l.map(([k, v]) => el('li', '', el('time', '', k), el('span', '', v)))); }

/** Các gian trong nhà của địa điểm: gộp gian trùng tên, ưu tiên gần trung tâm. */
function roomsOf(w: SiteWorld): [string, Room][] {
  const by = new Map<string, Room[]>(), out: [string, Room][] = [];
  for (const r of w.kit.rooms) if (r.name && Math.hypot(r.tx, r.tz) < w.kit.radius - 4) by.set(r.name, [...(by.get(r.name) ?? []), r]);
  for (const [name, l] of by) { l.sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z)); l.slice(0, 3).forEach((r, i) => out.push([l.length > 1 ? `${name} (${i + 1})` : name, r])); }
  return out.slice(0, 16);
}

/** Giao diện khi đang ở trong một địa điểm. */
export class Hud {
  readonly root = el('div', 'hud-root');
  private readonly app: App;
  private spots = el('div', 'spots'); private say: HTMLElement | null = null; private eye!: HTMLButtonElement; private pin!: HTMLButtonElement; private auto!: HTMLButtonElement; private room = el('div', 'inroom'); private prompt = el('button', 'prompt'); private tour = el('div', 'tour-bar'); private right = el('div', 'hud tr');

  constructor(app: App) {
    this.app = app; this.root.hidden = true; this.spots.id = 'spots'; this.room.setAttribute('role', 'status');
    this.prompt.type = 'button'; this.prompt.onclick = () => this.app.interact(); this.prompt.hidden = true;
  }
  show(on: boolean) { this.root.hidden = !on; }

  render() {
    const { app } = this, s = app.site!, w = app.world!; this.say = null; this.room.hidden = true; this.prompt.hidden = true;
    const back = iconButton('map', 'Về bản đồ', () => app.exit()), left = el('div', 'hud tl', back, el('div', 'title', el('h2', '', s.name), el('small', '', provName(s.prov))), this.room);
    this.right.replaceChildren(...this.tools(w)); this.root.replaceChildren(left, this.right, this.pad(), this.spots, this.tour, this.prompt);
    this.root.append(el('div', 'hud jump', iconButton('jump', 'Nhảy', () => app.controls.requestJump())));
    w.onRoom = (r, fp) => { this.eye.setAttribute('aria-pressed', String(fp)); this.room.hidden = !r?.name; if (r?.name) this.room.textContent = r.name; };
    this.renderSpots(); this.renderTour(); this.applySpots(); this.tick();
  }

  private tools(w: SiteWorld): HTMLElement[] {
    const { app } = this, press = (b: HTMLElement, on: boolean) => { b.setAttribute('aria-pressed', String(on)); };
    this.auto = iconButton('walk', 'Tự động dẫn tham quan', (b) => press(b, w.toggleAuto()), 'auto'); press(this.auto, false);
    this.pin = iconButton('pin', 'Hiện điểm tham quan (P)', () => this.toggleSpots(), 'diem');
    this.eye = iconButton('eye', 'Góc nhìn (C)', (b) => this.menu(b, [...GOC.map(([n, d, p]): MenuItem => [n, !w.fp && Math.abs(w.dist - d) < 0.6, () => { this.goc(d, p); }]), ['Mắt nhân vật', w.fp, () => w.eye()] as MenuItem]), 'eye'); press(this.eye, false);
    const sound = iconButton('music', 'Nhạc và tiếng động', (b) => { save.sound = !save.sound; persist(); app.music.toggle(save.sound); press(b, save.sound); }); press(sound, save.sound && app.music.on);
    const voice = iconButton('speak', 'Tự đọc thuyết minh khi tới điểm dừng', (b) => { save.narrate = !save.narrate; persist(); press(b, save.narrate); if (save.narrate) app.narrateHere(); else app.narrator.stop(); }, 'voice'); press(voice, save.narrate);
    const time = iconButton('sun', 'Giờ và thời tiết', (b) => this.menu(b, [['Hợp với nơi này', !app.tuChon, () => void app.chonGio(null)] as MenuItem, ...TIMES.map(([k, n]): MenuItem => [n, app.tuChon && app.time === k, () => void app.chonGio(k)]), ...(w.kit.cave ? [] : [[MUA.on ? 'Tạnh mưa' : 'Trời mưa', MUA.on, () => void app.setRain(!MUA.on)] as MenuItem])]));
    const more = iconButton('gear', 'Cài đặt', (b) => this.menu(b, [...NHIN_MENU.map(([k, n]): MenuItem => [n, save.nhin === k, () => void app.setNhin(k)]), ...GRAPHICS.map(([k, n]): MenuItem => [`Hình ảnh: ${n}`, save.quality === k, () => app.setQuality(k)])]));
    const out = [this.auto, voice];
    if (app.history) out.push(iconButton('history', 'Dòng thời gian lịch sử (H)', () => app.openTimeline(), 'time'));
    out.push(this.pin, this.eye, time, iconButton('camera', 'Chụp ảnh lưu niệm', () => void app.photo()), iconButton('dress', 'Chọn trang phục', () => app.openWardrobe()), sound, more, iconButton('help', 'Hướng dẫn', () => app.openHelp()));
    out.unshift(iconButton('list', 'Các điểm tham quan', () => { this.spots.hidden = !this.spots.hidden; if (!narrow()) this.gon = this.spots.hidden; }, 'list'));
    if (narrow()) out.push(this.folder(out)); else for (const b of [this.pin, time, sound]) b.classList.add('cach'); // máy tính: một thanh chia bốn nhóm: tham quan, nhìn, không khí, cài đặt
    return out;
  }
  /** Điện thoại: chỉ chừa vài nút hay dùng, còn lại gấp vào nút "Thêm". */
  private folder(all: HTMLElement[]) {
    const keep = new Set(['list', 'auto', 'voice', 'time']); const fold = all.filter((b) => !keep.has(b.id)); for (const b of fold) b.classList.add('fold');
    return iconButton('more', 'Thêm công cụ', (b) => { const on = this.right.classList.toggle('open'); b.setAttribute('aria-expanded', String(on)); });
  }
  private menu(b: HTMLButtonElement, items: MenuItem[]) {
    const old = this.root.querySelector<HTMLElement>('.menu'); old?.remove(); if (old?.dataset.of === b.title) return;
    const m = el('div', 'menu', ...items.map(([n, on, fn]) => { const e = el('button', '', n); e.type = 'button'; e.setAttribute('role', 'menuitemradio'); e.setAttribute('aria-checked', String(on)); e.onclick = () => { m.remove(); fn(); }; return e; }));
    m.dataset.of = b.title; m.setAttribute('role', 'menu'); this.right.append(m); m.querySelector('button')?.focus();
  }
  /** Người chơi đã thu gọn danh sách điểm tham quan trên máy tính. */
  private gon = false;
  private goc(d: number, p: number) { const w = this.app.world!; if (w.fp) w.eye(false); w.boDon(); w.dist = d; w.pitch = p; }
  /** Phím C: lần lượt đổi góc nhìn gần, vừa, xa, toàn cảnh. */
  doiGoc() { const w = this.app.world!, i = w.fp ? -1 : GOC.findIndex(([, d]) => Math.abs(d - w.dist) < 0.6), [n, d, p] = GOC[(i + 1) % GOC.length]; this.goc(d, p); toast(`Góc nhìn: ${n.toLowerCase()}`, 1400); }
  closeMenu(): boolean { const m = this.root.querySelector('.menu'); m?.remove(); return !!m; }

  /** Cần điều khiển cho cảm ứng; máy có chuột dùng bốn nút mũi tên như cũ. */
  private pad(): HTMLElement {
    const c = this.app.controls;
    if (matchMedia('(pointer:coarse)').matches) {
      const knob = el('i', ''), base = el('div', 'hud stick', knob); base.setAttribute('role', 'application'); base.setAttribute('aria-label', 'Cần điều khiển: kéo để đi, đẩy hết cỡ để chạy');
      const move = (e: PointerEvent) => { const r = base.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; } knob.style.transform = `translate(${x * R * 0.6}px,${y * R * 0.6}px)`; c.setStick(d < 0.14 ? 0 : x, d < 0.14 ? 0 : -y); };
      const off = () => { knob.style.transform = ''; c.setStick(0, 0); };
      base.onpointerdown = (e) => { e.preventDefault(); base.setPointerCapture(e.pointerId); move(e); }; base.onpointermove = (e) => { if (base.hasPointerCapture(e.pointerId)) move(e); }; base.onpointerup = base.onpointercancel = base.onlostpointercapture = off; base.oncontextmenu = (e) => e.preventDefault();
      return base;
    }
    const pad = el('div', 'hud pad');
    for (const [k, code, n] of [['up', 'ArrowUp', 'Đi tới'], ['left', 'ArrowLeft', 'Sang trái'], ['down', 'ArrowDown', 'Đi lùi'], ['right', 'ArrowRight', 'Sang phải']]) {
      const b = el('button', '', ico(k)); b.type = 'button'; b.dataset.k = k; b.setAttribute('aria-label', n); const off = () => { c.press(code, false); b.classList.remove('on'); };
      b.onpointerdown = (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); c.press(code, true); b.classList.add('on'); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = off; b.oncontextmenu = (e) => e.preventDefault(); pad.append(b);
    }
    return pad;
  }

  /** Bật, tắt điểm tham quan: hoa sen, cột sáng, danh sách và khung thuyết minh, để ngắm cảnh không bị che. */
  toggleSpots() {
    save.diem = !save.diem; persist(); this.applySpots(); this.showSpot(this.app.world!.near);
    toast(save.diem ? 'Đã hiện điểm tham quan' : 'Đã ẩn điểm tham quan. Bấm P hoặc nút ghim để hiện lại');
  }
  private applySpots() { this.app.world!.showSpots(save.diem); this.pin.setAttribute('aria-pressed', String(save.diem)); this.spots.hidden = !save.diem || narrow() || this.gon; }
  setAuto(on: boolean) { this.auto?.setAttribute('aria-pressed', String(on)); }

  renderSpots() {
    const { app } = this, s = app.site, w = app.world; if (!s || !w) return;
    const seen = new Set(save.seen[s.id] ?? []), head = (t: string, n: string) => el('h3', '', t, el('span', '', n)), out: HTMLElement[] = [head('Điểm tham quan', `${seen.size}/${w.kit.spots.length}`)];
    w.kit.spots.forEach((q, i) => { const b = el('button', seen.has(i) ? 'ok' : '', el('i', '', seen.has(i) && ico('check')), el('span', '', q.name)); b.type = 'button'; b.title = 'Đi nhanh tới đây'; b.onclick = () => { w.toggleAuto(false); this.setAuto(false); app.jumpTo(q); if (narrow()) this.spots.hidden = true; }; out.push(b); });
    const rooms = roomsOf(w); if (rooms.length) out.push(head('Vào bên trong', String(rooms.length)));
    for (const [n, r] of rooms) { const b = el('button', '', el('b', 'dr', ico('door')), el('span', '', n)); b.type = 'button'; b.title = 'Vào thẳng bên trong'; b.onclick = () => { w.toggleAuto(false); this.setAuto(false); app.jumpInto(r); if (narrow()) this.spots.hidden = true; }; out.push(b); }
    const nx = SITES[(SITES.indexOf(s) + 1) % SITES.length], go = el('button', '', el('span', '', `Đi tiếp: ${nx.name}`), ico('right')); go.type = 'button'; go.onclick = () => { location.hash = to.site(nx.id); };
    out.push(el('div', 'nextb', go)); this.spots.replaceChildren(...out);
  }

  /** Dải hành trình: chặng hiện tại, nhiệm vụ và nút sang chặng sau. */
  renderTour() {
    const { app } = this, t = app.tour, s = app.site; this.tour.replaceChildren(); this.tour.hidden = !t || !s; if (!t || !s) return;
    const i = t.stops.findIndex((q) => q.site === s.id), stop = t.stops[i], done = save.tours[t.id] ?? [];
    if (!stop) { this.tour.append(el('b', '', t.name), el('span', '', 'Nơi này không thuộc hành trình.'), button('mini', 'Về chặng đang dở', () => app.goTour())); return; }
    const [a, n] = taskProgress(s.id, stop.task, save), ok = done.includes(s.id);
    this.tour.append(el('b', '', `${t.name} · chặng ${i + 1}/${t.stops.length}`), el('span', '', ok ? 'Đã xong nhiệm vụ của chặng này.' : `${taskText(stop.task.kind, n)}${n > 1 ? ` (${a}/${n})` : ''}`));
    if (stop.task.kind === 'timeline' && !ok) this.tour.append(button('mini', 'Mở dòng thời gian', () => app.openTimeline()));
    if (stop.task.kind === 'quiz' && !ok) { const id = stop.task.quiz; this.tour.append(button('mini', 'Trả lời câu đố', () => app.openQuiz(id))); }
    if (ok) this.tour.append(button('mini hot', done.length >= t.stops.length ? 'Xem tổng kết' : 'Chặng tiếp theo', () => app.goTour()));
    this.tour.append(button('mini ghost', 'Tạm rời', () => app.leaveTour()));
  }

  /** Khung thuyết minh của điểm dừng đang đứng. */
  showSpot(q: Spot | null) {
    const { app } = this, w = app.world, s = app.site; this.say?.remove(); this.say = null;
    if (!q || !w || !s || (!save.diem && !w.auto)) return; // tự dẫn tham quan thì vẫn hiện
    const moc = app.milestonesAt(q), e = el('div', 'say', el('h3', '', q.name), el('p', '', q.text)); e.setAttribute('role', 'status');
    if (moc.length) e.append(mocList(moc));
    const act = el('div', 'acts', button('all', 'Nghe thuyết minh', () => app.narrate(q), 'speak')); if (app.history) act.append(button('all', `Dòng thời gian (${app.history.moc.length} mốc)`, () => app.openTimeline(), 'history'));
    const x = iconButton('close', 'Đóng khung thuyết minh', () => { e.remove(); this.say = null; }); e.append(act, x); this.root.append(e); this.say = e;
  }
  setPrompt(text: string | null) { this.prompt.hidden = !text; if (text) this.prompt.replaceChildren(el('kbd', '', 'E'), el('span', '', text)); }
  /** Gọi vài lần mỗi giây: chỉ dẫn khoảng cách tới điểm chưa ghé gần nhất. */
  tick() {
    const { app } = this, w = app.world; if (!w || !app.site) return; this.root.classList.toggle('di', w.speed > 0.5); const q = app.nextSpot(); if (!q) { app.player.guide(null); return; }
    const dx = q.x - w.body.x, dz = q.z - w.body.z;
    app.player.guide(`Điểm tiếp theo: ${q.name}, ${Math.max(1, Math.round(Math.hypot(dx, dz)))} m, ${bearing(dx, dz, w.yaw)}`);
  }
}
type MenuItem = [label: string, on: boolean, run: () => void];
export const taskText = (kind: 'spots' | 'timeline' | 'quiz', n: number) => (kind === 'spots' ? `Ghé ${n} điểm có hoa sen` : kind === 'timeline' ? 'Đọc dòng thời gian của nơi này' : 'Trả lời đúng câu đố của chặng');

export function helpDialog(onReplay: () => void) {
  const { body, close } = dialog('Cách tham quan');
  const rows: [string, string][] = matchMedia('(pointer:coarse)').matches
    ? [['Cần tròn', 'Kéo để đi, đẩy hết cỡ để chạy'], ['Vuốt màn hình', 'Xoay góc nhìn'], ['Chụm hai ngón', 'Lại gần hoặc ra xa'], ['Hoa sen', 'Bước vào vòng sáng để đọc thuyết minh và mốc lịch sử'], ['Người dẫn đường', 'Đứng gần rồi bấm nút hiện ra để trò chuyện'], ['Cửa mở', 'Đi qua cửa để vào trong nhà']]
    : [['↑ ↓ ← →', 'Di chuyển nhân vật, hoặc W A S D'], ['Shift', 'Giữ để chạy'], ['Phím cách', 'Nhảy'], ['Kéo chuột', 'Xoay góc nhìn'], ['Cuộn', 'Lại gần hoặc ra xa'], ['E', 'Trò chuyện với người dẫn đường, nghe thuyết minh ở điểm dừng'], ['C', 'Đổi góc nhìn gần, vừa, xa, toàn cảnh'], ['V', 'Nhìn bằng mắt nhân vật'], ['P', 'Ẩn hoặc hiện các điểm tham quan'], ['H', 'Mở dòng thời gian lịch sử'], ['Esc', 'Đóng hộp thoại'], ['Cửa mở', 'Đi qua cửa để vào trong nhà, hoặc chọn trong mục Vào bên trong']];
  body.append(el('div', 'keys', ...rows.flatMap(([k, v]) => [el('kbd', '', k), el('span', '', v)])), button('all', 'Xem lại phần giới thiệu', () => { close(); onReplay(); }));
}
