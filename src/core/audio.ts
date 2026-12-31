/** Nhạc nền tự sinh: tiếng gảy kiểu đàn tranh (Karplus-Strong) trên thang ngũ cung, kèm tiếng nước/gió. */
export class Music {
  private ctx: AudioContext | null = null; private out: GainNode | null = null; private timer = 0; private cache = new Map<number, AudioBuffer>(); private step = 0; private at = 0; on = false; water = 0; /** Tiếng mưa rơi. */ mua = 0; private noise: GainNode | null = null;
  toggle(on: boolean) {
    this.on = on;
    if (!on) { clearInterval(this.timer); this.out?.gain.setTargetAtTime(0, this.ctx!.currentTime, 0.3); return; }
    if (!this.ctx) { const A = window.AudioContext; if (!A) return; this.ctx = new A(); this.out = this.ctx.createGain(); this.out.gain.value = 0; const d = this.ctx.createDelay(1), f = this.ctx.createGain(); d.delayTime.value = 0.34; f.gain.value = 0.32; this.out.connect(this.ctx.destination); this.out.connect(d); d.connect(f); f.connect(d); f.connect(this.ctx.destination); const n = this.ctx.createBufferSource(), b = this.ctx.createBuffer(1, this.ctx.sampleRate * 4, this.ctx.sampleRate), c = b.getChannelData(0); let q = 0; for (let i = 0; i < c.length; i++) { q = q * 0.97 + (Math.random() * 2 - 1) * 0.03; c[i] = q * 2.2; } n.buffer = b; n.loop = true; this.noise = this.ctx.createGain(); this.noise.gain.value = 0; n.connect(this.noise); this.noise.connect(this.out); n.start(); }
    void this.ctx.resume(); this.out!.gain.setTargetAtTime(0.5, this.ctx.currentTime, 0.6); this.at = this.ctx.currentTime + 0.1; clearInterval(this.timer); this.timer = window.setInterval(() => this.tick(), 250); this.setWater(this.water);
  }
  setWater(v: number) { this.water = v; if (this.noise && this.ctx) this.noise.gain.setTargetAtTime(Math.max(v, this.mua), this.ctx.currentTime, 1); }
  /** Tiếng cửa gỗ cọt kẹt: chuỗi xung ma sát thưa dần qua bộ lọc cộng hưởng. */
  cua() {
    if (!this.on || !this.ctx) return; const c = this.ctx, sr = c.sampleRate, n = Math.floor(sr * 0.9), b = c.createBuffer(1, n, sr), d = b.getChannelData(0); let e = 0, next = 0; for (let i = 0; i < n; i++) { const u = i / n; if (i >= next) { e = 1; next = i + sr / (70 + 90 * Math.sin(u * 3.1) + Math.random() * 25); } e *= 0.985; d[i] = (Math.random() * 2 - 1) * e * Math.sin(u * Math.PI) ** 0.7; }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = 5; g.gain.value = 0.5; s.connect(f); f.connect(g); g.connect(this.out!); s.start();
  }
  private pluck(f: number) { const key = Math.round(f * 10); let b = this.cache.get(key); if (b) return b; const c = this.ctx!, sr = c.sampleRate, n = Math.floor(sr * 2.4), p = Math.round(sr / f); b = c.createBuffer(1, n, sr); const d = b.getChannelData(0), ring = Float32Array.from({ length: p }, () => Math.random() * 2 - 1); let last = 0; for (let i = 0; i < n; i++) { const j = i % p, v = ring[j]; const s = (v + ring[(j + 1) % p]) * 0.4985; ring[j] = s; last = last * 0.3 + v * 0.7; d[i] = last * Math.min(1, (n - i) / 4000); } this.cache.set(key, b); return b; }
  private tick() {
    const c = this.ctx!; const scale = [0, 2, 5, 7, 9]; // hò xự xang xê cống
    while (this.at < c.currentTime + 0.6) { const s = this.step++, m = s % 16, base = 196; const strong = m % 4 === 0; if (strong || Math.random() < 0.46) { const w = 4 + Math.round(3.5 * Math.sin(s * 0.31) + 2 * Math.sin(s * 0.13 + 1) + (Math.random() - 0.5) * 2), o = Math.floor(w / 5), n = scale[((w % 5) + 5) % 5] + 12 * o; this.note(base * 2 ** (n / 12), strong ? 0.34 : 0.2, this.at); if (Math.random() < 0.12) this.note(base * 2 ** (n / 12), 0.12, this.at + 0.09); } if (m === 0) this.note(base / 2, 0.34, this.at); this.at += 0.36; }
  }
  private note(f: number, g: number, t: number) { const c = this.ctx!, s = c.createBufferSource(), a = c.createGain(); s.buffer = this.pluck(f); a.gain.value = g; s.playbackRate.setValueAtTime(1, t); s.playbackRate.setTargetAtTime(1.012, t + 0.12, 0.05); s.playbackRate.setTargetAtTime(1, t + 0.28, 0.07); s.connect(a); a.connect(this.out!); s.start(t); }
}
