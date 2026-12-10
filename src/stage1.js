// Stage 1 · Build a block: hear/see a sound, pair a consonant (man) with a vowel (woman),
// and for 3-letter blocks add a final consonant (받침, kid at the bottom)
import { h, shuffle, sleep } from './util.js';
import { person } from './characters.js';
import { CONSONANTS, VOWELS, FINALS, SIMILAR, FINAL_SIMILAR, compose, romOf } from './data.js';
import { speak } from './speech.js';
import { sfx } from './sfx.js';
import { feedbackSheet, burst, speakBtn } from './ui.js';
import * as P from './progress.js';

function pickFour(answer, pool, similarMap = SIMILAR, key = 'j') {
  const out = [answer];
  const similar = shuffle((similarMap[answer.j] || []).map((j) => pool.find((x) => x.j === j)).filter(Boolean));
  for (const x of [...similar.slice(0, 2), ...shuffle(pool)]) {
    if (out.length >= 4) break;
    if (!out.some((o) => o[key] === x[key])) out.push(x);
  }
  return shuffle(out);
}

export function buildOptions(syl, level) {
  const cs = CONSONANTS.filter((c) => c.level <= Math.max(level, syl.c.level));
  const vs = VOWELS.filter((v) => v.level <= Math.max(level, syl.v.level));
  return { cons: pickFour(syl.c, cs), vows: pickFour(syl.v, vs), fins: syl.f ? pickFour(syl.f, FINALS, FINAL_SIMILAR) : [] };
}

const where = (v) => (v.dir === 'v' ? 'to the RIGHT of' : 'BELOW');

function blockEl(withFinal) {
  const c = h('span', { class: 'bc' }, '?');
  const v = h('span', { class: 'bv' }, '?');
  const f = h('span', { class: 'bf' }, '?');
  const box = h('div', { class: `block v${withFinal ? ' cvc' : ''}` }, c, v, withFinal && f);
  return {
    el: box,
    set(cons, vow, fin) {
      c.textContent = cons ? cons.j : '?';
      v.textContent = vow ? vow.j : '?';
      f.textContent = fin ? fin.j : '?';
      c.classList.toggle('filled', !!cons);
      v.classList.toggle('filled', !!vow);
      f.classList.toggle('filled', !!fin);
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
          h('b', { class: 'v' }, syl.v.j), ` ${syl.v.rom}`,
          syl.f && '  +  ', syl.f && h('b', { class: 'f' }, syl.f.j), syl.f && ` ${syl.f.rom}`),
      ),
    ),
    h('div', { class: 'why-box' },
      h('div', { class: 'why-title' }, syl.f ? '🧩 Why is the block shaped like this?' : `🧩 Why does ${syl.v.j} go ${syl.v.dir === 'v' ? 'right' : 'below'}?`),
      syl.v.dir === 'v'
        ? `${syl.v.j} is a tall (vertical) vowel, so it stands ${where(syl.v)} the consonant.`
        : `${syl.v.j} is a flat (horizontal) vowel, so it lies ${where(syl.v)} the consonant.`,
      syl.f && h('div', {}, `The final consonant ${syl.f.j} (받침 batchim) always sits at the BOTTOM of the block.`),
      syl.c.j === 'ㅇ' && h('div', { class: 'why-extra' }, 'ㅇ at the start is silent — it just holds the spot.'),
      syl.f?.j === 'ㅇ' && h('div', { class: 'why-extra' }, 'But ㅇ at the bottom is NOT silent — it says “ng” (like sing).'),
      syl.f?.j === 'ㄹ' && h('div', { class: 'why-extra' }, 'ㄹ is “r” at the start, but “l” at the bottom.'),
      syl.f && ['ㄱ', 'ㅂ'].includes(syl.f.j) && h('div', { class: 'why-extra' }, `${syl.f.j} at the bottom is cut short: “${syl.f.rom}” with no puff of air.`),
    ),
    syl.word && h('div', { class: 'syl-word' }, '📖 ', h('b', { class: 'ko' }, syl.ch), ` is also a word: “${syl.word}”`),
  );
}

