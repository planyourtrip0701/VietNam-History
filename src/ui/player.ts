import type { App } from '../app/app.ts';
import { persist, save } from '../core/store.ts';
import { el, iconButton } from './dom.ts';
import type { State, VoiceKind } from './narrator.ts';

const VOICE: Record<VoiceKind, string> = { file: 'Giọng đọc tổng hợp', browser: 'Giọng của trình duyệt', text: 'Chỉ có phụ đề' };
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** Thanh thuyết minh: phát, tạm dừng, tới lui, âm lượng, phụ đề và chỉ dẫn điểm kế tiếp. Vẫn chạy khi nhân vật đi chỗ khác. */
export function makePlayer(app: App) {
  const n = app.narrator, title = el('b', ''), time = el('small', ''), line = el('p', 'sub'), fill = el('i', ''), next = el('button', 'go-next'), vol = el('input', '');
  vol.type = 'range'; vol.min = '0'; vol.max = '1'; vol.step = '0.05'; vol.value = String(save.volume); vol.setAttribute('aria-label', 'Âm lượng thuyết minh');
  let before = save.volume || 0.9;
  const icons = (b: HTMLButtonElement, name: string, label: string) => { const q = iconButton(name, label, () => undefined); b.replaceChildren(...q.childNodes); b.title = label; b.setAttribute('aria-label', label); };
  const play = iconButton('pause', 'Tạm dừng', () => n.toggle()), mute = iconButton('speak', 'Tắt tiếng thuyết minh', () => { if (save.volume > 0) before = save.volume; setVolume(save.volume > 0 ? 0 : before); }), cc = iconButton('cc', 'Phụ đề', () => { save.subtitles = !save.subtitles; persist(); paint(); });
  const setVolume = (v: number) => { n.setVolume(v); vol.value = String(v); paint(); };
  const paint = () => { cc.setAttribute('aria-pressed', String(save.subtitles)); line.hidden = !save.subtitles; icons(mute, save.volume > 0 ? 'speak' : 'mute', save.volume > 0 ? 'Tắt tiếng thuyết minh' : 'Bật tiếng thuyết minh'); };
  vol.oninput = () => setVolume(+vol.value); next.type = 'button'; next.onclick = () => app.goNext();
  const root = el('div', 'player', el('div', 'pl-h', title, time), line, el('div', 'pl-b', fill), el('div', 'pl-c', iconButton('rew', 'Lùi 10 giây', () => n.seek(-10)), play, iconButton('fwd', 'Tới 10 giây', () => n.seek(10)), mute, vol, cc, iconButton('close', 'Dừng thuyết minh', () => n.stop())), next);
  root.setAttribute('role', 'region'); root.setAttribute('aria-label', 'Thuyết minh'); root.hidden = true; paint();
  let playing: boolean | null = null, shown = '';
  n.onChange = (s: State | null) => {
    root.hidden = !s; if (!s) return;
    title.textContent = s.title; time.textContent = `${mmss(s.at)} / ${mmss(s.total)} · ${VOICE[s.voice]}`; fill.style.width = `${(100 * s.at) / s.total}%`;
    if (s.line !== shown) { shown = s.line; line.textContent = s.line; }
    if (s.playing !== playing) { playing = s.playing; icons(play, s.playing ? 'pause' : 'play', s.playing ? 'Tạm dừng' : 'Đọc tiếp'); }
  };
  return { root, /** Cập nhật chỉ dẫn tới điểm kế tiếp. */ guide(text: string | null) { next.hidden = !text; if (text) next.textContent = text; } };
}
