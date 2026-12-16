import * as P from './progress.js';
import { h, shuffle, weightedSample } from './util.js';
import { speak, stopSpeaking, pickVoices } from './speech.js';
import { voiceSelect, bestIsNatural } from './voices.js';
import { person } from './characters.js';
import { modal, confirmDialog, toast, wordCard } from './ui.js';
import { sfx, setStreak } from './sfx.js';
import * as F from './fun.js';
import { syllables, words, TOPICS, CONSONANTS, VOWELS, FINALS, compose } from './data.js';
import * as stage1 from './stage1.js';
import * as stage2 from './stage2.js';
import * as stage3 from './stage3.js';

const app = document.getElementById('app');
const ROUND_SIZE = 10;

const STAGES = [
  { n: 1, icon: '🧱', title: 'Build Blocks', ko: '자음 + 모음 + 받침', why: 'See how consonants, vowels and final consonants snap into one block — then read any syllable', mod: stage1 },
  { n: 2, icon: '🖼️', title: 'Picture Pick', ko: '그림 보고 단어', why: 'Read real words with the blocks you just built — and link them straight to pictures', mod: stage2 },
  { n: 3, icon: '🗣️', title: 'Say It', ko: '문장 말하기', why: 'Get simple sentences into your mouth so they come out on their own', mod: stage3 },
];

// stage 1 syllables for the chosen letters + block kind (가 / 각 / both)
function blockPool(s = P.settings(), level = s.letterLevel) {
  return [
    ...(s.blocks !== 'cvc' ? syllables(level, 'cv') : []),
    ...(s.blocks !== 'cv' ? syllables(level, 'cvc') : []),
  ];
}
const ALL_SYLLABLES = [...syllables(2, 'cv'), ...syllables(2, 'cvc')];

// stage 2·3 words: by default only words you can read with the letters from Stage 1
function wordPool(s = P.settings(), level = s.letterLevel, mode = s.wordLetters) {
  return mode === 'all' ? words : words.filter((w) => w.level <= level);
}

function stagePool(n) {
  const s = P.settings();
  let pool;
  if (n === 1) pool = blockPool(s);
  else {
    pool = wordPool(s);
    if (s.topics.length) pool = pool.filter((w) => s.topics.includes(w.topic));
    // stage 2: same Korean word twice (눈 eye / 눈 snow) would be ambiguous → keep only the first
    if (n === 2) pool = pool.filter((w, i, arr) => arr.findIndex((x) => x.ko === w.ko) === i);
  }
  if (s.wrongOnly) pool = pool.filter((x) => P.isWrong(x.id, n));
  return pool;
}

function rangeLabel() {
  const s = P.settings();
  const letters = `${s.letterLevel === 1 ? 'Basic letters' : 'All letters'}${{ cv: ' (가)', cvc: ' + 받침 only', mix: ' + 받침' }[s.blocks] || ''}`;
  const topics = s.topics.length ? (s.topics.length <= 2 ? s.topics.map((t) => TOPICS.find((x) => x[0] === t)[1]).join(', ') : `${s.topics.length} topics`) : 'All topics';
  const wordsLabel = s.wordLetters === 'all' ? 'all words' : 'words I can read';
  return `${letters} · ${topics}, ${wordsLabel}${s.wrongOnly ? ' · mistakes only' : ''}`;
}

