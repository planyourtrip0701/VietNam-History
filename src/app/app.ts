import { provName, thumb } from '../data/lookup.ts';
import { Music } from '../core/audio.ts';
import { chiaMoc } from '../core/moc.ts';
import { BADGES, newBadges, type World as ProgressWorld } from '../core/progress.ts';
import { mark, onSave, persist, save, type Save } from '../core/store.ts';
import { advance, currentStop, isFinished } from '../core/tour.ts';
import { isWorld } from '../data/knowledge/meta.ts';
import type { Tour } from '../data/knowledge/schema.ts';
import { tourById } from '../data/knowledge/tours.ts';
import type { DiaSu, Moc } from '../data/moc.ts';
import { PROVINCES } from '../data/provinces.ts';
import { byId, SITES } from '../data/sites/index.ts';
import type { Site } from '../data/types.ts';
import { Kit, type Room, type Spot } from '../kit/kit.ts';
import { applyOsm } from '../kit/osm.ts';
import { VietnamMap } from '../map/map.ts';
import { button, closeTopDialog, dialog, el, hasDialog, root, toast } from '../ui/dom.ts';
import { openGuide } from '../ui/guide.ts';
import { helpDialog, Hud } from '../ui/hud.ts';
import { MapView } from '../ui/map-view.ts';
import { Narrator } from '../ui/narrator.ts';
import { makeNav } from '../ui/nav.ts';
import { startOnboarding } from '../ui/onboarding.ts';
import { renderPage } from '../ui/pages/index.ts';
import { makePlayer } from '../ui/player.ts';
import { openQuizDialog } from '../ui/quiz-card.ts';
import { siteStory } from '../ui/story.ts';
import { gioDep } from '../world/anh-sang.ts';
import { openTimeline } from '../ui/timeline.ts';
import { openWardrobe } from '../ui/wardrobe.ts';
import { NHIN, type CheDo } from '../world/che-do.ts';
import { loadSky, type TimeOfDay } from '../world/env.ts';
import { loadPbr, moKtx } from '../world/pbr.ts';
import { loadPeople } from '../world/people.ts';
import { loadScan } from '../world/scan.ts';
import { cao, SiteWorld } from '../world/site.ts';
import { MUA } from '../world/thoi-tiet.ts';
import { nenAm } from '../core/ambience.ts';
import { Controls } from './input.ts';
import { DATA, Packs } from './packs.ts';
import { parseRoute, to, type Route } from './routes.ts';
import { Stage } from './stage.ts';

type Pose = NonNullable<Save['last']>;
const pause = (ms = 30) => new Promise<void>((r) => setTimeout(r, ms));
const narrow = () => innerWidth <= 760;

/** Cách tính tiến độ cần biết gì về địa điểm và hành trình. */
export const PROGRESS: ProgressWorld = { provOf: (s) => byId(s)?.prov, kindOf: (s) => byId(s)?.kind, isWorld, finished: (id, done) => { const t = tourById(id); return !!t && isFinished(t, done); } };

/** Điều phối: địa chỉ trang, bản đồ, cảnh 3D, thuyết minh, hành trình. Giao diện nằm ở `src/ui`. */
/** Việc đang làm lúc dựng cảnh, theo phần trăm. */
const VIEC: [number, string][] = [[12, 'Đang tải vật liệu và bầu trời'], [35, 'Đang tải địa hình quanh đây'], [50, 'Đang dựng công trình, cây cối'], [100, 'Đang chuẩn bị ánh sáng']];
export class App {
  readonly controls = new Controls(); readonly music = new Music(); readonly narrator = new Narrator();
  stage: Stage | null = null; map: VietnamMap | null = null; mapView: MapView | null = null;
  world: SiteWorld | null = null; site: Site | null = null; history: DiaSu | null = null;
  time: TimeOfDay = 'day'; /** Người chơi đã tự chọn giờ; chưa chọn thì mỗi nơi có giờ đẹp riêng. */ tuChon = false; busy = false;
  private readonly canvas = document.getElementById('gl') as HTMLCanvasElement;
  private readonly packs = new Packs(); private readonly hud = new Hud(this); readonly player = makePlayer(this); private readonly nav = makeNav(); private readonly page = el('main', 'page');
  private view: Route = { view: 'home' }; private chia: Moc[][] = []; private last = 0; private beat = 0; private stride = 0; private resumed = false; private checking = false;
  private assets: Promise<unknown> | null = null;
  /** Đang đo tốc độ máy: giữ nguyên độ phân giải và mức chất lượng, không đọc thuyết minh. */ dangDo = false;

