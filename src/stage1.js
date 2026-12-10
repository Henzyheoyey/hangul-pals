// Stage 1 · Build a block: hear/see a sound, pair a consonant (man) with a vowel (woman)
import { h, shuffle, sleep } from './util.js';
import { person } from './characters.js';
import { CONSONANTS, VOWELS, SIMILAR, compose } from './data.js';
import { speak } from './speech.js';
import { sfx } from './sfx.js';
import { feedbackSheet, burst, speakBtn } from './ui.js';
import * as P from './progress.js';

function pickFour(answer, pool, key = 'j') {
  const out = [answer];
  const similar = shuffle((SIMILAR[answer.j] || []).map((j) => pool.find((x) => x.j === j)).filter(Boolean));
  for (const x of [...similar.slice(0, 2), ...shuffle(pool)]) {
    if (out.length >= 4) break;
    if (!out.some((o) => o[key] === x[key])) out.push(x);
  }
  return shuffle(out);
}

export function buildOptions(syl, level) {
  const cs = CONSONANTS.filter((c) => c.level <= Math.max(level, syl.c.level));
  const vs = VOWELS.filter((v) => v.level <= Math.max(level, syl.v.level));
  return { cons: pickFour(syl.c, cs), vows: pickFour(syl.v, vs) };
}

const where = (v) => (v.dir === 'v' ? 'to the RIGHT of' : 'BELOW');

function blockEl() {
  const c = h('span', { class: 'bc' }, '?');
  const v = h('span', { class: 'bv' }, '?');
  const box = h('div', { class: 'block v' }, c, v);
  return {
    el: box,
    set(cons, vow) {
      c.textContent = cons ? cons.j : '?';
      v.textContent = vow ? vow.j : '?';
      c.classList.toggle('filled', !!cons);
      v.classList.toggle('filled', !!vow);
      box.classList.toggle('h', vow?.dir === 'h');
      box.classList.toggle('v', vow?.dir !== 'h');
    },
  };
}

export async function play(ctx) {
  const listenOnly = P.settings().listenOnly;
  for (let i = 0; i < ctx.round.length; i++) {
    if (!ctx.alive()) return;
    ctx.setProgress(i);
    const syl = ctx.round[i];
    const r = await question(ctx, syl, listenOnly);
    if (!ctx.alive()) return;
    ctx.answer(syl, r.ok);
    await feedbackSheet({
      ok: r.ok,
      title: r.ok ? 'Perfect pair! 💕' : r.second ? 'Got it on try 2 👍' : "Here's the pair",
      note: r.second ? "We'll bring this one back for review." : r.note,
      content: sylCard(syl),
    });
  }
}

export function sylCard(syl) {
  return h('div', { class: 'syl-card' },
    h('div', { class: 'sc-row' },
      h('div', { class: 'sc-big ko' }, syl.ch),
      h('div', {},
        h('div', { class: 'sc-rom' }, `[${syl.rom}]`, ' ', speakBtn(syl.ch)),
        h('div', { class: 'sc-eq' },
          h('b', { class: 'c' }, syl.c.j), ` ${syl.c.rom || '(silent)'}  +  `,
          h('b', { class: 'v' }, syl.v.j), ` ${syl.v.rom}`),
      ),
    ),
    h('div', { class: 'why-box' },
      h('div', { class: 'why-title' }, `🧩 Why does ${syl.v.j} go ${syl.v.dir === 'v' ? 'right' : 'below'}?`),
      syl.v.dir === 'v'
        ? `${syl.v.j} is a tall (vertical) vowel, so it stands ${where(syl.v)} the consonant.`
        : `${syl.v.j} is a flat (horizontal) vowel, so it lies ${where(syl.v)} the consonant.`,
      syl.c.j === 'ㅇ' && h('div', { class: 'why-extra' }, 'ㅇ at the start is silent — it just holds the spot.'),
    ),
    syl.word && h('div', { class: 'syl-word' }, '📖 ', h('b', { class: 'ko' }, syl.ch), ` is also a word: “${syl.word}”`),
  );
}

