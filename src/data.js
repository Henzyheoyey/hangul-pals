// Hangul Pals — level A data
// 1) consonant + vowel jamo for building syllable blocks
// 2) picture words (emoji)  3) simple sentence patterns

// [jamo, initial index in Unicode, romanization, name]
export const CONSONANTS = [
  ['ㄱ', 0, 'g', 'giyeok'], ['ㄴ', 2, 'n', 'nieun'], ['ㄷ', 3, 'd', 'digeut'], ['ㄹ', 5, 'r', 'rieul'],
  ['ㅁ', 6, 'm', 'mieum'], ['ㅂ', 7, 'b', 'bieup'], ['ㅅ', 9, 's', 'siot'], ['ㅇ', 11, '', 'ieung'],
  ['ㅈ', 12, 'j', 'jieut'], ['ㅎ', 18, 'h', 'hieut'],
  // level 2
  ['ㅊ', 14, 'ch', 'chieut'], ['ㅋ', 15, 'k', 'kieuk'], ['ㅌ', 16, 't', 'tieut'], ['ㅍ', 17, 'p', 'pieup'],
].map(([j, idx, rom, name], i) => ({ j, idx, rom, name, level: i < 10 ? 1 : 2 }));

// dir: 'v' = vertical vowel → sits to the RIGHT, 'h' = horizontal vowel → sits BELOW
export const VOWELS = [
  ['ㅏ', 0, 'a', 'v'], ['ㅓ', 4, 'eo', 'v'], ['ㅗ', 8, 'o', 'h'], ['ㅜ', 13, 'u', 'h'], ['ㅡ', 18, 'eu', 'h'], ['ㅣ', 20, 'i', 'v'],
  // level 2
  ['ㅑ', 2, 'ya', 'v'], ['ㅕ', 6, 'yeo', 'v'], ['ㅛ', 12, 'yo', 'h'], ['ㅠ', 17, 'yu', 'h'],
].map(([j, idx, rom, dir], i) => ({ j, idx, rom, dir, level: i < 6 ? 1 : 2 }));

// sounds that learners mix up → used as tricky distractors
export const SIMILAR = {
  'ㄱ': ['ㅋ'], 'ㅋ': ['ㄱ'], 'ㄷ': ['ㅌ', 'ㄹ'], 'ㅌ': ['ㄷ'], 'ㅂ': ['ㅍ', 'ㅁ'], 'ㅍ': ['ㅂ'],
  'ㅈ': ['ㅊ', 'ㅅ'], 'ㅊ': ['ㅈ'], 'ㅅ': ['ㅈ'], 'ㄴ': ['ㄹ', 'ㅁ'], 'ㄹ': ['ㄴ'], 'ㅁ': ['ㅂ', 'ㄴ'],
  'ㅇ': ['ㅎ'], 'ㅎ': ['ㅇ'],
  'ㅏ': ['ㅓ', 'ㅑ'], 'ㅓ': ['ㅏ', 'ㅗ', 'ㅕ'], 'ㅗ': ['ㅜ', 'ㅓ', 'ㅛ'], 'ㅜ': ['ㅗ', 'ㅡ', 'ㅠ'], 'ㅡ': ['ㅜ', 'ㅣ'],
  'ㅣ': ['ㅡ'], 'ㅑ': ['ㅏ', 'ㅕ'], 'ㅕ': ['ㅓ', 'ㅑ'], 'ㅛ': ['ㅗ', 'ㅠ'], 'ㅠ': ['ㅜ', 'ㅛ'],
};

// final consonants (받침) — the 6 clearest ending sounds; [jamo, final index in Unicode, romanization]
export const FINALS = [
  ['ㄱ', 1, 'k'], ['ㄴ', 4, 'n'], ['ㄹ', 8, 'l'], ['ㅁ', 16, 'm'], ['ㅂ', 17, 'p'], ['ㅇ', 21, 'ng'],
].map(([j, fidx, rom]) => ({ j, fidx, rom }));

