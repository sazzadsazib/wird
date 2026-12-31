# Wird (وِرْد) — Phase 0 Discovery & Architecture

## 1. Confirmed Decisions

| Decision | Choice | Notes |
| --- | --- | --- |
| Target platform | Web-first responsive PWA | React 19 + TypeScript + Vite + `vite-plugin-pwa` |
| Languages | English (`en`), Bangla (`bn`), Arabic (`ar`) | Full UI switching; Arabic text always rendered RTL with diacritics |
| Data strategy | Local-first + offline math + cached verified APIs | `adhan` library for offline prayer times & Qibla; verified public APIs cached locally in subsequent phases |
| Accounts | None required for MVP | All preferences, bookmarks, and history stay local on the device |
| AI policy | No generative AI for canonical religious text | Never fabricate Quran verses, duas, hadith, references, or grades |

## 2. Architecture Overview

```text
src/
├── styles/       # Centralized design tokens (light/dark) & global RTL/a11y styles
├── domain/       # Pure TypeScript models, prayer math, method metadata, content registry
├── storage/      # Versioned local persistence, export & deletion controls
├── i18n/         # English, Bangla, and Arabic translations + dir/locale provider
├── components/   # Reusable editorial UI primitives & AppShell (bottom nav / sidebar rail)
└── pages/        # Screen-level components (Onboarding, Home, Quran, Explore, Tasbih, Library, Prayer, Qibla, Settings, Sources)
```

### Key architectural rules

1. **Strict layer separation**: UI components never call external APIs directly or perform raw prayer math; they consume typed domain helpers and storage hooks.
2. **No silent fallbacks**: If location permission is denied or compass sensors are unavailable, show honest state messaging and manual fallbacks.
3. **Provenance by design**: Every canonical content item stores a `sourceId` referencing the central `CONTENT_SOURCES` registry.
4. **Offline resilience**: App shell, design assets, prayer calculations, and tasbih work fully offline via the PWA service worker and `adhan`.

## 3. Sitemap & Navigation

### Primary destinations (5 tabs)

1. **Home** (`/`) — Next prayer countdown, today's schedule, quick actions, daily slot, continue reading.
2. **Quran** (`/quran`) — Surah/Juz index, Arabic + translation (EN/BN) reader, audio & bookmarks (Phase 3).
3. **Explore** (`/explore`) — Hub for Duas (Phase 4), Hadith (Phase 4), Prayer Schedule, and Qibla.
4. **Tasbih** (`/tasbih`) — Accessible digital dhikr counter with optional target, haptics, and reset confirmation.
5. **Library** (`/library`) — Saved duas, bookmarked verses, saved hadith, and local history controls.

### Secondary screens

- `/onboarding` — Short, skippable setup (Welcome → Language → Location → Calculation Method → Notifications → Ready).
- `/prayer-times` — Full schedule, calculation & Asr methods, manual minute adjustments, timezone note.
- `/qibla` — Location-based Qibla bearing via `adhan`, calibration guidance, sensor-availability notice.
- `/settings` — Language, theme, Arabic font size, transliteration, prayer methods, location, notifications, data export/clear.
- `/sources` — Content source registry, licensing, AI policy, and About Wird.

## 4. Content-Source Evaluation Checklist

Before enabling any religious content API or dataset in Phases 3–4, verify:

- [ ] Reputable scholarly/community maintainer identified.
- [ ] Terms of service and license explicitly permit offline caching and attribution.
- [ ] Stable verse/dua/hadith identifiers preserved verbatim.
- [ ] Arabic text uses verified Uthmani/standard script with diacritics intact.
- [ ] English and Bangla translators clearly attributed.
- [ ] Hadith grading stored separately with explicit grader/source attribution.
- [ ] Retrieval date and API version logged in `src/domain/contentSources.ts`.

## 5. Prioritised MVP Backlog

### Phase 1 (Completed in this scaffold)
- Design tokens (`#173D2B`, `#142D25`, `#D6E8D5`, `#F7F5EF`, `#202923`, `#737B73`, `#E5E8E1`, `#B99A5B`) + light/dark themes.
- Responsive PWA shell (mobile bottom nav, tablet/desktop sidebar rail).
- Trilingual i18n (`en`, `bn`, `ar`) with dynamic `<html lang dir>`.
- Onboarding flow (skippable, no account required).
- Offline `adhan` prayer calculations, method & Asr selection, manual adjustments.
- Local-first storage with JSON export and full data clear.
- Home dashboard, Prayer Schedule, Qibla bearing screen, working offline Tasbih counter, Library, Explore, Quran shell, Settings, and Sources pages.
- Unit tests for prayer schedule calculation, storage persistence, and i18n rendering.

### Phase 2 — Prayer & Qibla enhancements
- Weekly prayer schedule view & DST boundary tests.
- City search/preset picker with timezone override.
- Browser notification scheduling with clear OS/background limitations.
- DeviceOrientation compass integration with calibration/low-accuracy detection.

### Phase 3 — Quran
- Integrate verified Quran text & English/Bangla translations (cached in IndexedDB).
- Surah & Juz navigation, search, bookmarks, reading progress, and audio playback.

### Phase 4 — Dua & Hadith
- Categorised authentic duas with EN/BN translations and verified references.
- Hadith collections browser with explicit source grading and scholar-difference notices.

### Phase 5 — Quality & Release
- Full accessibility audit (WCAG AA contrast, keyboard nav, screen readers, RTL QA).
- Offline & battery testing across mobile browsers.
- Brand, domain, and trademark verification for **Wird (وِرْد)**.
