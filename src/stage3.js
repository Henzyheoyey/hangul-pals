// Stage 3 · Say it: see a picture + English sentence, say it in Korean
import { h, sleep, shuffle } from './util.js';
import { speak, stopSpeaking, canRecognize, createRecognizer } from './speech.js';
import { sfx } from './sfx.js';
import { burst, toast, speakBtn } from './ui.js';
import { patternsFor, sentenceMatch, bestKoreanIssues } from './data.js';
import * as P from './progress.js';

const START_SLACK_MS = 300;
const SILENCE_MS = 2000;   // after a finished phrase, wait this long for more speech
const MAX_TALK_MS = 8000;  // max listening time once you start talking
const LIMITS = [3, 5, 8];

export async function play(ctx) {
  const opts = await intro(ctx);
  if (!opts || !ctx.alive()) return;
  let auto = true;

  for (let i = 0; i < ctx.round.length; i++) {
    if (!ctx.alive()) return;
    ctx.setProgress(i);
    const w = ctx.round[i];
    const p = shuffle(patternsFor(w))[0];
    const ui = questionUI(ctx, w, p, () => { auto = !auto; return auto; }, () => auto);
    await sleep(500);
    if (!ctx.alive()) return;

    let r = opts.mode === 'mic' ? await askMic(ctx, w, p, opts, ui) : await askSelf(ctx, w, p, opts, ui);
    if (!ctx.alive()) return;
    if (r.error) {
      toast(errorText(r.error), 5500);
      opts.mode = 'self';
      // this round only — not saved, so the next round starts with the mic again
      ui.reset();
      r = await askSelf(ctx, w, p, opts, ui);
      if (!ctx.alive()) return;
    }

    // right words but a big grammar slip (곰예요) → half a point
    const partial = r.ok && r.grammar?.length > 0;
    ctx.answer(w, r.ok, { time: r.time, credit: partial ? 0.5 : undefined, grammar: r.grammar, heard: r.heard });
    if (opts.mode === 'mic') {
      ui.showResult(r);
      if (partial) sfx.ok();
      else if (r.ok) { sfx.ok(); burst(ui.ring, ['⭐', '✨', '💥'], 7); } else sfx.bad();
      await sleep(250);
      await ui.waitNext(auto ? 1600 : null, speak(p.ko(w)));
    }
  }
}

export function grammarBox(issues) {
  return h('div', { class: 'grammar-box' },
    h('div', { class: 'gb-title' }, '✏️ Grammar check'),
    issues.map((x) => h('div', { class: 'gb-row' }, h('b', { class: 'ko' }, x.label), ' ', h('span', { class: 'ko-mix' }, x.text))));
}

function errorText(err) {
  if (err === 'not-allowed' || err === 'service-not-allowed') return "Microphone blocked — this round is “Say it in your head”. Grammar grading needs the 🎤 mic (Chrome or Safari)";
  if (err === 'audio-capture') return "No microphone found — switched to “Say it in your head”";
  if (err === 'network') return "Couldn't reach the speech service — switched to “Say it in your head”";
  return "Couldn't start speech recognition — switched to “Say it in your head”";
}

