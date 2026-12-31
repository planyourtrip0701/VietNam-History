import { vaoHang, type NenAm } from './ambience.ts';

/** Nhạc nền tự sinh: tiếng gảy kiểu đàn tranh (Karplus-Strong) trên thang ngũ cung, kèm tiếng nước/gió. */
export class Music {
  private ctx: AudioContext | null = null; private out: GainNode | null = null; private timer = 0; private cache = new Map<number, AudioBuffer>(); private step = 0; private at = 0; on = false; water = 0; /** Tiếng mưa rơi. */ mua = 0; private noise: GainNode | null = null;
  toggle(on: boolean) {
    this.on = on;
    if (!on) { clearInterval(this.timer); this.out?.gain.setTargetAtTime(0, this.ctx!.currentTime, 0.3); return; }
    if (!this.ctx) { const A = window.AudioContext; if (!A) return; this.ctx = new A(); this.out = this.ctx.createGain(); this.out.gain.value = 0; const d = this.ctx.createDelay(1), f = this.ctx.createGain(); d.delayTime.value = 0.34; f.gain.value = 0.32; this.out.connect(this.ctx.destination); this.out.connect(d); d.connect(f); f.connect(d); f.connect(this.ctx.destination); const n = this.ctx.createBufferSource(), b = this.ctx.createBuffer(1, this.ctx.sampleRate * 4, this.ctx.sampleRate), c = b.getChannelData(0); let q = 0; for (let i = 0; i < c.length; i++) { q = q * 0.97 + (Math.random() * 2 - 1) * 0.03; c[i] = q * 2.2; } n.buffer = b; n.loop = true; this.noise = this.ctx.createGain(); this.noise.gain.value = 0; n.connect(this.noise); this.noise.connect(this.out); n.start(); }
    void this.ctx.resume(); this.out!.gain.setTargetAtTime(0.5, this.ctx.currentTime, 0.6); this.at = this.ctx.currentTime + 0.1; clearInterval(this.timer); this.timer = window.setInterval(() => this.tick(), 250); this.setWater(this.water);
  }
  setWater(v: number) { this.water = v; if (this.noise && this.ctx) this.noise.gain.setTargetAtTime(Math.max(v, this.mua * (1 - 0.85 * this.doSau)), this.ctx.currentTime, 1); }
  /** Tiếng cửa gỗ cọt kẹt: chuỗi xung ma sát thưa dần qua bộ lọc cộng hưởng. */
  cua() {
    if (!this.on || !this.ctx) return; const c = this.ctx, sr = c.sampleRate, n = Math.floor(sr * 0.9), b = c.createBuffer(1, n, sr), d = b.getChannelData(0); let e = 0, next = 0; for (let i = 0; i < n; i++) { const u = i / n; if (i >= next) { e = 1; next = i + sr / (70 + 90 * Math.sin(u * 3.1) + Math.random() * 25); } e *= 0.985; d[i] = (Math.random() * 2 - 1) * e * Math.sin(u * Math.PI) ** 0.7; }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = 5; g.gain.value = 0.5; s.connect(f); f.connect(g); g.connect(this.out!); s.start();
  }
  private goc: NenAm | null = null; private doSau = 0; private am: NenAm | null = null; private lop = new Map<string, { g: GainNode; f: BiquadFilterNode }>(); private cho: Record<string, number> = {};
  /** Đổi nền âm theo cảnh; `null` khi rời cảnh. */
  setPlace(a: NenAm | null, time: string) { this.am = this.goc = a; this.doSau = 0; this.voice = !a || a.hang ? null : time === 'night' ? 'de' : 'chim'; this.wait = 2; this.cho = { ga: 6 + Math.random() * 20, chuong: 12 + Math.random() * 20, ech: 2, giot: 2, coi: 8 }; this.noiLop(); }
  /** Độ sâu trong hang của người đang nghe, gọi mỗi khung hình. */
  setSau(v: number) { if (!this.goc || Math.abs(v - this.doSau) < 0.02) return; this.doSau = v; this.am = vaoHang(this.goc, v); this.setWater(this.water); }
  /** Các tiếng liền mạch: nhiễu lọc theo dải riêng, mỗi lớp thở theo một nhịp khác nhau nên không nghe thấy vòng lặp. */
  private noiLop() {
    const c = this.ctx, a = this.am; if (!c || !this.out) return; if (!this.lop.size) {
      const n = c.sampleRate * 7, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      for (const [k, loai, f, Q, toc] of [['gio', 'lowpass', 320, 0.6, 0.7], ['la', 'bandpass', 3400, 0.5, 0.9], ['song', 'lowpass', 900, 0.4, 0.83], ['suoi', 'bandpass', 1500, 0.8, 1.13], ['thac', 'lowpass', 1700, 0.3, 1], ['xe', 'lowpass', 150, 0.7, 0.61], ['ve', 'bandpass', 5200, 14, 1.21]] as const) { const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; s.playbackRate.value = toc; q.type = loai; q.frequency.value = f; q.Q.value = Q; g.gain.value = 0; s.connect(q); q.connect(g); g.connect(this.out); s.start(c.currentTime, Math.random() * 6); this.lop.set(k, { g, f: q }); }
    }
    if (!a) for (const l of this.lop.values()) l.g.gain.setTargetAtTime(0, c.currentTime, 0.4);
  }
  private tho(t: number) {
    const a = this.am, c = this.ctx!; if (!a) return; const s = (w: number, p = 0) => 0.5 + 0.5 * Math.sin(t * w + p), dat = (k: string, v: number) => this.lop.get(k)?.g.gain.setTargetAtTime(v, c.currentTime, 0.25), gio = 0.35 + 0.65 * s(0.31) * s(0.127, 1) ** 0.5, im = this.mua ? 0.4 : 1;
    dat('gio', a.gio * gio * 0.5); dat('la', a.la * gio * gio * 0.06 * im); dat('song', a.song * (0.12 + 0.6 * s(0.62) ** 3) * 0.22); dat('suoi', a.suoi * (0.8 + 0.2 * s(1.7)) * 0.12); dat('thac', a.thac * 0.2); dat('xe', a.xe * (0.5 + 0.5 * s(0.21, 2)) * 0.7); dat('ve', this.mua ? 0 : a.ve * s(0.17) ** 2 * (0.7 + 0.3 * Math.sin(t * 57)) * 0.22);
    const l = this.lop.get('gio'); if (l) l.f.frequency.setTargetAtTime(180 + 420 * gio, c.currentTime, 0.4);
  }
  private keu(f: [number, number][], dai: number, vol: number, loai: OscillatorType = 'sine', tre = 0) { const c = this.ctx!, o = c.createOscillator(), g = c.createGain(), p = c.createStereoPanner(), t = c.currentTime + tre; p.pan.value = Math.random() * 1.6 - 0.8; o.type = loai; o.frequency.setValueAtTime(f[0][1], t); for (const [q, h] of f.slice(1)) o.frequency.linearRampToValueAtTime(h, t + q * dai); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dai * 0.12); g.gain.setValueAtTime(vol, t + dai * 0.7); g.gain.linearRampToValueAtTime(0, t + dai); o.connect(g); g.connect(p); p.connect(this.out!); o.start(t); o.stop(t + dai + 0.02); o.onended = () => p.disconnect(); }
  /** Chuông: các hoạ âm lệch nhau tắt dần, âm cao tắt trước. */
  private chuong(goc: number, dai: number, vol: number) { const c = this.ctx!, t = c.currentTime; for (const [m, v, d] of [[0.5, 0.5, 1], [1, 1, 0.8], [1.19, 0.5, 0.6], [1.56, 0.35, 0.4], [2, 0.4, 0.35], [2.66, 0.2, 0.2], [3.4, 0.12, 0.12]] as const) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = goc * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dai * d); o.connect(g); g.connect(this.out!); o.start(t); o.stop(t + dai * d + 0.05); o.onended = () => g.disconnect(); } }
  private thua(dt: number) {
    const a = this.am; if (!a) return; const den = (k: string, lai: number) => { this.cho[k] -= dt; if (this.cho[k] > 0) return false; this.cho[k] = lai; return true; };
    if (a.chuong && den('chuong', 55 + Math.random() * 50)) a.chuong === 'chua' ? this.chuong(118, 9, 0.09) : this.chuong(330, 5, 0.05);
    if (a.hang && den('giot', 0.8 + Math.random() * 4)) this.keu([[0, 1500 + Math.random() * 900], [1, 700]], 0.05, 0.1); if (this.mua) return;
    if (a.ga && den('ga', 24 + Math.random() * 40)) { this.keu([[0, 520], [0.2, 760], [1, 700]], 0.16, 0.012, 'sawtooth'); this.keu([[0, 640], [0.3, 900], [1, 860]], 0.2, 0.014, 'sawtooth', 0.22); this.keu([[0, 700], [0.25, 1020], [0.7, 940], [1, 560]], 0.75, 0.016, 'sawtooth', 0.48); }
    if (a.ech && den('ech', 0.5 + Math.random() * 1.6)) { const f = 170 + Math.random() * 130; for (let i = 0; i < 2 + Math.random() * 3; i++) this.keu([[0, f], [1, f * 1.25]], 0.09, 0.03 * a.ech, 'square', i * 0.17); }
    if (a.xe > 0.3 && den('coi', 14 + Math.random() * 26)) { const f = 380 + Math.random() * 90; this.keu([[0, f], [1, f]], 0.16, 0.008, 'square'); }
  }
  private voice: 'chim' | 'de' | null = null; private wait = 2; private clicks: AudioBuffer | null = null;
  /** Gọi mỗi khung hình: giữ nhịp các lớp nền và thả những tiếng thưa. */
  life(dt: number) {
    if (!this.on || !this.ctx) return; if (this.am && !this.lop.size) this.noiLop(); this.tho(this.ctx.currentTime); this.thua(dt);
    if (!this.voice || this.mua || this.doSau > 0.6 || (this.voice === 'chim' && !this.am?.chim)) return; this.wait -= dt * (this.voice === 'chim' ? this.am!.chim * 1.5 : 1); if (this.wait > 0) return;
    const c = this.ctx, bird = this.voice === 'chim', n = bird ? 2 + Math.floor(Math.random() * 4) : 5 + Math.floor(Math.random() * 6), f = bird ? 2300 + Math.random() * 1900 : 4300 + Math.random() * 500, side = Math.random() * 1.6 - 0.8, vol = (bird ? 0.05 : 0.028) * (0.5 + Math.random() * 0.5); this.wait = bird ? 3 + Math.random() * 8 : 1 + Math.random() * 2.4;
    const pan = c.createStereoPanner(); pan.pan.value = side; pan.connect(this.out!);
    for (let i = 0; i < n; i++) { const t = c.currentTime + i * (bird ? 0.11 + Math.random() * 0.06 : 0.055), o = c.createOscillator(), g = c.createGain(), d = bird ? 0.07 : 0.03; o.type = 'sine'; o.frequency.setValueAtTime(f * (bird ? 0.85 + Math.random() * 0.4 : 1), t); if (bird) o.frequency.exponentialRampToValueAtTime(f * (0.8 + Math.random() * 0.5), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + d * 0.3); g.gain.linearRampToValueAtTime(0, t + d); o.connect(g); g.connect(pan); o.start(t); o.stop(t + d + 0.02); if (i === n - 1) o.onended = () => pan.disconnect(); }
  }
  /** Một bước chân; trong nhà nghe đanh hơn ngoài trời. */
  footstep(indoor: boolean, run: boolean) {
    if (!this.on || !this.ctx) return; const c = this.ctx;
    if (!this.clicks) { const n = Math.floor(c.sampleRate * 0.09), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp((-7 * i) / n); this.clicks = b; }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.clicks; s.playbackRate.value = 0.85 + Math.random() * 0.3; f.type = 'lowpass'; f.frequency.value = indoor ? 1500 : 620; g.gain.value = (indoor ? 0.16 : 0.2) * (run ? 1.4 : 1); s.connect(f); f.connect(g); g.connect(this.out!); s.start();
  }
  private pluck(f: number) { const key = Math.round(f * 10); let b = this.cache.get(key); if (b) return b; const c = this.ctx!, sr = c.sampleRate, n = Math.floor(sr * 2.4), p = Math.round(sr / f); b = c.createBuffer(1, n, sr); const d = b.getChannelData(0), ring = Float32Array.from({ length: p }, () => Math.random() * 2 - 1); let last = 0; for (let i = 0; i < n; i++) { const j = i % p, v = ring[j]; const s = (v + ring[(j + 1) % p]) * 0.4985; ring[j] = s; last = last * 0.3 + v * 0.7; d[i] = last * Math.min(1, (n - i) / 4000); } this.cache.set(key, b); return b; }
  private tick() {
    const c = this.ctx!; const scale = [0, 2, 5, 7, 9]; // hò xự xang xê cống
    while (this.at < c.currentTime + 0.6) { const s = this.step++, m = s % 16, base = 196; const strong = m % 4 === 0; if (strong || Math.random() < 0.46) { const w = 4 + Math.round(3.5 * Math.sin(s * 0.31) + 2 * Math.sin(s * 0.13 + 1) + (Math.random() - 0.5) * 2), o = Math.floor(w / 5), n = scale[((w % 5) + 5) % 5] + 12 * o; this.note(base * 2 ** (n / 12), strong ? 0.34 : 0.2, this.at); if (Math.random() < 0.12) this.note(base * 2 ** (n / 12), 0.12, this.at + 0.09); } if (m === 0) this.note(base / 2, 0.34, this.at); this.at += 0.36; }
  }
  private note(f: number, g: number, t: number) { const c = this.ctx!, s = c.createBufferSource(), a = c.createGain(); s.buffer = this.pluck(f); a.gain.value = g; s.playbackRate.setValueAtTime(1, t); s.playbackRate.setTargetAtTime(1.012, t + 0.12, 0.05); s.playbackRate.setTargetAtTime(1, t + 0.28, 0.07); s.connect(a); a.connect(this.out!); s.start(t); }
}