// ending sounds learners mix up (n/ng, m/p, k/ng, l/n)
export const FINAL_SIMILAR = {
  'ㄴ': ['ㅇ', 'ㅁ'], 'ㅇ': ['ㄴ', 'ㄱ'], 'ㅁ': ['ㅂ', 'ㄴ'], 'ㅂ': ['ㅁ'], 'ㄱ': ['ㅇ'], 'ㄹ': ['ㄴ'],
};

// syllables that are real words on their own
const SYLLABLE_WORDS = {
  '나': 'I, me', '너': 'you', '저': 'I (polite)', '오': 'five', '이': 'two · tooth', '사': 'four', '구': 'nine',
  '무': 'radish', '비': 'rain', '소': 'cow', '차': 'tea · car', '코': 'nose', '파': 'green onion', '자': 'ruler',
  '다': 'all', '주': 'week', '키': 'height · key', '수': 'number', '도': 'also, too', '아': 'ah!', '배': 'pear',
  // with a final consonant
  '곰': 'bear', '공': 'ball', '물': 'water', '밥': 'rice, meal', '집': 'house', '문': 'door', '손': 'hand',
  '발': 'foot', '달': 'moon', '말': 'horse · words', '입': 'mouth', '눈': 'eye · snow', '산': 'mountain',
  '강': 'river', '돈': 'money', '방': 'room', '밤': 'night', '몸': 'body', '봄': 'spring', '국': 'soup',
  '금': 'gold', '길': 'road', '김': 'seaweed', '감': 'persimmon', '일': 'one · work', '삼': 'three',
  '십': 'ten', '만': 'ten thousand', '양': 'sheep', '잠': 'sleep', '섬': 'island', '줄': 'line', '안': 'inside',
  '반': 'half · class', '선': 'line', '성': 'castle', '술': 'alcohol', '남': 'south',
  '별': 'star', '병': 'bottle', '콩': 'bean', '칠': 'seven', '팔': 'eight · arm', '탑': 'tower',
  '형': 'big brother', '영': 'zero', '육': 'six', '약': 'medicine', '창': 'window', '침': 'spit', '컵': 'cup',
};

export const compose = (c, v, f = null) => String.fromCharCode(0xAC00 + (c.idx * 21 + v.idx) * 28 + (f ? f.fidx : 0));
// ㄹ sounds like "r" at the start but "l" at the bottom
export const romOf = (c, v, f = null) => c.rom + v.rom + (f ? f.rom : '');

// kind: 'cv' = consonant + vowel (가), 'cvc' = with a final consonant (각)
export function syllables(level = 2, kind = 'cv') {
  const out = [];
  for (const c of CONSONANTS) for (const v of VOWELS) {
    if (c.level > level || v.level > level) continue;
    for (const f of kind === 'cvc' ? FINALS : [null]) {
      const ch = compose(c, v, f);
      out.push({ id: 's-' + ch, ch, c, v, f, rom: romOf(c, v, f), word: SYLLABLE_WORDS[ch] || null, level: Math.max(c.level, v.level) });
    }
  }
  return out;
}