function intro(ctx) {
  const s = P.settings();
  const micOk = canRecognize();
  let mode = micOk ? s.voiceMode : 'self';
  let limit = LIMITS.includes(s.voiceLimit) ? s.voiceLimit : 5;
  return new Promise((resolve) => {
    const modeBtns = [
      ['mic', '🎤 Out loud', micOk ? 'The mic listens and grades you' : 'This browser has no speech recognition (use Chrome or Safari)'],
      ['self', '🧠 In your head', 'See the answer and grade yourself'],
    ].map(([key, title, sub]) => h('button', {
      class: 'opt-card', type: 'button', disabled: key === 'mic' && !micOk, onclick: () => { mode = key; sync(); },
    }, h('b', {}, title), h('span', {}, sub)));
    const limitRow = h('div', { class: 'limit-row' });
    const sync = () => {
      modeBtns.forEach((b, i) => b.classList.toggle('on', ['mic', 'self'][i] === mode));
      limitRow.replaceChildren(h('span', {}, 'Start talking within'), ...LIMITS.map((n) => h('button', {
        class: `chip${n === limit ? ' on' : ''}`, type: 'button', onclick: () => { limit = n; sync(); },
      }, `${n}s${n === 5 ? ' (default)' : ''}`)));
    };
    sync();
    ctx.body.replaceChildren(h('section', { class: 'intro-card' },
      h('div', { class: 'intro-emoji' }, '🗣️🇰🇷'),
      h('h2', {}, 'Say it in Korean'),
      h('p', { class: 'intro-why' }, '🎯 ', ctx.why),
      h('p', {}, 'You’ll see a picture and an English sentence.', h('br'), 'Say it in Korean — e.g. ', h('b', {}, 'This is an apple'), ' → ', h('b', { class: 'ko' }, '이것은 사과예요')),
      h('div', { class: 'grammar-box rules' },
        h('div', { class: 'gb-title' }, '✏️ Grammar check (🎤 mic) — a wrong ending gets ½ point'),
        [['이에요 / 예요', '곰이에요 · 사과예요'], ['이 / 가', '곰이 있어요 · 사과가 있어요'], ['은 / 는', '우산은 · 버스는']]
          .map(([k, v]) => h('div', { class: 'gb-row' }, h('b', { class: 'ko' }, k), ' ', h('span', { class: 'ko' }, v))),
        h('div', { class: 'gb-note' }, 'Word ends in a consonant (받침) → 이에요 · 이 · 은. Ends in a vowel → 예요 · 가 · 는.')),
      h('div', { class: 'opt-cards' }, modeBtns),
      limitRow,
      h('p', { class: 'fine' }, 'Your browser will ask to use the microphone the first time. Tap “Allow”.'),
      h('button', {
        class: 'btn primary big', type: 'button', onclick: () => {
          P.setSetting('voiceMode', mode);
          P.setSetting('voiceLimit', limit);
          sfx.go();
          resolve({ mode, limit });
        },
      }, 'Start'),
    ));
  });
}

