import * as THREE from 'three';
import { sunDir, type TimeOfDay } from './env.ts';
import './thoi-tiet.ts';

// Đèn thứ hai chỉ mang bản đồ bóng tầm xa, không chiếu sáng: ngoài vùng bóng nét quanh nhân vật, bóng của mặt trời lấy từ đó.
const L = THREE.ShaderChunk.lights_fragment_begin, A = '#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )', B = '#pragma unroll_loop_end', i0 = L.indexOf(A), i1 = L.indexOf('#endif', i0) + 6;
const VAY = `#if NUM_DIR_LIGHT_SHADOWS > 1 && defined( USE_SHADOWMAP )
		#if UNROLLED_LOOP_INDEX == 0
		{ vec3 q0 = vDirectionalShadowCoord[ 0 ].xyz; vec2 e0 = abs( q0.xy - .5 ); float w0 = smoothstep( .44, .495, max( e0.x, e0.y ) ), s0 = 1., s1 = 1.;
		if ( directLight.visible && receiveShadow ) {
		if ( w0 < 1. ) s0 = getShadow( directionalShadowMap[ 0 ], directionalLightShadows[ 0 ].shadowMapSize, directionalLightShadows[ 0 ].shadowIntensity, directionalLightShadows[ 0 ].shadowBias, directionalLightShadows[ 0 ].shadowRadius, vDirectionalShadowCoord[ 0 ] );
		if ( w0 > 0. ) { vec2 e1 = abs( vDirectionalShadowCoord[ 1 ].xy - .5 ); s1 = mix( getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, 1., directionalLightShadows[ 1 ].shadowBias, 1.4, vDirectionalShadowCoord[ 1 ] ), 1., smoothstep( .44, .5, max( e1.x, e1.y ) ) ); }
		directLight.color *= mix( s0, s1, w0 ); }
		directLight.color *= bongMay( vViewPosition, directionalLightShadows[ 1 ].shadowIntensity ); }
		#endif
		#else
`;
if (i0 > 0 && L.indexOf(B, i0) > 0) THREE.ShaderChunk.lights_fragment_begin = L.slice(0, i0) + VAY + L.slice(i0, i1) + '\n#endif' + L.slice(i1);

const R = 250, BUOC = 55;
/** Bản đồ bóng phủ ±250 m quanh nhân vật, chỉ vẽ lại khi đi xa chỗ cũ hoặc đổi giờ nên gần như không tốn khi đi bộ. */
export class BongXa {
  den = new THREE.DirectionalLight(0xffffff, 0); private x = 1e9; private z = 1e9; private cam = new THREE.PerspectiveCamera(1, 1, 0.01, 0.02); private rt = new THREE.WebGLRenderTarget(1, 1); private bo: ((an: boolean) => void)[] = []; /** Đổi mỗi lần vẽ lại, để lớp tia nắng biết. */ lan = 0;
  constructor(scene: THREE.Scene, size: number) { const s = this.den.shadow, c = s.camera; this.den.castShadow = true; s.mapSize.setScalar(size); s.autoUpdate = false; s.needsUpdate = true; s.bias = -0.0006; s.normalBias = 0.35; s.radius = 1.4; c.left = c.bottom = -R; c.right = c.top = R; c.near = 1; c.far = 1300; scene.add(this.den, this.den.target); }
  /** Việc cần làm trước (true) và sau (false) khi vẽ bóng xa: giấu vật động, bày đủ cây. */
  khi(f: (an: boolean) => void) { this.bo.push(f); }
  doi() { this.x = 1e9; }
  update(r: THREE.WebGLRenderer, scene: THREE.Scene, sun: THREE.DirectionalLight, time: TimeOfDay, x: number, y: number, z: number) {
    if (Math.hypot(x - this.x, z - this.z) < BUOC) return; this.x = x; this.z = z; const s = sunDir(time), d = this.den; d.target.position.set(x, y, z); d.position.set(x + s.x * 640, y + s.y * 640, z + s.z * 640); for (const f of this.bo) f(true);
    const a = sun.shadow.autoUpdate, t = r.getRenderTarget(); sun.shadow.autoUpdate = false; const n = sun.shadow.needsUpdate; sun.shadow.needsUpdate = false; d.shadow.needsUpdate = true; this.cam.position.set(x, y + 900, z); this.cam.lookAt(x, y + 1900, z + 1); r.setRenderTarget(this.rt); r.render(scene, this.cam); r.setRenderTarget(t); sun.shadow.autoUpdate = a; sun.shadow.needsUpdate = n; for (const f of this.bo) f(false); this.lan++;
  }
  dispose() { this.rt.dispose(); this.den.shadow.dispose(); }
}