// ---------- home ----------
function renderHome() {
  stopSpeaking();
  const s = P.settings();
  const hero = h('div', { class: 'hero-couple', 'aria-hidden': 'true' },
    person('man', 'ㄴ', 0, { interactive: false, cls: 'ko' }),
    h('span', { class: 'hero-heart' }, '💕'),
    person('woman', 'ㅏ', 1, { interactive: false, cls: 'ko' }),
    h('span', { class: 'hero-eq' }, '='),
    h('span', { class: 'hero-syl ko' }, '나'),
  );
  const cards = STAGES.map((st) => {
    const ids = (st.n === 1 ? blockPool(s) : wordPool(s)).map((x) => x.id);
    const sum = P.stageSummary(ids, st.n);
    const pct = ids.length ? Math.round((sum.ok / ids.length) * 100) : 0;
    return h('button', { class: `stage-card s${st.n}`, type: 'button', onclick: () => startStage(st) },
      h('div', { class: 'sc-icon' }, st.icon),
      h('div', { class: 'sc-main' },
        h('div', { class: 'sc-step' }, `STAGE ${st.n} · `, h('span', { class: 'ko' }, st.ko)),
        h('div', { class: 'sc-title' }, st.title),
        h('div', { class: 'sc-why' }, st.why),
        h('div', { class: 'sc-bar' }, h('div', { class: 'sc-fill', style: `width:${pct}%` })),
        h('div', { class: 'sc-meta' }, sum.tried ? `Mastered ${sum.ok} / ${ids.length}` : 'Not started yet'),
      ),
      h('div', { class: 'sc-go' }, '›'),
    );
  });
  const wrongCount = mistakes().reduce((n, g) => n + g.items.length, 0);

  app.replaceChildren(h('div', { class: 'screen home' },
    h('header', { class: 'home-head' },
      h('div', { class: 'badge' }, '🇰🇷 Korean · Level A'),
      h('h1', {}, 'Hangul Pals'),
      h('p', { class: 'tagline' }, h('span', { class: 'ko' }, '한글 짝꿍'), ' — pair up letters, words and sentences'),
      hero,
    ),
    h('button', { class: 'range-bar', type: 'button', onclick: openRange },
      h('span', { class: 'rb-label' }, '📚 Range'), h('b', {}, rangeLabel()), h('span', { class: 'rb-change' }, 'Change')),
    h('div', { class: 'flow' }, h('span', {}, 'Build'), h('i', {}, '→'), h('span', {}, 'Recognize'), h('i', {}, '→'), h('span', {}, 'Speak')),
    h('div', { class: 'stage-list' }, cards),
    h('div', { class: 'home-tools' },
      h('button', { class: 'tool-btn', type: 'button', onclick: renderBook }, '📖 Word book'),
      h('button', {
        class: `tool-btn${s.wrongOnly ? ' on' : ''}`, type: 'button',
        onclick: openRange,
      }, `📝 Mistakes ${wrongCount}`),
      h('button', { class: 'tool-btn', type: 'button', onclick: openSettings }, '⚙️ Settings'),
    ),
  ));
  window.scrollTo(0, 0);
}

// ---------- game shell ----------
function startStage(st, roundOverride) {
  const pool = stagePool(st.n);
  if (!roundOverride && !pool.length) { toast('Nothing in this range — change the range first'); return; }
  const weight = (x) => {
    const r = P.itemStage(x.id, st.n);
    // stage 1: syllables that are real words (곰, 물, 나…) come up more often
    const bonus = st.n === 1 && x.word ? 5 : 1;
    if (!r) return 3 * bonus;
    if (r.last === false) return 5 * bonus;
    return bonus / (1 + r.c);
  };
  let round = roundOverride;
  if (!round) {
    const cv = pool.filter((x) => st.n === 1 && !x.f), cvc = pool.filter((x) => st.n === 1 && x.f);
    if (cv.length && cvc.length) {
      // mix: start with 2-letter blocks, then blocks with 받침
      const half = Math.min(Math.ceil(ROUND_SIZE / 2), cv.length);
      round = [...weightedSample(cv, weight, half), ...weightedSample(cvc, weight, Math.min(ROUND_SIZE - half, cvc.length))];
    } else round = weightedSample(pool, weight, Math.min(ROUND_SIZE, pool.length));
  }
  stopSpeaking();

  let alive = true;
  const cleanups = [];
  const res = { items: [], total: 0, combo: 0, maxCombo: 0 };
  const fill = h('div', { class: 'prog-fill' });
  const count = h('span', { class: 'prog-count' }, `1 / ${round.length}`);
  const pill = F.scorePill('Round score');
  setStreak(0);
  const comboEl = h('span', { class: 'combo' });
  const body = h('main', { class: 'stage-body' });
  const quit = () => {
    alive = false;
    cleanups.forEach((f) => { try { f(); } catch { /* */ } });
    document.querySelectorAll('.sheet-wrap').forEach((n) => n.remove());
    stopSpeaking();
    renderHome();
  };
  const quitBtn = h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Quit' }, '✕');
  quitBtn.addEventListener('click', async () => {
    if (!res.items.length || await confirmDialog('Quit this round?', { yes: 'Quit', no: 'Keep going' })) quit();
  });

  app.replaceChildren(h('div', { class: `screen game stage-${st.n}` },
    h('header', { class: 'topbar' },
      quitBtn,
      h('div', { class: 'prog' },
        h('div', { class: 'prog-meta' }, h('span', {}, `${st.icon} Stage ${st.n} · ${st.title}`), count),
        h('div', { class: 'prog-track' }, fill)),
      h('div', { class: 'scorebox' }, comboEl, pill.el),
    ),
    body,
  ));
  window.scrollTo(0, 0);

  const ctx = {
    all: wordPool().length >= 8 ? wordPool() : words, round, body, why: st.why,
    alive: () => alive,
    onCleanup: (f) => cleanups.push(f),
    setProgress(i) {
      fill.style.width = `${(i / round.length) * 100}%`;
      count.textContent = `${i + 1} / ${round.length}`;
    },
    answer(item, ok, extra = {}) {
      P.record(item.id, st.n, ok);
      const score = extra.score || F.make([F.part('Correct', ok ? 100 : 0, 100)]);
      res.items.push({ item, ok, ...extra, score });
      res.total += score.pts;
      pill.set(Math.round(res.total / res.items.length));
      F.floatPoints(extra.anchor, pill.el, score.pts);
      if (score.pts >= 80) { res.combo++; res.maxCombo = Math.max(res.maxCombo, res.combo); } else res.combo = 0;
      setStreak(res.combo);
      comboEl.textContent = res.combo >= 2 ? `🔥${res.combo}` : '';
      comboEl.classList.remove('pop');
      void comboEl.offsetWidth;
      if (res.combo >= 2) comboEl.classList.add('pop');
      if ([3, 5, 10, 15, 20].includes(res.combo)) setTimeout(() => { F.streakBanner(`${res.combo} in a row! 🔥`); sfx.streak(); }, 350);
      fill.style.width = `${(res.items.length / round.length) * 100}%`;
    },
  };
  st.mod.play(ctx).then(() => {
    if (alive) { alive = false; cleanups.forEach((f) => { try { f(); } catch { /* */ } }); renderResult(st, res, round); }
  }).catch((err) => {
    console.error(err);
    if (alive) { toast('Something went wrong — back to home'); quit(); }
  });
}

