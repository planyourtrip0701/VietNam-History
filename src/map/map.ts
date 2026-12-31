import * as THREE from 'three';
import { MapControls } from 'three/addons/controls/MapControls.js';
import { PROVINCES } from '../data/provinces.ts';
import { fetchBin } from '../core/bin.ts';

interface Grid { west: number; north: number; step: number; cols: number; rows: number }
export const project = (lon: number, lat: number): [number, number] => [(lon - 107) * 9.6, (15.6 - lat) * 10];
const unproject = (x: number, z: number): [number, number] => [x / 9.6 + 107, 15.6 - z / 10];
const EXAG = 1 / 520;
/** Màu tỉnh lấy từ bảng màu tranh Đông Hồ: vàng hoè, son, lá chàm, điệp. */
const TINT = ['#e9b44c', '#7fb069', '#e07a5f', '#5aa9a0', '#d9ae61', '#a3b34c', '#e59560', '#6fa8b5', '#cf9f3f', '#8fbf7a', '#db8a72', '#7db59b'];
const NEAR: Record<string, number> = {};
[['ca-mau', 0], ['an-giang', 1], ['can-tho', 2], ['vinh-long', 3], ['dong-thap', 4], ['tay-ninh', 6], ['ho-chi-minh', 7], ['dong-nai', 0], ['lam-dong', 1], ['khanh-hoa', 2], ['dak-lak', 3], ['gia-lai', 4], ['quang-ngai', 5], ['da-nang', 6], ['hue', 7], ['quang-tri', 0], ['ha-tinh', 1], ['nghe-an', 2], ['thanh-hoa', 3], ['ninh-binh', 4], ['hung-yen', 9], ['hai-phong', 10], ['bac-ninh', 11], ['quang-ninh', 1], ['ha-noi', 2], ['phu-tho', 3], ['thai-nguyen', 0], ['lang-son', 6], ['cao-bang', 7], ['tuyen-quang', 1], ['lao-cai', 4], ['lai-chau', 3], ['son-la', 5], ['dien-bien', 6]].forEach(([a, b]) => { NEAR[a as string] = b as number; });

export const ARCHIPELAGOS = [
  { id: 'hoang-sa', name: 'Quần đảo Hoàng Sa', sub: 'TP. Đà Nẵng', prov: 'da-nang', lon: 112, lat: 16.5, isles: [[112.33, 16.83], [112.27, 16.97], [111.61, 16.53], [111.74, 16.45], [111.2, 15.78], [112.73, 16.67], [111.7, 16.58], [111.5, 16.52], [112.55, 16.3], [111.78, 16.05]] },
  { id: 'truong-sa', name: 'Quần đảo Trường Sa', sub: 'tỉnh Khánh Hòa', prov: 'khanh-hoa', lon: 113.2, lat: 9.7, isles: [[111.92, 8.645], [114.33, 11.43], [114.36, 10.18], [114.32, 9.885], [113.9, 9.55], [112.92, 7.9], [114.55, 9.9], [113.5, 8.97], [112.6, 8.83], [113.83, 8.83], [114.28, 11.05], [115.2, 10.8], [114.8, 11.45], [113.3, 8.17]] },
];

export class VietnamMap {
  scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(38, 1, 1, 900); controls: MapControls;
  hover = -1; selected = -1; onPick: (i: number) => void = () => {}; onHover: (i: number) => void = () => {};
  centers: THREE.Vector3[] = []; boxes: { cx: number; cz: number; r: number }[] = [];
  private u = { uH: { value: -1 }, uS: { value: -1 }, uT: { value: 0 }, uV: { value: 0.42 }, uId: { value: null as THREE.Texture | null } };
  private sat: HTMLImageElement | null = null; private grid!: Grid; private dem!: Int16Array; private owner!: Uint8Array; private outline: THREE.Mesh | null = null; private geo!: Record<string, [number, number][][]>; private fly: { t: number; p0: THREE.Vector3; p1: THREE.Vector3; q0: THREE.Vector3; q1: THREE.Vector3 } | null = null; private dots: THREE.InstancedMesh | null = null; private pad = { l: 0, b: 0 };
  private dom: HTMLElement;

