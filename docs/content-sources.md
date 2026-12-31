# Content Source Registry & Attribution Policy

Wird follows strict provenance rules: **no religious text, translation, reference, or hadith grade is fabricated or AI-generated.**

## Planned & Active Sources

| ID | Category | Provider / Dataset | Status | Attribution & Notes |
| --- | --- | --- | --- | --- |
| `adhan-js` | Prayer Times & Qibla | `adhan` (Batoul Apps, MIT) | **Active** | Pure astronomical calculation performed offline on-device. Method and Asr juristic choices are always shown. |
| `intl-hijri` | Hijri Date | Browser `Intl.DateTimeFormat` (`islamic-umalqura`) | **Active** | Displayed as an estimate; local moon sighting may differ by ±1 day. |
| `quran-verified` | Quran Text & Translations (EN/BN) | Candidate: Quran.com API v4 / Tanzil / AlQuran Cloud | **Evaluating (Phase 3)** | Must confirm license, exact Uthmani script integrity, and English/Bangla translator credits before enabling. |
| `dua-verified` | Authentic Duas | Candidate: Verified Hisn al-Muslim structured dataset | **Evaluating (Phase 4)** | Every dua requires Arabic text, EN/BN translation, and verified source reference without invented reward claims. |
| `hadith-verified` | Hadith Collections | Candidate: Sunnah.com / licensed open collections | **Evaluating (Phase 4)** | Collection, book, hadith number, and grading source must remain separate from text. Never invent a grade. |

## Update Policy

1. Record provider name, dataset version, URL, license, and retrieval date in `src/domain/contentSources.ts`.
2. Preserve canonical Arabic text verbatim; do not normalize or modify diacritics inside UI components.
3. Keep user notes and bookmarks separate from canonical content records.