function question(ctx, syl, listenOnly) {
  const { cons, vows } = buildOptions(syl, P.settings().letterLevel);
  const block = blockEl();
  const result = h('div', { class: 'zone-result ko' }, '');
  const msg = h('div', { class: 'zone-msg' }, 'Pick one consonant and one vowel');
  const zone = h('div', { class: 'zone' }, h('div', { class: 'zone-pair' }, block.el, h('span', { class: 'zone-eq' }, '='), result), msg);
  const men = cons.map((c, i) => person('man', c.j, i, { cls: 'ko' }));
  const women = vows.map((v, i) => person('woman', v.j, i, { cls: 'ko' }));

  ctx.body.replaceChildren(
    h('section', { class: 'prompt-card' },
      h('div', { class: 'mc-label' }, listenOnly ? 'Listen and build this sound' : 'Build this sound'),
      h('div', { class: 'prompt-row' },
        listenOnly ? h('div', { class: 'prompt-big' }, '👂') : h('div', { class: 'prompt-big rom' }, syl.rom),
        speakBtn(syl.ch, { label: 'Play the sound' }),
      ),
    ),
    h('div', { class: 'crowd-label verb' }, 'Consonants · 자음'),
    h('div', { class: 'crowd men' }, men),
    zone,
    h('div', { class: 'crowd women' }, women),
    h('div', { class: 'crowd-label part' }, 'Vowels · 모음'),
  );
  speak(syl.ch);

  return new Promise((resolve) => {
    let sc = -1, sv = -1, tries = 0, locked = false, note = '';
    const refresh = () => {
      men.forEach((m, i) => m.classList.toggle('sel', i === sc));
      women.forEach((w, i) => w.classList.toggle('sel', i === sv));
      block.set(cons[sc], vows[sv]);
      result.textContent = sc >= 0 && sv >= 0 ? compose(cons[sc], vows[sv]) : '';
    };
    const pick = (setter) => () => { if (locked) return; sfx.tap(); setter(); refresh(); check(); };
    men.forEach((m, i) => m.addEventListener('click', pick(() => { sc = sc === i ? -1 : i; })));
    women.forEach((w, i) => w.addEventListener('click', pick(() => { sv = sv === i ? -1 : i; })));

    async function check() {
      if (sc < 0 || sv < 0) return;
      locked = true;
      const made = compose(cons[sc], vows[sv]);
      await sleep(250);
      if (!ctx.alive()) return;

      if (made === syl.ch) {
        zone.classList.add('love');
        msg.textContent = `${syl.c.j} + ${syl.v.j} = ${syl.ch} [${syl.rom}]`;
        men[sc].classList.add('win');
        women[sv].classList.add('win');
        sfx.ok();
        burst(zone);
        speak(syl.ch);
        await sleep(1200);
        resolve({ ok: tries === 0, second: tries > 0 });
        return;
      }

      tries++;
      const madeRom = cons[sc].rom + vows[sv].rom;
      zone.classList.add('nope');
      men[sc].classList.add('shake');
      women[sv].classList.add('shake');
      msg.textContent = `That makes ${made} [${madeRom}] — listen to the difference`;
      note = `You built ${made} [${madeRom}].`;
      sfx.bad();
      speak(made);
      await sleep(1500);
      if (!ctx.alive()) return;
      zone.classList.remove('nope');
      men[sc].classList.remove('shake');
      women[sv].classList.remove('shake');

      if (tries >= 2) {
        sc = cons.indexOf(syl.c);
        sv = vows.indexOf(syl.v);
        refresh();
        zone.classList.add('reveal');
        msg.textContent = `It's ${syl.c.j} + ${syl.v.j} = ${syl.ch}`;
        men[sc].classList.add('win');
        women[sv].classList.add('win');
        speak(syl.ch);
        await sleep(1400);
        resolve({ ok: false, note });
      } else {
        sc = -1; sv = -1;
        refresh();
        msg.textContent = 'Try once more!';
        locked = false;
      }
    }
  });
}
