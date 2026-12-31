# Google Play Store Listing — Glossa

Use the copy below when filling out **Main store listing**, **App content**, and **Release notes** in Google Play Console.

---

## App Title (max 30 chars)
```text
Glossa: Fieldwork & Lexicon
```
*(27 characters)*

## Short Description (max 80 chars)
```text
Offline linguistics app for lexicons, IPA, audio glossing & SM-2 review.
```
*(72 characters)*

## Full Description (max 4,000 chars)
```text
Glossa is an offline-first mobile notebook built for field linguists, language documentarians, students, and speakers working to record and preserve languages — anywhere, even without internet access.

KEY FEATURES

• Offline Field Lexicon
Document headwords, IPA transcriptions, parts of speech, glosses, consultant metadata, field notes, and semantic tags. Filter and search instantaneously with zero network dependency.

• Quick IPA Symbol Palette
Tap phonetic and tonal symbols (ʃ, ʒ, tʃ, dʒ, ŋ, ɲ, ʔ, ɾ, β, ɣ, kp, gb, ɛ, ɔ, ɪ, ʊ, ə, ː, ˈ, and tone diacritics) straight into your transcription field without switching keyboards.

• On-Device Audio Recording & Slow Playback
Record pronunciations and elicitations directly inside any lexicon entry or glossed text. Replay clips at normal (1×) or slow (0.75×) speed to hear subtle tone contours and consonant clusters clearly. All recordings remain stored privately on your device.

• Leipzig 3-Tier Interlinear Glossing
Paste any utterance to auto-tokenize into editable surface, morpheme, and GLOSS columns with quick Leipzig abbreviation chips (1SG, 3SG, PL, PROG, LOC, CAUS, NMLZ, and more). Add free translations and scroll smoothly across multi-word lines.

• Spaced Repetition (SM-2) & Recall Quiz
Reinforce documented vocabulary with built-in SM-2 flashcards (Again, Hard, Good, Easy) featuring Word → Gloss and Gloss → Word directions, interval previews, and a 4-option multiple-choice recognition quiz.

• Multi-Language Projects & Open Exports
Choose from 7 diverse starter languages (Swahili, Igbo, Hausa, Yorùbá, Cusco Quechua, Japanese, and Arabic) or create unlimited projects for any language or dialect — switch anytime with one tap from the header. Export via Android's share sheet as:
  — JSON (full structured archive backup)
  — CSV (UTF-8 spreadsheet for Excel, Sheets, or FLEx)
  — LaTeX gb4e (\gll interlinear gloss examples for papers)

PRIVACY BY DESIGN
• 100% offline — no account, no cloud sync, no servers
• Zero ads, zero analytics, zero tracking SDKs
• Microphone used only when you explicitly tap Record
```

---

## Store Metadata
- **App category:** Education
- **Tags:** Linguistics, Language learning, Dictionary, Flashcards, Offline
- **Pricing:** Free
- **Contains ads:** No
- **In-app purchases:** No
- **Target age:** Everyone (13+ / General audience — does not target children specifically, collects no data)

## App Content & Data Safety Answers
- **Support email:** `joanneezeh2023@gmail.com`
- **Privacy policy URL:** `https://joanne586.github.io/glossa/privacy-policy.html` *(hosted via GitHub Pages from `docs/`)*
- **Data collection:** Does your app collect or share any of the required user data types? → **No**
  *(Audio recordings are captured strictly at the user's request and remain solely on the user's device; nothing is transmitted off-device to any server or third party.)*
- **Permissions declared:**
  - `android.permission.RECORD_AUDIO` — Optional user-initiated pronunciation recording.
  - `android.permission.MODIFY_AUDIO_SETTINGS` — Standard audio routing for recording/playback.
  - Foreground service permissions (`FOREGROUND_SERVICE*`) are **disabled and blocked** in `app.json`, so no foreground-service video declaration is needed.
- **Financial features / Health / Government / News / COVID:** None.

## Graphics Checklist
- App icon (`512 × 512` PNG, RGB, no alpha): `play-store/icon-512.png` ✅
- Feature graphic (`1024 × 500` PNG, RGB): `play-store/feature-graphic.png` ✅
- Phone screenshots (at least 2, recommended 4–6, PNG/JPEG, 16:9 or 9:16, 1080×2400): capture on a real Android phone or emulator after installing the `preview` APK. Suggested shots:
  1. **Lexicon** tab showing Yorùbá entries with IPA & due badge
  2. **Entry Editor** modal showing the IPA symbol palette & audio recorder
  3. **Glossing** tab showing Leipzig 3-tier interlinear glosses
  4. **Review** tab showing an active SM-2 flashcard or quiz
  5. **Languages** tab showing multi-project view & JSON/CSV/LaTeX export

## v1.0.0 Release Notes (`en-US`)
```text
Initial release of Glossa!
• Offline-first field lexicon with quick IPA symbol palette and POS filtering
• On-device audio recording with 0.75× slow playback for close transcription
• Leipzig 3-tier interlinear gloss editor with auto-tokenizer and gloss chips
• SM-2 spaced-repetition flashcards and 4-option recall quiz
• Export projects as JSON, CSV, or LaTeX (gb4e)
• Starter Yorùbá and Cusco Quechua fieldwork datasets included
```