// ---------- picture words ----------
// [korean, romanization, english, emoji, topic, article]
const WORDS = [
  ['사과', 'sagwa', 'apple', '🍎', 'food', 'an'], ['바나나', 'banana', 'banana', '🍌', 'food', 'a'],
  ['딸기', 'ttalgi', 'strawberry', '🍓', 'food', 'a'], ['수박', 'subak', 'watermelon', '🍉', 'food', 'a'],
  ['토마토', 'tomato', 'tomato', '🍅', 'food', 'a'], ['당근', 'danggeun', 'carrot', '🥕', 'food', 'a'],
  ['우유', 'uyu', 'milk', '🥛', 'food', ''], ['물', 'mul', 'water', '💧', 'food', ''],
  ['커피', 'keopi', 'coffee', '☕', 'food', ''], ['빵', 'ppang', 'bread', '🍞', 'food', ''],
  ['밥', 'bap', 'rice', '🍚', 'food', ''], ['피자', 'pija', 'pizza', '🍕', 'food', ''],
  ['라면', 'ramyeon', 'ramen', '🍜', 'food', ''], ['계란', 'gyeran', 'egg', '🥚', 'food', 'an'],
  ['주스', 'juseu', 'juice', '🧃', 'food', ''], ['케이크', 'keikeu', 'cake', '🍰', 'food', ''],
  ['사탕', 'satang', 'candy', '🍬', 'food', ''],

  ['개', 'gae', 'dog', '🐶', 'animal', 'a'], ['고양이', 'goyangi', 'cat', '🐱', 'animal', 'a'],
  ['새', 'sae', 'bird', '🐦', 'animal', 'a'], ['물고기', 'mulgogi', 'fish', '🐟', 'animal', 'a'],
  ['소', 'so', 'cow', '🐮', 'animal', 'a'], ['돼지', 'dwaeji', 'pig', '🐷', 'animal', 'a'],
  ['토끼', 'tokki', 'rabbit', '🐰', 'animal', 'a'], ['곰', 'gom', 'bear', '🐻', 'animal', 'a'],
  ['말', 'mal', 'horse', '🐴', 'animal', 'a'], ['호랑이', 'horangi', 'tiger', '🐯', 'animal', 'a'],
  ['오리', 'ori', 'duck', '🦆', 'animal', 'a'], ['원숭이', 'wonsungi', 'monkey', '🐵', 'animal', 'a'],

  ['책', 'chaek', 'book', '📕', 'thing', 'a'], ['연필', 'yeonpil', 'pencil', '✏️', 'thing', 'a'],
  ['가방', 'gabang', 'bag', '🎒', 'thing', 'a'], ['시계', 'sigye', 'watch', '⌚', 'thing', 'a'],
  ['컴퓨터', 'keompyuteo', 'computer', '💻', 'thing', 'a'], ['휴대폰', 'hyudaepon', 'phone', '📱', 'thing', 'a'],
  ['우산', 'usan', 'umbrella', '☂️', 'thing', 'an'], ['모자', 'moja', 'hat', '🧢', 'thing', 'a'],
  ['열쇠', 'yeolsoe', 'key', '🔑', 'thing', 'a'], ['공', 'gong', 'ball', '⚽', 'thing', 'a'],
  ['꽃', 'kkot', 'flower', '🌸', 'thing', 'a'], ['선물', 'seonmul', 'gift', '🎁', 'thing', 'a'],
  ['편지', 'pyeonji', 'letter', '✉️', 'thing', 'a'],

  ['자동차', 'jadongcha', 'car', '🚗', 'ride', 'a'], ['버스', 'beoseu', 'bus', '🚌', 'ride', 'a'],
  ['자전거', 'jajeongeo', 'bicycle', '🚲', 'ride', 'a'], ['비행기', 'bihaenggi', 'airplane', '✈️', 'ride', 'an'],
  ['집', 'jip', 'house', '🏠', 'place', 'a'], ['학교', 'hakgyo', 'school', '🏫', 'place', 'a'],
  ['병원', 'byeongwon', 'hospital', '🏥', 'place', 'a'], ['식당', 'sikdang', 'restaurant', '🍽️', 'place', 'a'],
  ['의자', 'uija', 'chair', '🪑', 'home', 'a'], ['침대', 'chimdae', 'bed', '🛏️', 'home', 'a'],
  ['문', 'mun', 'door', '🚪', 'home', 'a'], ['창문', 'changmun', 'window', '🪟', 'home', 'a'],

  ['눈', 'nun', 'eye', '👁️', 'body', 'an'], ['코', 'ko', 'nose', '👃', 'body', 'a'],
  ['입', 'ip', 'mouth', '👄', 'body', 'a'], ['손', 'son', 'hand', '✋', 'body', 'a'],
  ['귀', 'gwi', 'ear', '👂', 'body', 'an'], ['발', 'bal', 'foot', '🦶', 'body', 'a'],

  ['아기', 'agi', 'baby', '👶', 'people', 'a'], ['의사', 'uisa', 'doctor', '🧑‍⚕️', 'people', 'a'],
  ['선생님', 'seonsaengnim', 'teacher', '🧑‍🏫', 'people', 'a'], ['경찰', 'gyeongchal', 'police officer', '👮', 'people', 'a'],
  ['요리사', 'yorisa', 'chef', '🧑‍🍳', 'people', 'a'], ['학생', 'haksaeng', 'student', '🧑‍🎓', 'people', 'a'],

  ['해', 'hae', 'sun', '☀️', 'nature', 'the'], ['달', 'dal', 'moon', '🌙', 'nature', 'the'],
  ['별', 'byeol', 'star', '⭐', 'nature', 'a'], ['비', 'bi', 'rain', '🌧️', 'nature', ''],
  ['나무', 'namu', 'tree', '🌳', 'nature', 'a'], ['눈', 'nun', 'snow', '❄️', 'nature', ''],
];

