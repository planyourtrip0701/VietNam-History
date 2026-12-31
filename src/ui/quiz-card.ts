import { grade, scramble, shuffle, type Answer } from '../core/quiz.ts';
import { persist, save } from '../core/store.ts';
import { quizById } from '../data/knowledge/quizzes.ts';
import { QUIZ_LABEL, type Quiz } from '../data/knowledge/schema.ts';
import { byId } from '../data/sites/index.ts';
import { eventById } from '../data/knowledge/events.ts';
import { figureById } from '../data/knowledge/figures.ts';
import { artifactById } from '../data/knowledge/artifacts.ts';
import { to } from '../app/routes.ts';
import { button, dialog, el, ico, link } from './dom.ts';
import { shot } from './site-card.ts';

/** Nơi đọc thêm về câu trả lời. */
export function refLink(ref: string): HTMLElement | null {
  const [kind, id] = ref.split('/');
  if (kind === 'site') { const s = byId(id); return s ? link(to.site(id), `Tới ${s.name}`) : null; }
  if (kind === 'event') { const e = eventById(id); return e ? link(to.page('su-kien', id), `Đọc về ${e.name}`) : null; }
  if (kind === 'figure') { const f = figureById(id); return f ? link(to.page('nhan-vat', id), `Đọc về ${f.name}`) : null; }
  const a = artifactById(id); return a ? link(to.page('hien-vat', id), `Xem ${a.name}`) : null;
}

/** Một câu đố: trả lời, chấm, giải thích và làm lại. */
export function quizCard(q: Quiz, onNext?: () => void): HTMLElement {
  const root = el('div', 'quiz'), area = el('div', 'q-area'), foot = el('div', 'q-foot');
  const finish = (a: Answer) => {
    const ok = grade(q, a); save.quiz[q.id] = ok || save.quiz[q.id] === true; persist(); area.classList.add('done');
    for (const b of area.querySelectorAll<HTMLButtonElement | HTMLSelectElement>('button, select')) b.disabled = true;
    const more = refLink(q.ref); foot.replaceChildren(el('p', ok ? 'res ok' : 'res no', ico(ok ? 'check' : 'close'), ok ? 'Đúng rồi' : 'Chưa đúng'), el('p', '', q.explain), el('div', 'acts', !ok && button('all', 'Làm lại', draw), onNext && button('all hot', 'Câu tiếp theo', onNext, 'next'), more)); foot.setAttribute('role', 'status');
  };
  const choices = (labels: string[], right: (i: number) => boolean, value: (i: number) => Answer) => {
    for (const { t, i } of shuffle(labels.map((t, i) => ({ t, i })), q.id)) { const b = button('opt', t, () => { b.classList.add('pick'); for (const x of area.querySelectorAll<HTMLElement>('.opt')) if (right(+x.dataset.i!)) x.classList.add('right'); finish(value(i)); }); b.dataset.i = String(i); area.append(b); }
  };
  const draw = () => {
    area.className = 'q-area'; area.replaceChildren(); foot.replaceChildren();
    if (q.kind === 'choice' || q.kind === 'architecture') choices(q.options, (i) => i === q.answer, (i) => i);
    else if (q.kind === 'truefalse') { for (const [t, v] of [['Đúng', true], ['Sai', false]] as const) { const b = button('opt', t, () => { b.classList.add('pick'); finish(v); }); area.append(b); } }
    else if (q.kind === 'landmark') { area.append(shot(q.site, 'địa danh cần đoán')); choices(q.options.map((x) => byId(x)!.name), (i) => q.options[i] === q.site, (i) => i); }
    else if (q.kind === 'order') order(scramble(q.items, q.id)); else match();
  };
  const order = (list: string[]) => {
    const paint = (focus = -1) => {
      area.replaceChildren(el('p', 'hint', 'Dùng mũi tên để đưa mục lên hoặc xuống.'), ...list.map((t, i) => { const mv = (d: number) => { const b = button('mv', d < 0 ? `Đưa ${t} lên` : `Đưa ${t} xuống`, () => { [list[i], list[i + d]] = [list[i + d], list[i]]; paint(i + d); }, d < 0 ? 'up' : 'down'); b.disabled = i + d < 0 || i + d >= list.length; return b; }; return el('div', 'ord', el('b', '', String(i + 1)), el('span', '', t), mv(-1), mv(1)); }), button('all hot', 'Kiểm tra', () => finish(list)));
      if (focus >= 0) area.querySelectorAll<HTMLElement>('.ord')[focus]?.querySelector<HTMLElement>('button:not([disabled])')?.focus();
    }; paint();
  };
  const match = () => {
    if (q.kind !== 'match') return; const right = scramble(q.pairs.map((p) => p[1]), q.id), picks = q.pairs.map(([l]) => { const s = el('select', ''); s.setAttribute('aria-label', `Ghép với ${l}`); s.append(new Option('Chọn…', ''), ...right.map((r) => new Option(r, r))); s.onchange = () => { check.disabled = picks.some((x) => !x.value); }; return s; });
    const check = button('all hot', 'Kiểm tra', () => finish(Object.fromEntries(q.pairs.map(([l], i) => [l, picks[i].value])))); check.disabled = true;
    area.append(...q.pairs.map(([l], i) => el('label', 'pair', el('b', '', l), picks[i])), check);
  };
  draw(); root.append(el('p', 'kind', QUIZ_LABEL[q.kind]), el('h3', '', q.q), area, foot); return root;
}
export function openQuizDialog(id: string) { const q = quizById(id); if (!q) return; const { body } = dialog('Câu đố', undefined, false); body.append(quizCard(q)); }
