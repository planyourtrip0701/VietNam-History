import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { Drs } from '../core/drs.ts';
import { NHIN } from '../world/che-do.ts';
import { ContactPass, KhongKhiPass, SharpenPass } from '../world/post.ts';
import { cao, tile, type Quality, type SiteWorld } from '../world/site.ts';

const LOWER: Record<Quality, Quality> = { ultra: 'high', high: 'medium', medium: 'low', low: 'low' };

/** Bộ vẽ WebGL, chuỗi hậu kỳ, độ phân giải động và việc xử lý khi mất ngữ cảnh đồ hoạ. */
export class Stage {
  readonly renderer: THREE.WebGLRenderer;
  private readonly canvas: HTMLCanvasElement;
  quality: Quality = 'medium';
  /** Đang mất ngữ cảnh WebGL: ngừng vẽ cho tới khi trình duyệt trả lại. */
  lost = false;
  onLost: (lost: boolean) => void = () => undefined;
  private composer: EffectComposer | null = null;
  private drs = new Drs();

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NeutralToneMapping;
    this.renderer = r;
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; this.onLost(true); });
    canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.onLost(false); });
  }

  /** Đoán mức chất lượng theo loại thiết bị và tên card đồ hoạ. */
  guess(): Quality {
    const g = this.renderer.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'), name = e ? String(g.getParameter(e.UNMASKED_RENDERER_WEBGL)) : '';
    if (/swiftshader|llvmpipe|software/i.test(name)) return 'low';
    // Nhiều điện thoại rẻ cũng có 8 nhân nên phải xét cả bộ nhớ (trình duyệt báo tối đa 8 GB). Trình duyệt không báo thì bắt đầu nhẹ, người dùng nâng lên được.
    const ram = (navigator as { deviceMemory?: number }).deviceMemory;
    if (matchMedia('(pointer:coarse)').matches) return (navigator.hardwareConcurrency ?? 4) >= 8 && (ram ?? 4) >= 8 ? 'medium' : 'low';
    if (ram !== undefined && ram <= 2) return 'low';
    if (/RTX (A?\d{4})|Radeon RX [6-9]\d{3}|Apple M\d (Pro|Max|Ultra)/i.test(name)) return 'ultra';
    return /RTX|Radeon (RX|Pro)|Apple M\d|GTX 1[06]/i.test(name) ? 'high' : 'medium';
  }

  private ratio(world: SiteWorld | null) {
    return world ? tile(this.quality, innerWidth, innerHeight, devicePixelRatio) * this.drs.scale : Math.min(devicePixelRatio, 2);
  }
  /** Khớp khung vẽ và máy quay với cửa sổ, dựng lại hậu kỳ nếu đang ở trong cảnh. */
  fit(cameras: THREE.PerspectiveCamera[], world: SiteWorld | null, glow: boolean) {
    const w = innerWidth, h = innerHeight;
    this.renderer.setPixelRatio(this.ratio(world)); this.renderer.setSize(w, h, false);
    for (const c of cameras) { c.aspect = w / h; if (c === world?.camera) c.fov = NHIN.goc(w < h); c.updateProjectionMatrix(); }
    if (world) this.compose(world, glow); else this.drop();
  }
  /** Đổi độ phân giải khung vẽ mà không dựng lại cảnh. */
  private rescale(world: SiteWorld) {
    const r = this.ratio(world); this.renderer.setPixelRatio(r); this.renderer.setSize(innerWidth, innerHeight, false); this.composer!.setPixelRatio(r);
  }
  private drop() { this.composer?.dispose(); this.composer = null; }

  /** `glow`: cảnh tối (đêm, hang động) cho đèn toả sáng; ban ngày chỉ nắng loá mới toả. */
  compose(world: SiteWorld, glow: boolean) {
    this.drop();
    const w = innerWidth, h = innerHeight, r = this.renderer.getPixelRatio(), q = this.quality, nice = q !== 'low';
    const rt = new THREE.WebGLRenderTarget(w * r, h * r, { type: THREE.HalfFloatType, samples: !nice ? 0 : r > devicePixelRatio * 1.6 ? 2 : 4 });
    if (nice) rt.depthTexture = new THREE.DepthTexture(w * r, h * r, THREE.UnsignedIntType);
    const c = new EffectComposer(this.renderer, rt); c.setPixelRatio(r); c.setSize(w, h);
    c.addPass(new RenderPass(world.scene, world.camera));
    const contact = new ContactPass(world.camera, cao(q) ? 16 : 10); if (nice) c.addPass(contact);
    if (cao(q) && !world.kit.cave) c.addPass(new KhongKhiPass(world.camera, q === 'ultra' ? 18 : 14, contact, () => world.nang ?? null));
    if (nice) c.addPass(new UnrealBloomPass(new THREE.Vector2(w / 2, h / 2), glow ? 0.42 : 0.1, 0.5, glow ? 0.92 : 2.2));
    c.addPass(new OutputPass()); c.addPass(new SharpenPass(q === 'low' ? 0.14 : q === 'ultra' ? 0.195 : 0.17));
    this.composer = c;
  }
  render(world: SiteWorld) { world.truocVe(this.renderer); this.composer?.render(); }

  resetDrs() { this.drs.reset(); }
  /** Theo dõi thời gian khung hình. Trả về mức thấp hơn khi đã giảm hết độ phân giải mà vẫn chậm. */
  pace(ms: number, world: SiteWorld, auto: boolean): Quality | null {
    if (this.drs.push(ms) !== null) this.rescale(world);
    return auto && this.drs.exhausted && this.quality !== 'low' ? LOWER[this.quality] : null;
  }
  /** Ảnh chụp khung hiện tại, dùng cho nút chụp ảnh lưu niệm. */
  snapshot(world: SiteWorld): Promise<Blob | null> { this.render(world); return new Promise((r) => this.canvas.toBlob(r, 'image/jpeg', 0.92)); }
}
