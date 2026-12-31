import * as THREE from 'three';
import { ContactPass, KhongKhiPass, SharpenPass } from '../world/post.ts';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { PROVINCES } from '../data/provinces.ts';
import { SITES, byId, byProv } from '../data/sites/index.ts';
import { KINDS, type Site } from '../data/types.ts';
import { ARCHIPELAGOS, VietnamMap, project } from '../map/map.ts';
import { Kit, type Room, type Spot } from '../kit/kit.ts';
import { cao, SiteWorld, tile, type Quality } from '../world/site.ts';
import { Character, OUTFITS } from '../world/character.ts';
import { applyOsm, type OsmPlan } from '../kit/osm.ts';
import type { VungPlan } from '../kit/vung.ts';
import { loadScan } from '../world/scan.ts';
import { loadPbr } from '../world/pbr.ts';
import { loadSky } from '../world/env.ts';
import { loadPeople } from '../world/people.ts';
import type { TimeOfDay } from '../world/env.ts';
import type { Backdrop } from '../world/realize.ts';
import { fetchBin } from '../core/bin.ts';
import { search } from '../core/text.ts';
import { persist, save } from '../core/store.ts';
import { Music } from '../core/audio.ts';
import { Drs } from '../core/drs.ts';
import { ANIMALS, SCANS } from '../data/credits.ts';
import { NGUON } from '../data/nguon.ts';
import type { DiaSu, Moc } from '../data/moc.ts';
import { chiaMoc, nguonCua } from '../core/moc.ts';
import { icon } from './icons.ts';
import { MUA } from '../world/thoi-tiet.ts';

const DATA = new URL('./data/', document.baseURI).href;
const h = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', html = ''): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
const TIMES: [TimeOfDay, string][] = [['dawn', 'Bình minh'], ['day', 'Ban ngày'], ['dusk', 'Hoàng hôn'], ['night', 'Ban đêm']];
const provName = (id: string) => PROVINCES.find((p) => p.id === id)!.name;
const DOCS = SITES.map((s) => ({ key: s.id, name: s.name, extra: `${s.alias ?? ''} ${provName(s.prov)} ${PROVINCES.find((p) => p.id === s.prov)!.old.join(' ')} ${KINDS[s.kind]} ${s.intro}` }));
const PDOCS = PROVINCES.map((p) => ({ key: p.id, name: p.name, extra: p.old.join(' ') }));

export class App {
  private ui = document.getElementById('ui')!; private canvas = document.getElementById('gl') as HTMLCanvasElement;
  private renderer!: THREE.WebGLRenderer; private composer: EffectComposer | null = null; private map!: VietnamMap; private world: SiteWorld | null = null; private site: Site | null = null;
  private plans = new Set<string>(); private quality: Quality = 'medium'; private time: TimeOfDay = 'day'; private keys = new Set<string>(); private music = new Music(); private jumpReq = false;
  private panel = h('aside', 'panel'); private labels = h('div', 'labels'); private card = h('section', 'card'); private pins: { el: HTMLElement; v: THREE.Vector3 }[] = []; private names: { el: HTMLElement; v: THREE.Vector3; big?: boolean; pri?: number }[] = []; private hud = h('div'); private query = ''; private say: HTMLElement | null = null; private last = 0; private drs = new Drs(); private terrain: Record<string, { ids: string[]; elev: number[]; n: number; size: number }> = {}; private busy = false;

