import { matTien } from '../kit/mat-tien.ts';
import * as THREE from 'three';
import { canvasTex } from './textures.ts';
import type { Kit, Room, Spot } from '../kit/kit.ts';
import { rng } from '../core/random.ts';
import { Character, laViecNgoi, outfitById, type Act } from './character.ts';
import { MAU_GHE, banNhua } from './do-cam.ts';
import { DonKhach, chonCho, type ChoDung } from './don-khach.ts';
import { Sky, loadSky, preset, skyTex, sunDir, GIENG, type TimeOfDay } from './env.ts';
import { scanField, scanMesh, scanTrees, type ScanData } from './scan.ts';
import type { ScanRef } from '../kit/kit.ts';
import { Animals } from './animals.ts';
import { Dong } from './dong.ts';
import { crowd } from '../kit/crowd.ts';
import { placeFauna } from '../kit/fauna.ts';
import { Body } from './player.ts';
import { pathSteps, type Way } from './path.ts';
import { animalFigures, bakeFigures } from './figures.ts';
import { buckets, DEM, REU, material, nearCells, TRONG, realize, wind, type Backdrop, type Built } from './realize.ts';
import { Kit as KitClass } from '../kit/kit.ts';
import { RONG, Vung, type VungPlan } from '../kit/vung.ts';
import { heightField } from './realize.ts';
import { GiaoThong, PhoNgoai } from './pho.ts';
import { BongXa, SoiNuoc } from './xa.ts';
import { Bay } from './bay.ts';
import { CoHoa } from './tham.ts';
import { NHIN } from './che-do.ts';
import { MUA, MuaRoi } from './thoi-tiet.ts';

export type Quality = 'low' | 'medium' | 'high' | 'ultra';
/** Mức có đủ chi tiết đẹp nhất. */
export const cao = (q: Quality) => q === 'high' || q === 'ultra';
/** Số điểm ảnh của một khung 4K. */
const K4 = 3840 * 2160;
/** Tỉ lệ khung vẽ: mức Siêu nét luôn vẽ đủ một khung 4K rồi thu về màn hình, tối đa gấp đôi mỗi chiều. */
export const tile = (q: Quality, w: number, h: number, dpr: number) => q === 'ultra' ? Math.min(dpr * 2, Math.max(Math.min(dpr, 2), Math.sqrt(K4 / (w * h)))) : Math.min(dpr, QUALITY[q].dpr);
export const QUALITY: Record<Quality, { tex: number; shadow: number; /** Bản đồ bóng tầm xa. */ xa: number; /** Số xe chạy trên đường. */ xe: number; grass: number; plants: number; dpr: number; npc: number }> = {
  low: { tex: 1024, shadow: 1024, xa: 0, xe: 8, grass: 0, plants: 0.6, dpr: 1, npc: 8 }, medium: { tex: 2048, shadow: 2048, xa: 2048, xe: 22, grass: 7000, plants: 1, dpr: 1.5, npc: 18 }, high: { tex: 4096, shadow: 4096, xa: 4096, xe: 46, grass: 16000, plants: 1, dpr: 2, npc: 30 }, ultra: { tex: 4096, shadow: 6144, xa: 4096, xe: 60, grass: 20000, plants: 1, dpr: 2, npc: 30 },
};
interface Walker { c: Character; act: Act; walk: boolean; r: number; hx: number; hz: number; tx: number; tz: number; v: number; wait: number; vm: number; skip: number; /** Người đang trò chuyện cùng. */ ban: THREE.Vector3 | null; /** Việc làm khi dừng chân. */ nghi: Act }
const NGHI: Act[] = ['nhin', 'cho', 'nghe', 'chup', 'uong', 'vuonvai', 'nhin', 'cho', 'nhat'], HM = new THREE.Vector3(); // dừng chân thì ngắm cảnh, gọi điện, chụp ảnh, uống nước
const KHO = new Set<Act>(['idle', 'cho', 'nhin', 'talk', 'wave', 'nghe', 'uong', 'chiduong', 'cuoi']); /** Việc phải dừng khi trời mưa. */ const TANH = new Set<Act>(['thaicuc', 'ngoi', 'ngoinoi', 'ngoian', 'ngoiuong', 'chup', 'taodang', 'vuonvai', 'thaphuong']);
const FM = new THREE.Matrix4(), FR = new THREE.Frustum(), SP = new THREE.Sphere();
export interface Input { x: number; y: number; run: boolean; jump: boolean }