/** Nước soi bóng cảnh vật: vẽ lại cảnh từ camera lật qua mặt nước vào ảnh nhỏ, chỉ khi thấy nước. */
export class SoiNuoc {
  rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 0 }); cam = new THREE.PerspectiveCamera(); private m = new THREE.Matrix4(); private p = new THREE.Plane(); private f = new THREE.Frustum(); private v = new THREE.Vector3(); private q = new THREE.Vector4(); private diem: Float32Array; private y: number; private c = new THREE.Vector2(); private an: THREE.Object3D[];
  constructor(luoi: THREE.Mesh, an: THREE.Object3D[]) {
    this.y = luoi.position.y; this.an = [luoi, ...an]; const a = luoi.geometry.getAttribute('position'), ix = luoi.geometry.index!, l: number[] = [], b = Math.max(6, Math.floor(ix.count / 900 / 6) * 6); for (let i = 0; i < ix.count; i += b) { const k = ix.getX(i); l.push(a.getX(k), a.getZ(k)); } this.diem = new Float32Array(l);
  }
  /** Trả về false khi không có mặt nước nào trong khung nhìn (hay ở quá xa để thấy bóng). */
  update(r: THREE.WebGLRenderer, scene: THREE.Scene, c: THREE.PerspectiveCamera, k: number, u: Record<string, THREE.IUniform>): boolean {
    this.m.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); this.f.setFromProjectionMatrix(this.m); let co = false; const h = c.position.y - this.y; if (h > 0.02) for (let i = 0; i < this.diem.length && !co; i += 2) { const d = Math.hypot(this.diem[i] - c.position.x, this.diem[i + 1] - c.position.z); co = d < 260 && this.f.containsPoint(this.v.set(this.diem[i], this.y, this.diem[i + 1])) || d < 5; }
    u.coR.value = co ? 1 : 0; if (!co) return false; r.getDrawingBufferSize(this.c); const w = Math.max(64, Math.round(this.c.x * k)), H = Math.max(64, Math.round(this.c.y * k)); if (this.rt.width !== w || this.rt.height !== H) this.rt.setSize(w, H);
    // Camera ảnh gương: lật vị trí, hướng nhìn và hướng trên qua mặt nước.
    const g = this.cam, e = c.matrixWorld.elements; g.position.set(c.position.x, 2 * this.y - c.position.y, c.position.z); g.up.set(e[4], -e[5], e[6]); this.v.set(g.position.x - e[8], g.position.y + e[9], g.position.z - e[10]); g.lookAt(this.v); g.near = c.near; g.far = 900; g.updateMatrixWorld(); g.projectionMatrix.copy(c.projectionMatrix); g.projectionMatrixInverse.copy(c.projectionMatrixInverse);
    // Mặt cắt gần xiên trùng mặt nước (Lengyel) để không thấy vật dưới nước.
    this.p.set(this.v.set(0, 1, 0), -this.y - 0.02).applyMatrix4(g.matrixWorldInverse); const P = g.projectionMatrix.elements, n = this.p.normal, q = this.q; q.x = (Math.sign(n.x) + P[8]) / P[0]; q.y = (Math.sign(n.y) + P[9]) / P[5]; q.z = -1; q.w = (1 + P[10]) / P[14]; const s = 2 / (n.x * q.x + n.y * q.y + n.z * q.z + this.p.constant * q.w); P[2] = n.x * s; P[6] = n.y * s; P[10] = n.z * s + 1; P[14] = this.p.constant * s;
    (u.mR.value as THREE.Matrix4).set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(g.projectionMatrix).multiply(g.matrixWorldInverse); u.tR.value = this.rt.texture;
    const vi = this.an.map((o) => o.visible); for (const o of this.an) o.visible = false; const au = r.shadowMap.autoUpdate, t = r.getRenderTarget(), bg = scene.background; r.shadowMap.autoUpdate = false; scene.background = null; r.setRenderTarget(this.rt); const cl = r.getClearAlpha(); r.setClearAlpha(0); r.clear(); r.render(scene, g); r.setClearAlpha(cl); r.setRenderTarget(t); r.shadowMap.autoUpdate = au; scene.background = bg; this.an.forEach((o, i) => { o.visible = vi[i]; }); return true;
  }
  dispose() { this.rt.dispose(); }
}