  async boot() {
    const bar = document.getElementById('boot-b')!;
    try {
      this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance' });
    } catch { document.getElementById('boot-t')!.textContent = 'Trình duyệt này chưa bật WebGL nên không hiển thị được cảnh 3D. Hãy bật tăng tốc phần cứng hoặc mở bằng Chrome, Edge, Safari bản mới.'; return; }
    this.quality = save.quality === 'auto' ? this.guess() : save.quality; this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap; this.renderer.toneMapping = THREE.NeutralToneMapping; bar.style.width = '30%';
    this.map = new VietnamMap(this.canvas);
    try { const [, t] = await Promise.all([this.map.load(DATA), fetch(DATA + 'terrain/index.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({})), loadPeople(DATA + 'people/'), loadPbr(DATA + 'tex/', this.quality !== 'low' && !matchMedia('(pointer:coarse)').matches), loadSky(this.time, DATA + 'sky/'), fetch(DATA + 'osm/index.json').then(async (r) => { if (r.ok) this.plans = new Set(await r.json()); }).catch(() => undefined)]); this.terrain = t; } catch (e) { document.getElementById('boot-t')!.textContent = `Không tải được dữ liệu bản đồ (${(e as Error).message}). Kiểm tra mạng rồi tải lại trang.`; return; }
    bar.style.width = '85%'; this.map.setDots(SITES); this.map.onPick = (i) => this.openProv(PROVINCES[i].id);
    this.ui.append(this.labels, this.panel, this.card, this.hud); this.card.hidden = true; this.hud.hidden = true; this.makeLabels(); this.resize(); this.map.home(true); this.renderPanel(); this.bind();
    this.renderer.setAnimationLoop((t) => this.frame(t)); await document.fonts?.ready; this.route(); const b = document.getElementById('boot')!; b.style.opacity = '0'; setTimeout(() => b.remove(), 550);
  }
  private guess(): Quality { const m = matchMedia('(pointer:coarse)').matches, g = this.renderer.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'), n = e ? String(g.getParameter(e.UNMASKED_RENDERER_WEBGL)) : ''; if (/swiftshader|llvmpipe|software/i.test(n)) return 'low'; if (m) return (navigator.hardwareConcurrency ?? 4) >= 8 ? 'medium' : 'low'; if (/RTX (A?\d{4})|Radeon RX [6-9]\d{3}|Apple M\d (Pro|Max|Ultra)/i.test(n)) return 'ultra'; return /RTX|Radeon (RX|Pro)|Apple M\d|GTX 1[06]/i.test(n) ? 'high' : 'medium'; }

  // ---------------------------------------------------------------- khung hình
  private frame(t: number) {
    const dt = Math.min(0.05, (t - this.last) / 1000 || 0.016), raw = t - this.last; this.last = t;
    if (this.world) {
      const k = this.keys, has = (...a: string[]) => a.some((x) => k.has(x)); let x = 0, y = 0; if (has('ArrowUp', 'KeyW')) y += 1; if (has('ArrowDown', 'KeyS')) y -= 1; if (has('ArrowLeft', 'KeyA')) x -= 1; if (has('ArrowRight', 'KeyD')) x += 1;
      this.world.update(dt, { x, y, run: has('ShiftLeft', 'ShiftRight'), jump: this.jumpReq }); this.jumpReq = false; this.world.truocVe(this.renderer); this.composer!.render();
      if (!this.busy && document.visibilityState === 'visible') {
        if (this.drs.push(raw) !== null) this.rescale();
        if (save.quality === 'auto' && this.drs.exhausted && this.quality !== 'low') { this.quality = this.quality === 'ultra' ? 'high' : this.quality === 'high' ? 'medium' : 'low'; this.drs.reset(); this.resize(); this.toast('Đã giảm chất lượng để chạy mượt hơn'); }
      }
    } else { this.map.update(dt); this.renderer.render(this.map.scene, this.map.camera); this.placeLabels(); }
  }
  private resize() {
    const w = innerWidth, ht = innerHeight; this.renderer.setPixelRatio(this.world ? tile(this.quality, innerWidth, innerHeight, devicePixelRatio) * this.drs.scale : Math.min(devicePixelRatio, 2)); this.renderer.setSize(w, ht, false); for (const c of [this.map.camera, this.world?.camera]) if (c) { c.aspect = w / ht; if (c === this.world?.camera) c.fov = w < ht ? 68 : 56; c.updateProjectionMatrix(); }
    if (this.world) this.makeComposer(); const m = w <= 760; this.map.setPad(m ? 0 : 384 / w, m ? 0.5 : 0);
  }
  /** Đổi độ phân giải khung vẽ mà không dựng lại cảnh. */
  private rescale() { const r = tile(this.quality, innerWidth, innerHeight, devicePixelRatio) * this.drs.scale; this.renderer.setPixelRatio(r); this.renderer.setSize(innerWidth, innerHeight, false); this.composer!.setPixelRatio(r); }
  private makeComposer() {
    this.composer?.dispose(); const w = innerWidth, ht = innerHeight, r = this.renderer.getPixelRatio(), rt = new THREE.WebGLRenderTarget(w * r, ht * r, { type: THREE.HalfFloatType, samples: this.quality === 'low' ? 0 : r > devicePixelRatio * 1.6 ? 2 : 4 }); if (this.quality !== 'low') rt.depthTexture = new THREE.DepthTexture(w * r, ht * r, THREE.UnsignedIntType); const c = new EffectComposer(this.renderer, rt); c.setPixelRatio(r); c.setSize(w, ht); c.addPass(new RenderPass(this.world!.scene, this.world!.camera));
    const tx = new ContactPass(this.world!.camera, cao(this.quality) ? 16 : 10); if (this.quality !== 'low') c.addPass(tx);
    if (cao(this.quality) && !this.world!.kit.cave) c.addPass(new KhongKhiPass(this.world!.camera, this.quality === 'ultra' ? 18 : 14, tx, () => this.world?.nang ?? null));
    const glow = this.time === 'night' || !!this.world!.kit.cave; // ban ngày chỉ đèn và nắng loá mới toả sáng, tường trắng thì không
    if (this.quality !== 'low') c.addPass(new UnrealBloomPass(new THREE.Vector2(w / 2, ht / 2), glow ? 0.42 : 0.1, 0.5, glow ? 0.92 : 2.2)); c.addPass(new OutputPass()); c.addPass(new SharpenPass(this.quality === 'low' ? 0.14 : this.quality === 'ultra' ? 0.195 : 0.17)); this.composer = c;
  }
  // ---------------------------------------------------------------- bản đồ
  private makeLabels() {
    PROVINCES.forEach((p, i) => { const el = h('div', 'lb'); el.textContent = p.name; this.labels.append(el); this.names.push({ el, v: this.map.centers[i], pri: ['ha-noi', 'ho-chi-minh'].includes(p.id) ? 2 : p.city ? 1 : 0 }); });
    for (const a of ARCHIPELAGOS) { const el = h('button', 'lb sea isle'); el.textContent = a.name; el.append(h('br'), `(${a.sub})`); el.onclick = () => this.openCard(byId(a.id)!); const [x, z] = project(a.lon, a.lat - 1.2); this.labels.append(el); this.names.push({ el, v: new THREE.Vector3(x, 0, z), big: true }); }
    for (const [t, lo, la] of [['Biển Đông', 111.8, 13.6], ['Vịnh Bắc Bộ', 107.6, 19.4], ['Vịnh Thái Lan', 102.9, 9.4]] as const) { const el = h('div', 'lb sea big'); el.textContent = t; const [x, z] = project(lo, la); this.labels.append(el); this.names.push({ el, v: new THREE.Vector3(x, 0, z), big: true }); }
  }
  private placeLabels() {
    const w = innerWidth, ht = innerHeight, m = w <= 760, L = m ? 0 : 384, used: [number, number, number][] = [], sel = this.map.selected, near = this.map.camera.position.y;
    const order = this.names.map((n, i) => ({ n, i })).sort((a, b) => Number(b.i === this.map.hover || b.i === sel) - Number(a.i === this.map.hover || a.i === sel) || Number(!!b.n.big) - Number(!!a.n.big) || (b.n.pri ?? 0) - (a.n.pri ?? 0));
    for (const { n, i } of order) { const [x, y, ok] = this.map.screen(n.v, w, ht), half = n.el.textContent!.length * (n.big ? 3 : 4.2) + 6; const hit = !ok || x < L + 8 || x > w - 8 || y < 8 || y > ht || used.some(([a, b, c]) => Math.abs(a - x) < c + half && Math.abs(b - y) < 17); n.el.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; const show = !hit && (n.big || sel < 0 || i !== sel || near > 60); n.el.classList.toggle('off', !show); if (show) used.push([x, y, half]); }
    const taken: [number, number][] = []; for (const p of this.pins) { const [x, y, ok] = this.map.screen(p.v, w, ht); p.el.style.transform = `translate(-50%,-100%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; p.el.hidden = !ok; const q = taken.some(([a, b]) => Math.abs(a - x) < 150 && Math.abs(b - y) < 46); p.el.classList.toggle('quiet', q); if (!q) taken.push([x, y]); }
  }
  private done(s: Site) { return (save.seen[s.id]?.length ?? 0) > 0; }
  private row(name: string, sub: string, n: string, go: () => void, on = false) { const b = h('button', 'row' + (on ? ' on' : '')); const t = h('b'); t.textContent = name; const s = h('small'); s.textContent = sub; const c = h('span', 'n'); c.innerHTML = n; b.append(t, s, c); b.onclick = go; return b; }
  private renderPanel(focus = false) {
    const p = this.panel, sel = this.map.selected >= 0 ? PROVINCES[this.map.selected] : null; p.replaceChildren(); const hd = h('header');
    if (sel) { const b = h('button', 'back', icon('back') + 'Cả nước'); b.onclick = () => this.closeProv(); const t = h('h1'); t.textContent = sel.name; const q = h('p'); q.textContent = sel.tag + (sel.old.length > 1 ? `. Gồm ${sel.old.join(', ')} trước 7/2025.` : '.'); hd.append(b, t, q); }
    else { const seen = SITES.filter((s) => this.done(s)).length; hd.append(h('h1', '', 'Việt Nam 3D'), h('p', 'hi', `${SITES.length} di tích, thắng cảnh ở 34 tỉnh thành. ${seen ? `Bạn đã ghé ${seen} nơi.` : 'Chọn một tỉnh trên bản đồ hoặc gõ tên nơi muốn đến.'}`)); }
    const s = h('div', 'search', icon('search')), inp = h('input'); inp.type = 'search'; inp.id = 'q'; inp.placeholder = 'Tìm địa điểm hoặc tỉnh'; inp.setAttribute('aria-label', 'Tìm địa điểm hoặc tỉnh'); inp.value = this.query; inp.autocomplete = 'off'; s.append(inp); if (this.query) { const x = h('button', '', icon('close')); x.setAttribute('aria-label', 'Xoá tìm kiếm'); x.onclick = () => { this.query = ''; this.renderPanel(true); }; s.append(x); } hd.append(s); p.append(hd);
    const list = h('div', 'list'); inp.oninput = () => { this.query = inp.value; fill(); }; inp.onfocus = () => p.classList.add('tall'); inp.onkeydown = (e) => { if (e.key === 'Enter') list.querySelector<HTMLElement>('.row')?.click(); };
    if (!sel) { const b = h('button', 'start', icon('walk') + '<span></span>'); const nx = SITES.find((q) => !this.done(q)) ?? SITES[0]; b.querySelector('span')!.textContent = nx === SITES[0] ? `Khởi hành từ ${nx.name}` : `Đi tiếp: ${nx.name}`; b.onclick = () => this.enter(nx.id); p.append(b); }
    const siteRow = (q: Site, prov: boolean) => this.row(q.name, prov ? `${KINDS[q.kind]}, ${provName(q.prov)}` : KINDS[q.kind], this.done(q) ? icon('check') : '', () => { this.panel.classList.remove('tall'); this.openCard(q); });
    const fill = () => { list.replaceChildren(); if (this.query.trim()) { const a = search(PDOCS, this.query, 4), b = search(DOCS, this.query, 40); for (const d of a) { const q = PROVINCES.find((z) => z.id === d.key)!; list.append(this.row(q.name, 'Tỉnh, thành phố', `${byProv(q.id).length} nơi`, () => { this.query = ''; this.panel.classList.remove('tall'); this.openProv(q.id); })); } for (const d of b) list.append(siteRow(byId(d.key)!, true)); if (!a.length && !b.length) { const e = h('p', 'empty'); e.textContent = `Chưa có nơi nào khớp với “${this.query}”. Thử tên tỉnh hoặc tên ngắn hơn.`; list.append(e); } }
      else if (sel) for (const q of byProv(sel.id)) list.append(siteRow(q, false)); else PROVINCES.forEach((q) => { const l = byProv(q.id), d = l.filter((z) => this.done(z)).length; list.append(this.row(q.name, q.tag, d ? `${d}/${l.length}` : `${l.length} nơi`, () => { this.panel.classList.remove('tall'); this.openProv(q.id); })); }); };
    fill(); p.append(list); if (!sel) { const f = h('div', 'foot'); const b = h('button', '', 'Nguồn dữ liệu và giới hạn'); b.onclick = () => this.about(); f.append(b); p.append(f); } if (focus) inp.focus();
  }
  private openProv(id: string, card = false) {
    const i = PROVINCES.findIndex((p) => p.id === id); if (this.map.selected !== i) { this.map.select(i); if (!card) this.query = ''; this.renderPanel(); } if (!card) this.card.hidden = true; this.pins.forEach((p) => p.el.remove());
    this.pins = byProv(id).filter((s) => !['hoang-sa', 'truong-sa'].includes(s.id)).map((s) => { const el = h('button', 'pin' + (this.done(s) ? ' done' : ''), '<span></span><i></i>'); el.querySelector('span')!.textContent = s.name; el.setAttribute('aria-label', s.name); el.onclick = () => this.openCard(s); el.dataset.id = s.id; const [x, z] = project(s.lon, s.lat); this.labels.append(el); return { el, v: new THREE.Vector3(x, this.map.heightAt(s.lon, s.lat) + 0.2, z) }; });
  }
  private closeProv() { this.pins.forEach((p) => p.el.remove()); this.pins = []; this.card.hidden = true; this.map.select(-1); this.renderPanel(); }
  private openCard(s: Site) {
    this.openProv(s.prov, true); this.pins.forEach((p) => p.el.classList.toggle('on', p.el.dataset.id === s.id)); if (['hoang-sa', 'truong-sa'].includes(s.id)) { const [x, z] = project(s.lon, s.lat); this.map.flyTo(x, z, 90, 0.4); }
    const c = this.card; c.replaceChildren(); c.hidden = false; const x = h('button', 'x', icon('close')); x.setAttribute('aria-label', 'Đóng'); x.onclick = () => { c.hidden = true; }; const t = h('h2'); t.textContent = s.name; const m = h('p', 'meta'); m.textContent = [provName(s.prov), s.era].filter(Boolean).join(' · '); const g = h('div', 'tags'); const a = h('span'); a.textContent = KINDS[s.kind]; g.append(a); if (s.unesco) g.append(h('span', 'u', 'Di sản thế giới UNESCO')); const p = h('p'); p.textContent = s.intro + (s.gan ? ' (Vị trí trên bản đồ là gần đúng, lấy theo xã hoặc phường.)' : ''); const b = h('button', 'start red', icon('walk') + 'Vào tham quan'); b.onclick = () => this.enter(s.id); c.append(x, t, m, g, p, b, this.links(s));
  }
  private links(s: Site) { const l = h('div', 'links'), q = encodeURIComponent(`${s.name} ${provName(s.prov)}`); for (const [t, u] of [['Google Maps', `https://www.google.com/maps/search/?api=1&query=${s.lat}%2C${s.lon}`], ['Ảnh thật', `https://www.google.com/search?tbm=isch&q=${q}`], ['Wikipedia', NGUON[s.id] ? `https://vi.wikipedia.org/wiki/${encodeURIComponent(NGUON[s.id].replace(/ /g, '_'))}` : `https://vi.wikipedia.org/w/index.php?search=${encodeURIComponent(s.name)}`]]) { const a = h('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.textContent = t; l.append(a); } return l; }

  // ---------------------------------------------------------------- vào địa điểm
  private route() { const id = location.hash.slice(1); if (id && byId(id)) void this.enter(id); else if (!id && this.world) this.leave(false); }
  private async backdrop(s: Site): Promise<Backdrop | null> { const t = this.terrain[s.prov], i = t?.ids.indexOf(s.id) ?? -1; if (i < 0) return null; try { const [b, sat] = await Promise.all([fetchBin(`${DATA}terrain/${s.prov}.json`), this.pack<string>('sat', s.prov).then((q) => (q[s.id] ? new THREE.TextureLoader().loadAsync('data:image/jpeg;base64,' + q[s.id]) : null)).catch(() => null)]), a = new Int16Array(b), n = t.n; if (sat) { sat.colorSpace = THREE.SRGBColorSpace; sat.anisotropy = 8; } return { sat, n, size: t.size, elev: t.elev[i], data: a.slice(i * n * n, (i + 1) * n * n) }; } catch { return null; } }
  /** Dữ liệu gộp theo tỉnh; giữ lại tỉnh vừa xem để đi tiếp trong tỉnh không phải tải lại. */
  private packs = new Map<string, { prov: string; data: Promise<Record<string, unknown>> }>();
  private pack<T>(kind: 'sat' | 'osm' | 'vung', prov: string) { let c = this.packs.get(kind); if (c?.prov !== prov) { c = { prov, data: fetch(`${DATA}${kind}/${prov}.json`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }) }; c.data.catch(() => this.packs.delete(kind)); this.packs.set(kind, c); } return c.data as Promise<Record<string, T>>; }
  private async vung(s: Site): Promise<VungPlan | null> { this.vungs ??= fetch(DATA + 'vung/index.json').then((r) => (r.ok ? r.json() : [])).then((l: string[]) => new Set(l)).catch(() => new Set<string>()); if (!(await this.vungs).has(s.id)) return null; try { return (await this.pack<VungPlan>('vung', s.prov))[s.id] ?? null; } catch { return null; } }
  private vungs: Promise<Set<string>> | null = null;
  private async plan(s: Site): Promise<OsmPlan | null> { if (!this.plans.has(s.id)) return null; try { return (await this.pack<OsmPlan>('osm', s.prov))[s.id] ?? null; } catch { return null; } }
  /** Mốc lịch sử của nơi đang tham quan, chia sẵn cho từng điểm dừng. Tải riêng để trang mở nhanh. */
  private su: DiaSu | null = null; private chia: Moc[][] = [];
  async enter(id: string) {
    const s = byId(id); if (!s || this.busy) return; this.busy = true; this.keys.clear(); const v = h('div', 'veil'), t = h('h2'), p = h('p'); t.textContent = s.name; p.textContent = s.intro; v.append(t, p, h('div', 'bar', '<i style="width:35%"></i>')); this.ui.append(v); if (location.hash.slice(1) !== id) history.replaceState(null, '', '#' + id);
    const wait = () => new Promise<void>((r) => setTimeout(r, 30)); await wait(); const bd = await this.backdrop(s); await wait();
    try {
      const su = import('../data/moc.ts').then((m) => m.MOC[id] ?? null).catch(() => null); const kit = new Kit(s.id); s.build(kit); const plan = await this.plan(s); if (plan) applyOsm(kit, plan); const vung = await this.vung(s); const old = this.world; const scans = (await Promise.all(kit.scans.map((q) => loadScan(DATA + 'scan/', q.id).then((d) => ({ s: q, d })).catch(() => null)))).filter((q) => q !== null); const w = new SiteWorld(kit, bd, save.localOutfit ? s.outfit : save.outfit, this.quality, s.kind, s.outfit, DATA, scans, s.name, vung); this.world = w; this.site = s; this.su = await su; this.chia = chiaMoc(this.su?.moc ?? [], kit.spots.length); w.setYears(this.chia.map((l) => l.map(([k]) => k))); w.stay = (q) => Math.min(20, 6.5 + this.mocCua(q).reduce((a, [, b]) => a + 1.2 + b.length / 26, 0)); await w.setTime(this.time, this.renderer); this.map.controls.enabled = false; this.resize(); w.onNear = (q) => this.near(q); w.onAuto = (q) => { if (!q) this.hud.querySelector('#auto')?.setAttribute('aria-pressed', 'false'); }; this.music.setWater(kit.falls.length ? 0.5 : kit.water === 'sea' ? 0.34 : 0.04);
      (v.querySelector('i') as HTMLElement).style.width = '80%'; await wait(); await this.renderer.compileAsync(w.scene, w.camera).catch(() => undefined); old?.dispose(); /* hủy sau khi biên dịch để dùng lại shader */ this.labels.hidden = this.panel.hidden = this.card.hidden = true; this.renderHud();
    } catch (e) { console.error(e); this.toast(`Không dựng được ${s.name}. Thử lại hoặc chọn nơi khác.`); }
    this.drs.reset(); this.resize(); await wait(); v.style.opacity = '0'; setTimeout(() => v.remove(), 480); this.busy = false;
  }
  private leave(hash = true) { const s = this.site; this.world?.dispose(); this.world = null; this.site = null; this.composer?.dispose(); this.composer = null; this.say = null; this.hud.hidden = true; this.labels.hidden = this.panel.hidden = false; this.map.controls.enabled = true; this.renderer.toneMappingExposure = 1; if (hash) history.replaceState(null, '', location.pathname + location.search); this.resize(); this.map.setDots(SITES); if (s) { this.map.selected = -2; this.openCard(s); } this.renderPanel(); }
  private renderHud() {
    const s = this.site!, w = this.world!, u = this.hud; u.replaceChildren(); u.hidden = false; this.say = null; Object.assign(u.style, { position: 'absolute', inset: '0', pointerEvents: 'none' });
    const ib = (ic: string, label: string, fn: (b: HTMLButtonElement) => void, id = '') => { const b = h('button', 'ib', icon(ic)); b.title = label; b.setAttribute('aria-label', label); if (id) b.id = id; b.onclick = () => fn(b); return b; };
    const tl = h('div', 'hud tl'), t = h('div', 'title'), hn = h('h2'), sm = h('small'); hn.textContent = s.name; sm.textContent = provName(s.prov); t.append(hn, sm); tl.append(ib('map', 'Về bản đồ', () => this.leave()), t);
    const tr = h('div', 'hud tr'); const auto = ib('walk', 'Tự động dẫn tham quan', (b) => { b.setAttribute('aria-pressed', String(w.toggleAuto())); }, 'auto'); auto.setAttribute('aria-pressed', 'false');
    const menu = (b: HTMLButtonElement, items: [string, boolean, () => void][]) => { const o = u.querySelector('.menu'); o?.remove(); if (o && o.parentElement === b.parentElement && o.getAttribute('data-f') === b.title) return; const m = h('div', 'menu'); m.dataset.f = b.title; for (const [n, on, fn] of items) { const e = h('button'); e.textContent = n; e.setAttribute('role', 'menuitemradio'); e.setAttribute('aria-checked', String(on)); e.onclick = () => { m.remove(); fn(); }; m.append(e); } tr.append(m); };
    const snd = ib('music', 'Nhạc nền', (b) => { save.sound = !save.sound; persist(); this.music.toggle(save.sound); b.setAttribute('aria-pressed', String(save.sound)); }); snd.setAttribute('aria-pressed', String(save.sound && this.music.on));
    const eye = ib('eye', 'Nhìn bằng mắt nhân vật (V)', () => { w.eye(); }, 'eye'); eye.setAttribute('aria-pressed', 'false'); const inn = h('div', 'inroom'); inn.hidden = true; inn.setAttribute('role', 'status'); w.onCua = () => this.music.cua(); w.onRoom = (r, fp) => { eye.setAttribute('aria-pressed', String(fp)); inn.hidden = !r?.name; if (r?.name) inn.textContent = r.name; }; tl.append(inn);
    const pin = ib('pin', 'Hiện điểm tham quan (P)', () => this.diem(), 'diem'); tr.append(auto, pin, eye); if (this.su) tr.append(ib('history', 'Dòng thời gian lịch sử (H)', () => this.timeline())); tr.append( ib('sun', 'Giờ và thời tiết', (b) => menu(b, [...TIMES.map(([k, n]): [string, boolean, () => void] => [n, this.time === k, () => { this.time = k; void w.setTime(k, this.renderer).then(() => this.makeComposer()); }]), ...(w.kit.cave ? [] : [[MUA.on ? 'Tạnh mưa' : 'Trời mưa', MUA.on, () => this.mua(!MUA.on)] as [string, boolean, () => void]])])), ib('dress', 'Chọn trang phục', () => this.wardrobe()), snd, ib('gear', 'Chất lượng hình ảnh', (b) => menu(b, ([['auto', 'Tự động'], ['low', 'Nhẹ'], ['medium', 'Vừa'], ['high', 'Đẹp'], ['ultra', 'Siêu nét 4K']] as const).map(([k, n]) => [n, save.quality === k, () => { save.quality = k; persist(); this.quality = k === 'auto' ? this.guess() : k; void this.enter(s.id); }]))), ib('help', 'Hướng dẫn', () => this.help()));
    const pad = h('div', 'hud pad'); for (const [k, code, n] of [['up', 'ArrowUp', 'Đi tới'], ['left', 'ArrowLeft', 'Sang trái'], ['down', 'ArrowDown', 'Đi lùi'], ['right', 'ArrowRight', 'Sang phải']]) { const b = h('button', '', icon(k)); b.dataset.k = k; b.setAttribute('aria-label', n); const off = () => { this.keys.delete(code); b.classList.remove('on'); }; b.onpointerdown = (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); this.keys.add(code); b.classList.add('on'); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = off; b.oncontextmenu = (e) => e.preventDefault(); pad.append(b); }
    const j = h('div', 'hud jump'); j.append(ib('jump', 'Nhảy', () => { this.jumpReq = true; })); const sp = h('div', 'spots'); sp.id = 'spots'; u.append(tl, tr, pad, j, sp); for (const e of [tl, tr, pad, j, sp]) e.style.pointerEvents = 'auto'; this.renderSpots(); if (innerWidth <= 760) sp.hidden = true, tr.prepend(ib('list', 'Các điểm tham quan', () => { sp.hidden = !sp.hidden; }));
    this.apDiem(); for (const i of save.seen[s.id] ?? []) if (w.kit.spots[i]) w.markSeen(w.kit.spots[i]);
  }
  /** Bật, tắt điểm tham quan: hoa sen, cột sáng, danh sách và khung thuyết minh, để ngắm cảnh không bị che. */
  private diem() { save.diem = !save.diem; persist(); this.apDiem(); this.near(this.world!.near); this.toast(save.diem ? 'Đã hiện điểm tham quan' : 'Đã ẩn điểm tham quan. Bấm P hoặc nút ghim để hiện lại'); }
  private apDiem() { this.world!.showSpots(save.diem); document.getElementById('diem')?.setAttribute('aria-pressed', String(save.diem)); const sp = document.getElementById('spots'); if (sp) sp.hidden = !save.diem || innerWidth <= 760; }
  private renderSpots() {
    const e = document.getElementById('spots'), s = this.site, w = this.world; if (!e || !s || !w) return; e.replaceChildren(); const seen = new Set(save.seen[s.id] ?? []), t = h('h3'); t.append('Điểm tham quan', h('span', '', `${seen.size}/${w.kit.spots.length}`)); e.append(t);
    w.kit.spots.forEach((q, i) => { const b = h('button', seen.has(i) ? 'ok' : '', `<i>${seen.has(i) ? icon('check') : ''}</i><span></span>`); b.querySelector('span')!.textContent = q.name; b.title = 'Đi nhanh tới đây'; b.onclick = () => { w.toggleAuto(false); this.jumpTo(q); }; e.append(b); });
    const rooms = this.rooms(w.kit); if (rooms.length) { const t2 = h('h3'); t2.append('Vào bên trong', h('span', '', String(rooms.length))); e.append(t2); for (const [n, q] of rooms) { const b = h('button', '', `<b class="dr">${icon('door')}</b><span></span>`); b.querySelector('span')!.textContent = n; b.title = 'Vào thẳng bên trong'; b.onclick = () => { w.toggleAuto(false); w.body.spawn(q.tx, q.tz, q.y0 + 0.2); w.heading = w.openView(Math.hypot(q.x - w.body.x, q.z - w.body.z) > 0.4 ? Math.atan2(q.x - w.body.x, q.z - w.body.z) : Math.atan2(-q.s, -q.c)); w.yaw = w.heading + Math.PI; w.pitch = w.fp ? 0.02 : 0.16; }; e.append(b); } }
    const i = SITES.indexOf(s), nx = SITES[(i + 1) % SITES.length], d = h('div', 'nextb'), b = h('button', '', '<span></span>' + icon('right')); b.querySelector('span')!.textContent = `Đi tiếp: ${nx.name}`; b.onclick = () => this.enter(nx.id); d.append(b); e.append(d);
  }
  /** Các gian trong nhà của địa điểm: gộp gian trùng tên, ưu tiên gần trung tâm. */
  private rooms(k: Kit): [string, Room][] {
    const m = new Map<string, Room[]>(); for (const r of k.rooms) if (r.name && Math.hypot(r.tx, r.tz) < k.radius - 4) { const l = m.get(r.name); if (l) l.push(r); else m.set(r.name, [r]); }
    const out: [string, Room][] = []; for (const [n, l] of m) { l.sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z)); l.slice(0, 3).forEach((r, i) => out.push([l.length > 1 ? `${n} (${i + 1})` : n, r])); } return out.slice(0, 16);
  }
  private jumpTo(q: Spot) { const w = this.world!, d = Math.hypot(q.x, q.z) || 1; w.body.y = q.y; let best: [number, number] = [q.x, q.z]; for (const a of [0, 40, -40, 90, -90, 180]) { const r = (a * Math.PI) / 180, bx = q.x / d, bz = d < 2 ? 1 : q.z / d, x = q.x + (bx * Math.cos(r) + bz * Math.sin(r)) * 1.9, z = q.z + (-bx * Math.sin(r) + bz * Math.cos(r)) * 1.9; if (w.body.free(x, z, q.y)) { best = [x, z]; break; } } w.body.x = best[0]; w.body.z = best[1]; w.body.y = q.y; w.body.y = w.body.support(best[0], best[1], q.y); w.heading = Math.atan2(q.x - best[0], q.z - best[1]); w.yaw = w.heading + Math.PI; }
  private mocCua(q: Spot): Moc[] { return this.chia[this.world?.kit.spots.indexOf(q) ?? -1] ?? []; }
  /** Bật hoặc tắt mưa ở mọi địa điểm. */
  private mua(on: boolean) { MUA.on = on; const w = this.world; this.music.mua = on && !w?.kit.cave ? 0.16 : 0; this.music.setWater(this.music.water); if (w) void w.setTime(this.time, this.renderer).then(() => this.makeComposer()); }
  private mocList(l: readonly Moc[]) { const o = h('ol', 'moc'); for (const [k, v] of l) { const e = h('li'), a = h('time'), b = h('span'); a.textContent = k; b.textContent = v; e.append(a, b); o.append(e); } return o; }
  private timeline() {
    const s = this.site, d = this.su; if (!s || !d || document.querySelector('.dlg')) return; const { b } = this.dialog(`Dòng thời gian: ${s.name}`), o = this.mocList(d.moc), p = h('p', 'src'); p.append('Nguồn đối chiếu: '); nguonCua(d, NGUON[s.id]).forEach(([n, u], i) => { const a = h('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.textContent = n; p.append(i ? ', ' : '', a); }); b.append(o, p);
  }
  private near(q: Spot | null) {
    this.say?.remove(); this.say = null; try { speechSynthesis?.cancel(); } catch { /* không hỗ trợ */ } if (!q || !this.site || !this.world || (!save.diem && !this.world.auto /* tự dẫn tham quan thì vẫn thuyết minh */)) return; const i = this.world.kit.spots.indexOf(q), id = this.site.id, seen = (save.seen[id] ??= []);
    if (!seen.includes(i)) { seen.push(i); persist(); this.world.markSeen(q); this.renderSpots(); if (seen.length === this.world.kit.spots.length) this.toast(`Đã thăm hết ${this.site.name}`); }
    const e = h('div', 'say'), t = h('h3'), p = h('p'); e.setAttribute('role', 'status'); t.textContent = q.name; p.textContent = q.text; e.append(t, p); const moc = this.mocCua(q); if (moc.length) e.append(this.mocList(moc)); if (this.su) { const b = h('button', 'all', icon('history')); b.append(`Cả dòng thời gian (${this.su.moc.length} mốc)`); b.onclick = () => this.timeline(); e.append(b); } const vi = 'speechSynthesis' in window ? speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith('vi')) : undefined;
    if (vi) { const b = h('button', 'ib', icon('speak')); b.setAttribute('aria-label', 'Đọc thuyết minh'); b.onclick = () => { speechSynthesis.cancel(); const z = new SpeechSynthesisUtterance([`${q.name}. ${q.text}`, ...moc.map(([k, v]) => `${/^\d{3,4}$/.test(k) ? 'Năm ' : ''}${k.replace(/^(\d+)\/(\d+)\/(\d+)$/, 'Ngày $1 tháng $2 năm $3').replace(/^(\d+)\/(\d+)$/, 'Tháng $1 năm $2')}: ${v}`)].join(' ')); z.voice = vi; z.lang = vi.lang; speechSynthesis.speak(z); }; e.append(b); } e.style.pointerEvents = 'auto'; this.hud.append(e); this.say = e;
  }
  // ---------------------------------------------------------------- hộp thoại
  private dialog(title: string) { const d = h('div', 'dlg'), b = h('div'), t = h('h2'), x = h('button', 'x', icon('close')); d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', title); t.textContent = title; x.setAttribute('aria-label', 'Đóng'); const close = () => { d.remove(); }; x.onclick = close; d.onclick = (e) => { if (e.target === d) close(); }; b.append(x, t); d.append(b); this.keys.clear(); this.ui.append(d); x.focus(); return { b, close }; }
  private thumbs = new Map<string, string>();
  private portraits() {
    if (this.thumbs.size) return; const w = 240, ht = 320, r = this.renderer, rt = new THREE.WebGLRenderTarget(w, ht, { samples: 4 }), sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, w / ht, 0.1, 20); cam.position.set(0.9, 1.25, 4.4); cam.lookAt(0, 0.93, 0); const l = new THREE.DirectionalLight(0xfff0dc, 3); l.position.set(2, 3, 4); sc.add(l, new THREE.HemisphereLight(0xe8f4ff, 0xb09a78, 2)); const cv = h('canvas'), c = cv.getContext('2d')!, px = new Uint8Array(w * ht * 4); cv.width = w; cv.height = ht; const ex = r.toneMappingExposure; r.toneMappingExposure = 1;
    for (const o of OUTFITS.filter((x) => !x.npc)) { const ch = new Character(o); ch.root.rotation.y = 0.12; for (let i = 0; i < 6; i++) ch.update(0.1, 0); sc.add(ch.root); r.setRenderTarget(rt); r.setClearColor(0, 0); r.clear(); r.render(sc, cam); r.readRenderTargetPixels(rt, 0, 0, w, ht, px); const im = c.createImageData(w, ht); for (let y = 0; y < ht; y++) for (let x = 0; x < w * 4; x++) { const v = px[(ht - 1 - y) * w * 4 + x]; im.data[y * w * 4 + x] = x % 4 === 3 ? v : 255 * Math.pow(v / 255, 1 / 2.2); } c.putImageData(im, 0, 0); this.thumbs.set(o.id, cv.toDataURL()); sc.remove(ch.root); ch.dispose(); } r.setRenderTarget(null); r.toneMappingExposure = ex; rt.dispose();
  }
  private wardrobe() {
    this.portraits(); const { b, close } = this.dialog('Trang phục Việt Nam'); const cur = this.world!.hero.outfit.id, l = h('label', 'chk', '<input type="checkbox" id="loc"><span>Tự đổi trang phục theo vùng khi đến nơi mới</span>'), ck = l.querySelector('input')!; ck.checked = save.localOutfit; ck.onchange = () => { save.localOutfit = ck.checked; persist(); }; const g = h('div', 'wear');
    for (const o of OUTFITS.filter((x) => !x.npc)) { const e = h('button'), im = h('img'); im.src = this.thumbs.get(o.id)!; im.alt = ''; const s = h('span'); s.append(o.name); const m = h('small'); m.textContent = o.region; s.append(m); e.title = o.note; e.setAttribute('aria-pressed', String(o.id === cur)); e.append(im, s); e.onclick = () => { save.outfit = o.id; save.localOutfit = false; persist(); this.world!.setOutfit(o.id); close(); }; g.append(e); } b.append(l, g);
  }
  private help() { const { b } = this.dialog('Cách tham quan'); b.append(h('div', 'keys', '<kbd>↑ ↓ ← →</kbd><span>Di chuyển nhân vật (hoặc W A S D, hoặc các nút mũi tên trên màn hình)</span><kbd>Shift</kbd><span>Giữ để chạy</span><kbd>Phím cách</kbd><span>Nhảy</span><kbd>Kéo chuột</kbd><span>Xoay góc nhìn, vuốt trên màn hình cảm ứng</span><kbd>Cuộn</kbd><span>Lại gần hoặc ra xa, chụm hai ngón trên cảm ứng</span><kbd>V</kbd><span>Nhìn bằng mắt nhân vật, bấm lại để về góc nhìn sau lưng. Cuộn sát hết cỡ cũng được</span><kbd>P</kbd><span>Ẩn hoặc hiện các điểm tham quan để ngắm cảnh không bị che</span><kbd>H</kbd><span>Mở dòng thời gian lịch sử của nơi đang tham quan</span><kbd>Cửa mở</kbd><span>Đi qua cửa để vào trong nhà, lên cầu thang, hoặc chọn trong mục Vào bên trong</span><kbd>Hoa sen</kbd><span>Bước vào vòng sáng có hoa sen để đọc thuyết minh và các mốc lịch sử; năm tháng nổi phía trên hoa</span>')); }
  private about() { const { b } = this.dialog('Nguồn dữ liệu và giới hạn'); const d = h('div'); d.style.display = 'grid'; d.style.gap = '12px'; const cr = (l: typeof SCANS) => l.map(([u, n, w, , url]) => `<li>${u}: <a href="${url}" target="_blank" rel="noopener">${n}</a>, ${w}</li>`).join('');
    d.innerHTML = `<p><b>Phần quét từ hiện vật thật</b> (CC BY 4.0; đã giảm lưới, trải lại ảnh, cắt bớt cây):</p><ul>${cr(SCANS)}</ul>
<p><b>Các công trình còn lại là bản dựng</b> theo đặc điểm kiến trúc đã biết, không phải bản quét hay số đo thực địa. Khoảng cách giữa các công trình được rút ngắn để đi bộ thuận tiện. Người đi lại và thú vật là minh hoạ.</p>
<p><b>Mốc lịch sử</b> được viết lại ngắn gọn từ Wikipedia tiếng Việt (CC BY-SA 4.0) và báo chí, có dẫn nguồn trong từng dòng thời gian. Mốc theo truyền thuyết hoặc còn bàn cãi được ghi rõ.</p>
<p><b>Phố xá, làng xóm, sông hồ, ruộng rừng ở vành ngoài</b> đặt theo vị trí và kích thước trong <a href="https://overturemaps.org" target="_blank" rel="noopener">Overture Maps Foundation</a>, gồm © OpenStreetMap contributors (ODbL), Microsoft ML Buildings (ODbL), Google Open Buildings (CC BY 4.0) và TomTom. Mặt tiền, màu tường và phần lớn số tầng là ước đoán.</p>
<p><b>Nhà, đường, cây quanh nhiều địa điểm</b> theo mặt bằng của <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a> (ODbL). Chiều cao và màu tường ở nơi thiếu dữ liệu là ước đoán.</p>
<p><b>Núi non xung quanh là địa hình thật</b>, lấy từ Terrain Tiles (Mapzen/Tilezen, tổng hợp SRTM, GMTED, ETOPO1), thu nhỏ theo góc nhìn và tăng chiều cao 1,6 lần. Ảnh vệ tinh: <a href="https://s2maps.eu" target="_blank" rel="noopener">Sentinel-2 cloudless</a> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016 &amp; 2017), CC BY 4.0.</p>
<p><b>Con người:</b> cơ thể MakeHuman (CC0); dáng đi thu từ người thật. The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.</p>
<p><b>Thú vật</b> (CC BY 4.0, có chỉnh sửa):</p><ul>${cr(ANIMALS)}</ul>
<p><b>Ảnh vật liệu, cây, bầu trời:</b> Poly Haven (CC0). <b>Ranh giới tỉnh:</b> Natural Earth, gộp thành 34 đơn vị theo Nghị quyết 202/2025/QH15, đã đơn giản hoá, không dùng cho mục đích pháp lý.</p>
<p><b>Lời giới thiệu</b> đối chiếu năm và số liệu với Wikipedia tiếng Việt (CC BY-SA 4.0) ở những nơi có bài; phần chưa có bài thì chưa kiểm được. Toạ độ đối chiếu một phần với Wikidata (CC0). Bộ địa điểm là tuyển chọn, chưa phải toàn bộ di tích đã xếp hạng của cả nước.</p>`; b.append(d); }
  private toast(t: string) { this.ui.querySelector('.toast')?.remove(); const e = h('div', 'toast'); e.setAttribute('role', 'status'); e.textContent = t; this.ui.append(e); setTimeout(() => e.remove(), 3200); }
  // ---------------------------------------------------------------- điều khiển
  private bind() {
    addEventListener('resize', () => this.resize()); addEventListener('hashchange', () => this.route()); addEventListener('blur', () => this.keys.clear());
    addEventListener('keydown', (e) => { const f = e.target instanceof HTMLInputElement; if (e.code === 'Escape') { const d = this.ui.querySelector('.dlg'); if (d) d.remove(); else if (!this.card.hidden) this.card.hidden = true; return; } if (f || !this.world || this.ui.querySelector('.dlg')) return; if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault(); if (e.code === 'Space' && !e.repeat) this.jumpReq = true; if (e.code === 'KeyV' && !e.repeat) this.world.eye(); if (e.code === 'KeyP' && !e.repeat) { this.diem(); return; } if (e.code === 'KeyH' && !e.repeat) { this.timeline(); return; } this.keys.add(e.code); if (save.sound && !this.music.on) this.music.toggle(true); });
    addEventListener('keyup', (e) => this.keys.delete(e.code)); const pt = new Map<number, [number, number]>(); let pinch = 0;
    this.canvas.addEventListener('pointerdown', (e) => { if (!this.world) return; pt.set(e.pointerId, [e.clientX, e.clientY]); try { this.canvas.setPointerCapture(e.pointerId); } catch { /* bỏ qua */ } pinch = 0; this.hud.querySelector('.menu')?.remove(); if (save.sound && !this.music.on) this.music.toggle(true); });
    this.canvas.addEventListener('pointermove', (e) => { const p = pt.get(e.pointerId); if (!p || !this.world) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; pt.set(e.pointerId, [e.clientX, e.clientY]); if (pt.size === 1) this.world.drag(dx, dy); else { const [a, b] = [...pt.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) this.world.zoom((pinch - d) / 220); pinch = d; } });
    for (const n of ['pointerup', 'pointercancel'] as const) this.canvas.addEventListener(n, (e) => { pt.delete(e.pointerId); pinch = 0; });
    this.canvas.addEventListener('wheel', (e) => { if (!this.world) return; e.preventDefault(); this.world.zoom(e.deltaY * 0.0011); }, { passive: false });
    // dùng cho kiểm thử tự động
    (window as unknown as { vn3d: unknown }).vn3d = { app: this, sites: SITES };
  }
}