  get renderer() { return this.stage!.renderer; }

  // ---------------------------------------------------------------- khởi động
  async boot() {
    NHIN.cheDo = save.nhin; NHIN.phim = NHIN.dich;
    const bar = document.getElementById('boot-b')!, text = document.getElementById('boot-t')!;
    try { this.stage = new Stage(this.canvas); } catch { document.documentElement.classList.add('flat'); }
    if (this.stage) {
      const st = this.stage; st.quality = save.quality === 'auto' ? st.guess() : save.quality; st.onLost = (lost) => this.contextLost(lost); bar.style.width = '35%';
      const map = new VietnamMap(this.canvas);
      try { await Promise.all([map.load(DATA), this.packs.load()]); } catch (e) {
        text.textContent = `Không tải được bản đồ (${(e as Error).message}). Kiểm tra mạng rồi thử lại.`; bar.parentElement!.replaceWith(button('start', 'Tải lại trang', () => location.reload())); return;
      }
      this.map = map; this.mapView = new MapView(this, map);
    }
    bar.style.width = '90%'; this.page.id = 'page'; this.page.tabIndex = -1;
    root().append(...(this.mapView ? [this.mapView.labels, this.mapView.panel, this.mapView.card] : []), this.hud.root, this.page, this.nav.nav, this.player.root);
    this.bind(); this.resize(); this.map?.home(true); this.mapView?.renderPanel();
    this.stage?.renderer.setAnimationLoop((t) => this.frame(t));
    await document.fonts?.ready; this.route();
    const b = document.getElementById('boot')!; b.style.opacity = '0'; setTimeout(() => b.remove(), 550);
    const net = (navigator as { connection?: { saveData?: boolean } }).connection;
    if (this.stage && !net?.saveData) setTimeout(() => void this.loadAssets().catch(() => undefined), 1500);
  }
  /** Người, vật liệu và bầu trời chỉ cần khi vào cảnh 3D, nên tải sau để trang đầu mở nhanh. */
  private loadAssets() {
    const photo = this.stage!.quality !== 'low' && !matchMedia('(pointer:coarse)').matches;
    this.assets ??= Promise.all([loadPeople(DATA + 'people/'), moKtx(this.stage!.renderer, DATA + 'tex/', DATA.replace(/data\/$/, 'basis/'), cao(this.stage!.quality)).then(() => loadPbr(DATA + 'tex/', photo)), loadSky(this.time, DATA + 'sky/')]);
    this.assets.catch(() => { this.assets = null; }); return this.assets;
  }