function questionUI(ctx, w, p, togglePause, isAuto) {
  const R = 52, C = 2 * Math.PI * R;
  const ringSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  ringSvg.setAttribute('viewBox', '0 0 120 120');
  ringSvg.innerHTML = `<circle cx="60" cy="60" r="${R}" class="ring-bg"/>`;
  const ringFg = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  for (const [k, v] of [['cx', 60], ['cy', 60], ['r', R], ['class', 'ring-fg']]) ringFg.setAttribute(k, String(v));
  ringFg.style.strokeDasharray = String(C);
  ringFg.style.strokeDashoffset = '0';
  ringSvg.append(ringFg);
  const num = h('div', { class: 'ring-num' });
  const ring = h('div', { class: 'ring small' }, ringSvg, num);

  const wordHint = h('span', { class: 'word-hint ko' }, `${w.ko} [${w.rom}]`);
  const hintBtn = h('button', {
    class: 'chip', type: 'button', onclick: () => { wordHint.classList.add('show'); hintBtn.remove(); speak(w.ko, { force: true }); },
  }, '💡 Show the word');
  const card = h('section', { class: 'say-card hidden' },
    h('div', { class: 'say-emoji' }, w.emoji),
    h('div', { class: 'say-en' }, p.en(w)),
    h('div', { class: 'pattern ko' }, p.pattern),
    h('div', { class: 'hint-row center' }, hintBtn, wordHint),
  );
  const status = h('div', { class: 'voice-status' }, 'Get ready…');
  const heard = h('div', { class: 'heard ko' });
  const result = h('div', { class: 'voice-result' });
  const controls = h('div', { class: 'voice-controls' });
  ctx.body.replaceChildren(card, ring, status, heard, result, controls);

  let raf = 0;
  ctx.onCleanup(() => cancelAnimationFrame(raf));
  const answer = (cls) => [
    h('div', { class: `answer-ko ko ${cls}` }, p.ko(w), ' ', speakBtn(p.ko(w))),
    h('div', { class: 'answer-tip' }, '💡 ', p.tip(w)),
  ];

  return {
    ring,
    reveal() { card.classList.remove('hidden'); },
    startRing(sec) {
      const start = performance.now(), total = sec * 1000;
      ring.classList.add('running');
      const tick = () => {
        const left = Math.max(0, total - (performance.now() - start));
        ringFg.style.strokeDashoffset = String(C * (1 - left / total));
        num.textContent = (left / 1000).toFixed(1);
        ring.classList.toggle('hurry', left < total * 0.35);
        if (left > 0) raf = requestAnimationFrame(tick);
      };
      tick();
    },
    stopRing() { cancelAnimationFrame(raf); ring.classList.remove('running'); },
    talking() {
      cancelAnimationFrame(raf);
      ring.classList.remove('running', 'hurry');
      ring.classList.add('talking');
      num.textContent = '🗣️';
      status.textContent = 'Nice — keep going to the end…';
    },
    timeUp() { ring.classList.add('over'); num.textContent = '0.0'; },
    setStatus(t) { status.textContent = t; },
    setHeard(t) { heard.textContent = t ? `“${t}”` : ''; },
    reset() {
      cancelAnimationFrame(raf);
      ring.className = 'ring small';
      ringFg.style.strokeDashoffset = '0';
      num.textContent = status.textContent = heard.textContent = '';
      result.replaceChildren();
      controls.replaceChildren();
    },
    showResult(r) {
      cancelAnimationFrame(raf);
      ring.classList.remove('running', 'hurry', 'talking');
      const half = r.ok && r.grammar?.length > 0;
      ring.classList.add(half ? 'half' : r.ok ? 'good' : 'over');
      num.textContent = half ? '△' : r.ok ? '✓' : '✗';
      status.textContent = half
        ? 'Almost! Watch the ending (½ point)'
        : r.ok
        ? `Great! You started in ${r.time.toFixed(1)}s ⚡`
        : r.late ? 'Right words, but you started too late ⏰'
          : r.timeout ? "Time's up! Try to jump in faster ⏰" : 'Not quite — say it like this:';
      result.replaceChildren(...(half ? [grammarBox(r.grammar)] : []), ...answer(half ? '' : r.ok ? 'ok' : 'bad'));
    },
    waitNext(autoMs, spoken = Promise.resolve()) {
      return new Promise((resolve) => {
        let timer = null, finished = false;
        const done = () => {
          if (finished) return;
          finished = true;
          clearTimeout(timer);
          document.removeEventListener('keydown', onKey);
          stopSpeaking();
          resolve();
        };
        const arm = (ms) => spoken.then(() => { if (!finished && isAuto()) { clearTimeout(timer); timer = setTimeout(done, ms); } });
        const onKey = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); done(); } };
        document.addEventListener('keydown', onKey);
        ctx.onCleanup(() => { clearTimeout(timer); document.removeEventListener('keydown', onKey); });
        const pauseBtn = h('button', { class: 'btn ghost', type: 'button' }, isAuto() ? '⏸ Auto-next off' : '▶ Auto-next on');
        pauseBtn.addEventListener('click', () => {
          const nowAuto = togglePause();
          pauseBtn.textContent = nowAuto ? '⏸ Auto-next off' : '▶ Auto-next on';
          clearTimeout(timer);
          if (nowAuto) arm(900);
        });
        controls.replaceChildren(pauseBtn, h('button', { class: 'btn primary', type: 'button', onclick: done }, 'Next →'));
        if (autoMs != null) arm(autoMs);
      });
    },
    setControls(...els) { controls.replaceChildren(...els); },
    showSelfGrade(onGrade) {
      controls.replaceChildren(
        h('button', { class: 'btn bad', type: 'button', onclick: () => onGrade(false) }, '❌ Missed it'),
        h('button', { class: 'btn good', type: 'button', onclick: () => onGrade(true) }, '⭕ I said it'),
      );
    },
    showReveal() { controls.replaceChildren(); result.replaceChildren(...answer('')); },
  };
}