export const TOPICS = [
  ['food', '🍎 Food'], ['animal', '🐶 Animals'], ['thing', '🎒 Things'], ['home', '🛋️ Home'], ['ride', '🚗 Rides'], ['place', '🏫 Places'],
  ['body', '✋ Body'], ['people', '🧑 People'], ['nature', '☀️ Nature'],
];

// ---------- reading any syllable (for the block breakdown under each word) ----------
const INI = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const INI_ROM = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h'];
const MED = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
const MED_ROM = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i'];
const FIN = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const FIN_ROM = ['', 'k', 'k', 'k', 'n', 'n', 'n', 't', 'l', 'k', 'm', 'l', 'l', 'l', 'p', 'l', 'm', 'p', 'p', 't', 't', 'ng', 't', 't', 'k', 't', 'p', 't'];

// letters Stage 1 teaches at each letter level (level 3 = not taught in Stage 1 yet)
const taughtIni = (i) => CONSONANTS.find((c) => c.idx === i)?.level ?? 3;
const taughtMed = (i) => VOWELS.find((v) => v.idx === i)?.level ?? 3;
const taughtFin = (i) => (i === 0 || FINALS.some((f) => f.fidx === i) ? 1 : 3);

// short tips for letters that Stage 1 doesn't teach
const NEW_TIPS = {
  'ㄲ': 'double ㄱ — a tense, stronger “kk”', 'ㄸ': 'double ㄷ — a tense “tt”', 'ㅃ': 'double ㅂ — a tense “pp”',
  'ㅆ': 'double ㅅ — a tense “ss”', 'ㅉ': 'double ㅈ — a tense “jj”',
  'ㅐ': 'ㅏ + ㅣ squeezed together — sounds like “e” in bed', 'ㅔ': 'ㅓ + ㅣ — also sounds like “e” in bed',
  'ㅒ': 'ㅑ + ㅣ — “ye”', 'ㅖ': 'ㅕ + ㅣ — “ye”',
  'ㅘ': 'ㅗ + ㅏ → “wa”', 'ㅙ': 'ㅗ + ㅐ → “wae”', 'ㅚ': 'ㅗ + ㅣ → sounds like “we”', 'ㅝ': 'ㅜ + ㅓ → “wo”',
  'ㅞ': 'ㅜ + ㅔ → “we”', 'ㅟ': 'ㅜ + ㅣ → “wi”', 'ㅢ': 'ㅡ + ㅣ → “ui”',
};
const finTip = (j) => `${j} at the bottom is cut short — it sounds like “${FIN_ROM[FIN.indexOf(j)]}”`;