  // ---------------------------------------------------------------- khung hình
  private frame(t: number) {
    const raw = t - this.last, dt = Math.min(0.05, raw / 1000 || 0.016); this.last = t; const st = this.stage!; if (st.lost) return;
    if (this.view.view === 'page' || this.view.view === 'lost') return; // trang nội dung che kín cảnh
    const w = this.world;
    if (!w || this.view.view !== 'site') {
      if (this.view.view === 'home' && this.page.scrollTop > innerHeight) return;
      this.map!.update(dt); st.renderer.render(this.map!.scene, this.map!.camera); if (this.view.view === 'map') this.mapView!.place(); return;
    }
    w.update(dt, hasDialog() ? { x: 0, y: 0, run: false, jump: false } : this.controls.take()); NHIN.troi(dt); st.render(w); this.sounds(w, dt);
    if (this.busy || this.dangDo || document.visibilityState !== 'visible') return;
    const lower = st.pace(raw, w, save.quality === 'auto'); if (lower) { st.quality = lower; st.resetDrs(); this.resize(); toast('Đã giảm chất lượng để chạy mượt hơn'); }
    this.beat += dt; if (this.beat > 0.4) { this.beat = 0; this.hud.tick(); this.remember(); }
  }
  private sounds(w: SiteWorld, dt: number) {
    if (!this.music.on) return;
    if (w.speed > 0.4 && w.body.grounded) { this.stride += w.speed * dt; if (this.stride > (w.speed > 4 ? 1.15 : 0.72)) { this.stride = 0; this.music.footstep(!!w.room, w.speed > 4); } } else this.stride = 0.4;
    this.music.setSau(w.trongHang); this.music.life(dt);
  }
  /** Ghi chỗ đứng khi đã đi được một đoạn, để lần sau mở lại đúng nơi. */
  private remember() {
    const p = this.pose(), l = save.last; if (!p || (l?.site === p.site && Math.hypot(l.x - p.x, l.z - p.z) < 3)) return; if (!this.world!.body.grounded) return; save.last = p; persist();
  }
  private pose(): Pose | null {
    const w = this.world, s = this.site; if (!w || !s) return null; const r = (v: number) => Math.round(v * 100) / 100; return { site: s.id, x: r(w.body.x), y: r(w.body.y), z: r(w.body.z), yaw: r(w.yaw) };
  }
  private resize() {
    if (!this.stage || !this.map) return; const w = innerWidth, m = narrow(), live = this.view.view === 'site' || this.view.view === 'page' ? this.world : null;
    this.stage.fit([this.map.camera, ...(this.world ? [this.world.camera] : [])], live, this.glow());
    const side = innerHeight <= 480 && w > innerHeight; // điện thoại xoay ngang: bảng nằm bên trái thay vì ở dưới
    if (this.view.view === 'home') this.map.setPad(side ? 0.5 : m ? 0 : 0.42, m && !side ? 0.45 : 0); else this.map.setPad(side ? 0.47 : m ? 0 : 384 / w, m && !side ? 0.5 : 0);
  }
  private glow() { return this.time === 'night' || !!this.world?.kit.cave; }
  private contextLost(lost: boolean) {
    document.getElementById('lost-gl')?.remove();
    if (lost) { const e = el('div', 'veil', el('h2', '', 'Đang khôi phục hình ảnh'), el('p', '', 'Thiết bị vừa thu hồi bộ nhớ đồ hoạ. Cảnh sẽ hiện lại ngay; nếu chờ lâu, hãy tải lại trang.'), button('start', 'Tải lại trang', () => location.reload())); e.id = 'lost-gl'; root().append(e); return; }
    const p = this.pose(); if (p) void this.enter(p.site, p); else this.resize();
  }

  // ---------------------------------------------------------------- địa chỉ trang
  private route() {
    if (this.busy) return; // `enter` gọi lại khi dựng xong
    const r = parseRoute(location.hash, (id) => !!byId(id)), before = this.view; this.view = r; while (closeTopDialog()) { /* đóng hết hộp thoại cũ */ } this.controls.clear(); this.nav.set(r);
    document.body.dataset.view = r.view; this.nav.nav.hidden = r.view === 'site'; if (r.view !== 'site') this.narrator.stop();
    if (r.view === 'site' || r.view === 'map') {
      if (!this.stage) { this.showPage(r); return; }
      this.page.hidden = true; this.page.replaceChildren();
      if (r.view === 'site') { this.mapView!.show(false); if (this.site?.id === r.id) { this.hud.show(true); this.resize(); } else { this.hud.show(false); const l = save.last; void this.enter(r.id, !this.resumed && l?.site === r.id ? l : null); } return; }
      const from = this.site; this.dropWorld(); this.hud.show(false); this.mapView!.show(true); this.resize(); if (from) this.mapView!.backFrom(from); else { if (before.view === 'home') this.map!.home(); this.mapView!.renderPanel(); } return;
    }
    this.mapView?.show(false); this.hud.show(false); if (r.view === 'home') { this.dropWorld(); this.resize(); this.map?.home(); } this.showPage(r);
  }
  private showPage(r: Route) { this.page.hidden = false; this.page.scrollTop = 0; this.page.className = `page v-${r.view === 'page' ? r.page : r.view}`; this.page.replaceChildren(renderPage(this, r)); this.page.focus({ preventScroll: true }); }
  /** Vẽ lại trang đang mở sau khi dữ liệu người chơi đổi. */
  refresh() { if (!this.page.hidden) { const y = this.page.scrollTop; this.page.replaceChildren(renderPage(this, this.view)); this.page.scrollTop = y; } }
  /** Mở bản đồ tại một tỉnh. */
  openProvince(id: string) { if (PROVINCES.some((p) => p.id === id)) { location.hash = to.map; setTimeout(() => this.mapView?.openProvince(id), 60); } }
  exit() { location.hash = to.map; }

