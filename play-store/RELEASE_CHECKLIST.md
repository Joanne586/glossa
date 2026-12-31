# Google Play Store Release Checklist — Glossa

Your codebase, icons, feature graphic, Privacy Policy, permissions, and `eas.json` are ready. Follow these steps to build the signed `.aab` and publish **Glossa** to Google Play Console.

## 1. Personalize Before First Upload (One-Time)
- [ ] In `app.json`, confirm or change `"android.package": "com.glossaapp.fieldwork"` to a unique reverse-DNS ID you own (cannot be changed after first Play Console upload!).
- [x] Support email set to `joanneezeh2023@gmail.com` in `play-store/privacy-policy.html`, `play-store/STORE_LISTING.md`, and the in-app Privacy Policy modal.
- [x] Privacy Policy hosted on GitHub Pages: `https://joanne586.github.io/glossa/privacy-policy.html`

## 2. Build the Signed Release Bundle (`.aab`) with Expo EAS
Because this Linux VM does not ship with the Android NDK (required to compile React Native 0.88 native C++ modules locally), build the signed `.aab` using Expo's cloud builder (free tier works great):

```bash
cd glossa
npx eas-cli@latest login
npx eas-cli@latest build:configure   # links projectId in app.json
npx eas-cli@latest build --platform android --profile preview     # optional: installable APK for testing on your phone & taking screenshots
npx eas-cli@latest build --platform android --profile production  # signed .aab for Google Play Console!
```

When prompted to generate an Android Keystore, select **Yes** — Expo securely stores and manages your upload key for future updates.

## 3. Capture Phone Screenshots
Install the `preview` APK on an Android phone (or emulator) and take 4–5 vertical screenshots (`9:16` / `1080×2400`):
1. Field Lexicon (Yorùbá sample entries)
2. Entry Editor with IPA quick-symbol palette & Audio Recorder
3. Leipzig 3-Tier Interlinear Glosses
4. SM-2 Flashcard or Multiple-Choice Quiz
5. Languages & JSON / CSV / LaTeX Export modal

## 4. Upload to Google Play Console
1. Open [Google Play Console](https://play.google.com/console) → **Create app**.
2. Enter Title (`Glossa: Fieldwork & Lexicon`), default language (`English`), type (`App`), **Free**.
3. Complete **App content** (Privacy policy URL, Ads: No, Content rating, Target audience, Data safety: No data collected/shared) using `play-store/STORE_LISTING.md`.
4. Open **Main store listing** and upload:
   - App icon: `play-store/icon-512.png` (`512×512`)
   - Feature graphic: `play-store/feature-graphic.png` (`1024×500`)
   - Phone screenshots captured in Step 3
   - Title, Short description, and Full description from `play-store/STORE_LISTING.md`
5. Go to **Testing → Internal testing → Create new release** and upload the `.aab` downloaded from EAS Build (or run `npx eas-cli@latest submit --platform android --profile production`).
6. Verify the app installs cleanly on a physical Android device via the Internal Testing link (test adding an entry, recording & playing audio at `0.75×`, glossing a sentence, reviewing flashcards, pressing Android Back, and exporting CSV/JSON/LaTeX).
7. Note for new personal Play Console accounts (created after Nov 2023): Google requires a **Closed testing** track with **12+ opted-in testers for 14 continuous days** before unlocking Production access. Organization accounts can promote to Production immediately after review.
