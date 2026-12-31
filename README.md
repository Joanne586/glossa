# Glossa — Fieldwork & Language Documentation App

An offline-first **React Native / Expo (SDK 58)** mobile app for iOS and Android built for linguists, language documentarians, and learners.

## Features

- **Field Lexicon (`src/screens/LexiconScreen.tsx`)**
  - Searchable dictionary cards with headword, IPA transcription, part of speech, gloss, consultant notes, semantic tags, and SM-2 mastery status.
  - Quick **IPA symbol palette** inside the entry editor (`ʃ`, `ʒ`, `tʃ`, `dʒ`, `ŋ`, `ɲ`, `ʔ`, `ɾ`, `β`, `ɣ`, `kp`, `gb`, `ɛ`, `ɔ`, `ɪ`, `ʊ`, `ə`, `ː`, `ˈ`, tone diacritics).
- **Audio Recording & Playback (`src/components/AudioRecorderBar.tsx`)**
  - Built on `expo-audio` with iOS/Android microphone permissions and persistent offline clip storage via Expo SDK 58 `expo-file-system` (`Paths`, `Directory`, `File`).
- **Leipzig 3-Tier Interlinear Glossing (`src/screens/GlossingScreen.tsx`)**
  - Horizontally scrollable aligned `surface / morpheme / GLOSS` columns with free translation.
  - **Auto-tokenize** sentence splitter and quick **Leipzig abbreviation chips** (`1SG`, `3SG`, `PL`, `PROG`, `LOC`, `CAUS`, etc.).
- **Spaced Repetition & Quiz Studio (`src/screens/ReviewScreen.tsx`)**
  - Modified **SM-2 scheduler** (`src/utils/srs.ts`) with `Again / Hard / Good / Easy` interval previews and prompt direction toggle (`Word → Gloss` / `Gloss → Word`).
  - Interactive 4-option multiple-choice recall quiz.
- **Offline-First Projects & Archive (`src/screens/ProjectsScreen.tsx`)**
  - Persists locally via `AsyncStorage` — works completely offline in the field.
  - Preloaded with **7 diverse starter languages** across 5 families (**Swahili, Igbo, Hausa, Yorùbá, Cusco Quechua, Japanese, Arabic**), plus a first-run language picker and a tappable header switcher so you can work on any language.
  - Built-in **JSON**, **CSV (RFC 4180)**, and **LaTeX (`gb4e`)** file exporters via native Android/iOS share sheet (`expo-sharing`).
  - In-app **Privacy Policy & Offline Guarantee** modal.
  - Global `ErrorBoundary` crash recovery and Android hardware Back handling during review sessions.
  - `0.75×` slow-motion playback toggle inside the field audio recorder for close tone/consonant transcription.

## Getting Started

```bash
cd glossa
npm install
npx expo start
```

- Scan the QR code with **Expo Go** on iOS or Android, or press `i` (iOS Simulator) / `a` (Android Emulator).
- Type check: `npx tsc --noEmit`
- Health check: `npx expo-doctor`
- Android JS bundle check: `npx expo export --platform android`

## Google Play Store Release

Everything needed for Google Play Console is in `play-store/` and `eas.json`:
- `eas.json` — EAS Build profiles (`development`, `preview` APK, `production` signed `.aab`)
- `play-store/icon-512.png` — `512×512` RGB PNG Play Store icon
- `play-store/feature-graphic.png` — `1024×500` RGB PNG Play Store feature graphic
- `play-store/privacy-policy.html` — Hostable offline-first Privacy Policy page
- `play-store/STORE_LISTING.md` — Copy-paste Title, descriptions, Data Safety answers & release notes
- `play-store/RELEASE_CHECKLIST.md` — Step-by-step build, screenshot, signing, and upload guide

```bash
npx eas-cli@latest login
npx eas-cli@latest build:configure
npx eas-cli@latest build --platform android --profile production
```

## Structure

```text
App.tsx
app.json                       # Play Store package, minimal permissions, adaptive icon & splash
eas.json                       # EAS Build & Submit profiles
play-store/                    # Store icon, feature graphic, Privacy Policy, listing & checklist
src/
  theme.ts                     # Archival field-notebook color & font tokens
  types/linguistics.ts         # Data models, IPA symbols, Leipzig tags
  data/seedData.ts             # Yorùbá & Cusco Quechua sample datasets
  storage/GlossaContext.tsx    # AsyncStorage offline state & CRUD
  utils/srs.ts                 # Modified SM-2 scheduler
  utils/audioStorage.ts        # Persistent expo-file-system clip storage
  utils/exporters.ts           # JSON, CSV & LaTeX gb4e exporters + native share sheet
  navigation/AppNavigator.tsx  # 4-tab bottom navigation with safe-area insets & due badge
  components/
    ErrorBoundary.tsx          # Offline-safe runtime crash recovery screen
    AudioRecorderBar.tsx       # expo-audio recording + 0.75x/1x playback bar
    AudioPlayChip.tsx          # Inline playback chip
    InterlinearBlock.tsx       # Leipzig 3-tier aligned gloss block
    EntryModal.tsx             # Add/edit lexicon entry modal
    TextEditorModal.tsx        # Add/edit interlinear gloss modal
  screens/
    LexiconScreen.tsx
    GlossingScreen.tsx
    ReviewScreen.tsx
    ProjectsScreen.tsx
```