  constructor(dom: HTMLElement) {
    this.dom = dom; this.scene.background = new THREE.Color(0x1f8f8c); this.scene.fog = new THREE.Fog(0x2a9b96, 260, 620);
    this.controls = new MapControls(this.camera, dom); Object.assign(this.controls, { enableDamping: true, dampingFactor: 0.09, minDistance: 16, maxDistance: 300, maxPolarAngle: 1.15, minPolarAngle: 0.05, zoomToCursor: true, screenSpacePanning: false });
    this.controls.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE };
    this.controls.addEventListener('start', () => { this.fly = null; });
    const sun = new THREE.DirectionalLight(0xfff0d4, 3.1); sun.position.set(-90, 95, -70); this.scene.add(sun, new THREE.HemisphereLight(0xe8f6ff, 0x7a8a6a, 1.5));
    let down: [number, number] | null = null; dom.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
    dom.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const i = this.pick(e.clientX, e.clientY); if (i !== this.hover) { this.hover = i; this.u.uH.value = i; dom.style.cursor = i >= 0 ? 'pointer' : 'grab'; this.onHover(i); } });
    dom.addEventListener('pointerup', (e) => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) { const i = this.pick(e.clientX, e.clientY); if (i >= 0) this.onPick(i); } down = null; });
  }
  async load(base: string) {
    const [g, d, o, p] = await Promise.all([fetch(base + 'vietnam-dem.json').then((r) => r.json()), fetchBin(base + 'vietnam-dem-h.json'), fetchBin(base + 'vietnam-owner.json'), fetch(base + 'provinces.json').then((r) => r.json())]);
    this.sat = await new THREE.ImageLoader().loadAsync(base + 'sat/vietnam.jpg').catch(() => null); if (this.sat) this.u.uV.value = 0.06;
    this.grid = g; this.dem = new Int16Array(d); this.owner = new Uint8Array(o); this.geo = p; this.build();
  }
  private order() { return Object.keys(this.geo); }
  provIndex(id: string) { return PROVINCES.findIndex((p) => p.id === id); }
  private build() {
    const { west, north, step, cols, rows } = this.grid, key = this.order(), idx2p = key.map((k) => this.provIndex(k)), K = 6, W = cols * K, H = rows * K;
    // hai canvas: màu & chỉ số tỉnh
    const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, A = mk(), B = mk(), a = A.getContext('2d')!, b = B.getContext('2d')!, X = (lon: number) => ((lon - west) / step + 0.5) * K, Y = (lat: number) => ((north - lat) / step + 0.5) * K;
    a.fillStyle = '#c9cfae'; a.fillRect(0, 0, W, H); b.fillStyle = '#ff0000'; b.fillRect(0, 0, W, H); b.imageSmoothingEnabled = false;
    // Ảnh vệ tinh Sentinel-2 làm nền; sắc từng tỉnh chỉ phủ nhẹ để phân biệt.
    if (this.sat) { a.filter = 'brightness(1.25) saturate(1.15)'; a.drawImage(this.sat, K / 2, K / 2, (cols - 1) * K, (rows - 1) * K); a.filter = 'none'; }
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const q = this.owner[j * cols + i]; if (q < 250) { const pi = idx2p[q]; a.fillStyle = TINT[NEAR[PROVINCES[pi].id] ?? 0]; if (!this.sat) a.fillRect(i * K, j * K, K, K); b.fillStyle = `rgb(${pi * 6},0,0)`; b.fillRect(i * K, j * K, K, K); } }
    const trace = (c: CanvasRenderingContext2D, pg: [number, number][]) => { c.beginPath(); pg.forEach((q, i) => (i ? c.lineTo(X(q[0]), Y(q[1])) : c.moveTo(X(q[0]), Y(q[1])))); c.closePath(); };
    key.forEach((k, i) => { const pi = idx2p[i]; for (const pg of this.geo[k]) { trace(a, pg); a.fillStyle = TINT[NEAR[k] ?? 0]; a.globalAlpha = this.sat ? 0.16 : 1; a.fill(); a.globalAlpha = 1; trace(b, pg); b.fillStyle = `rgb(${pi * 6},0,0)`; b.fill(); } });
    key.forEach((k) => { for (const pg of this.geo[k]) { trace(a, pg); a.lineJoin = 'round'; a.strokeStyle = 'rgba(80,40,20,.55)'; a.lineWidth = 4; a.stroke(); a.strokeStyle = 'rgba(255,244,214,.9)'; a.lineWidth = 1.8; a.stroke(); } });
    const map = new THREE.CanvasTexture(A); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; const id = new THREE.CanvasTexture(B); id.minFilter = id.magFilter = THREE.NearestFilter; id.generateMipmaps = false; this.u.uId.value = id;
    // lưới địa hình
    const pos = new Float32Array(cols * rows * 3), uv = new Float32Array(cols * rows * 2), ix: number[] = []; const hAt = (i: number, j: number) => { const h = this.dem[j * cols + i], ow = this.owner[j * cols + i]; return ow !== 255 ? Math.max(0.25, 0.3 + Math.max(0, h) * EXAG * (ow === 254 ? 0.75 : 1)) : h > 0 ? 0.2 : -0.6; };
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const n = j * cols + i, [x, z] = project(west + i * step, north - j * step); pos.set([x, hAt(i, j), z], n * 3); uv.set([(i + 0.5) / cols, 1 - (j + 0.5) / rows], n * 2); }
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) { const n = j * cols + i; if (pos[n * 3 + 1] < 0 && pos[(n + 1) * 3 + 1] < 0 && pos[(n + cols) * 3 + 1] < 0 && pos[(n + cols + 1) * 3 + 1] < 0) continue; ix.push(n, n + cols, n + 1, n + 1, n + cols, n + cols + 1); }
    // khoảng cách tới lãnh thổ Việt Nam (ô lưới) để làm mờ dần phần đất láng giềng
    const far = new Float32Array(cols * rows).fill(999); for (let n = 0; n < far.length; n++) if (this.owner[n] < 250) far[n] = 0;
    const relax = (n: number, m: number, d: number) => { if (far[m] + d < far[n]) far[n] = far[m] + d; };
    for (let j = 1; j < rows; j++) for (let i = 1; i < cols - 1; i++) { const n = j * cols + i; relax(n, n - 1, 1); relax(n, n - cols, 1); relax(n, n - cols - 1, 1.41); relax(n, n - cols + 1, 1.41); }
    for (let j = rows - 2; j >= 0; j--) for (let i = cols - 2; i > 0; i--) { const n = j * cols + i; relax(n, n + 1, 1); relax(n, n + cols, 1); relax(n, n + cols + 1, 1.41); relax(n, n + cols - 1, 1.41); }
    for (let n = 0; n < far.length; n++) if (far[n] > 0 && pos[n * 3 + 1] > 0) pos[n * 3 + 1] *= Math.max(0.05, 1 - far[n] / 75);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('far', new THREE.BufferAttribute(far, 1)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({ map, roughness: 0.92, transparent: true }); m.onBeforeCompile = (s) => { Object.assign(s.uniforms, this.u); s.vertexShader = 'attribute float far;varying float vF;varying float vH;varying vec2 vXZ;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vH=position.y;vF=far;vXZ=position.xz;');
      s.fragmentShader = 'uniform float uH,uS,uT,uV;uniform sampler2D uId;varying float vH,vF;varying vec2 vXZ;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
 float pid=floor(texture2D(uId,vMapUv).r*255./6.+.5);bool vn=pid<34.5;float up=smoothstep(.6,5.,vH);
 if(vn){diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.33,.13),up*uV);if(uS>-.5){if(abs(pid-uS)>.5)diffuseColor.rgb=mix(diffuseColor.rgb*.62,vec3(.2,.38,.36),.35);else diffuseColor.rgb*=1.12;}if(abs(pid-uH)<.5&&abs(pid-uS)>.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.93,.6),.42);}
 else {diffuseColor.rgb=mix(vec3(.5,.66,.58),vec3(.36,.52,.45),up);diffuseColor.a=1.-smoothstep(10.,48.,vF);}`); };
    this.scene.add(new THREE.Mesh(g, m));
    this.sea();
    PROVINCES.forEach((p) => { const pg = this.geo[p.id][0]; let ar = 0, cx = 0, cy = 0; for (let i = 0; i < pg.length - 1; i++) { const c = pg[i][0] * pg[i + 1][1] - pg[i + 1][0] * pg[i][1]; ar += c; cx += (pg[i][0] + pg[i + 1][0]) * c; cy += (pg[i][1] + pg[i + 1][1]) * c; } const [x, z] = project(cx / (3 * ar), cy / (3 * ar)); this.centers.push(new THREE.Vector3(x, this.heightAt(cx / (3 * ar), cy / (3 * ar)) + 0.8, z)); const xs = pg.map((q) => project(...q)), lx = Math.min(...xs.map((q) => q[0])), hx = Math.max(...xs.map((q) => q[0])), lz = Math.min(...xs.map((q) => q[1])), hz = Math.max(...xs.map((q) => q[1])); this.boxes.push({ cx: (lx + hx) / 2, cz: (lz + hz) / 2, r: Math.max(hx - lx, hz - lz) / 2 }); });
  }
  private sea() {
    const g = new THREE.PlaneGeometry(1600, 1600, 1, 1); g.rotateX(-Math.PI / 2);
    const m = new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float uT;varying vec2 p;
float h(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float d=length((p-vec2(-6.,0.))*vec2(1.,.62));vec3 c=mix(vec3(.18,.62,.59),vec3(.05,.36,.42),smoothstep(20.,120.,d));
// vảy sóng kiểu mây nước tranh khắc
vec2 q=p/5.2;q.y*=1.7;float row=floor(q.y);q.x+=mod(row,2.)*.5+sin(uT*.25+row)*.06;vec2 f=vec2(fract(q.x)-.5,fract(q.y));float r=length(vec2(f.x,f.y*.62));float rings=smoothstep(.035,.0,abs(r-.44))+smoothstep(.03,.0,abs(r-.31))+smoothstep(.03,.0,abs(r-.18));
c+=vec3(.75,.95,.85)*rings*.09*(.5+.5*n(p*.04+uT*.05));c+=.05*n(p*.8+uT*.3);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` });
    this.scene.add(new THREE.Mesh(g, m));
    const isle = new THREE.CylinderGeometry(0.34, 0.5, 0.5, 9), reef = new THREE.CylinderGeometry(1.05, 1.2, 0.12, 18), im = new THREE.MeshStandardMaterial({ color: 0xf1d795, roughness: 0.9 }), rm = new THREE.MeshStandardMaterial({ color: 0x7fe0cf, transparent: true, opacity: 0.65 }), gm = new THREE.MeshStandardMaterial({ color: 0x5f9a48 }); for (const a of ARCHIPELAGOS) for (const [lo, la] of a.isles) { const [x, z] = project(lo, la); const r = new THREE.Mesh(reef, rm); r.position.set(x, 0.05, z); const i = new THREE.Mesh(isle, im); i.position.set(x, 0.2, z); const t = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), gm); t.position.set(x, 0.48, z); this.scene.add(r, i, t); }
  }
  heightAt(lon: number, lat: number) { const { west, north, step, cols, rows } = this.grid, i = Math.round((lon - west) / step), j = Math.round((north - lat) / step); if (i < 0 || j < 0 || i >= cols || j >= rows || this.owner[j * cols + i] === 255) return 0.4; return 0.3 + Math.max(0, this.dem[j * cols + i]) * EXAG; }
  setDots(list: { lon: number; lat: number }[]) { if (this.dots) { this.scene.remove(this.dots); this.dots.geometry.dispose(); (this.dots.material as THREE.Material).dispose(); this.dots.dispose(); } const g = new THREE.SphereGeometry(0.42, 10, 8), m = new THREE.MeshStandardMaterial({ color: 0xc8281e, emissive: 0x7a0f08, roughness: 0.5 }), d = new THREE.InstancedMesh(g, m, list.length), q = new THREE.Matrix4(); list.forEach((s, i) => { const [x, z] = project(s.lon, s.lat); d.setMatrixAt(i, q.makeTranslation(x, this.heightAt(s.lon, s.lat) + 0.25, z)); }); this.dots = d; this.scene.add(d); }
  private ray = new THREE.Raycaster();
  private pick(cx: number, cy: number) {
    if (!this.grid) return -1; const r = this.dom.getBoundingClientRect(); this.ray.setFromCamera(new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, 1 - ((cy - r.top) / r.height) * 2), this.camera); const o = this.ray.ray.origin, d = this.ray.ray.direction, { west, north, step, cols, rows } = this.grid;
    for (let t = (6 - o.y) / d.y, e = -o.y / d.y; t <= e + 0.5; t += 0.35) { const y = o.y + d.y * t, [lon, lat] = unproject(o.x + d.x * t, o.z + d.z * t), i = Math.round((lon - west) / step), j = Math.round((north - lat) / step); if (i < 0 || j < 0 || i >= cols || j >= rows) continue; const w = this.owner[j * cols + i]; if (w < 250 && y <= 0.6 + Math.max(0, this.dem[j * cols + i]) * EXAG) return this.provIndex(this.order()[w]); }
    const [lon, lat] = unproject(o.x - (d.x * o.y) / d.y, o.z - (d.z * o.y) / d.y); for (const a of ARCHIPELAGOS) if (a.isles.some(([x, y]) => Math.hypot(x - lon, y - lat) < 0.35)) return this.provIndex(a.prov); return -1;
  }
  /** Đường nối các chặng của một hành trình; danh sách rỗng thì bỏ đường. */
  setRoute(list: { lon: number; lat: number }[]) {
    if (this.routeLine) { this.scene.remove(this.routeLine); this.routeLine.geometry.dispose(); (this.routeLine.material as THREE.Material).dispose(); this.routeLine = null; }
    if (list.length < 2) return;
    const pts = list.map((s) => { const [x, z] = project(s.lon, s.lat); return new THREE.Vector3(x, this.heightAt(s.lon, s.lat) + 1.6, z); });
    const path = new THREE.CurvePath<THREE.Vector3>(); for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], m = a.clone().add(b).multiplyScalar(0.5); m.y += Math.min(9, a.distanceTo(b) * 0.22); path.add(new THREE.QuadraticBezierCurve3(a, m, b)); }
    this.routeLine = new THREE.Mesh(new THREE.TubeGeometry(path as unknown as THREE.Curve<THREE.Vector3>, pts.length * 18, 0.22, 6), new THREE.MeshBasicMaterial({ color: 0xffd23f, toneMapped: false })); this.scene.add(this.routeLine);
  }
  private routeLine: THREE.Mesh | null = null;
  select(i: number) {
    this.selected = i; this.u.uS.value = i; if (this.outline) { this.scene.remove(this.outline); this.outline.geometry.dispose(); this.outline = null; }
    if (i < 0) { this.home(); return; }
    const pos: number[] = []; for (const pg of this.geo[PROVINCES[i].id]) for (let k = 0; k < pg.length - 1; k++) { const [ax, az] = project(...pg[k]), [bx, bz] = project(...pg[k + 1]), ha = this.heightAt(...pg[k]) + 0.35, hb = this.heightAt(...pg[k + 1]) + 0.35, l = Math.hypot(bx - ax, bz - az) || 1, w = 0.13, nx = (-(bz - az) / l) * w, nz = ((bx - ax) / l) * w; pos.push(ax + nx, ha, az + nz, ax - nx, ha, az - nz, bx + nx, hb, bz + nz, bx + nx, hb, bz + nz, ax - nx, ha, az - nz, bx - nx, hb, bz - nz); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); this.outline = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xd8281c, side: THREE.DoubleSide, depthTest: false, transparent: true })); this.outline.renderOrder = 5; this.scene.add(this.outline);
    const b = this.boxes[i]; this.flyTo(b.cx, b.cz, Math.max(20, b.r * 3.5));
  }
  setPad(l: number, b: number) { this.pad = { l, b }; }
  home(jump = false) { const a = this.camera.aspect, d = Math.max(a > 1 ? 238 : 300, 88 / Math.max(0.32, a * (1 - this.pad.l))); this.flyTo(a > 1.3 ? 17 : 4, 3, d, 0.32, jump); }
  flyTo(x: number, z: number, d: number, tilt = 0.62, jump = false) {
    const v = 2 * Math.tan((this.camera.fov * Math.PI) / 360) * d, tx = x - (v * this.camera.aspect * this.pad.l) / 2, tz = z + (v * this.pad.b) / 2, q1 = new THREE.Vector3(tx, 0, tz), p1 = new THREE.Vector3(tx, d * Math.cos(tilt), tz + d * Math.sin(tilt));
    if (jump) { this.camera.position.copy(p1); this.controls.target.copy(q1); this.controls.update(); this.fly = null; } else this.fly = { t: 0, p0: this.camera.position.clone(), p1, q0: this.controls.target.clone(), q1 };
  }
  screen(v: THREE.Vector3, w: number, h: number): [number, number, boolean] { const p = v.clone().project(this.camera); return [((p.x + 1) / 2) * w, ((1 - p.y) / 2) * h, p.z < 1]; }
  update(dt: number) {
    this.u.uT.value += dt; if (this.fly) { const f = this.fly; f.t = Math.min(1, f.t + dt / 1.1); const e = f.t < 0.5 ? 4 * f.t ** 3 : 1 - (-2 * f.t + 2) ** 3 / 2; this.camera.position.lerpVectors(f.p0, f.p1, e); this.controls.target.lerpVectors(f.q0, f.q1, e); if (f.t >= 1) this.fly = null; }
    const t = this.controls.target; t.x = Math.max(-60, Math.min(80, t.x)); t.z = Math.max(-90, Math.min(90, t.z)); this.controls.update(); if (this.dots) this.dots.visible = this.selected < 0;
  }
}
