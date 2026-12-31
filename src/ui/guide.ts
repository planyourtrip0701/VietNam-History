import type { App } from '../app/app.ts';
import { bearing } from '../core/direction.ts';
import { EVENTS, eventById } from '../data/knowledge/events.ts';
import { quizzesOf } from '../data/knowledge/quizzes.ts';
import { save } from '../core/store.ts';
import { to } from '../app/routes.ts';
import { button, dialog, el, link } from './dom.ts';

/** Trò chuyện với người dẫn đường. Lời kể lấy từ dữ liệu địa điểm, không đóng vai nhân vật lịch sử nào. */
export function openGuide(app: App) {
  const s = app.site!, w = app.world!, { body, close } = dialog('Người dẫn đường', undefined, false), say = el('p', 'speech', `Chào bạn, đây là ${s.name}. Bạn muốn làm gì trước?`), acts = el('div', 'choices'), act = (label: string, icon: string, go: () => void) => acts.append(button('all', label, go, icon));
  const quiz = quizzesOf(s.id, (e) => eventById(e)?.sites ?? []).find((q) => save.quiz[q.id] !== true), events = EVENTS.filter((e) => e.sites.includes(s.id));
  act('Kể cho tôi nghe về nơi này', 'speak', () => { close(); app.narrateIntro(); });
  act('Dẫn tôi đi tham quan', 'walk', () => { close(); app.startAuto(); });
  act('Điểm nào gần nhất?', 'pin', () => {
    const q = app.nextSpot(); if (!q) { say.textContent = 'Bạn đã ghé hết các điểm ở đây rồi. Hãy thử một nơi khác trên bản đồ nhé.'; return; }
    const dx = q.x - w.body.x, dz = q.z - w.body.z; say.textContent = `Gần nhất là ${q.name}, cách đây khoảng ${Math.round(Math.hypot(dx, dz))} mét, ở ${bearing(dx, dz, w.yaw)}. Tìm hoa sen phát sáng là thấy.`;
  });
  if (app.history) act('Nơi này có những mốc lịch sử nào?', 'history', () => { close(); app.openTimeline(); });
  if (quiz) act('Đố tôi một câu', 'quiz', () => { close(); app.openQuiz(quiz.id); });
  if (events.length) act('Sự kiện nào gắn với nơi này?', 'book', () => { say.replaceChildren('Nơi này gắn với: ', ...events.flatMap((e, i) => [i ? '; ' : '', link(to.page('su-kien', e.id), `${e.name} (${e.date})`)]), '.'); });
  body.append(say, acts, el('p', 'src', 'Người dẫn đường là nhân vật minh hoạ, không phải người có thật.'));
}
