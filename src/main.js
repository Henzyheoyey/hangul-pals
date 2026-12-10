import * as P from './progress.js';
import { h, shuffle, weightedSample } from './util.js';
import { speak, stopSpeaking } from './speech.js';
import { person } from './characters.js';
import { modal, confirmDialog, toast, wordCard } from './ui.js';
import { sfx } from './sfx.js';
import { syllables, words, TOPICS, CONSONANTS, VOWELS, compose } from './data.js';
import * as stage1 from './stage1.js';
import * as stage2 from './stage2.js';
import * as stage3 from './stage3.js';

const app = document.getElementById('app');
const ROUND_SIZE = 10;

const STAGES = [
  { n: 1, icon: '🧱', title: 'Build Blocks', ko: '자음 + 모음', why: 'See how consonants and vowels snap into one syllable block — then read any sound', mod: stage1 },
  { n: 2, icon: '🖼️', title: 'Picture Pick', ko: '그림 보고 단어', why: 'Connect Korean words straight to pictures, without translating in your head', mod: stage2 },
  { n: 3, icon: '🗣️', title: 'Say It', ko: '문장 말하기', why: 'Get simple sentences into your mouth so they come out on their own', mod: stage3 },
];

function stagePool(n) {
  const s = P.settings();
  let pool;
  if (n === 1) pool = syllables(s.letterLevel);
  else {
    pool = s.topics.length ? words.filter((w) => s.topics.includes(w.topic)) : words;
    // stage 2: same Korean word twice (눈 eye / 눈 snow) would be ambiguous → keep only the first
    if (n === 2) pool = pool.filter((w, i, arr) => arr.findIndex((x) => x.ko === w.ko) === i);
  }
  if (s.wrongOnly) pool = pool.filter((x) => P.isWrong(x.id, n));
  return pool;
}

function rangeLabel() {
  const s = P.settings();
  const letters = s.letterLevel === 1 ? 'Basic letters' : 'All letters';
  const topics = s.topics.length ? (s.topics.length <= 2 ? s.topics.map((t) => TOPICS.find((x) => x[0] === t)[1]).join(', ') : `${s.topics.length} topics`) : 'All topics';
  return `${letters} · ${topics}${s.wrongOnly ? ' · mistakes only' : ''}`;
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
    const ids = (st.n === 1 ? syllables(s.letterLevel) : words).map((x) => x.id);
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
  const wrongCount = [...syllables(2), ...words].filter((x) => P.isWrong(x.id)).length;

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
        class: `tool-btn${s.wrongOnly ? ' on' : ''}`, type: 'button', disabled: !wrongCount && !s.wrongOnly,
        onclick: () => {
          P.setSetting('wrongOnly', !s.wrongOnly);
          toast(!s.wrongOnly ? 'Only your mistakes will come up' : 'Back to the full range');
          renderHome();
        },
      }, s.wrongOnly ? '✓ Mistakes only' : `🔁 Mistakes ${wrongCount}`),
      h('button', { class: 'tool-btn', type: 'button', onclick: openSettings }, '⚙️ Settings'),
    ),
  ));
  window.scrollTo(0, 0);
}