// ---------- results ----------
function reviewCard(st, x) {
  if (st.n === 1) return stage1.sylCard(x);
  return wordCard(x, { example: stage2.exampleOf(x) });
}

function renderResult(st, res, round) {
  const n = res.items.length || 1;
  const pct = Math.round(res.total / n);
  const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0;
  const msg = ['Perfect!', 'Excellent!', 'Nice work!', 'Getting there', 'Keep going — try again'][pct >= 98 ? 0 : pct >= 85 ? 1 : pct >= 70 ? 2 : pct >= 40 ? 3 : 4];
  const best = P.settings().best || {};
  const prevBest = best[st.n];
  const newBest = prevBest != null && pct > prevBest;
  if (prevBest == null || pct > prevBest) P.setSetting('best', { ...best, [st.n]: pct });
  const perfectN = res.items.filter((x) => x.score.pts >= 100).length;
  const detailed = res.items.some((x) => x.score.parts.length > 1);
  const missed = res.items.filter((x) => !x.ok).map((x) => x.item);
  const fixes = res.items.filter((x) => x.heard && x.grammar?.length);
  const times = res.items.filter((x) => x.ok && x.time != null).map((x) => x.time);
  const avg = times.length ? times.reduce((a, b) => a + b, 0) / times.length : null;
  if (stars >= 2) setTimeout(() => sfx.fanfare(), 500);
  if (pct >= 80) setTimeout(() => F.confetti(pct >= 95 ? 110 : 70), 700);
  const next = STAGES[st.n];

  app.replaceChildren(h('div', { class: 'screen result' },
    h('section', { class: `result-card s${st.n}` },
      h('div', { class: 'result-stage' }, `${st.icon} Stage ${st.n} · ${st.title}`),
      F.resultDial(pct),
      h('div', { class: 'stars' }, [0, 1, 2].map((i) => h('span', { class: i < stars ? 'on' : '', style: `animation-delay:${900 + i * 180}ms` }, '★'))),
      h('p', { class: 'result-msg' }, msg),
      newBest && h('div', { class: 'best-badge' }, '🏆 ', `New best! (was ${prevBest}%)`),
      h('div', { class: 'result-meta' },
        perfectN > 0 && h('span', {}, `${perfectN}× 100`),
        res.maxCombo >= 2 && h('span', {}, `Best streak 🔥${res.maxCombo}`),
        avg != null && h('span', {}, `Avg. start ${avg.toFixed(1)}s`),
        !newBest && prevBest != null && h('span', {}, `Your best ${prevBest}%`)),
    ),
    h('div', { class: 'result-actions' },
      missed.length > 0 && h('button', { class: 'btn primary big', type: 'button', onclick: () => startStage(st, shuffle(missed)) }, `Retry my ${missed.length} mistake${missed.length > 1 ? 's' : ''}`),
      h('button', { class: `btn ${missed.length ? 'ghost' : 'primary'} big`, type: 'button', onclick: () => startStage(st) }, 'Play again'),
      next && pct >= 70 && h('button', { class: 'btn next big', type: 'button', onclick: () => startStage(next) }, `${next.icon} Try Stage ${next.n}: ${next.title} →`),
      h('button', { class: 'btn ghost big', type: 'button', onclick: renderHome }, 'Home'),
    ),
    detailed && h('section', { class: 'qscores' }, h('h3', {}, 'Score per question'),
      res.items.map((x) => h('div', { class: `qs-row ${F.ringClass(x.score.pts)}` },
        h('span', { class: 'qs-label ko' }, (x.item.ko || x.item.ch)),
        h('span', { class: 'qs-bar' }, h('i', { style: `width:${x.score.pts}%` })),
        h('b', { class: 'qs-num' }, x.score.pts)))),
    fixes.length > 0 && h('section', { class: 'missed' }, h('h3', {}, `✏️ Watch the ending (${fixes.length})`),
      fixes.map((x) => h('div', { class: 'fix-card' },
        h('div', { class: 'fix-said ko' }, '🗣️ “', x.heard, '”'),
        stage3.grammarBox(x.grammar)))),
    missed.length
      ? h('section', { class: 'missed' }, h('h3', {}, `Review (${missed.length})`), missed.map((x) => reviewCard(st, x)))
      : !fixes.length && h('p', { class: 'all-clear' }, 'No mistakes at all! 👏'),
  ));
  window.scrollTo(0, 0);
}

