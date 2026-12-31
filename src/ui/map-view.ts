import * as THREE from 'three';
import type { App } from '../app/app.ts';
import { search } from '../core/text.ts';
import { save } from '../core/store.ts';
import { PROVINCES } from '../data/provinces.ts';
import { byId, byProv, SITES } from '../data/sites/index.ts';
import { isVisited, provName, PROV_DOCS, SITE_DOCS } from '../data/lookup.ts';
import { KINDS, type Site } from '../data/types.ts';
import { ARCHIPELAGOS, project, type VietnamMap } from '../map/map.ts';
import { to } from '../app/routes.ts';
import { button, el, ico, link } from './dom.ts';
import { siteCard } from './site-card.ts';
import { LAYERS, type Layer } from './layers.ts';

const OFFSHORE = ['hoang-sa', 'truong-sa'];
const SEAS: [string, number, number][] = [['Biển Đông', 111.8, 13.6], ['Vịnh Bắc Bộ', 107.6, 19.4], ['Vịnh Thái Lan', 102.9, 9.4]];
interface Label { node: HTMLElement; at: THREE.Vector3; big?: boolean; rank: number }

/** Bản đồ cả nước: nhãn tỉnh, ghim địa điểm, bảng danh sách và thẻ địa điểm. */
export class MapView {
  readonly labels = el('div', 'labels'); readonly panel = el('aside', 'panel'); readonly card = el('section', 'card');
  private readonly app: App; private readonly map: VietnamMap;
  private names: Label[] = []; private pins: { node: HTMLElement; at: THREE.Vector3 }[] = []; private query = ''; private layer: Layer | null = null;

  constructor(app: App, map: VietnamMap) {
    this.app = app; this.map = map; this.card.hidden = true; this.card.setAttribute('aria-label', 'Địa điểm đang chọn'); this.panel.setAttribute('aria-label', 'Danh sách tỉnh và địa điểm');
    map.setDots(SITES); map.onPick = (i) => this.openProvince(PROVINCES[i].id); this.makeLabels();
  }
  show(on: boolean) { this.labels.hidden = this.panel.hidden = !on; if (!on) this.card.hidden = true; this.map.controls.enabled = on; }