// ---------- game shell ----------
function startStage(st, roundOverride) {
  const pool = stagePool(st.n);
  if (!roundOverride && !pool.length) { toast('Nothing in this range — change the range first'); return; }
  const round = roundOverride || weightedSample(pool, (x) => {
    const r = P.itemStage(x.id, st.n);
    if (!r) return 3;
    if (r.last === false) return 5;
    return 1 / (1 + r.c);
  }, Math.min(ROUND_SIZE, pool.length));
  stopSpeaking();

  let alive = true;
  const cleanups = [];
  const res = { items: [], score: 0, combo: 0, maxCombo: 0 };
  const fill = h('div', { class: 'prog-fill' });
  const count = h('span', { class: 'prog-count' }, `1 / ${round.length}`);
  const scoreEl = h('b', {}, '0');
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
      h('div', { class: 'scorebox' }, comboEl, h('span', { class: 'star' }, '⭐'), scoreEl),
    ),
    h('p', { class: 'stage-goal' }, '🎯 ', st.why),
    body,
  ));
  window.scrollTo(0, 0);

  const ctx = {
    all: words, round, body, why: st.why,
    alive: () => alive,
    onCleanup: (f) => cleanups.push(f),
    setProgress(i) {
      fill.style.width = `${(i / round.length) * 100}%`;
      count.textContent = `${i + 1} / ${round.length}`;
    },
    answer(item, ok, extra = {}) {
      P.record(item.id, st.n, ok);
      res.items.push({ item, ok, ...extra });
      if (ok) { res.score++; res.combo++; res.maxCombo = Math.max(res.maxCombo, res.combo); } else res.combo = 0;
      scoreEl.textContent = String(res.score);
      comboEl.textContent = res.combo >= 2 ? `🔥${res.combo}` : '';
      comboEl.classList.remove('pop');
      void comboEl.offsetWidth;
      if (res.combo >= 2) comboEl.classList.add('pop');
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
  const n = round.length;
  const ratio = n ? res.score / n : 0;
  const stars = ratio >= 0.9 ? 3 : ratio >= 0.7 ? 2 : ratio >= 0.4 ? 1 : 0;
  const msg = ['Keep going — try again!', 'Getting there!', 'Nice work! 👍', 'Perfect! 🎉'][stars];
  const missed = res.items.filter((x) => !x.ok).map((x) => x.item);
  const times = res.items.filter((x) => x.ok && x.time != null).map((x) => x.time);
  const avg = times.length ? times.reduce((a, b) => a + b, 0) / times.length : null;
  if (stars >= 2) sfx.fanfare();
  const next = STAGES[st.n];

  app.replaceChildren(h('div', { class: 'screen result' },
    h('section', { class: `result-card s${st.n}` },
      h('div', { class: 'result-stage' }, `${st.icon} Stage ${st.n} · ${st.title}`),
      h('div', { class: 'stars' }, [0, 1, 2].map((i) => h('span', { class: i < stars ? 'on' : '' }, '★'))),
      h('div', { class: 'result-score' }, h('b', {}, String(res.score)), ` / ${n}`),
      h('p', { class: 'result-msg' }, msg),
      h('div', { class: 'result-meta' },
        res.maxCombo >= 2 && h('span', {}, `Best combo 🔥${res.maxCombo}`),
        avg != null && h('span', {}, `Avg. start ${avg.toFixed(1)}s ⚡`)),
    ),
    h('div', { class: 'result-actions' },
      missed.length > 0 && h('button', { class: 'btn primary big', type: 'button', onclick: () => startStage(st, shuffle(missed)) }, `Retry my ${missed.length} mistake${missed.length > 1 ? 's' : ''}`),
      h('button', { class: `btn ${missed.length ? 'ghost' : 'primary'} big`, type: 'button', onclick: () => startStage(st) }, 'Play again'),
      next && ratio >= 0.7 && h('button', { class: 'btn next big', type: 'button', onclick: () => startStage(next) }, `${next.icon} Try Stage ${next.n}: ${next.title} →`),
      h('button', { class: 'btn ghost big', type: 'button', onclick: renderHome }, 'Home'),
    ),
    missed.length
      ? h('section', { class: 'missed' }, h('h3', {}, `Review (${missed.length})`), missed.map((x) => reviewCard(st, x)))
      : h('p', { class: 'all-clear' }, 'No mistakes at all! 👏'),
  ));
  window.scrollTo(0, 0);
}

// ---------- range ----------
function openRange() {
  const s = P.settings();
  let level = s.letterLevel;
  const topics = new Set(s.topics);
  let wrongOnly = s.wrongOnly;

  const levelBtns = [
    [1, 'Basic', 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅎ + ㅏㅓㅗㅜㅡㅣ'],
    [2, 'All', '+ ㅊㅋㅌㅍ + ㅑㅕㅛㅠ'],
  ].map(([lv, title, sub]) => h('button', { class: 'opt-card', type: 'button', onclick: () => { level = lv; sync(); } },
    h('b', {}, title), h('span', { class: 'ko' }, sub)));
  const allChip = h('button', { class: 'chip', type: 'button', onclick: () => { topics.clear(); sync(); } }, 'All topics');
  const topicChips = TOPICS.map(([key, label]) => h('button', {
    class: 'chip', type: 'button', onclick: () => { if (topics.has(key)) topics.delete(key); else topics.add(key); sync(); },
  }, label));
  const wrongBtn = h('button', { class: 'chip wrong', type: 'button', onclick: () => { wrongOnly = !wrongOnly; sync(); } }, '🔁 Mistakes only');
  const sync = () => {
    levelBtns.forEach((b, i) => b.classList.toggle('on', i + 1 === level));
    allChip.classList.toggle('on', topics.size === 0);
    topicChips.forEach((c, i) => c.classList.toggle('on', topics.has(TOPICS[i][0])));
    wrongBtn.classList.toggle('on', wrongOnly);
  };
  sync();
  const close = modal(h('div', { class: 'range-modal' },
    h('h2', {}, 'What do you want to practice?'),
    h('div', { class: 'opt-label' }, 'Letters (Stage 1)'),
    h('div', { class: 'opt-cards' }, levelBtns),
    h('div', { class: 'opt-label' }, 'Topics (Stage 2 & 3)'),
    h('div', { class: 'chip-row' }, allChip, topicChips),
    h('div', { class: 'chip-row' }, wrongBtn),
    h('button', {
      class: 'btn primary big', type: 'button', onclick: () => {
        P.setSetting('letterLevel', level);
        P.setSetting('topics', [...topics]);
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
    h('p', { class: 'fine' }, 'Tap a letter to hear it (consonants with ㅏ, vowels with silent ㅇ).'),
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