export function splitSyllable(ch) {
  const k = ch.charCodeAt(0) - 0xAC00;
  if (k < 0 || k > 11171) return null;
  const ci = Math.floor(k / 588), vi = Math.floor((k % 588) / 28), fi = k % 28;
  return {
    ch,
    c: { j: INI[ci], rom: INI_ROM[ci], level: taughtIni(ci) },
    v: { j: MED[vi], rom: MED_ROM[vi], level: taughtMed(vi) },
    f: fi ? { j: FIN[fi], rom: FIN_ROM[fi], level: taughtFin(fi) } : null,
    rom: INI_ROM[ci] + MED_ROM[vi] + FIN_ROM[fi],
  };
}

// 1 = readable with Stage 1 basic letters, 2 = needs Stage 1 "all letters", 3 = has letters Stage 1 doesn't teach
export function readLevel(ko) {
  let m = 1;
  for (const ch of ko) {
    const s = splitSyllable(ch);
    m = Math.max(m, s.c.level, s.v.level, s.f ? s.f.level : 1);
  }
  return m;
}

// letters in a word that are new for someone who learned Stage 1 up to `known`
export function newLetters(ko, known = 2) {
  const out = [];
  for (const ch of ko) {
    const s = splitSyllable(ch);
    for (const [part, where] of [[s.c, 'start'], [s.v, 'vowel'], [s.f, 'bottom']]) {
      if (!part || part.level <= known || out.some((o) => o.j === part.j && o.where === where)) continue;
      out.push({ j: part.j, where, tip: part.level === 2 ? `“${part.rom}” — practice it in Stage 1 with “All letters”` : where === 'bottom' ? finTip(part.j) : NEW_TIPS[part.j] || `“${part.rom}”` });
    }
  }
  return out;
}

export const words = WORDS.map(([ko, rom, en, emoji, topic, art]) => ({
  id: `w-${ko}-${en}`, ko, rom, en, emoji, topic, art, level: readLevel(ko),
}));

// ---------- grammar helpers ----------
export const hasBatchim = (word) => {
  const code = word.charCodeAt(word.length - 1) - 0xAC00;
  return code >= 0 && code < 11172 && code % 28 !== 0;
};
const copula = (ko) => (hasBatchim(ko) ? '이에요' : '예요');
const subj = (ko) => (hasBatchim(ko) ? '이' : '가');
const topic = (ko) => (hasBatchim(ko) ? '은' : '는');
const a = (w) => (w.art ? w.art + ' ' : '');
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const IS = ['이에요', '예요', '에요', '입니다', '이야', '야'];