  // ---------------------------------------------------------------- vào địa điểm
  /** Dựng cảnh của một địa điểm. `pose` là chỗ đứng cần đưa nhân vật về. */
  async enter(id: string, pose: Pose | null = null) {
    const s = byId(id); if (!s || this.busy || !this.stage) return; this.busy = true; this.resumed = true; this.controls.clear(); this.narrator.stop();
    if (location.hash.slice(1) !== id) history.replaceState(null, '', to.site(id)); this.view = { view: 'site', id }; document.body.dataset.view = 'site'; this.nav.nav.hidden = true; this.page.hidden = true; this.mapView!.show(false);
    const bar = el('i', ''), viec = el('small', '', 'Đang chuẩn bị'), nen = el('img', ''); nen.src = thumb(s.id); nen.alt = ''; nen.onerror = () => nen.remove();
    const veil = el('div', 'veil', nen, el('div', 'v-t', el('b', '', provName(s.prov)), el('h2', '', s.name), el('p', '', s.intro), el('div', 'bar', bar), viec)), step = (n: number) => { bar.style.width = `${n}%`; viec.textContent = VIEC.find(([k]) => n <= k)![1]; return pause(); }; veil.setAttribute('role', 'status'); root().append(veil);
    try {
      await step(12); await this.loadAssets(); await step(35); await this.build(s, pose, step);
    } catch (e) {
      console.error(e); this.busy = false; veil.remove(); this.dropWorld(); const { body, close } = dialog(`Chưa mở được ${s.name}`, () => { if (!this.world && !this.busy) this.exit(); }, false);
      body.append(el('p', '', `Có lỗi khi tải hoặc dựng cảnh (${(e as Error).message}). Hãy kiểm tra mạng rồi thử lại.`), el('div', 'acts', button('start red', 'Thử lại', () => { void this.enter(id, pose); close(); }), button('all', 'Về bản đồ', close))); return;
    }
    const don = !pose && !this.dangDo && !matchMedia('(prefers-reduced-motion:reduce)').matches && this.world!.batDon();
    this.stage.resetDrs(); this.resize(); await pause(); veil.classList.add(don ? 'mo' : 'tat'); setTimeout(() => veil.remove(), don ? 3300 : 480); // đón khách: ảnh tan trước, tên nơi còn lại thêm một nhịp
    this.busy = false;
    if (location.hash.slice(1) !== id) { this.route(); return; }
    this.mapView!.renderPanel(); if (save.narrate && !this.dangDo && !this.world!.near) this.narrateIntro();
  }
  private async build(s: Site, pose: Pose | null, step: (n: number) => Promise<void>) {
    const stage = this.stage!, [ground, plan, region, moc] = await Promise.all([this.packs.backdrop(s), this.packs.plan(s), this.packs.region(s), import('../data/moc.ts').then((m) => m.MOC[s.id] ?? null).catch(() => null)]); await step(50);
    const kit = new Kit(s.id); s.build(kit); if (plan) applyOsm(kit, plan);
    const scans = (await Promise.all(kit.scans.map((q) => loadScan(DATA + 'scan/', q.id, stage.quality === 'low').then((d) => ({ s: q, d })).catch(() => null)))).filter((q) => q !== null), old = this.world;
    const w = new SiteWorld(kit, ground, save.localOutfit ? s.outfit : save.outfit, stage.quality, s.kind, s.outfit, DATA, scans, s.name, region);
    this.world = w; this.site = s; this.history = moc; this.chia = chiaMoc(moc?.moc ?? [], kit.spots.length); w.setYears(this.chia.map((l) => l.map(([k]) => k)));
    // Tự dẫn tham quan đứng lại đủ lâu để đọc, hoặc tới khi lời thuyết minh dứt.
    w.stay = (q) => (this.narrator.active ? Infinity : Math.min(20, 6.5 + this.milestonesAt(q).reduce((a, [, b]) => a + 1.2 + b.length / 26, 0)));
    w.addGuide(w.hero.outfit.id === 'aodai' ? 'aodaido' : 'aodai'); if (pose) w.placeAt(pose.x, pose.y, pose.z, pose.yaw);
    if (!this.tuChon) this.time = this.gioTuNhien(kit, s.kind); await loadSky(this.time); await w.setTime(this.time, stage.renderer); this.resize();
    w.onDon = (on) => { this.hud.root.dataset.don = on ? '1' : ''; }; w.onNear = (q) => this.near(q); w.onAuto = (q) => { if (!q) this.hud.setAuto(false); }; w.onCua = () => this.music.cua(); w.onGuide = () => this.prompt();
    this.music.setPlace(nenAm(kit, s.kind, this.time === 'night'), this.time); this.music.mua = MUA.on && !kit.cave ? 0.16 : 0;
    await step(80); await stage.renderer.compileAsync(w.scene, w.camera).catch(() => undefined); old?.dispose(); // huỷ sau khi biên dịch để dùng lại shader
    this.hud.render(); this.hud.show(true); for (const i of save.seen[s.id] ?? []) if (kit.spots[i]) w.markSeen(kit.spots[i]);
  }
  private dropWorld() { this.player.guide(null); this.music.setPlace(null, this.time); this.world?.dispose(); this.world = null; this.site = null; this.history = null; this.chia = []; this.narrator.stop(); if (this.stage) this.stage.renderer.toneMappingExposure = 1; }

