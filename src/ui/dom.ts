import { icon } from './icons.ts';

/** Tạo phần tử. `html` chỉ dùng cho chuỗi viết sẵn trong mã; nội dung dữ liệu đưa vào bằng `text` hoặc `el`. */
export const h = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', html = ''): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e;
};
type Child = Node | string | null | undefined | false;
/** Tạo phần tử với con là nút hoặc chữ thuần. */
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, ...kids: Child[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag); if (cls) e.className = cls; for (const k of kids) if (k) e.append(k); return e;
}
export const ico = (name: string) => { const t = document.createElement('template'); t.innerHTML = icon(name); return t.content.firstChild as SVGElement; };
export function button(cls: string, label: string, onClick: () => void, iconName = ''): HTMLButtonElement {
  const b = el('button', cls, iconName ? ico(iconName) : null, el('span', '', label)); b.type = 'button'; b.onclick = onClick; return b;
}
export function link(href: string, text: string, cls = ''): HTMLAnchorElement {
  const a = el('a', cls, text); a.href = href; if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } return a;
}
export function iconButton(name: string, label: string, onClick: (b: HTMLButtonElement) => void, id = ''): HTMLButtonElement {
  const b = el('button', 'ib', ico(name)); b.type = 'button'; b.title = label; b.setAttribute('aria-label', label); if (id) b.id = id; b.onclick = () => onClick(b); return b;
}
export const root = () => document.getElementById('ui')!;

const FOCUS = 'a[href], button:not([disabled]), input, select, [tabindex="0"]';
export interface Dialog { body: HTMLElement; close: () => void }
/** Hộp thoại: đóng bằng nút, bấm ra ngoài hoặc Esc; giữ tiêu điểm bên trong và trả lại chỗ cũ khi đóng. */
export function dialog(title: string, onClose?: () => void, wide = true): Dialog {
  const back = document.activeElement as HTMLElement | null, d = el('div', 'dlg'), body = el('div', wide ? '' : 'narrow'), t = el('h2', '', title), x = el('button', 'x', ico('close'));
  d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', title); x.setAttribute('aria-label', 'Đóng'); x.type = 'button';
  let open = true; const close = () => { if (!open) return; open = false; d.remove(); onClose?.(); back?.focus?.(); };
  x.onclick = close; d.onclick = (e) => { if (e.target === d) close(); };
  d.addEventListener('dlg-close', close);
  d.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return; const l = [...d.querySelectorAll<HTMLElement>(FOCUS)].filter((q) => q.offsetParent); if (!l.length) return;
    const a = l[0], z = l[l.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });
  body.append(x, t); d.append(body); root().append(d); x.focus();
  return { body, close };
}
/** Đóng hộp thoại trên cùng, trả về false nếu không có. */
export function closeTopDialog(): boolean {
  const l = document.querySelectorAll('.dlg'), d = l[l.length - 1]; if (!d) return false;
  d.dispatchEvent(new Event('dlg-close')); return true;
}
export const hasDialog = () => !!document.querySelector('.dlg');

let hide = 0;
export function toast(text: string, ms = 3400) {
  document.querySelector('.toast')?.remove(); clearTimeout(hide);
  const e = el('div', 'toast', text); e.setAttribute('role', 'status'); root().append(e); hide = window.setTimeout(() => e.remove(), ms);
}
/** Trạng thái rỗng hoặc lỗi: nói chuyện gì xảy ra và cho một lối đi tiếp. */
export function notice(title: string, text: string, action?: HTMLElement): HTMLElement { return el('div', 'notice', el('h3', '', title), el('p', '', text), action); }
