import { readingTime, sentences, speakable } from '../core/speech.ts';
import { persist, save } from '../core/store.ts';
import { DATA } from '../app/packs.ts';

/** Mốc thời gian của một tệp lời đọc: mỗi đoạn là [bắt đầu, độ dài từng câu…] tính bằng giây. */
type Cues = Record<string, number[][]>;
export type VoiceKind = 'file' | 'browser' | 'text';
export interface State { title: string; line: string; at: number; total: number; playing: boolean; voice: VoiceKind }

/**
 * Đọc thuyết minh kèm phụ đề. Ưu tiên tệp lời đọc dựng sẵn; không có thì dùng giọng Việt của trình duyệt; không có nữa thì chỉ chạy phụ đề.
 * Tiếp tục đọc khi người chơi đi chỗ khác.
 */
export class Narrator {
  onChange: (s: State | null) => void = () => undefined;
  onEnd: () => void = () => undefined;
  private audio = new Audio();
  private cues: Promise<Cues> | null = null;
  private files = new Map<string, Promise<string>>();
  private title = ''; private lines: string[] = []; private starts: number[] = []; private total = 0;
  private voice: VoiceKind = 'text'; private from = 0; private clock = 0; private last = 0; private playing = false; private spoken = -1; private run = 0; private job = 0;

  constructor() { this.audio.preload = 'auto'; this.audio.volume = save.volume; }
  get active() { return this.lines.length > 0; }

  private file(key: string) {
    let f = this.files.get(key);
    if (!f) {
      f = fetch(`${DATA}loi/${key}.mp3`).then(async (r) => { if (!r.ok) throw new Error(String(r.status)); return URL.createObjectURL(await r.blob()); });
      f.catch(() => this.files.delete(key)); this.files.set(key, f);
      if (this.files.size > 4) { const [k, old] = this.files.entries().next().value!; this.files.delete(k); void old.then((u) => { if (this.audio.src !== u) URL.revokeObjectURL(u); }, () => undefined); }
    }
    return f;
  }
  /** Tệp `key`, đoạn thứ `part`; `text` là lời gốc, phải giống lúc dựng lời đọc thì mốc câu mới khớp. */
  async play(key: string, part: number, title: string, text: string) {
    const job = ++this.job; this.halt(); this.title = title; this.lines = sentences(text); this.clock = 0; this.spoken = -1;
    this.cues ??= fetch(`${DATA}loi/index.json`).then((r) => (r.ok ? (r.json() as Promise<{ cues: Cues }>) : null)).then((j) => j?.cues ?? {}).catch(() => ({}));
    const cue = (await this.cues)[key]?.[part];
    if (cue && cue.length === this.lines.length + 1) {
      try {
        const url = await this.file(key); if (job !== this.job) return;
        if (this.audio.src !== url) this.audio.src = url;
        this.setLines(cue.slice(1)); this.from = cue[0]; this.voice = 'file'; this.start(); return;
      } catch { /* không tải được tệp: dùng cách dự phòng */ }
    }
    if (job !== this.job) return;
    this.voice = this.viVoice() ? 'browser' : 'text'; this.setLines(this.lines.map(readingTime)); this.start();
  }
  private setLines(len: number[]) { let t = 0; this.starts = len.map((d) => { const s = t; t += d; return s; }); this.total = t; }
  private viVoice() { return 'speechSynthesis' in window ? speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith('vi')) : undefined; }
  private start() {
    this.playing = true; this.last = performance.now();
    if (this.voice === 'file') { this.audio.currentTime = this.from + this.clock; this.audio.volume = save.volume; this.audio.play().catch(() => { this.playing = false; this.emit(); }); }
    cancelAnimationFrame(this.run); const loop = () => { this.tick(); if (this.playing) this.run = requestAnimationFrame(loop); }; loop();
  }
  private tick() {
    const now = performance.now();
    if (this.voice === 'file') { if (!this.audio.paused) this.clock = Math.max(0, this.audio.currentTime - this.from); }
    else if (this.voice === 'text' || !speechSynthesis.speaking) this.clock += (now - this.last) / 1000;
    this.last = now;
    if (this.voice === 'browser') this.speakLine();
    if (this.clock >= this.total - 0.02 || (this.voice === 'file' && this.audio.ended)) { this.stop(); this.onEnd(); return; }
    this.emit();
  }
  /** Giọng trình duyệt đọc từng câu; câu sau bắt đầu khi câu trước dứt. */
  private speakLine() {
    const i = this.index(); if (i === this.spoken) return; this.spoken = i;
    const u = new SpeechSynthesisUtterance(speakable(this.lines[i])), v = this.viVoice(); if (v) { u.voice = v; u.lang = v.lang; } u.volume = save.volume;
    const job = this.job; u.onend = () => { if (job === this.job && this.playing) this.clock = i + 1 < this.starts.length ? this.starts[i + 1] : this.total; };
    speechSynthesis.speak(u);
  }
  private index() { let i = 0; while (i + 1 < this.starts.length && this.starts[i + 1] <= this.clock + 0.01) i++; return i; }
  private emit() { this.onChange({ title: this.title, line: this.lines[this.index()] ?? '', at: this.clock, total: this.total, playing: this.playing, voice: this.voice }); }
  private halt() { this.playing = false; cancelAnimationFrame(this.run); this.audio.pause(); try { speechSynthesis?.cancel(); } catch { /* trình duyệt không hỗ trợ */ } }

  toggle() { if (!this.active) return; if (this.playing) { this.halt(); this.spoken = -1; this.emit(); } else this.start(); }
  /** Tới hoặc lui một số giây trong đoạn đang đọc. */
  seek(d: number) {
    if (!this.active) return; const on = this.playing; this.halt(); this.spoken = -1; this.clock = Math.max(0, Math.min(this.total - 0.3, this.clock + d));
    if (this.voice === 'browser') this.clock = this.starts[this.index()];
    if (on) this.start(); else this.emit();
  }
  setVolume(v: number) { save.volume = v; persist(); this.audio.volume = v; }
  stop() { this.job++; this.halt(); this.lines = []; this.starts = []; this.onChange(null); }
}