  // ---------------------------------------------------------------- trong cảnh
  milestonesAt(q: Spot): Moc[] { return this.chia[this.world?.kit.spots.indexOf(q) ?? -1] ?? []; }
  private near(q: Spot | null) {
    const w = this.world!, s = this.site!; this.prompt(); this.hud.showSpot(q); if (!q || (!save.diem && !w.auto)) return;
    const i = w.kit.spots.indexOf(q), seen = (save.seen[s.id] ??= []);
    if (!seen.includes(i)) { seen.push(i); w.markSeen(q); persist(); this.hud.renderSpots(); if (seen.length === w.kit.spots.length) toast(`Đã thăm hết ${s.name}`); }
    if (save.narrate && !this.dangDo) this.narrate(q);
  }
  private prompt() { const w = this.world; this.hud.setPrompt(!w ? null : w.guideNear ? 'Trò chuyện với người dẫn đường' : w.near && save.diem ? 'Nghe thuyết minh' : null); }
  /** Phím E hoặc nút nhắc: làm việc hợp với chỗ đang đứng. */
  interact() { const w = this.world; if (!w || hasDialog()) return; if (w.guideNear) openGuide(this); else if (w.near) this.narrate(w.near); }
  narrate(q: Spot) { const s = this.site!, l = this.world!.kit.spots, i = l.indexOf(q); void this.narrator.play(s.id, i + 1, q.name, siteStory(s, l)[i + 1]); }
  narrateIntro() { const s = this.site!; void this.narrator.play(s.id, 0, s.name, siteStory(s, [])[0]); }
  narrateHere() { const q = this.world?.near; if (q) this.narrate(q); else this.narrateIntro(); }
  /** Điểm chưa ghé gần nhất. */
  nextSpot(): Spot | null {
    const w = this.world, s = this.site; if (!w || !s) return null; const seen = save.seen[s.id] ?? []; let best: Spot | null = null, bd = Infinity;
    w.kit.spots.forEach((q, i) => { const d = Math.hypot(q.x - w.body.x, q.z - w.body.z); if (!seen.includes(i) && d < bd) { bd = d; best = q; } }); return best;
  }
  goNext() { const q = this.nextSpot(); if (q) { this.world!.toggleAuto(false); this.hud.setAuto(false); this.jumpTo(q); } }
  startAuto() { this.hud.setAuto(this.world!.toggleAuto(true)); }
  /** Đưa nhân vật tới cạnh một điểm dừng, mặt nhìn về điểm đó. */
  jumpTo(q: Spot) {
    const w = this.world!; w.boDon(); const d = Math.hypot(q.x, q.z) || 1, bx = q.x / d, bz = d < 2 ? 1 : q.z / d; let x = q.x, z = q.z;
    for (const a of [0, 40, -40, 90, -90, 180]) { const r = (a * Math.PI) / 180, u = q.x + (bx * Math.cos(r) + bz * Math.sin(r)) * 1.9, v = q.z + (-bx * Math.sin(r) + bz * Math.cos(r)) * 1.9; if (w.body.free(u, v, q.y)) { x = u; z = v; break; } }
    w.body.x = x; w.body.z = z; w.body.y = w.body.support(x, z, q.y); w.heading = Math.atan2(q.x - x, q.z - z); w.yaw = w.heading + Math.PI;
  }
  jumpInto(r: Room) {
    const w = this.world!, b = w.body; w.boDon(); b.spawn(r.tx, r.tz, r.y0 + 0.2);
    w.heading = w.openView(Math.hypot(r.x - b.x, r.z - b.z) > 0.4 ? Math.atan2(r.x - b.x, r.z - b.z) : Math.atan2(-r.s, -r.c)); w.yaw = w.heading + Math.PI; w.pitch = w.fp ? 0.02 : 0.16;
  }
  /** Người chơi chọn giờ; null là trả về giờ hợp với từng nơi. */
  async chonGio(t: TimeOfDay | null) { this.tuChon = t !== null; await this.setTime(t ?? (this.world ? this.gioTuNhien() : 'day')); }
  async setTime(t: TimeOfDay) { const w = this.world; this.time = t; if (!w) return; this.music.setPlace(nenAm(w.kit, this.site!.kind, t === 'night'), t); await loadSky(t).catch(() => undefined); await w.setTime(t, this.renderer); this.resize(); }
  async setRain(on: boolean) { MUA.on = on; const w = this.world; this.music.mua = on && !w?.kit.cave ? 0.16 : 0; this.music.setWater(this.music.water); if (w) await this.setTime(this.time); }
  /** Đổi cách nhìn: không dựng lại cảnh. Đang để giờ tự động thì điện ảnh lấy nắng xiên, trở về di sản thì trả lại giờ hợp với nơi ấy. */
  async setNhin(c: CheDo) { save.nhin = NHIN.cheDo = c; persist(); if (this.world) await this.setTime(this.tuChon ? this.time : this.gioTuNhien()); }
  private gioTuNhien(kit = this.world!.kit, kind: string = this.site!.kind): TimeOfDay { const g = gioDep(kit, kind); return NHIN.cheDo === 'dien-anh' && !kit.cave && g === 'day' ? 'chieu' : g; }
  setQuality(q: Save['quality']) { save.quality = q; persist(); const st = this.stage!; st.quality = q === 'auto' ? st.guess() : q; const p = this.pose(); if (p) void this.enter(p.site, p); }
  async photo() {
    const w = this.world!, s = this.site!; w.showSpots(false); const b = await this.stage!.snapshot(w); w.showSpots(save.diem); if (!b) { toast('Trình duyệt không cho lưu ảnh'); return; }
    const a = el('a', ''); a.href = URL.createObjectURL(b); a.download = `${s.id}.jpg`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('Đã lưu ảnh về máy');
  }