function askMic(ctx, w, p, opts, ui) {
  const limitMs = opts.limit * 1000;
  return new Promise((resolve) => {
    let t0 = null, speechAt = null, done = false, heardText = '', finals = '';
    let deadlineTimer = 0, readyTimer = 0, quietTimer = 0, silenceTimer = 0, maxTimer = 0;
    let rec;
    const finish = (r) => {
      if (done) return;
      done = true;
      [deadlineTimer, readyTimer, quietTimer, silenceTimer, maxTimer].forEach(clearTimeout);
      ui.stopRing();
      try { rec.abort(); } catch { /* */ }
      resolve({ ...r, heard: heardText });
    };
    ctx.onCleanup(() => { done = true; try { rec?.abort(); } catch { /* */ } });

    const ready = () => {
      if (t0 != null || done) return;
      t0 = performance.now();
      ui.reveal();
      ui.setStatus('🎤 Listening… say it now!');
      ui.startRing(opts.limit);
      deadlineTimer = setTimeout(() => {
        if (done || speechAt != null) return;
        ui.timeUp();
        quietTimer = setTimeout(() => { if (speechAt == null) finish({ ok: false, timeout: true }); }, 450);
      }, limitMs);
    };
    const markSpeech = (at) => {
      if (speechAt != null) return;
      speechAt = at;
      if (speechAt <= limitMs + START_SLACK_MS) {
        ui.talking();
        maxTimer = setTimeout(() => finish({ ok: false }), MAX_TALK_MS);
      }
    };
    const pass = (grammar) => {
      if (speechAt <= limitMs + START_SLACK_MS) finish({ ok: true, time: Math.min(speechAt, limitMs) / 1000, grammar });
      else finish({ ok: false, late: true });
    };

    rec = createRecognizer({
      audioStart: ready,
      start: () => { readyTimer = setTimeout(ready, 1200); },
      speechStart: () => { if (t0 != null) { markSpeech(performance.now() - t0); clearTimeout(silenceTimer); } },
      result: (alts, isFinal) => {
        if (t0 == null || done) return;
        markSpeech(Math.max(0, performance.now() - t0 - 450));
        clearTimeout(silenceTimer);
        heardText = `${finals} ${alts[0] || ''}`.trim();
        ui.setHeard(heardText);
        if (sentenceMatch(alts, w, p) || sentenceMatch([heardText], w, p)) {
          pass(bestKoreanIssues([heardText, ...alts.map((a) => `${finals} ${a}`.trim()), ...alts], w, p));
          return;
        }
        if (isFinal) {
          finals = heardText;
          silenceTimer = setTimeout(() => finish({ ok: false }), SILENCE_MS);
        }
      },
      error: (err) => {
        if (['not-allowed', 'service-not-allowed', 'audio-capture', 'network'].includes(err)) finish({ error: err });
      },
      end: () => {
        if (done) return;
        if (t0 == null) { finish({ error: 'start-failed' }); return; }
        if (performance.now() - t0 < limitMs + MAX_TALK_MS) { try { rec.start(); } catch { /* */ } }
      },
    }, 'ko-KR');

    try { rec.start(); } catch { finish({ error: 'start-failed' }); return; }
    setTimeout(() => { if (t0 == null && !done) finish({ error: 'start-failed' }); }, 20000);
  });
}

function askSelf(ctx, w, p, opts, ui) {
  return new Promise((resolve) => {
    ui.reveal();
    ui.setStatus('Say it (out loud or in your head)!');
    ui.startRing(opts.limit);
    let revealed = false;
    const reveal = () => {
      if (revealed || !ctx.alive()) return;
      revealed = true;
      clearTimeout(timer);
      ui.stopRing();
      ui.timeUp();
      ui.setStatus('The answer is…');
      ui.showReveal();
      speak(p.ko(w));
      ui.showSelfGrade((ok) => {
        stopSpeaking();
        if (ok) sfx.ok(); else sfx.bad();
        resolve({ ok, time: null });
      });
    };
    const timer = setTimeout(reveal, opts.limit * 1000 + 3000);
    ctx.onCleanup(() => clearTimeout(timer));
    ui.setControls(h('button', { class: 'btn ghost', type: 'button', onclick: reveal }, 'Show answer now'));
  });
}