function question(ctx, syl, listenOnly) {
  const { cons, vows, fins } = buildOptions(syl, P.settings().letterLevel);
  const needF = !!syl.f;
  const block = blockEl(needF);
  const result = h('div', { class: 'zone-result ko' }, '');
  const hint = needF ? 'Pick a consonant, a vowel and a final consonant' : 'Pick one consonant and one vowel';
  const msg = h('div', { class: 'zone-msg' }, hint);
  const zone = h('div', { class: 'zone' }, h('div', { class: 'zone-pair' }, block.el, h('span', { class: 'zone-eq' }, '='), result), msg);
  const men = cons.map((c, i) => person('man', c.j, i, { cls: 'ko' }));
  const women = vows.map((v, i) => person('woman', v.j, i, { cls: 'ko' }));
  const kids = fins.map((f, i) => {
    const el = person('man', f.j, i + 4, { cls: 'ko' });
    el.classList.add('final');
    return el;
  });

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
    needF && h('div', { class: 'crowd finals' }, kids),
    needF && h('div', { class: 'crowd-label fin' }, 'Final consonants · 받침 (bottom)'),
  );
  ctx.body.classList.toggle('cvc', needF);
  speak(syl.ch);

  return new Promise((resolve) => {
    let sc = -1, sv = -1, sf = -1, tries = 0, locked = false, note = '';
    const complete = () => sc >= 0 && sv >= 0 && (!needF || sf >= 0);
    const made = () => compose(cons[sc], vows[sv], needF ? fins[sf] : null);
    const madeRom = () => romOf(cons[sc], vows[sv], needF ? fins[sf] : null);
    const parts = () => [men[sc], women[sv], needF && kids[sf]].filter(Boolean);
    const recipe = `${syl.c.j} + ${syl.v.j}${needF ? ` + ${syl.f.j}` : ''} = ${syl.ch}`;
    const refresh = () => {
      men.forEach((m, i) => m.classList.toggle('sel', i === sc));
      women.forEach((w, i) => w.classList.toggle('sel', i === sv));
      kids.forEach((k, i) => k.classList.toggle('sel', i === sf));
      block.set(cons[sc], vows[sv], fins[sf]);
      result.textContent = complete() ? made() : '';
    };
    const pick = (setter) => () => { if (locked) return; sfx.tap(); setter(); refresh(); check(); };
    men.forEach((m, i) => m.addEventListener('click', pick(() => { sc = sc === i ? -1 : i; })));
    women.forEach((w, i) => w.addEventListener('click', pick(() => { sv = sv === i ? -1 : i; })));
    kids.forEach((k, i) => k.addEventListener('click', pick(() => { sf = sf === i ? -1 : i; })));

    async function check() {
      if (!complete()) return;
      locked = true;
      const got = made();
      await sleep(250);
      if (!ctx.alive()) return;

      if (got === syl.ch) {
        zone.classList.add('love');
        msg.textContent = `${recipe} [${syl.rom}]`;
        parts().forEach((p) => p.classList.add('win'));
        sfx.ok();
        burst(zone);
        speak(syl.ch);
        await sleep(1200);
        resolve({ ok: tries === 0, second: tries > 0 });
        return;
      }

      tries++;
      const shaken = parts();
      zone.classList.add('nope');
      shaken.forEach((p) => p.classList.add('shake'));
      msg.textContent = `That makes ${got} [${madeRom()}] — listen to the difference`;
      note = `You built ${got} [${madeRom()}].`;
      sfx.bad();
      speak(got);
      await sleep(1500);
      if (!ctx.alive()) return;
      zone.classList.remove('nope');
      shaken.forEach((p) => p.classList.remove('shake'));

      if (tries >= 2) {
        sc = cons.indexOf(syl.c);
        sv = vows.indexOf(syl.v);
        sf = needF ? fins.indexOf(syl.f) : -1;
        refresh();
        zone.classList.add('reveal');
        msg.textContent = `It's ${recipe}`;
        parts().forEach((p) => p.classList.add('win'));
        speak(syl.ch);
        await sleep(1400);
        resolve({ ok: false, note });
      } else {
        sc = -1; sv = -1; sf = -1;
        refresh();
        msg.textContent = 'Try once more!';
        locked = false;
      }
    }
  });
}
