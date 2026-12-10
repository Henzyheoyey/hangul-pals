// Stage 2 · Picture pick: see a picture, choose the Korean word
import { h, shuffle, sleep } from './util.js';
import { speak } from './speech.js';
import { sfx } from './sfx.js';
import { feedbackSheet, wordCard } from './ui.js';
import { patternsFor } from './data.js';
import * as P from './progress.js';

export function buildChoices(w, all) {
  const out = [w];
  const ok = (x) => x.ko !== w.ko && !out.some((o) => o.ko === x.ko);
  for (const x of [...shuffle(all.filter((x) => x.topic === w.topic)).slice(0, 2), ...shuffle(all)]) {
    if (out.length >= 4) break;
    if (ok(x)) out.push(x);
  }
  return shuffle(out);
}

export const exampleOf = (w) => {
  const p = patternsFor(w)[0];
  return { ko: p.ko(w), en: p.en(w) };
};

export async function play(ctx) {
  for (let i = 0; i < ctx.round.length; i++) {
    if (!ctx.alive()) return;
    ctx.setProgress(i);
    const w = ctx.round[i];
    const r = await question(ctx, w);
    if (!ctx.alive()) return;
    ctx.answer(w, r.ok);
    await feedbackSheet({
      ok: r.ok,
      title: r.ok ? 'Correct! 🎉' : "Not quite — here's the word",
      note: r.ok ? null : `${r.picked.ko} [${r.picked.rom}] means “${r.picked.en}” ${r.picked.emoji}`,
      content: wordCard(w, { example: exampleOf(w) }),
    });
  }
}

function question(ctx, w) {
  const choices = buildChoices(w, ctx.all);
  let showRom = P.settings().showRom;
  const roms = [];
  const btns = choices.map((c, i) => {
    const rom = h('span', { class: 'choice-rom' }, c.rom);
    roms.push(rom);
    return h('button', { class: 'choice pic', type: 'button' },
      h('span', { class: 'choice-num' }, String(i + 1)),
      h('span', { class: 'choice-text ko' }, c.ko),
      rom,
    );
  });
  const syncRom = () => roms.forEach((r) => r.classList.toggle('show', showRom));
  syncRom();
  const romBtn = h('button', { class: 'chip', type: 'button' }, showRom ? 'Hide sounds' : '🔤 Show sounds');
  romBtn.addEventListener('click', () => {
    showRom = !showRom;
    P.setSetting('showRom', showRom);
    romBtn.textContent = showRom ? 'Hide sounds' : '🔤 Show sounds';
    syncRom();
  });

  ctx.body.replaceChildren(
    h('section', { class: 'picture-card' },
      h('div', { class: 'mc-label' }, 'What is this in Korean?'),
      h('div', { class: 'picture' }, w.emoji),
      h('div', { class: 'hint-row center' }, romBtn),
    ),
    h('div', { class: 'choices' }, btns),
    h('p', { class: 'kbd-hint' }, 'Tip: press 1–4 on your keyboard'),
  );

  return new Promise((resolve) => {
    let locked = false;
    const pick = async (i) => {
      if (locked || !ctx.alive()) return;
      locked = true;
      document.removeEventListener('keydown', onKey);
      const picked = choices[i];
      const ok = picked === w;
      btns.forEach((b, j) => {
        b.disabled = true;
        roms[j].classList.add('show');
        if (choices[j] === w) b.classList.add('right');
        else if (j === i) b.classList.add('wrong');
        else b.classList.add('dim');
      });
      if (ok) sfx.ok(); else sfx.bad();
      speak(w.ko);
      await sleep(ok ? 1000 : 1600);
      resolve({ ok, picked });
    };
    const onKey = (e) => { const n = Number(e.key); if (n >= 1 && n <= btns.length) pick(n - 1); };
    document.addEventListener('keydown', onKey);
    ctx.onCleanup(() => document.removeEventListener('keydown', onKey));
    btns.forEach((b, i) => b.addEventListener('click', () => pick(i)));
  });
}
