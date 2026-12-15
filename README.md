# Hangul Pals 한글 짝꿍

A 3-stage Korean game for English speakers (level A). Same structure as 구동사 짝꿍.

| Stage | How it works | Why |
| --- | --- | --- |
| 1 · Build Blocks | Hear/see a sound (e.g. **sa**, **gom**), pick a consonant (man), a vowel (woman) and — for 3-letter blocks — a final consonant (받침, bottom row). The block preview shows the vowel going right (ㅏㅓㅣ…) or below (ㅗㅜㅡ…) and the 받침 at the bottom. Similar sounds (ㄱ/ㅋ, ㅓ/ㅗ, final ㄴ/ㅇ, ㅁ/ㅂ…) show up as traps. | See how letters snap into one syllable block |
| 2 · Picture Pick | See an emoji picture, pick the Korean word from 4. By default only words you can read with the Stage 1 letters come up; each answer card breaks the word into the blocks you built (나무 = ㄴ+ㅏ · ㅁ+ㅜ) and marks new letters with ✨. | Read real words with the blocks you built, linked straight to pictures |
| 3 · Say It | See a picture + English sentence (“This is a bear.”), say it in Korean (이것은 곰이에요). Korean speech recognition checks for the word + the sentence ending. | Get sentences into your mouth |

- 140 two-letter syllables (basic: 10 consonants × 6 vowels, all: 14 × 10) plus 840 with 받침 (finals ㄱㄴㄹㅁㅂㅇ; real words like 곰, 물, 집 come up more often) — choose 2 letters, + 받침, or a mix (default), 72 picture words in 9 topics, 6 sentence patterns (이에요/예요, 저는, 여기는, 이/가 있어요, 주세요, 은/는 어디 있어요?) with the right particle picked by final consonant.
- Korean audio (TTS), romanization hints, listen-only mode, a “My mistakes” list in the Range picker (tap to hear, practice per stage), word book with a tappable letter chart.
- Progress is saved only in the browser (localStorage).

## Play

https://henzyheoyey.github.io/hangul-pals/

## Run

```bash
npm install
npm run dev
```

→ http://localhost:5191 — use **Chrome** or **Safari** for microphone grading in stage 3.

Deploy to GitHub Pages: `npm run deploy`
