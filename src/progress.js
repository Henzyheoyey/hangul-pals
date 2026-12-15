// progress & settings (saved only in this browser)
const KEY = 'hangul-game.progress.v1';

export const DEFAULT_SETTINGS = {
  tts: true,          // play Korean audio automatically
  sfx: true,          // sound effects
  listenOnly: false,  // stage 1: hide romanization, sound only
  showRom: false,     // stage 2: show romanization under choices
  letterLevel: 1,     // stage 1: 1 = basic letters, 2 = + more letters
  blocks: 'mix',      // stage 1: 'cv' = 가 (2 letters), 'cvc' = 각 (with 받침), 'mix' = half and half
  topics: [],         // stage 2·3: empty = all
  wordLetters: 'learned', // stage 2·3: 'learned' = only words readable with Stage 1 letters, 'all' = every word
  wrongOnly: false,
  voiceMode: 'mic',
  voiceLimit: 5,
  voiceName: '',      // Korean voice picked in Settings ('' = most natural one available)
};

let state = load();
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.items) return { items: s.items, settings: s.settings || {} };
  } catch { /* ignore */ }
  return { items: {}, settings: {} };
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ } }

export function settings() { return { ...DEFAULT_SETTINGS, ...state.settings }; }
export function setSetting(k, v) { state.settings[k] = v; save(); }

export function record(id, stage, ok) {
  const item = (state.items[id] ||= {});
  const s = (item['s' + stage] ||= { c: 0, w: 0, last: null });
  if (ok) s.c++; else s.w++;
  s.last = ok;
  s.at = Date.now();
  save();
}
export function itemStage(id, stage) { return state.items[id]?.['s' + stage] || null; }
export function isWrong(id, stage) {
  const it = state.items[id];
  if (!it) return false;
  return stage ? it['s' + stage]?.last === false : [1, 2, 3].some((n) => it['s' + n]?.last === false);
}
export function stageSummary(ids, stage) {
  let tried = 0, ok = 0;
  for (const id of ids) {
    const s = itemStage(id, stage);
    if (s) { tried++; if (s.last) ok++; }
  }
  return { tried, ok };
}
export function resetProgress() { state.items = {}; save(); }