  private makeLabels() {
    PROVINCES.forEach((p, i) => { const n = el('div', 'lb', p.name); this.labels.append(n); this.names.push({ node: n, at: this.map.centers[i], rank: ['ha-noi', 'ho-chi-minh'].includes(p.id) ? 2 : p.city ? 1 : 0 }); });
    for (const a of ARCHIPELAGOS) {
      const n = el('button', 'lb sea isle', a.name, el('br', ''), `(${a.sub})`); n.type = 'button'; n.onclick = () => this.openSite(byId(a.id)!);
      const [x, z] = project(a.lon, a.lat - 1.2); this.labels.append(n); this.names.push({ node: n, at: new THREE.Vector3(x, 0, z), big: true, rank: 0 });
    }
    for (const [t, lon, lat] of SEAS) { const n = el('div', 'lb sea big', t), [x, z] = project(lon, lat); this.labels.append(n); this.names.push({ node: n, at: new THREE.Vector3(x, 0, z), big: true, rank: 0 }); }
  }
  /** Đặt nhãn theo góc nhìn hiện tại, bỏ bớt nhãn đè lên nhau. */
  place() {
    const w = innerWidth, h = innerHeight, left = w <= 760 ? 0 : 384, sel = this.map.selected, high = this.map.camera.position.y, used: [number, number, number][] = [], focus = (i: number) => Number(i === this.map.hover || i === sel);
    const order = this.names.map((n, i) => ({ n, i })).sort((a, b) => focus(b.i) - focus(a.i) || Number(!!b.n.big) - Number(!!a.n.big) || b.n.rank - a.n.rank);
    for (const { n, i } of order) {
      const [x, y, ok] = this.map.screen(n.at, w, h), half = n.node.textContent!.length * (n.big ? 3 : 4.2) + 6;
      const clash = !ok || x < left + 8 || x > w - 8 || y < 8 || y > h || used.some(([a, b, c]) => Math.abs(a - x) < c + half && Math.abs(b - y) < 17), on = !clash && (n.big || sel < 0 || i !== sel || high > 60);
      n.node.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; n.node.classList.toggle('off', !on); if (on) used.push([x, y, half]);
    }
    const taken: [number, number][] = [];
    for (const p of this.pins) {
      const [x, y, ok] = this.map.screen(p.at, w, h), quiet = taken.some(([a, b]) => Math.abs(a - x) < 150 && Math.abs(b - y) < 46);
      p.node.style.transform = `translate(-50%,-100%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; p.node.hidden = !ok; p.node.classList.toggle('quiet', quiet); if (!quiet) taken.push([x, y]);
    }
  }

  private row(name: string, sub: string, side: string | SVGElement | null, go: () => void) { const b = el('button', 'row', el('b', '', name), el('small', '', sub), el('span', 'n', side)); b.type = 'button'; b.onclick = go; return b; }
  private siteRow(s: Site, prov: boolean) { return this.row(s.name, prov ? `${KINDS[s.kind]}, ${provName(s.prov)}` : KINDS[s.kind], isVisited(s.id) ? ico('check') : null, () => { this.panel.classList.remove('tall'); this.openSite(s); }); }

  renderPanel(focus = false) {
    const sel = this.map.selected >= 0 ? PROVINCES[this.map.selected] : null, head = el('header', ''), list = el('div', 'list'), box = this.searchBox(list);
    if (sel) head.append(button('back', 'Cả nước', () => this.closeProvince(), 'back'), el('h1', '', sel.name), el('p', '', sel.tag + (sel.old.length > 1 ? `. Gồm ${sel.old.join(', ')} trước 7/2025.` : '.')));
    else { const n = SITES.filter((s) => isVisited(s.id)).length; head.append(el('h1', '', 'Bản đồ di sản'), el('p', 'hi', `${SITES.length} di tích, thắng cảnh ở 34 tỉnh thành. ${n ? `Bạn đã ghé ${n} nơi.` : 'Chọn một tỉnh trên bản đồ hoặc gõ tên nơi muốn đến.'}`)); }
    head.append(box); this.panel.replaceChildren(head);
    if (!sel) this.panel.append(this.goOn(), this.layerBar());
    this.fill(list); this.panel.append(list);
    if (!sel) this.panel.append(el('div', 'foot', link(to.page('nguon'), 'Nguồn dữ liệu và giới hạn')));
    if (focus) box.querySelector('input')!.focus();
  }
  private searchBox(list: HTMLElement) {
    const inp = el('input', ''), box = el('div', 'search', ico('search'), inp); inp.type = 'search'; inp.id = 'q'; inp.placeholder = 'Tìm địa điểm hoặc tỉnh'; inp.setAttribute('aria-label', 'Tìm địa điểm hoặc tỉnh'); inp.value = this.query; inp.autocomplete = 'off';
    if (this.query) { const x = el('button', '', ico('close')); x.type = 'button'; x.setAttribute('aria-label', 'Xoá tìm kiếm'); x.onclick = () => { this.query = ''; this.renderPanel(true); }; box.append(x); }
    inp.oninput = () => { this.query = inp.value; this.fill(list); }; inp.onfocus = () => this.panel.classList.add('tall'); inp.onkeydown = (e) => { if (e.key === 'Enter') list.querySelector<HTMLElement>('.row')?.click(); };
    return box;
  }
  private goOn() {
    const last = save.last && byId(save.last.site), next = last ?? SITES.find((s) => !isVisited(s.id)) ?? SITES[0];
    return button('start', last ? `Quay lại ${next.name}` : next === SITES[0] ? `Khởi hành từ ${next.name}` : `Đi tiếp: ${next.name}`, () => { location.hash = to.site(next.id); }, 'walk');
  }
  /** Lớp chủ đề: chỉ tô sáng những địa điểm thuộc lớp, không vẽ ranh giới vì không có số liệu đủ chắc. */
  private layerBar() {
    const sel = el('select', ''); sel.setAttribute('aria-label', 'Lớp chủ đề trên bản đồ'); sel.append(new Option('Tất cả địa điểm', '')); for (const l of LAYERS) sel.append(new Option(`${l.name} (${l.sites.length})`, l.id)); sel.value = this.layer?.id ?? '';
    sel.onchange = () => this.setLayer(LAYERS.find((l) => l.id === sel.value) ?? null); return el('label', 'layer', el('span', '', 'Lớp bản đồ'), sel);
  }
  setLayer(l: Layer | null) {
    this.layer = l; const show = l ? l.sites.map((id) => byId(id)!) : SITES; this.map.setDots(show); this.map.setRoute(l?.line ? show : []); this.query = '';
    if (this.map.selected >= 0) this.closeProvince(); else this.renderPanel(); if (l) this.setPins(show);
  }
  private fill(list: HTMLElement) {
    list.replaceChildren(); const sel = this.map.selected >= 0 ? PROVINCES[this.map.selected] : null;
    if (this.query.trim()) {
      const provs = search(PROV_DOCS, this.query, 4), sites = search(SITE_DOCS, this.query, 40);
      for (const d of provs) list.append(this.row(d.name, 'Tỉnh, thành phố', `${byProv(d.key).length} nơi`, () => { this.query = ''; this.panel.classList.remove('tall'); this.openProvince(d.key); }));
      for (const d of sites) list.append(this.siteRow(byId(d.key)!, true));
      if (!provs.length && !sites.length) list.append(el('p', 'empty', `Chưa có nơi nào khớp với “${this.query}”. Thử tên tỉnh hoặc tên ngắn hơn.`));
    } else if (sel) for (const s of byProv(sel.id)) list.append(this.siteRow(s, false));
    else if (this.layer) { list.append(el('p', 'empty', this.layer.note)); for (const id of this.layer.sites) list.append(this.siteRow(byId(id)!, true)); }
    else for (const p of PROVINCES) { const l = byProv(p.id), d = l.filter((s) => isVisited(s.id)).length; list.append(this.row(p.name, p.tag, d ? `${d}/${l.length}` : `${l.length} nơi`, () => { this.panel.classList.remove('tall'); this.openProvince(p.id); })); }
  }

  private setPins(l: readonly Site[]) {
    for (const p of this.pins) p.node.remove();
    this.pins = l.filter((s) => !OFFSHORE.includes(s.id)).map((s) => {
      const n = el('button', 'pin' + (isVisited(s.id) ? ' done' : ''), el('span', '', s.name), el('i', '')); n.type = 'button'; n.setAttribute('aria-label', s.name); n.onclick = () => this.openSite(s); n.dataset.id = s.id;
      const [x, z] = project(s.lon, s.lat); this.labels.append(n); return { node: n, at: new THREE.Vector3(x, this.map.heightAt(s.lon, s.lat) + 0.2, z) };
    });
  }
  openProvince(id: string, keepCard = false) {
    const i = PROVINCES.findIndex((p) => p.id === id); if (this.map.selected !== i) { this.map.select(i); if (!keepCard) this.query = ''; this.renderPanel(); }
    if (!keepCard) this.card.hidden = true; this.setPins(byProv(id));
  }
  private closeProvince() { this.setPins([]); this.card.hidden = true; this.map.select(-1); this.renderPanel(); if (this.layer) this.setPins(this.layer.sites.map((x) => byId(x)!)); }
  openSite(s: Site) {
    this.openProvince(s.prov, true); for (const p of this.pins) p.node.classList.toggle('on', p.node.dataset.id === s.id);
    if (OFFSHORE.includes(s.id)) { const [x, z] = project(s.lon, s.lat); this.map.flyTo(x, z, 90, 0.4); }
    this.card.replaceChildren(...siteCard(s, () => { this.card.hidden = true; }, () => { location.hash = to.site(s.id); })); this.card.hidden = false; this.card.scrollTop = 0;
  }
  /** Quay về từ một địa điểm: giữ tỉnh và mở lại thẻ của nơi vừa thăm. */
  backFrom(s: Site) { this.map.setDots(this.layer ? this.layer.sites.map((id) => byId(id)!) : SITES); this.map.selected = -2; this.openSite(s); this.renderPanel(); }
  closeCard(): boolean { if (this.card.hidden) return false; this.card.hidden = true; return true; }
  get busy() { return this.app.busy; }
}