  // ---------------------------------------------------------------- hộp thoại
  openTimeline() { if (this.site && this.history && !hasDialog()) { this.controls.clear(); openTimeline(this.site, this.history); mark('read', this.site.id); } }
  openWardrobe() { this.controls.clear(); openWardrobe(this); }
  openQuiz(id: string) { this.controls.clear(); openQuizDialog(id); }
  openHelp() { this.controls.clear(); helpDialog(() => startOnboarding(this)); }
  begin() { if (save.onboarded) { const l = save.last; location.hash = l && byId(l.site) ? to.site(l.site) : to.map; } else startOnboarding(this); }

  // ---------------------------------------------------------------- hành trình và tiến độ
  get tour(): Tour | null { return (save.tour && tourById(save.tour)) || null; }
  startTour(t: Tour) { save.tour = t.id; if (isFinished(t, save.tours[t.id] ?? [])) save.tours[t.id] = []; persist(); this.goTour(); }
  goTour() {
    const t = this.tour; if (!t) return; const i = currentStop(t, save.tours[t.id] ?? []);
    if (i >= t.stops.length) { save.tour = null; persist(); location.hash = to.page('hanh-trinh', t.id); return; }
    const id = t.stops[i].site; if (this.site?.id === id && this.view.view === 'site') toast('Bạn đang ở đúng chặng này'); else location.hash = to.site(id);
  }
  leaveTour() { save.tour = null; persist(); this.hud.renderTour(); toast('Đã tạm rời hành trình. Tiến độ vẫn được giữ trong mục Hành trình'); }
  /** Sau mỗi lần lưu: xét xong chặng, xong huy hiệu. */
  private progress() {
    if (this.checking) return; this.checking = true; let dirty = false;
    const t = this.tour, s = this.site; if (t && s) { const n = advance(t, save.tours[t.id] ?? [], s.id, save); if (n) { save.tours[t.id] = n; dirty = true; toast(isFinished(t, n) ? `Đã đi hết hành trình ${t.name}` : 'Đã xong nhiệm vụ của chặng này'); } }
    const got = newBadges(save, PROGRESS); if (got.length) { save.badges.push(...got.map((b) => b.id)); dirty = true; setTimeout(() => toast(`Huy hiệu mới: ${got.map((b) => b.name).join(', ')} (${save.badges.length}/${BADGES.length})`, 4200), dirty && t ? 2600 : 0); }
    if (dirty) persist(); if (this.world && this.view.view === 'site' && !this.busy) this.hud.renderTour(); this.checking = false;
  }

  private bind() {
    onSave(() => this.progress()); addEventListener('resize', () => this.resize()); addEventListener('hashchange', () => this.route());
    document.addEventListener('visibilitychange', () => { if (document.hidden) { const p = this.pose(); if (p) { save.last = p; persist(); } } });
    const wake = () => { if (save.sound && !this.music.on) this.music.toggle(true); };
    this.controls.bind(this.canvas, {
      active: () => !!this.world && this.view.view === 'site' && !hasDialog(),
      key: (c) => { wake(); if (c === 'KeyV') this.world!.eye(); else if (c === 'KeyC') this.hud.doiGoc(); else if (c === 'KeyP') this.hud.toggleSpots(); else if (c === 'KeyH') this.openTimeline(); else if (c === 'KeyE') this.interact(); else return false; return true; },
      escape: () => { if (!closeTopDialog() && !this.hud.closeMenu()) this.mapView?.closeCard(); },
      drag: (x, y) => this.world!.drag(x, y), zoom: (d) => this.world!.zoom(d), touch: () => { this.world?.boDon(); this.hud.closeMenu(); wake(); },
    });
    (window as unknown as { vn3d: unknown }).vn3d = { app: this, sites: SITES }; // cho kiểm thử tự động
  }
}