export const PATTERNS = [
  {
    key: 'this', topics: ['food', 'animal', 'thing', 'home', 'ride', 'body', 'nature'],
    en: (w) => `This is ${a(w)}${w.en}.`, ko: (w) => `이것은 ${w.ko}${copula(w.ko)}.`,
    pattern: 'This is ~  →  이것은 ~이에요 / 예요', ends: IS,
    tip: (w) => `${w.ko} ends in ${hasBatchim(w.ko) ? 'a consonant → 이에요' : 'a vowel → 예요'}`,
  },
  {
    key: 'iam', topics: ['people'],
    en: (w) => `I am ${a(w)}${w.en}.`, ko: (w) => `저는 ${w.ko}${copula(w.ko)}.`,
    pattern: 'I am ~  →  저는 ~이에요 / 예요', ends: IS,
    tip: (w) => `${w.ko} ends in ${hasBatchim(w.ko) ? 'a consonant → 이에요' : 'a vowel → 예요'}`,
  },
  {
    key: 'here', topics: ['place'],
    en: (w) => `This place is ${a(w)}${w.en}.`, ko: (w) => `여기는 ${w.ko}${copula(w.ko)}.`,
    pattern: 'This place is ~  →  여기는 ~이에요 / 예요', ends: IS,
    tip: (w) => `${w.ko} ends in ${hasBatchim(w.ko) ? 'a consonant → 이에요' : 'a vowel → 예요'}`,
  },
  {
    key: 'have', topics: ['food', 'animal', 'thing'],
    en: (w) => `I have ${a(w)}${w.en}.`, ko: (w) => `${w.ko}${subj(w.ko)} 있어요.`,
    pattern: 'I have ~  →  ~이 / 가 있어요', ends: ['있어요', '있습니다', '있어'],
    tip: (w) => `${w.ko} ends in ${hasBatchim(w.ko) ? 'a consonant → 이' : 'a vowel → 가'}`,
  },
  {
    key: 'please', topics: ['food', 'thing'],
    en: (w) => `${cap(w.en)}, please.`, ko: (w) => `${w.ko} 주세요.`,
    pattern: '~, please  →  ~ 주세요', ends: ['주세요', '줘요', '주십시오', '줘'],
    tip: () => '주세요 = please give me',
  },
  {
    key: 'where', topics: ['thing', 'home', 'ride', 'place', 'animal'],
    en: (w) => `Where is the ${w.en}?`, ko: (w) => `${w.ko}${topic(w.ko)} 어디 있어요?`,
    pattern: 'Where is ~?  →  ~은 / 는 어디 있어요?', ends: ['어디'],
    tip: (w) => `${w.ko} ends in ${hasBatchim(w.ko) ? 'a consonant → 은' : 'a vowel → 는'}`,
  },
];

export const patternsFor = (w) => PATTERNS.filter((p) => p.topics.includes(w.topic));

// Big grammar slips: the ending/particle that depends on the final consonant (받침).
// 곰예요 → 곰이에요 · 사과이에요 → 사과예요 · 곰가 → 곰이 · 사과은 → 사과는
export function koreanIssues(raw, w, p) {
  const t = raw.replace(/[^가-힣]/g, '');
  const n = w.ko, b = hasBatchim(n);
  const out = [];
  const why = b ? `${n} ends in a consonant (받침)` : `${n} ends in a vowel`;
  if (['this', 'iam', 'here'].includes(p.key)) {
    if (b && (t.includes(n + '예요') || (t.includes(n + '에요') && !t.includes(n + '이에요'))))
      out.push({ label: '이에요', text: `${why} → ${n}이에요` });
    if (!b && t.includes(n + '이에요')) out.push({ label: '예요', text: `${why} → ${n}예요` });
  }
  if (p.key === 'have') {
    if (b && t.includes(n + '가')) out.push({ label: '이 / 가', text: `${why} → ${n}이 있어요` });
    if (!b && t.includes(n + '이있')) out.push({ label: '이 / 가', text: `${why} → ${n}가 있어요` });
  }
  if (p.key === 'where') {
    if (b && t.includes(n + '는')) out.push({ label: '은 / 는', text: `${why} → ${n}은 어디 있어요?` });
    if (!b && t.includes(n + '은')) out.push({ label: '은 / 는', text: `${why} → ${n}는 어디 있어요?` });
  }
  return out;
}

// the cleanest reading among the recognizer's guesses (so a mishearing doesn't cost points)
export function bestKoreanIssues(transcripts, w, p) {
  let best = null;
  for (const t of transcripts.filter((x) => x && sentenceMatch([x], w, p))) {
    const r = koreanIssues(t, w, p);
    if (!best || r.length < best.length) best = r;
    if (!r.length) break;
  }
  return best || [];
}

// spoken Korean contains the word + the sentence ending?
export function sentenceMatch(transcripts, w, p) {
  for (const raw of transcripts) {
    const t = raw.replace(/[^가-힣0-9a-z]/gi, '');
    if (t.includes(w.ko) && p.ends.some((e) => t.includes(e))) return true;
  }
  return false;
}