// ---------- range ----------
// what you got wrong last time, per stage, newest first
function mistakes() {
  return STAGES.map((st) => {
    const items = (st.n === 1 ? ALL_SYLLABLES : words).filter((x) => P.isWrong(x.id, st.n));
    items.sort((a, b) => (P.itemStage(b.id, st.n).at || 0) - (P.itemStage(a.id, st.n).at || 0));
    return { st, items };
  });
}

function mistakesSection(onPractice, wrongBtn) {
  const groups = mistakes().filter((g) => g.items.length);
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  return h('section', { class: 'mistakes' },
    h('div', { class: 'mk-head' }, h('h3', {}, `📝 My mistakes (${total})`), total > 0 && wrongBtn),
    total
      ? groups.map(({ st, items }) => h('div', { class: 'mk-group' },
        h('div', { class: 'mk-title' }, `${st.icon} Stage ${st.n} · ${st.title}`,
          h('button', { class: 'mk-go', type: 'button', onclick: () => onPractice(st, items) }, `Practice ${items.length} →`)),
        h('div', { class: 'mk-chips' }, items.map((x) => h('button', {
          class: 'mk-chip', type: 'button', title: st.n === 1 ? x.rom : x.en,
          onclick: () => speak(st.n === 1 ? x.ch : x.ko, { force: true }),
        }, st.n === 1 ? [h('b', { class: 'ko' }, x.ch), h('small', {}, x.rom)] : [x.emoji, ' ', h('b', { class: 'ko' }, x.ko)]))),
      ))
      : h('p', { class: 'fine' }, 'No mistakes yet — the ones you miss will show up here.'),
  );
}

