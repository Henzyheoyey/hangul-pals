// Korean (and English) text-to-speech + speech recognition
import { settings } from './progress.js';

const hasTTS = typeof window !== 'undefined' && 'speechSynthesis' in window;
const PREFERRED = {
  'ko-KR': ['Yuna', 'Google 한국의', 'Microsoft SunHi', 'Sora', 'Minsu'],
  'en-US': ['Samantha', 'Google US English', 'Microsoft Aria', 'Alex'],
};
const voices = {};
function pickVoices() {
  if (!hasTTS) return;
  const all = speechSynthesis.getVoices();
  for (const lang of Object.keys(PREFERRED)) {
    const vs = all.filter((v) => v.lang.replace('_', '-').startsWith(lang));
    voices[lang] = PREFERRED[lang].map((n) => vs.find((v) => v.name.includes(n))).find(Boolean) || vs[0] || null;
  }
}
if (hasTTS) { pickVoices(); speechSynthesis.addEventListener?.('voiceschanged', pickVoices); }

export function speak(text, { force = false, rate = 0.85, lang = 'ko-KR' } = {}) {
  return new Promise((resolve) => {
    if (!hasTTS || !text || (!force && !settings().tts)) return resolve();
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    if (voices[lang]) u.voice = voices[lang];
    u.rate = rate;
    let done = false;
    const fin = () => { if (!done) { done = true; resolve(); } };
    u.onend = fin; u.onerror = fin;
    setTimeout(fin, 1500 + text.length * 220);
    speechSynthesis.speak(u);
  });
}
export function stopSpeaking() { if (hasTTS) speechSynthesis.cancel(); }

const getSR = () => typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
export const canRecognize = () => !!getSR();

export function createRecognizer(on, lang = 'ko-KR') {
  const SR = getSR();
  const rec = new SR();
  rec.lang = lang;
  rec.continuous = true;
  rec.interimResults = true;
  rec.maxAlternatives = 5;
  rec.onstart = () => on.start?.();
  rec.onaudiostart = () => on.audioStart?.();
  rec.onspeechstart = () => on.speechStart?.();
  rec.onresult = (ev) => {
    for (let i = ev.resultIndex; i < ev.results.length; i++) {
      const r = ev.results[i];
      on.result?.(Array.from(r, (x) => x.transcript), r.isFinal);
    }
  };
  rec.onerror = (ev) => on.error?.(ev.error);
  rec.onend = () => on.end?.();
  return rec;
}
