// shared UI pieces
import { h } from './util.js';
import { speak } from './speech.js';
import { splitSyllable, newLetters } from './data.js';
import * as P from './progress.js';

export function speakBtn(text, { label = 'Listen', lang = 'ko-KR' } = {}) {
  return h('button', {
    class: 'speak-btn', type: 'button', 'aria-label': label, title: label,
    onclick: (e) => { e.stopPropagation(); speak(text, { force: true, lang }); },
  }, '🔊');
}

// word card: emoji · 한글 · romanization · English
// 나무 → [나 ㄴ+ㅏ na] [무 ㅁ+ㅜ mu] — the same blocks you build in Stage 1
export function blockBreakdown(ko, known = P.settings().letterLevel) {
  const fresh = new Set(newLetters(ko, known).map((x) => x.j));
  return h('div', { class: 'wc-blocks' }, [...ko].map((ch) => {
    const s = splitSyllable(ch);
    if (!s) return null;
    const jamo = [['c', s.c], ['v', s.v], ['f', s.f]].filter(([, p]) => p)
      .map(([k, p]) => h('b', { class: `${k}${fresh.has(p.j) ? ' new' : ''}` }, p.j));
    const parts = jamo.flatMap((el, i) => (i ? ['+', el] : [el]));
    return h('button', { class: 'wb', type: 'button', onclick: () => speak(ch, { force: true }) },
      h('span', { class: 'wb-ch ko' }, ch), h('span', { class: 'wb-jamo ko' }, parts), h('small', {}, s.rom));
  }));
}

export function newLettersNote(ko, known = P.settings().letterLevel) {
  const list = newLetters(ko, known);
  if (!list.length) return null;
  return h('div', { class: 'wc-new' },
    h('div', { class: 'wc-new-title' }, '✨ New letter' + (list.length > 1 ? 's' : '')),
    list.map((x) => h('div', {}, h('b', { class: 'ko' }, x.j), ' ', x.tip)));
}

export function wordCard(w, { extra, example, blocks = true } = {}) {
  return h('div', { class: 'word-card' },
    h('div', { class: 'wc-emoji' }, w.emoji),
    h('div', { class: 'wc-main' },
      h('div', { class: 'wc-top' }, h('span', { class: 'wc-ko' }, w.ko), speakBtn(w.ko), extra || null),
      h('div', { class: 'wc-rom' }, `[${w.rom}]`),
      h('div', { class: 'wc-en' }, w.en),
      blocks && blockBreakdown(w.ko),
      blocks && newLettersNote(w.ko),
      example && h('div', { class: 'wc-ex' },
        h('div', { class: 'wc-ex-row' }, h('span', { class: 'ko' }, example.ko), speakBtn(example.ko)),
        h('div', { class: 'wc-ex-en' }, example.en)),
    ),
  );
}

export function feedbackSheet({ ok, title, note, content, nextLabel = 'Next →' }) {
  return new Promise((resolve) => {
    const btn = h('button', { class: 'btn primary big', type: 'button', onclick: () => close() }, nextLabel);
    const sheet = h('div', { class: `sheet ${ok ? 'ok' : 'bad'}`, role: 'dialog', 'aria-live': 'polite' },
      h('div', { class: 'sheet-title' }, title || (ok ? 'Correct! 🎉' : 'Not quite 😢')),
      note && h('p', { class: 'sheet-note' }, note),
      content,
      btn,
    );
    const wrap = h('div', { class: 'sheet-wrap' }, sheet);
    document.body.append(wrap);
    requestAnimationFrame(() => wrap.classList.add('show'));
    const onKey = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); close(); } };
    const t = setTimeout(() => { document.addEventListener('keydown', onKey); btn.focus({ preventScroll: true }); }, 350);
    let closed = false;
    function close() {
      if (closed) return;
      closed = true;
      clearTimeout(t);
      document.removeEventListener('keydown', onKey);
      wrap.classList.remove('show');
      setTimeout(() => wrap.remove(), 220);
      resolve();
    }
  });
}

export function modal(content, { onClose } = {}) {
  const box = h('div', { class: 'modal', role: 'dialog' }, content);
  const wrap = h('div', { class: 'modal-wrap', onclick: (e) => { if (e.target === wrap) close(); } }, box);
  document.body.append(wrap);
  requestAnimationFrame(() => wrap.classList.add('show'));
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  let closed = false;
  function close() {
    if (closed) return;
    closed = true;
    document.removeEventListener('keydown', onKey);
    wrap.classList.remove('show');
    setTimeout(() => wrap.remove(), 200);
    onClose?.();
  }
  return close;
}

export function confirmDialog(message, { yes = 'Yes', no = 'No' } = {}) {
  return new Promise((resolve) => {
    let answer = false;
    const close = modal(h('div', { class: 'confirm' },
      h('p', {}, message),
      h('div', { class: 'btn-row' },
        h('button', { class: 'btn ghost', type: 'button', onclick: () => close() }, no),
        h('button', { class: 'btn primary', type: 'button', onclick: () => { answer = true; close(); } }, yes),
      ),
    ), { onClose: () => resolve(answer) });
  });
}

export function toast(message, ms = 2600) {
  const el = h('div', { class: 'toast' }, message);
  document.body.append(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, ms);
}

export function burst(anchor, icons = ['💕', '💖', '💗', '✨'], n = 9) {
  const r = anchor.getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const x = r.left + r.width / 2 + (Math.random() - 0.5) * r.width * 0.6;
    const y = r.top + r.height / 2;
    const s = h('span', {
      class: 'burst',
      style: `left:${x}px;top:${y}px;--dx:${((Math.random() - 0.5) * 120).toFixed(0)}px;--rot:${((Math.random() - 0.5) * 60).toFixed(0)}deg;animation-delay:${i * 45}ms`,
    }, icons[i % icons.length]);
    document.body.append(s);
    setTimeout(() => s.remove(), 1700);
  }
}