export class SiteWorld {
  scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(58, 1, 0.15, 5200);
  kit: Kit; built: Built; body: Body; hero: Character; yaw = 0; pitch = 0.2; dist = 5.6; /** Nhìn bằng mắt nhân vật. */ fp = false; room: Room | null = null; onRoom: (r: Room | null, fp: boolean) => void = () => {}; near: Spot | null = null; heading = 0; speed = 0;
  onNear: (s: Spot | null) => void = () => {}; auto: { i: number; wait: number; stuck: number; tries: number; way: [number, number, number][] | null; at: number; find: Generator<void, Way> | null; got: Way | null; avoid: [number, number][] } | null = null; onAuto: (s: Spot | null) => void = () => {}; onUserMove: () => void = () => {};
  private sky = new Sky(); private sun = new THREE.DirectionalLight(0xffffff, 3); private hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1);
  private pho: PhoNgoai | null = null; private giao: GiaoThong | null = null; private bongXa: BongXa | null = null; private soi: SoiNuoc | null = null;
  private dong: Dong; /** Nhân vật vừa đẩy một cánh cửa. */ onCua: () => void = () => {};
  private cells: (x: number, z: number, r: number) => void; private gone = false;
  private t = 0; private markers: { g: THREE.Group; s: Spot; seen: boolean }[] = []; private npcs: Walker[] = []; private animals: Animals | null = null; private scans: ReturnType<typeof scanMesh>[] = []; private pts: THREE.PointLight[] = [];
  private coHoa: CoHoa | null = null; private bay: Bay | null = null; private mua: MuaRoi | null = null; private camPos = new THREE.Vector3(); private look = new THREE.Vector3(); private idleT = 0; private held = 0; private frame = 0; private curD = 5.6; private ne = 0; private env: THREE.WebGLRenderTarget | null = null; private time: TimeOfDay = 'day'; private q: Quality;

  constructor(kit: Kit, bd: Backdrop | null, outfit: string, q: Quality, kind = '', local = '', dataUrl = '', scans: { s: ScanRef; d: ScanData }[] = [], name = '', vung: VungPlan | null = null) {
    this.q = q;
    if (scans.length) { kit.field = scanField(scans.filter((q) => q.s.solid)); scanTrees(kit, scans); }
    this.kit = kit.settle({ name, kind }); for (const s of kit.spots) { const h = kit.field?.h(s.x, s.z); if (h != null && Math.abs(h - s.y) < 6) s.y = h; } const Q = QUALITY[q]; if (vung && kit.backdrop && !kit.cave) { const nen = heightField(kit, bd, true), v = new Vung(kit, vung, nen); if (!kit.real) kit.north = vung.a; kit.vung = v; kit.boxes.push(...v.vatCan(nen)); kit.floors.push(...v.cau); } bakeFigures(kit, q === 'low'); if (!kit.vung) kit.fine(() => { for (const h of kit.nhaPho) for (const f of matTien(kit, h, rng(h.seed + 7), (x, z) => !!kit.paved(x, z, 0))) f(); }); this.built = realize(kit, bd, Q); this.cells = nearCells(kit, this.built.group); if (dataUrl) void animalFigures(kit, dataUrl + 'animals/').then((k) => { if (k && !this.gone) this.scene.add(buckets(k.buckets)); }).catch(() => undefined); this.scene.add(this.built.group, this.hemi, this.sun, this.sun.target);
    if (kit.vung) { this.pho = new PhoNgoai(kit, this.built.height, cao(q) ? 66 : q === 'medium' ? 44 : 22); this.giao = new GiaoThong(kit, this.built.height, Q.xe); this.scene.add(this.pho.group, this.giao.group); }
    this.dong = new Dong(kit, this.built.height, q); this.dong.onCua = () => { this.hero.moCua(); this.onCua(); }; this.scene.add(this.dong.group);
    for (const q of scans) { const m = scanMesh(q); this.scans.push(m); this.scene.add(m.g); }
    if (!kit.cave) this.scene.add(this.sky.mesh);
    this.sun.castShadow = !kit.cave; this.sun.shadow.mapSize.setScalar(Q.shadow); this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.06; const c = this.sun.shadow.camera, S = cao(q) ? 62 : 48; c.left = c.bottom = -S; c.right = c.top = S; c.near = 1; c.far = 320;
    this.body = new Body(kit, this.built.height); const st = kit.start; this.body.spawn(st.x, st.z, st.y); this.heading = (st.r * Math.PI) / 180; this.yaw = this.heading + Math.PI;
    this.hero = new Character(outfitById(outfit)); this.scene.add(this.hero.root);
    for (const s of kit.spots) this.markers.push({ g: this.marker(s), s, seen: false });
    crowd(kit, kind, local, Q.npc).forEach((n, i) => { const c = new Character(outfitById(n.outfit)), y = n.y ?? this.body.support(n.x, n.z, this.built.height(n.x, n.z) + 0.6); c.root.position.set(n.x, y, n.z); c.root.rotation.y = n.r; this.scene.add(c.root); this.npcs.push({ c, act: n.act, walk: !!n.walk, r: n.r, hx: n.x, hz: n.z, tx: n.x, tz: n.z, v: 0, wait: (i % 5) * 0.8, vm: c.dang === 'di_gia' ? 0.5 + ((i * 37) % 20) / 100 : 0.95 + ((i * 37) % 40) / 100, skip: 0, ban: null, nghi: 'idle' }); c.dat = (x, z) => this.body.support(x, z, c.root.position.y); if (n.nhip) c.vao(n.act, 0); if (n.ban) { const m = banNhua(MAU_GHE[i % 4]); m.position.set(n.x + n.ban[0], y, n.z + n.ban[1]); m.rotation.y = i; this.scene.add(m); kit.posts.push({ x: m.position.x, z: m.position.z, r: 0.3, y0: y, y1: y + 0.7 }); } });
    for (const n of this.npcs) if (!n.walk && (n.act === 'talk' || n.act === 'chup' || n.act === 'taodang' || laViecNgoi(n.act))) { let bd = n.act === 'chup' || n.act === 'taodang' ? 3.2 : 2; for (const m of this.npcs) { const d = Math.hypot(m.hx - n.hx, m.hz - n.hz); if (m !== n && !m.walk && d < bd) { bd = d; n.ban = new THREE.Vector3(m.hx, m.c.root.position.y + (laViecNgoi(m.act) ? 1.1 : m.c.h - 0.1), m.hz); } } }
    this.hero.dat = (x, z) => this.body.support(x, z, this.body.y);
    if (dataUrl) { this.animals = new Animals(kit, this.built.height); this.scene.add(this.animals.group); void this.animals.load(dataUrl + 'animals/', placeFauna(kit, kind)); }
    for (let i = 0; i < (kit.cave || kit.hang ? 6 : 4 /* số đèn cố định để mọi cảnh dùng chung shader đã biên dịch */); i++) { const p = new THREE.PointLight(0xffffff, 0, kit.cave ? 60 : kit.hang ? kit.hang.o.xa ?? 34 : 16, 1.7); this.pts.push(p); this.scene.add(p); }
    const coLua = kit.paves.some((p) => p.s === 'rice' || p.s === 'riceripe'); if (Q.grass && !kit.cave && (kit.grassy > 0 || coLua)) { this.coHoa = new CoHoa(kit, this.built, Math.round(Q.grass * 0.62 * Math.min(1.4, Math.max(kit.grassy, coLua ? 1 : 0))), cao(q)); this.scene.add(this.coHoa.group); }
    if (!kit.cave) { this.bay = new Bay(kit, this.built.height, !!Q.grass && kit.grassy > 0); this.scene.add(this.bay.group); }
    if (Q.xa && !kit.cave) { const b = (this.bongXa = new BongXa(this.scene, Q.xa)); let cu: [THREE.Object3D, boolean][] = []; b.khi((an) => { const l = [this.hero.root, this.dong.group, ...(this.animals ? [this.animals.group] : []), ...(this.giao ? [this.giao.group] : []), ...this.npcs.map((n) => n.c.root), ...(this.coHoa ? [this.coHoa.group] : []), ...(this.bay ? [this.bay.group] : []), ...(this.mua ? [this.mua.mesh] : [])]; if (an) { cu = l.map((o) => [o, o.visible]); for (const o of l) o.visible = false; this.built.plants.bong(this.body.x, this.body.z, 265); } else { for (const [o, v] of cu) o.visible = v; this.built.plants.bong(null); this.built.plants.update(this.camera, this.body.x, this.body.z); } }); }
    if (cao(q) && this.built.matNuoc && !kit.cave) this.soi = new SoiNuoc(this.built.matNuoc, [this.sky.mesh, ...(this.coHoa ? [this.coHoa.group] : [])]);
    this.place(0, true);
  }
  /** Các lượt vẽ phụ trước khung chính: bóng tầm xa và ảnh soi mặt nước. */
  truocVe(r: THREE.WebGLRenderer) { const b = this.body; this.bongXa?.update(r, this.scene, this.sun, this.time, b.x, b.y, b.z); if (this.soi) this.soi.update(r, this.scene, this.camera, this.q === 'ultra' ? 0.4 : 0.5, this.built.water!.uniforms); }
  /** Bản đồ bóng và nắng cho lớp tia nắng trong không khí. */
  get nang() { return this.bongXa && { den: this.bongXa.den, sun: this.sun, time: this.time, suong: this.kit.mist, tam: this.body, gieng: this.gieng }; }
  /** Hang có giếng trời: nắng luôn bật, bản đồ bóng lo việc che, nên đứng trong tối vẫn thấy cột nắng ở hố sụt. */
  private get gieng() { return !!this.kit.hang?.lo.length; }
  /** Người qua lại: đi dạo giữa các điểm thoáng, tránh vật cản và nhường người chơi; ở xa cập nhật thưa hơn. */
  private people(dt: number) {
    const b = this.body, cam = this.camera.position; FM.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse); FR.setFromProjectionMatrix(FM); this.frame++;
    if (this.kit.vung && this.frame % 20 === 0) this.keo();
    for (let i = 0; i < this.npcs.length; i++) {
      const n = this.npcs[i], p = n.c.root.position, d = Math.hypot(p.x - b.x, p.z - b.z), dc = Math.hypot(p.x - cam.x, p.z - cam.z); SP.center.set(p.x, p.y + 0.9, p.z); SP.radius = 1.3; const troi = MUA.on && !this.kit.cave && !this.kit.trongNha(p.x, p.z), seen = dc < 130 && !(troi && TANH.has(n.act)) && (FR.intersectsSphere(SP) || d < 8); n.c.root.visible = seen; n.skip += dt;
      const net = cao(this.q) ? 2.4 : 1, every = dc < 16 * net ? 1 : dc < 40 * net ? 2 : 4; if (!seen && dc > 40 && !n.walk) continue; if ((this.frame + i) % (seen ? every : 6)) continue; const h = Math.min(0.2, n.skip); n.skip = 0; let sp = 0;
      if (n.walk) {
        if (n.wait > 0) n.wait -= h; else { n.nghi = 'idle';
          const dx = n.tx - p.x, dz = n.tz - p.z, l = Math.hypot(dx, dz);
          if (l < 0.4) { if (Math.random() < 0.45) { n.wait = 4 + Math.random() * 7; n.nghi = NGHI[Math.floor(Math.random() * NGHI.length)]; } for (let k = 0; k < 12; k++) { const a = Math.random() * 6.283, q = 5 + Math.random() * 16, x = p.x + Math.sin(a) * q, z = p.z + Math.cos(a) * q; if (Math.hypot(x - n.hx, z - n.hz) < 30 && this.clear(p.x, p.z, p.y, x, z)) { n.tx = x; n.tz = z; break; } } }
          else { let a = Math.atan2(dx, dz); if (d < 1.6) { const c = Math.atan2(p.x - b.x, p.z - b.z); a += Math.sin(c - a) * 1.2; } let e = a - n.r; e = Math.atan2(Math.sin(e), Math.cos(e)); n.r += Math.max(-1, Math.min(1, e * 1.4)) * Math.min(1, h * 3.2); const st = n.vm * Math.max(0.2, Math.cos(e)) * h, x = p.x + Math.sin(n.r) * st, z = p.z + Math.cos(n.r) * st; if (this.kit.wall(x, z, 0.3) || d < 0.6) { n.tx = p.x; n.tz = p.z; n.wait = 0.6; } else { p.x = x; p.z = z; sp = n.vm; } }
        }
        p.y += (this.body.support(p.x, p.z, p.y) - p.y) * Math.min(1, h * 12); n.c.root.rotation.y = n.r;
      } else if ((n.act === 'idle' || n.act === 'nhin' || n.act === 'cho') && d < 4) { let e = Math.atan2(b.x - p.x, b.z - p.z) - n.c.root.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); if (Math.abs(e) < 2) n.c.root.rotation.y += e * Math.min(1, h * 2); }
      if (!seen) continue; n.v += (sp - n.v) * Math.min(1, h * 6); n.c.lod(dc / net); n.c.shadow(dc < 34); n.c.nhinToi = d < 4.5 && !n.ban ? HM.set(b.x, b.y + 1.5, b.z) : n.ban && (this.t * 0.13 + i * 0.37) % 1 < 0.8 ? n.ban : null; n.c.update(h, n.v, troi && !n.c.coNon && KHO.has(n.act) ? 'che' : n.act === 'idle' && !n.walk && d < 3.4 && d > 1.2 && (this.t * 0.09 + i * 0.29) % 1 < 0.45 ? 'wave' : n.act === 'idle' && n.walk && n.wait > 0 ? n.nghi : n.act);
    }
  }
  /** Ra vành ngoài thì người đi dạo ở quá xa được đưa tới vỉa hè quanh nhân vật, ngoài khung nhìn, nên phố lúc nào cũng có người. */
  private keo() {
    const v = this.kit.vung!, b = this.body; if (Math.hypot(b.x, b.z) < v.r0 + 10) return; const n = this.npcs.find((q) => q.walk && !q.c.root.visible && Math.hypot(q.c.root.position.x - b.x, q.c.root.position.z - b.z) > 85); if (!n) return;
    for (let k = 0; k < 14; k++) { const a = Math.random() * 6.283, d = 26 + Math.random() * 38, x = b.x + Math.sin(a) * d, z = b.z + Math.cos(a) * d, h = this.built.height(x, z); if (v.tren(x, z) === 1 || !(v.tren(x, z) || [0, 1.57, 3.14, 4.71].some((e) => v.tren(x + Math.sin(e) * 4, z + Math.cos(e) * 4))) || this.kit.wall(x, z, 0.5) || h < 0 && this.kit.water !== 'none' || v.uot(x, z) > 0.05 || Math.hypot(x, z) > RONG - 10) continue; SP.center.set(x, h + 0.9, z); SP.radius = 1.4; if (d < 50 && FR.intersectsSphere(SP)) continue; n.c.root.position.set(x, h, z); n.hx = n.tx = x; n.hz = n.tz = z; n.wait = 0; return; }
  }
  private clear(x0: number, z0: number, y0: number, x1: number, z1: number) { const l = Math.hypot(x1 - x0, z1 - z0), pv = this.kit.paves.length > 0; let g = y0; for (let s = 0.8; s <= l; s += 0.8) { const x = x0 + ((x1 - x0) * s) / l, z = z0 + ((z1 - z0) * s) / l, h = this.body.support(x, z, g); if (h < -0.15 || Math.abs(h - g) > 0.4 || Math.hypot(x, z) > (this.kit.vung ? RONG - 6 : this.kit.radius) || this.kit.wall(x, z, 0.5) || (this.kit.vung?.tren(x, z) === 1 && Math.random() < 0.6) || (pv && s > l - 0.9 && !this.kit.vung?.tren(x, z) && !this.kit.paved(x, z, 0.3) && Math.random() < 0.7)) return false; g = h; } return true; }
  setOutfit(id: string) { this.scene.remove(this.hero.root); this.hero.dispose(); this.hero = new Character(outfitById(id)); this.hero.dat = (x, z) => this.body.support(x, z, this.body.y); this.scene.add(this.hero.root); }
  private dung = 0;
  /** Đứng yên một lúc thì ngắm quanh, vươn vai, xem điện thoại; trời mưa thì bật ô, trừ khi đội nón hay đang chạy. */
  private viecHero(): Act {
    if (MUA.on && !this.kit.cave && !this.room && this.speed < 2.6 && !this.hero.coNon) return 'che'; if (this.dung < 9) return 'idle'; const u = (this.dung - 9) % 26; return u < 7 ? 'nhin' : u > 12 && u < 17 ? 'vuonvai' : u > 20 ? 'cho' : 'idle';
  }
  /** Gửi giờ của mây hoặc độ mưa vào shader, cuộn hạt mưa quanh camera; vào phòng, vào hang thì tắt mưa. */
  private khiTroi() {
    const on = MUA.on && !this.kit.cave, s = this.bongXa?.den.shadow; if (s) { s.intensity = on ? -1 : this.t; s.radius = 1.4 + (this.t % 500); } if (on && !this.mua) { this.mua = new MuaRoi(cao(this.q) ? 9000 : 4500); this.scene.add(this.mua.mesh); }
    if (this.mua) { this.mua.mesh.visible = on && !this.room && this.dark < 0.35; this.mua.update(this.t, this.time === 'night' ? 0.35 : 1); } if (this.built.water) this.built.water.uniforms.mua.value = on ? 1 : 0;
  }
  async setTime(p: TimeOfDay, renderer: THREE.WebGLRenderer) {
    await loadSky(p).catch(() => undefined); GIENG.on = this.gieng;
    this.time = p; const q = preset(p), cave = !!this.kit.cave; this.sky.set(p); this.sun.color.set(q.sunC); this.sun.intensity = cave ? 0 : q.sunI; this.hemi.color.set(cave ? 0xffe2ba : q.hemiS); this.hemi.groundColor.set(cave ? 0x53443a : q.hemiG); this.hemi.intensity = cave ? 1.15 : q.hemi;
    renderer.toneMappingExposure = cave ? 1.3 : q.exp; const mist = this.kit.mist + NHIN.suong + (MUA.on ? 1.1 : 0); this.scene.fog = cave ? new THREE.Fog(0x1a1410, 15, this.kit.cave!.r * this.kit.cave!.long * 2.8) : new THREE.Fog(q.fog, 120 * this.kx / (1 + mist * 2), 1500 * this.kx ** 1.2 / (1 + mist * 1.6)); this.bongXa?.doi(); this.scene.background = cave ? new THREE.Color(0x120e0b) : null;
    this.env = envMap(p, renderer); this.scene.environment = this.env.texture; this.scene.environmentIntensity = cave ? 0.12 : q.env;
    const w = this.built.water, night = p === 'night'; if (w) { const u = w.uniforms; u.skyC.value.set(cave ? 0x2a2620 : q.mid); if (cave) u.skyC.value.g = -1; u.sky.value = skyTex(p); { const d = sunDir(p); u.az.value = Math.atan2(d.x, d.z); } u.sun.value.copy(sunDir(p)); u.sunC.value.set(q.sunC).multiplyScalar(cave ? 0 : night ? 0.5 : 1); u.light.value = cave ? 0.35 : night ? 0.16 : p === 'day' ? 1 : 0.78; } for (const f of this.built.falls ?? []) { f.uniforms.light.value = night ? 0.09 : cave ? 0.5 : p === 'day' ? 0.95 : p === 'morning' || p === 'chieu' ? 0.88 : 0.62; f.uniforms.nang.value.set(MUA.on || cave ? 0xe6ecf0 : q.sunC); }
    if (this.built.clouds) { const u = this.built.clouds.uniforms; u.light.value = night ? 0.12 : p === 'day' || p === 'morning' || p === 'chieu' ? 0.95 : 0.8; u.sun.value.set(q.sunC); }
    REU.value = this.kit.reu; DEM.value = night ? 0.8 : p === 'dusk' ? 0.35 : p === 'dawn' ? 0.15 : 0; this.pho?.toi(night ? 1 : p === 'dusk' ? 0.55 : 0);
    material('glow').emissiveIntensity = night ? 3.4 : cave ? 3 : p === 'day' || p === 'morning' || p === 'chieu' ? 0.55 : 1.8;
    this.pts.forEach((l) => { l.intensity = 0; }); this.renderer = renderer; this.dark = -1; this.phong = TRONG.value = 0; if (this.kit.hang) this.sau(9);
  }
  private renderer: THREE.WebGLRenderer | null = null; /** Độ sâu trong hang, 0 ngoài trời đến 1 trong lòng núi. */ private dark = -1;
  /** Có vành ngoài thì tầm nhìn xa hơn: sương lùi ra theo. */
  private get kx() { return this.kit.vung ? 1.8 : 1; }
  private phong = 0;
  /** Trong phòng, nắng dội từ sàn và tường làm trần sáng ấm lên; mắt quen dần nên phơi sáng tăng nhẹ. */
  private trongPhong(dt: number) {
    const want = this.room ? 1 : 0; if (Math.abs(want - this.phong) < 0.004) return; const t = (this.phong += (want - this.phong) * Math.min(1, dt * 2.4)), q = preset(this.time), n = this.time === 'night'; TRONG.value = t;
    this.hemi.color.set(q.hemiS).lerp(SAU.set(0xfff0dc), t); this.hemi.groundColor.set(q.hemiG).lerp(SAU.set(0xe8d2b4), t); this.hemi.intensity = q.hemi + (n ? 0.1 : 0.75) * t; if (this.renderer) this.renderer.toneMappingExposure = q.exp * (1 + (n ? 0.05 : 0.14) * t);
  }
  /** 0 ngoài trời, tới 1 trong lòng núi. */
  get trongHang() { return this.kit.hang ? Math.max(0, this.dark) : 0; }
  /** Chuyển dần ánh sáng, sương và phơi sáng khi đi từ ngoài trời vào lòng hang. */
  private sau(dt: number) {
    const q = preset(this.time), want = this.kit.hang!.toi(this.body.x, this.body.z); if (Math.abs(want - this.dark) < 0.002) return; const t = this.dark < 0 ? want : this.dark + (want - this.dark) * Math.min(1, dt * 1.8); this.dark = t; const mix = (a: number, b: number) => a + (b - a) * t, c = SAU;
    const g = this.gieng; this.sun.intensity = q.sunI * (g ? 1 : 1 - t); this.hemi.color.set(q.hemiS).lerp(c.set(0xffe2ba), t); this.hemi.groundColor.set(q.hemiG).lerp(c.set(0x53443a), t); this.hemi.intensity = mix(q.hemi, g ? 0.62 : 1); this.scene.environmentIntensity = mix(q.env, 0.1); if (this.renderer) this.renderer.toneMappingExposure = mix(q.exp, 1.4);
    const f = this.scene.fog as THREE.Fog, m = this.kit.mist + NHIN.suong + (MUA.on ? 1.1 : 0); f.color.set(q.fog).lerp(c.set(g ? 0x23282a : 0x17120f), t); f.near = mix(120 * this.kx / (1 + m * 2), 24); f.far = mix(1500 * this.kx ** 1.2 / (1 + m * 1.6), 260); material('glow').emissiveIntensity = mix(this.time === 'night' ? 3.4 : this.time === 'day' ? 0.55 : 1.8, 2.8);
    const w = this.built.water; if (w) { const u = w.uniforms, night = this.time === 'night'; u.skyC.value.set(q.mid).lerp(c.set(0x2a2620), t); if (t > 0.6) u.skyC.value.g = -1; u.sunC.value.set(q.sunC).multiplyScalar((1 - t) * (night ? 0.5 : 1)); u.light.value = mix(night ? 0.16 : this.time === 'day' ? 1 : 0.78, 0.35); }
  }
  private marker(s: Spot) {
    const g = new THREE.Group(); g.position.set(s.x, s.y, s.z); const k = new KitClass('m'); k.ring(8, 0.17, () => k.add('glow', 0xff86ab, new THREE.SphereGeometry(0.1, 8, 6).scale(0.75, 1.9, 0.45).rotateX(0.55).translate(0, 0.14, 0.02) as THREE.BufferGeometry)); k.ring(6, 0.08, () => k.add('glow', 0xffc4d6, new THREE.SphereGeometry(0.08, 8, 6).scale(0.75, 2, 0.45).rotateX(0.2).translate(0, 0.2, 0) as THREE.BufferGeometry), 20); k.ball('glow', 0xffd84a, 0.075, 0, 0.17, 0); const f = buckets(k.buckets); f.position.y = 1.55; f.scale.setScalar(0.62); f.name = 'f'; g.add(f);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.62, 3.4, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false, alphaMap: beamTex(), fog: false })); beam.position.y = 1.7; g.add(beam);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.66, 0.71, 40), new THREE.MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: 0.4, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.07; ring.name = 'r'; g.add(ring); this.scene.add(g); return g;
  }
  /** Tìm đường tối đa 5 ms mỗi khung hình để không khựng. */
  private think() { const a = this.auto; if (!a?.find) return; const t = performance.now(); do { const r = a.find.next(); if (r.done) { a.got = r.value; a.find = null; } } while (a.find && performance.now() - t < 5); }
  toggleAuto(on = !this.auto) { if (on) this.boDon(); this.auto = on && this.markers.length ? { i: 0, wait: 0, stuck: 0, tries: 0, way: null, at: 0, find: null, got: null, avoid: [] } : null; if (!on) this.onAuto(null); return !!this.auto; }
  drag(dx: number, dy: number) { this.boDon(); this.yaw -= dx * 0.0048; this.pitch = Math.min(1.25, Math.max(this.fp ? -1.1 : -0.32, this.pitch + dy * 0.0038)); this.idleT = 0; }
  /** Kéo sát hết cỡ thì chuyển sang mắt nhân vật, kéo ra thì trở lại. */
  zoom(d: number) { this.boDon(); if (this.fp) { if (d > 0) this.eye(false); return; } if (d < 0 && Math.min(this.dist, this.curD + 0.3) * (1 + d) < 1.9) { this.eye(true); return; } this.dist = Math.min(26, Math.max(1.9, this.dist * (1 + d))); }
  eye(on = !this.fp) { this.don = null; this.onDon(false); this.fp = on; if (on) this.pitch = 0.02; else { this.pitch = Math.max(this.pitch, 0.12); this.dist = Math.max(this.dist, 3); } this.onRoom(this.room, on); return on; }
  /** Thời gian dừng đọc ở mỗi điểm khi tự dẫn tham quan, tính bằng giây. */
  stay: (s: Spot) => number = () => 6.5;
  /** Ghi năm tháng nổi trên hoa sen ở những điểm có mốc lịch sử. */
  setYears(l: string[][]) {
    this.markers.forEach((m, i) => { const k = l[i]; if (!k?.length) return; const t = k.length > 1 ? `${k[0]}  …  ${k[k.length - 1]}` : k[0], c = document.createElement('canvas'), g = c.getContext('2d')!, font = '600 44px "Be Vietnam Pro",system-ui,sans-serif'; g.font = font; c.width = Math.ceil(g.measureText(t).width) + 56; c.height = 76; g.font = font; g.fillStyle = '#7d1a13e6'; g.beginPath(); g.roundRect(2, 2, c.width - 4, 72, 16); g.fill(); g.strokeStyle = '#ffd23f'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#fff3c4'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, c.width / 2, 40);
      const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: x, transparent: true, depthWrite: false, toneMapped: false, fog: false })); s.name = 'nam'; s.scale.set((c.width / 76) * 0.34, 0.34, 1); s.position.y = 2.25; m.g.add(s); });
  }
  /** Người dẫn đường đứng gần chỗ xuất phát. Đây là nhân vật minh hoạ, không phải người có thật. */
  guide: { x: number; y: number; z: number } | null = null; guideNear = false; onGuide: (near: boolean) => void = () => {};
  /** Đặt người dẫn đường ở chỗ trống phía trước, lệch sang bên để không chắn lối. */
  addGuide(outfit: string) {
    const b = this.body, y = b.y;
    for (const r of [3, 4.2, 2.2, 5.5]) for (const a of [0.6, -0.6, 1.1, -1.1, 1.8, -1.8]) {
      const x = b.x + Math.sin(this.heading + a) * r, z = b.z + Math.cos(this.heading + a) * r, g = b.support(x, z, y);
      if (Math.abs(g - y) > 0.4 || !b.free(x, z, g) || this.kit.spots.some((s) => Math.hypot(s.x - x, s.z - z) < 1.2) || this.npcs.some((n) => Math.hypot(n.hx - x, n.hz - z) < 1.2)) continue;
      const c = new Character(outfitById(outfit)), rot = Math.atan2(b.x - x, b.z - z); c.root.position.set(x, g, z); c.root.rotation.y = rot; c.dat = (u, v) => this.body.support(u, v, c.root.position.y); this.scene.add(c.root);
      this.npcs.push({ c, act: 'idle', walk: false, r: rot, hx: x, hz: z, tx: x, tz: z, v: 0, wait: 0, vm: 1, skip: 0, ban: null, nghi: 'idle' }); this.kit.posts.push({ x, z, r: 0.28, y0: g, y1: g + 1.7 }); this.guide = { x, y: g, z }; return true;
    }
    return false;
  }
  /** Đưa nhân vật về một chỗ đã lưu; trả về false nếu chỗ đó nay không đứng được. */
  placeAt(x: number, y: number, z: number, yaw: number): boolean {
    if (!this.body.free(x, z, y)) return false;
    this.body.spawn(x, z, y + 0.2); this.yaw = yaw; this.heading = yaw + Math.PI; return true;
  }
  /** Hiện hay ẩn hoa sen và cột sáng ở các điểm tham quan. */
  showSpots(on: boolean) { for (const m of this.markers) m.g.visible = on; }
  markSeen(s: Spot) { const m = this.markers.find((q) => q.s === s); if (m && !m.seen) { m.seen = true; m.g.traverse((o) => { if (o instanceof THREE.Mesh && o.material instanceof THREE.MeshBasicMaterial) o.material.color.set(0x6fe0b0); }); } }

  update(dt: number, inp: Input) {
    this.t += dt; wind.value = this.t; let ix = inp.x, iy = inp.y, run = inp.run; const moving = Math.hypot(ix, iy) > 0.12; if (moving || inp.jump) this.boDon(); if (moving && this.auto) { this.auto = null; this.onAuto(null); this.onUserMove(); }
    const b = this.body; let dirX = 0, dirZ = 0, sp = 0;
    if (this.auto) {
      const a = this.auto, m = this.markers[a.i]; if (!m) { this.auto = null; this.onAuto(null); }
      else { let dx = m.s.x - b.x, dz = m.s.z - b.z; const d = Math.hypot(dx, dz); if ((d < 1.9 && (Math.abs(m.s.y - b.y) < 2 || (!!a.way && a.at >= a.way.length))) || a.wait > 0) { if (a.wait === 0) this.onAuto(m.s); a.wait += dt; const nx = this.markers[a.i + 1]; if (nx && !a.find && !a.got) a.find = pathSteps(b, nx.s.x, nx.s.z, { y: nx.s.y, budget: 400000 }); this.think(); if (a.wait > this.stay(m.s)) { a.i++; a.wait = 0; a.stuck = 0; a.tries = 0; a.way = null; a.avoid = []; } } else { if (a.stuck > 1.6) { const q = a.way?.[a.at]; if (q) a.avoid.push([(q[0] + b.x) / 2, (q[2] + b.z) / 2]); a.stuck = 0; a.way = null; a.got = null; } if (!a.way) { if (!a.find && !a.got && a.tries++ < 6) a.find = pathSteps(b, m.s.x, m.s.z, { y: m.s.y, g: a.tries % 2 ? 1.1 : 0.55, budget: 400000, avoid: a.avoid }); this.think(); const r = a.got; if (a.find) { /* đang tìm đường, đứng chờ */ } else if (r?.ok) { a.way = r.pts; a.at = 0; a.got = null; } else if (r && a.tries < 6) { a.got = null; a.avoid = []; /* lưới này không lọt, thử lưới khác */ } else { a.got = null; b.spawn(m.s.x, m.s.z, m.s.y + 0.5); a.way = []; a.at = 0; } }
        // Bỏ qua các nút đã tới rồi hướng về nút kế tiếp trên đường đi.
        if (a.way) { while (a.at < a.way.length && Math.hypot(a.way[a.at][0] - b.x, a.way[a.at][2] - b.z) < 0.4 && !(Math.abs(a.way[a.at][1] - b.y) > 2 && this.kit.liftAt(b.x, b.y, b.z) !== null)) a.at++; const p = a.way[a.at]; if (p) { dx = p[0] - b.x; dz = p[2] - b.z; } const l = Math.hypot(dx, dz) || 1; dirX = dx / l; dirZ = dz / l; sp = p && l < 0.4 ? 0 : 3.4; if (!sp) a.stuck = 0; } } }
    } else if (moving) { const l = Math.min(1, Math.hypot(ix, iy)), q = Math.atan2(-ix, iy) + this.yaw + Math.PI; dirX = Math.sin(q); dirZ = Math.cos(q); this.held += dt; sp = (run ? 5.8 : 2.1 + Math.min(1.3, Math.max(0, this.held - 2.5) * 0.8)) * l; /* giữ phím lâu thì chuyển sang chạy chậm */ if (Math.abs(ix) > 0.12) this.yaw -= ix * dt * 0.85; }
    if (!moving) this.held = 0; if (inp.jump) b.jump(); const go = b.move(dirX * sp * dt, dirZ * sp * dt, dt); if (b.lift(dt, sp === 0)) this.nhay = true; const real = dt > 0 ? go / dt : 0; this.speed += (real - this.speed) * Math.min(1, dt * 12); if (this.auto && sp) this.auto.stuck = real < 0.9 ? this.auto.stuck + dt : Math.max(0, this.auto.stuck - dt * 0.5);
    if (sp > 0) { const want = Math.atan2(dirX, dirZ); let d = want - this.heading; d = Math.atan2(Math.sin(d), Math.cos(d)); this.heading += d * Math.min(1, dt * 11); this.idleT += dt; }
    this.hero.root.position.set(b.x, b.y, b.z); this.hero.root.rotation.y = this.heading; this.dung = this.speed > 0.1 || this.auto ? 0 : this.dung + dt; this.hero.update(dt, this.speed, this.viecHero(), !b.grounded && Math.abs(b.vy) > 2);
    if (this.auto && sp) { let d = this.heading + Math.PI - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw += d * dt * 1.1; }
    this.people(dt); this.hero.lod(this.dist); this.dong.update(dt, this.t, b, this.npcs.map((n) => n.c.root.position), this.time === 'night');
    for (const f of this.built.anim) f(this.t, dt); this.sky.mat.uniforms.t.value = this.t; this.coHoa?.update(b.x, b.z); this.bay?.update(b.x, b.z, this.time, MUA.on, this.built.height, this.built.grassMask); this.khiTroi();
    let best: Spot | null = null, bd = 2.7; for (const m of this.markers) { const f = m.g.getObjectByName('f')!; f.rotation.y = this.t * 0.8; f.position.y = 1.55 + Math.sin(this.t * 2 + m.s.x) * 0.1; const d = Math.hypot(m.s.x - b.x, m.s.z - b.z); if (d < bd && Math.abs(m.s.y - b.y) < 2.2) { bd = d; best = m.s; } } if (best !== this.near) { this.near = best; this.onNear(best); }
    const gn = !!this.guide && Math.hypot(this.guide.x - b.x, this.guide.z - b.z) < 2.6 && Math.abs(this.guide.y - b.y) < 1.6; if (gn !== this.guideNear) { this.guideNear = gn; this.onGuide(gn); }
    if (this.kit.hang) this.sau(dt);
    if (this.pts.length) {
      const night = this.time === 'night', tk = Math.max(0, this.dark), k = this.kit.cave ? 34 : this.kit.hang ? (night ? 9 : 4) + tk * 22 : night ? 9 : 4, l = this.kit.lamps.filter((q) => night || !q.night).map((q) => ({ q, d: Math.hypot(q.x - b.x, q.z - b.z) })).sort((x, y) => x.d - y.d), n = this.pts.length, out = Math.max(l[n]?.d ?? 60, 6);
      // Đèn thứ n+1 trở đi không được chiếu, nên đèn càng gần ngưỡng đó càng mờ để không nháy khi đổi đèn.
      this.pts.forEach((p, i) => { const e = l[i]; if (!e) { p.intensity = 0; return; } p.position.set(e.q.x, e.q.y, e.q.z); p.color.set(e.q.color); p.intensity = e.q.power * k * (this.kit.cave ? 1 : Math.min(1, Math.max(0, (out - e.d) / 3))); });
    }
    const rm = this.kit.roomAt(b.x, b.y, b.z); if (rm?.name !== this.room?.name) { this.room = rm; this.onRoom(rm, this.fp); } this.hero.root.visible = !this.fp; if (!this.kit.cave && !this.kit.hang) this.trongPhong(dt);
    this.place(dt, this.nhay); this.nhay = false; this.camera.updateMatrixWorld(); this.cells(this.camera.position.x, this.camera.position.z, cao(this.q) ? 62 : this.q === 'medium' ? 40 : 18); this.built.plants.update(this.camera, b.x, b.z); this.pho?.update(b.x, b.z, this.t < 0.2); this.giao?.update(dt, b.x, b.z, (x, z) => { SP.center.set(x, b.y + 1, z); SP.radius = 3; return FR.intersectsSphere(SP); }); this.animals?.update(dt, this.t, this.camera, b.x, b.z);
  }
  /** Hướng nhìn thoáng nhất quanh chỗ đứng, ưu tiên `h`, để vào phòng không quay mặt vào tường. */
  openView(h: number): number {
    const b = this.body; let best = h, far = -1; for (let i = 0; i < 12; i++) { const a = h + (i * Math.PI) / 6; let d = 0.4; while (d < 9 && b.free(b.x + Math.sin(a) * d, b.z + Math.cos(a) * d, b.y)) d += 0.4; const v = d + (i ? 0 : 2); if (v > far) { far = v; best = a; } } return best;
  }
  /** Vừa đổi tầng bằng thang máy, camera theo ngay. */
  private nhay = false;
  /** Từ đầu nhân vật nhìn ra theo hướng đó, máy quay lùi được bao xa mà không xuyên tường, vách hang. */
  private thong(tx: number, ty: number, tz: number, dx: number, dy: number, dz: number, max: number) { let d = this.body.ray(tx, ty, tz, dx, dy, dz, max); d = Math.max(0.9, d - 0.25); const hg = this.kit.hang; if (hg) { const vao = hg.at(tx, tz).d < 0, hit = (e: number) => { const q = hg.at(tx + dx * e, tz + dz * e); return vao ? q.d < 0 ? ty + dy * e > q.c - 0.5 || q.d > -0.45 : q.o < 0 : q.o < 0 && q.d > 0; }; let e = 0.6; while (e < d && !hit(e)) e += 0.25; d = Math.max(0.9, Math.min(d, e - 0.15)); } if (this.kit.cave) { const c = this.kit.cave; while (d > 1.2 && Math.hypot((tx + dx * d) / c.r, (tz + dz * d) / (c.r * c.long), (ty + dy * d) / c.h) > 0.86) d -= 0.2; } return d; }
  /** Góc máy đang lượn đón khách; null là góc đi bộ bình thường. */
  don: DonKhach | null = null; onDon: (on: boolean) => void = () => {};
  boDon() { this.don?.bo(); }
  /** Bắt đầu lượn máy quay từ xa về. Trả về false nếu quanh chỗ đứng quá chật. */
  batDon(): boolean {
    const b = this.body, tx = b.x, ty = b.y + 1.45, tz = b.z; if (this.fp || this.room || this.auto) return false;
    const huong = (c: ChoDung) => { const y = this.yaw + c.lech, q = Math.cos(c.cao); return [Math.sin(y) * q, Math.sin(c.cao), Math.cos(y) * q] as const; }, cay = this.kit.plants.filter((p) => ['round', 'palm', 'bamboo', 'pine', 'banana', 'coconut'].includes(p.kind) && Math.hypot(p.x - tx, p.z - tz) < 36);
    const c = chonCho((q) => { const h = huong(q); return this.thong(tx, ty, tz, h[0], h[1], h[2], q.xa); }, (q) => { const h = huong(q); return cay.some((p) => { for (let i = 0.35; i <= 1; i += 0.13) if (Math.hypot(tx + h[0] * q.xa * i - p.x, tz + h[2] * q.xa * i - p.z) < 3.4 * p.s && ty + h[1] * q.xa * i < p.y + 11 * p.s) return true; return false; }); });
    if (!c) return false; this.don = new DonKhach(c); this.onDon(true); this.place(0, true); return true;
  }
  private place(dt: number, snap: boolean) {
    const b = this.body, tx = b.x, ty = b.y + 1.45, tz = b.z, cp = Math.cos(this.pitch); if (this.fp) { // mắt ở tầm đầu, nhìn ngược hướng camera sau lưng
      const ex = Math.sin(this.heading) * 0.1, ez = Math.cos(this.heading) * 0.1; this.camera.position.set(tx + ex, ty + 0.12, tz + ez); this.look.set(tx + ex - Math.sin(this.yaw) * cp, ty + 0.12 - Math.sin(this.pitch), tz + ez - Math.cos(this.yaw) * cp); this.camera.lookAt(this.look); this.curD = 1.1; this.light(-Math.sin(this.yaw) * 8, -Math.cos(this.yaw) * 8); return; }
    let yaw = this.yaw, ng = this.pitch, xa = this.dist, k = 0; if (this.don) { const c = this.don.c; k = this.don.buoc(performance.now() / 1000); yaw += c.lech * k; ng += (c.cao - ng) * k; xa += (c.xa - xa) * k; if (this.don.xong) { this.don = null; this.onDon(false); } }
    const cq = Math.cos(ng), dx = Math.sin(yaw) * cq, dy = Math.sin(ng), dz = Math.cos(yaw) * cq; const d = this.thong(tx, ty, tz, dx, dy, dz, this.room ? Math.min(xa, 4.2) : xa); this.curD = snap || d < this.curD ? d : this.curD + (d - this.curD) * Math.min(1, dt * 4);
    // Cột đèn, thân cây mảnh đứng sát ống kính che nửa khung hình: lùi máy vào trước cột, êm chứ không giật.
    let ne = 0; if (!this.room) for (const p of this.kit.posts) { const ex = p.x - tx, ez = p.z - tz, f = ex * Math.sin(yaw) + ez * Math.cos(yaw), e = this.curD * cq; if (f > 1.6 && f < e + 0.3 && f > e - 1.8 && Math.abs(ex * Math.cos(yaw) - ez * Math.sin(yaw)) < p.r + 0.25 && p.y1 > ty + dy * this.curD - 0.4 && p.y0 < ty + dy * this.curD) ne = Math.max(ne, e - f + p.r + 0.35); }
    this.ne = snap ? ne : this.ne + (ne - this.ne) * Math.min(1, dt * 7); const cd = Math.max(1.2, this.curD - this.ne);
    this.camPos.set(tx + dx * cd, ty + dy * cd, tz + dz * cd); const floor = Math.max(this.built.height(this.camPos.x, this.camPos.z), this.kit.water !== 'none' ? -0.6 : -1e9) + 0.35; if (this.camPos.y < floor) this.camPos.y = floor;
    this.camera.position.lerp(this.camPos, snap ? 1 : Math.min(1, dt * 14)); this.look.set(tx - Math.sin(this.yaw) * 11 * k, ty + 0.15 + 2.6 * k, tz - Math.cos(this.yaw) * 11 * k); /* lúc đón khách nhìn quá vai tới công trình phía trước */ this.camera.lookAt(this.look);
    this.light(-dx * 14, -dz * 14);
  }
  private light(ox: number, oz: number) {
    const b = this.body, s = sunDir(this.time), snapTo = (v: number) => Math.round(v / 2) * 2, px = snapTo(b.x + ox), pz = snapTo(b.z + oz); this.sun.target.position.set(px, b.y, pz); this.sun.position.set(px + s.x * 150, b.y + s.y * 150, pz + s.z * 150);
  }
  dispose() { this.gone = true; this.built.dispose(); this.dong.dispose(); this.pho?.dispose(); this.giao?.dispose(); this.bongXa?.dispose(); this.coHoa?.dispose(); this.bay?.dispose(); this.mua?.dispose(); this.soi?.dispose(); this.animals?.dispose(); this.scans.forEach((s) => s.dispose()); this.hero.dispose(); this.npcs.forEach((n) => n.c.dispose()); this.sun.shadow.map?.dispose(); this.sky.mesh.geometry.dispose();
    // Quét nốt những gì còn trong cảnh. Bộ nhớ đệm dùng chung bị giải phóng cũng không sao: three tự nạp lại khi vẽ.
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh; if (!m.geometry) return; m.geometry.dispose(); if (m instanceof THREE.InstancedMesh) m.dispose();
      for (const q of Array.isArray(m.material) ? m.material : [m.material]) for (const v of Object.values(q)) if (v instanceof THREE.CanvasTexture) v.dispose();
    });
  }
}
/** Bản đồ phản chiếu bầu trời, tính một lần cho mỗi buổi rồi dùng lại ở mọi cảnh. */
const envs = new Map<string, THREE.WebGLRenderTarget>();
const envMap = (p: TimeOfDay, renderer: THREE.WebGLRenderer) => {
  const k = p + (MUA.on ? '-mua' : ''); let e = envs.get(k); if (e) return e; const s = new Sky(100); s.set(p, true); const sc = new THREE.Scene(); sc.add(s.mesh); const pm = new THREE.PMREMGenerator(renderer);
  e = pm.fromScene(sc, 0.02, 1, 300); envs.set(k, e); pm.dispose(); s.mesh.geometry.dispose(); s.mat.dispose(); return e;
};
const SAU = new THREE.Color();
const beamTex = () => canvasTex('beam', 64, (c, s) => { const g = c.createLinearGradient(0, 0, 0, s); g.addColorStop(0, '#000'); g.addColorStop(1, '#fff'); c.fillStyle = g; c.fillRect(0, 0, s, s); }, false);
