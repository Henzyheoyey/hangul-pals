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

// syllables that are real words on their own
const SYLLABLE_WORDS = {
  '나': 'I, me', '너': 'you', '저': 'I (polite)', '오': 'five', '이': 'two · tooth', '사': 'four', '구': 'nine',
  '무': 'radish', '비': 'rain', '소': 'cow', '차': 'tea · car', '코': 'nose', '파': 'green onion', '자': 'ruler',
  '다': 'all', '주': 'week', '키': 'height · key', '수': 'number', '도': 'also, too', '아': 'ah!', '배': 'pear',
};

export const compose = (c, v) => String.fromCharCode(0xAC00 + (c.idx * 21 + v.idx) * 28);

export function syllables(level = 2) {
  const out = [];
  for (const c of CONSONANTS) for (const v of VOWELS) {
    if (c.level > level || v.level > level) continue;
    const ch = compose(c, v);
    out.push({ id: 's-' + ch, ch, c, v, rom: c.rom + v.rom, word: SYLLABLE_WORDS[ch] || null, level: Math.max(c.level, v.level) });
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

export const words = WORDS.map(([ko, rom, en, emoji, topic, art]) => ({
  id: `w-${ko}-${en}`, ko, rom, en, emoji, topic, art,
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

// spoken Korean contains the word + the sentence ending?
export function sentenceMatch(transcripts, w, p) {
  for (const raw of transcripts) {
    const t = raw.replace(/[^가-힣0-9a-z]/gi, '');
    if (t.includes(w.ko) && p.ends.some((e) => t.includes(e))) return true;
  }
  return false;
}