function openRange() {
  const s = P.settings();
  let level = s.letterLevel;
  let blocks = s.blocks;
  let wordLetters = s.wordLetters;
  const topics = new Set(s.topics);
  let wrongOnly = s.wrongOnly;

  const levelBtns = [
    [1, 'Basic', 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅎ + ㅏㅓㅗㅜㅡㅣ'],
    [2, 'All', '+ ㅊㅋㅌㅍ + ㅑㅕㅛㅠ'],
  ].map(([lv, title, sub]) => h('button', { class: 'opt-card', type: 'button', onclick: () => { level = lv; sync(); } },
    h('b', {}, title), h('span', { class: 'ko' }, sub)));
  const blockBtns = [
    ['cv', '2 letters', '가 나 소'],
    ['mix', 'Mix', '가 → 각'],
    ['cvc', '+ 받침', '각 물 공'],
  ].map(([key, title, sub]) => h('button', { class: 'opt-card', type: 'button', onclick: () => { blocks = key; sync(); } },
    h('b', {}, title), h('span', { class: 'ko' }, sub)));
  const wordBtns = ['learned', 'all'].map((key) => {
    const sub = h('span', {});
    return Object.assign(h('button', { class: 'opt-card', type: 'button', onclick: () => { wordLetters = key; sync(); } },
      h('b', {}, key === 'learned' ? '🔤 Letters I learned' : '✨ All words'), sub), { sub });
  });
  const allChip = h('button', { class: 'chip', type: 'button', onclick: () => { topics.clear(); sync(); } }, 'All topics');
  const topicChips = TOPICS.map(([key, label]) => h('button', {
    class: 'chip', type: 'button', onclick: () => { if (topics.has(key)) topics.delete(key); else topics.add(key); sync(); },
  }, label));
  const wrongBtn = h('button', { class: 'chip wrong', type: 'button', onclick: () => { wrongOnly = !wrongOnly; sync(); } }, '🔁 Only mistakes in rounds');
  const sync = () => {
    levelBtns.forEach((b, i) => b.classList.toggle('on', i + 1 === level));
    blockBtns.forEach((b, i) => b.classList.toggle('on', ['cv', 'mix', 'cvc'][i] === blocks));
    wordBtns.forEach((b, i) => {
      const key = ['learned', 'all'][i];
      b.classList.toggle('on', key === wordLetters);
      const n = wordPool(s, level, key).length;
      b.sub.textContent = key === 'learned' ? `${n} words using only Stage 1 letters` : `${n} words · some new letters`;
    });
    allChip.classList.toggle('on', topics.size === 0);
    topicChips.forEach((c, i) => c.classList.toggle('on', topics.has(TOPICS[i][0])));
    wrongBtn.classList.toggle('on', wrongOnly);
  };
  sync();
  const practice = (st, items) => {
    close();
    startStage(st, shuffle(items).slice(0, ROUND_SIZE));
  };
  const mk = mistakesSection(practice, wrongBtn);
  const close = modal(h('div', { class: 'range-modal' },
    h('h2', {}, 'What do you want to practice?'),
    mk,
    h('div', { class: 'opt-label' }, 'Letters (Stage 1)'),
    h('div', { class: 'opt-cards' }, levelBtns),
    h('div', { class: 'opt-label' }, 'Blocks (Stage 1) — 받침 = final consonant at the bottom'),
    h('div', { class: 'opt-cards three' }, blockBtns),
    h('div', { class: 'opt-label' }, 'Words (Stage 2 & 3)'),
    h('div', { class: 'opt-cards' }, wordBtns),
    h('div', { class: 'opt-label' }, 'Topics (Stage 2 & 3)'),
    h('div', { class: 'chip-row' }, allChip, topicChips),
    h('button', {
      class: 'btn primary big', type: 'button', onclick: () => {
        P.setSetting('letterLevel', level);
        P.setSetting('blocks', blocks);
        P.setSetting('topics', [...topics]);
        P.setSetting('wordLetters', wordLetters);
        P.setSetting('wrongOnly', wrongOnly);
        close();
        renderHome();
      },
    }, 'Done'),
  ));
}

// ---------- settings ----------
function openSettings() {
  const s = P.settings();
  const row = (key, label, sub) => {
    const sw = h('button', { class: `switch${s[key] ? ' on' : ''}`, type: 'button', role: 'switch', 'aria-checked': String(!!s[key]), 'aria-label': label });
    sw.addEventListener('click', () => {
      const v = !P.settings()[key];
      P.setSetting(key, v);
      sw.classList.toggle('on', v);
      sw.setAttribute('aria-checked', String(v));
    });
    return h('div', { class: 'set-row' }, h('div', {}, h('b', {}, label), h('small', {}, sub)), sw);
  };
  const close = modal(h('div', { class: 'settings' },
    h('h2', {}, 'Settings'),
    row('tts', 'Play Korean audio', 'Hear each sound, word and sentence'),
    h('div', { class: 'voice-row' },
      h('b', {}, '🗣️ Korean voice'),
      voiceSelect({
        lang: 'ko-KR', value: s.voiceName, autoLabel: 'Auto (most natural)',
        onChange: (name) => { P.setSetting('voiceName', name); pickVoices(); speak('안녕하세요! 반가워요.', { force: true }); },
      }),
      h('small', {}, bestIsNatural('ko-KR')
        ? '★ = natural-sounding voice'
        : 'This device only has basic voices. For a natural one, open the game in Chrome or Edge, or download a Premium Korean voice (Mac: System Settings → Accessibility → Spoken Content → System voice → Manage Voices · iPhone: Settings → Accessibility → Spoken Content → Voices → Korean).'),
    ),
    row('listenOnly', 'Stage 1: listen only', 'Hide the romanization — build from sound alone'),
    row('showRom', 'Stage 2: show sounds', 'Show romanization under the choices'),
    row('sfx', 'Sound effects', 'Dings for right and wrong'),
    h('button', { class: 'btn ghost', type: 'button', onclick: () => speak('안녕하세요! 반가워요.', { force: true }) }, '🔊 Test Korean voice'),
    h('button', {
      class: 'btn danger', type: 'button', onclick: async () => {
        close();
        if (await confirmDialog('Erase all your progress? This can’t be undone.', { yes: 'Erase', no: 'Cancel' })) {
          P.resetProgress();
          toast('Progress erased');
          renderHome();
        }
      },
    }, 'Reset progress'),
    h('button', { class: 'btn primary', type: 'button', onclick: () => close() }, 'Close'),
  ));
}

// ---------- word book ----------
function renderBook() {
  stopSpeaking();
  const letterTile = (j, rom, sample) => h('button', { class: 'letter-tile', type: 'button', onclick: () => speak(sample, { force: true }) },
    h('b', { class: 'ko' }, j), h('small', {}, rom || 'silent'));
  const a = VOWELS[0], ieung = CONSONANTS.find((c) => c.j === 'ㅇ');
  const letters = h('section', { class: 'letters' },
    h('h3', {}, 'Consonants · 자음'),
    h('div', { class: 'letter-grid' }, CONSONANTS.map((c) => letterTile(c.j, c.rom, compose(c, a)))),
    h('h3', {}, 'Vowels · 모음'),
    h('div', { class: 'letter-grid' }, VOWELS.map((v) => letterTile(v.j, v.rom, compose(ieung, v)))),
    h('h3', {}, 'Final consonants · 받침 (at the bottom)'),
    h('div', { class: 'letter-grid' }, FINALS.map((f) => letterTile(f.j, f.rom, compose(ieung, a, f)))),
    h('p', { class: 'fine' }, 'Tap a letter to hear it (consonants with ㅏ, vowels with silent ㅇ, finals as 아 + 받침).'),
  );
  const search = h('input', { class: 'search', type: 'search', placeholder: 'Search English or Korean', autocomplete: 'off' });
  const list = h('div', { class: 'word-list' });
  const dots = (w) => h('span', { class: 'dots', title: 'Stage 2 · 3 latest result' }, [2, 3].map((n) => {
    const r = P.itemStage(w.id, n);
    return h('i', { class: r ? (r.last ? 'ok' : 'bad') : '' }, String(n));
  }));
  const draw = () => {
    const q = search.value.trim().toLowerCase();
    const items = q ? words.filter((w) => w.en.includes(q) || w.ko.includes(q) || w.rom.includes(q)) : words;
    list.replaceChildren(...items.map((w) => wordCard(w, { extra: dots(w), example: stage2.exampleOf(w) })));
  };
  search.addEventListener('input', draw);
  app.replaceChildren(h('div', { class: 'screen words' },
    h('header', { class: 'topbar' },
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Home', onclick: renderHome }, '←'),
      h('h2', { class: 'words-title' }, '📖 Word book')),
    letters,
    h('h3', { class: 'words-h' }, `Words (${words.length})`),
    search,
    list,
  ));
  draw();
  window.scrollTo(0, 0);
}

renderHome();
