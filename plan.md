# Wird (وِرْد) --- Complete Product Prompt & Development Roadmap

> **Product name:** Wird\
> **Arabic name:** وِرْد\
> **Tagline:** Your daily companion in faith.\
> **Product category:** Islamic daily-practice, worship and learning
> companion\
> **Working definition:** Wird refers to a regular devotional practice,
> remembrance or daily recitation.\
> **Naming note:** Wird is the chosen working product name. Before
> public release, verify domain, app-store, company-name and trademark
> availability.

------------------------------------------------------------------------

# 1. Master Prompt

Act as a senior product manager, UX researcher, product designer, mobile
architect, full-stack engineer and QA lead. Design and build **Wird
(وِرْد)**, a polished, trustworthy, accessible Islamic companion app.

Wird brings essential Islamic daily-practice and learning tools into one
coherent experience:

-   Accurate local prayer times and user-controlled prayer notifications
-   Quran reading and listening
-   Authentic duas with Arabic, transliteration, translation and
    references
-   Hadith browsing with collection details and authenticity information
    where available
-   Digital tasbih / dhikr counter
-   Qibla direction
-   Daily reminders and saved content
-   Personal preferences, accessibility and privacy controls

The app should feel peaceful, respectful, modern, dependable and
genuinely useful. Avoid a generic template aesthetic or an overly
decorative religious interface. Use restrained Islamic visual cues,
excellent typography, thoughtful spacing and clear information
hierarchy.

## Core product principles

1.  **Accuracy before novelty.** Religious text, translations, hadith
    grading, prayer calculations and Qibla information must come from
    clearly identified, reputable sources.
2.  **Show provenance.** Display references and source details wherever
    religious content is presented.
3.  **Never fabricate religious content.** Do not generate Quran verses,
    hadith, Arabic duas, translations, references or authenticity grades
    using an AI model.
4.  **Respect legitimate differences.** Prayer calculation methods, Asr
    methods and other scholarly differences should be configurable and
    explained neutrally.
5.  **Privacy by default.** Location, reminders, saved content and
    personal activity must be handled transparently. Request permissions
    only when a feature needs them.
6.  **Useful offline support.** Previously downloaded or cached content
    and saved duas should remain accessible offline where licensing
    permits.
7.  **No guilt-based engagement.** Avoid manipulative streak messaging,
    shame, fear or pressure. All reminders should be user-controlled.
8.  **Accessible for everyone.** Support scalable text, screen readers,
    sufficient contrast, right-to-left Arabic layout and clear touch
    targets.
9.  **No false certainty.** Communicate limitations in prayer
    calculations, compass readings, notifications and source coverage.
10. **Keep the core experience simple.** Users should be able to reach
    frequently used features quickly.

------------------------------------------------------------------------

# 2. Brand Identity

## Brand

-   **Name:** Wird
-   **Arabic:** وِرْد
-   **Meaning inspiration:** A regular devotional practice, remembrance
    or daily recitation.
-   **Tagline:** Your daily companion in faith.
-   **Personality:** Calm, sincere, welcoming, dependable, thoughtful
    and contemporary.
-   **Writing tone:** Clear, respectful, warm and never preachy.

## Visual direction

Use a natural, restrained colour palette.

  Role                   Suggested colour
  ---------------------- ------------------
  Primary forest green   `#173D2B`
  Deep background        `#142D25`
  Sage                   `#D6E8D5`
  Warm ivory             `#F7F5EF`
  Main text              `#202923`
  Muted text             `#737B73`
  Subtle border          `#E5E8E1`
  Accent gold            `#B99A5B`

Use design tokens so colours can be adjusted centrally. Verify contrast
ratios for text, icons and controls.

## UI principles

-   Clean, calm and editorial rather than ornamental.
-   Use cards only when they improve grouping or scanning.
-   Avoid excessive gradients, glassmorphism, glowing effects and
    decorative crescent/moon imagery.
-   Use a consistent spacing scale, corner radius, icon family and
    typography system.
-   Use a high-quality Arabic font with correct shaping and diacritics.
-   Keep Arabic content right-aligned and RTL; keep transliteration and
    translations readable in their appropriate direction.
-   Make prayer times and the next prayer immediately understandable.
-   Use subtle motion only when it helps communicate state.
-   Provide light and dark themes.
-   Include loading, empty, offline, error and permission-denied states.
-   Design for small mobile screens first, then adapt to tablets and
    larger screens.

------------------------------------------------------------------------

# 3. Information Architecture

Use a simple bottom navigation with five primary destinations:

1.  **Home**
2.  **Quran**
3.  **Explore**
4.  **Tasbih**
5.  **Library**

Qibla and prayer settings should be accessible from Home and the main
menu. Keep navigation consistent and avoid hiding essential tools behind
too many layers.

## 3.1 Home

The Home screen should answer:

-   What is the next prayer?
-   What can I read or recite today?
-   What useful action can I take now?

Include:

-   Greeting and selected location
-   Current date, with Hijri date where a reliable source is available
-   Next prayer name and remaining time
-   Today's prayer schedule
-   Prayer notification status
-   Quick actions: Quran, Dua, Tasbih and Qibla
-   A daily dua or verse, with a visible source/reference
-   Continue reading Quran
-   Recently saved or viewed content
-   Optional daily reminder card

Do not overcrowd the Home screen. Prioritise the next prayer and quick
actions.

## 3.2 Prayer Times

Features:

-   Detect location only after permission; allow manual city/location
    selection.
-   Display Fajr, Sunrise, Dhuhr, Asr, Maghrib and Isha.
-   Highlight the next prayer.
-   Show today's full schedule and a weekly view.
-   Support selectable calculation methods and Asr juristic method.
-   Allow manual minute adjustments for individual prayers.
-   Clearly show the selected calculation method and timezone.
-   Support notification preferences per prayer.
-   Provide a manual location fallback if GPS is unavailable or denied.
-   Handle daylight-saving changes and timezone updates correctly.
-   Show the calculation source/method rather than implying all methods
    are identical.

Notification behaviour:

-   Let users enable or disable each prayer notification.
-   Let users choose notification timing where supported.
-   Explain operating-system notification restrictions.
-   Do not promise exact background alarm delivery on platforms that
    cannot guarantee it.
-   Avoid duplicate notifications after timezone or schedule changes.
-   Allow users to disable all prayer notifications easily.

## 3.3 Quran

Features:

-   Surah index with Arabic names, transliteration and translated names.
-   Juz and page navigation.
-   Arabic text with correct script rendering.
-   Verse-by-verse translation.
-   Optional transliteration.
-   Audio recitation, with reciter selection where licensed and
    available.
-   Play, pause, seek and repeat controls.
-   Bookmark verses and save reading progress.
-   Search by surah, verse or translation text.
-   Font-size and display settings.
-   Share a verse with source details, without altering its meaning.
-   Download selected content for offline use where licensing permits.

Content requirements:

-   Use a verified Quran text source.
-   Preserve exact verse text and verse numbering.
-   Clearly identify the translation and translator.
-   Never silently paraphrase a translation as if it were the Quran.
-   Keep Arabic and translation visually distinct.
-   Provide content-source and licensing information.

## 3.4 Dua

Organise duas into useful categories:

-   Morning and evening
-   Daily life
-   Prayer
-   Before and after sleeping
-   Food and drink
-   Travel
-   Difficult situations
-   Forgiveness and repentance
-   Family
-   Protection
-   Quranic duas
-   Prophetic duas

Each dua detail page should support:

-   Arabic text
-   Transliteration
-   Translation
-   Source/reference
-   Context or occasion, when verified
-   Audio pronunciation, if licensed and available
-   Bookmark/save
-   Copy and share
-   Text-size controls

Do not invent virtues, benefits, occasions or reward claims. Any
explanatory note must be sourced and clearly distinguished from the dua
itself.

## 3.5 Hadith

Features:

-   Browse collections and books.
-   Search by text, narrator, topic or reference.
-   Display Arabic and translation when available.
-   Show collection, book/chapter and hadith number.
-   Show authenticity grading and grader/source when available.
-   Bookmark and share.
-   Filter by collection and topic.

Content requirements:

-   Never invent or automatically assign a hadith grade.
-   Do not label a hadith authentic unless the selected source provides
    that grade.
-   Explain that grading can differ between scholars and editions.
-   Preserve collection and numbering conventions.
-   Do not remove context in a way that changes meaning.

## 3.6 Tasbih / Dhikr

Features:

-   Large, accessible tap area for counting.
-   Current count and optional target.
-   Haptic feedback toggle.
-   Sound toggle.
-   Reset with confirmation.
-   Preset dhikr options, each with verified text and references where
    supplied.
-   Custom counter label.
-   Multiple saved counters.
-   Optional session history and user-controlled statistics.
-   Screen-awake option, if supported and user-enabled.

Avoid presenting a target as a religious requirement unless a verified
source establishes that context. Do not use streaks or guilt-based
prompts.

## 3.7 Qibla

Features:

-   Compass-based Qibla direction.
-   Clear calibration instructions.
-   Location permission and manual location fallback.
-   Display direction in degrees where useful.
-   Explain that compass accuracy depends on device sensors and
    surroundings.
-   Show an unavailable or low-accuracy state when sensor readings are
    unreliable.
-   Never present an unreliable reading as exact.

## 3.8 Library

A personal space for:

-   Saved duas
-   Bookmarked Quran verses
-   Saved hadith
-   Saved reading position
-   Custom tasbih counters
-   Downloaded content
-   Recently viewed content

Allow users to remove saved items and clear local history.

## 3.9 Settings

Include:

-   Language
-   Theme: system, light or dark
-   Arabic font size
-   Translation language
-   Transliteration visibility
-   Quran reciter
-   Prayer calculation method
-   Asr calculation method
-   Manual prayer adjustments
-   Location settings
-   Notification settings
-   Haptics and sound
-   Data export and deletion
-   Privacy policy
-   Content sources and licences
-   About Wird

------------------------------------------------------------------------

# 4. Onboarding Flow

Keep onboarding short and skippable where possible.

1.  Welcome screen with Wird identity and a concise explanation.
2.  Choose app language.
3.  Explain location use and request permission only if the user wants
    automatic prayer times and Qibla.
4.  If permission is denied, allow manual location selection.
5.  Choose prayer calculation method and Asr method, with neutral
    explanations.
6.  Offer prayer notifications; do not enable them without consent.
7.  Finish at Home.

Do not require account creation for core functionality. Prefer a
local-first experience. If accounts or cloud sync are introduced later,
make them optional and explain what data is synced.

------------------------------------------------------------------------

# 5. Content, Data and Religious Trust

Religious content quality is a core engineering requirement.

## Content source registry

Create a central registry for every content provider. Store:

-   Provider name
-   Dataset or collection name
-   Original source URL
-   Version or retrieval date
-   Language
-   Licence and attribution requirements
-   Translation author
-   Hadith grading source, if applicable
-   Content update status

## Data integrity

-   Store stable source identifiers for every Quran verse, dua and
    hadith.
-   Preserve Arabic text exactly as supplied by the source.
-   Keep translation and transliteration in separate fields.
-   Store hadith grade separately from hadith text.
-   Validate imports for missing references, duplicate IDs and malformed
    Arabic.
-   Keep an audit trail for content updates.
-   Do not let user-generated notes overwrite canonical religious
    content.

## AI policy

AI may help with navigation, search assistance or explaining app
features, but it must not be treated as a source of religious authority.

Do not use generative AI to create or verify canonical Quran, hadith or
dua content. If an AI explanation feature is added later, label it
clearly, cite sources and include an appropriate limitation notice. Do
not present generated responses as fatwas or authoritative religious
rulings.

------------------------------------------------------------------------

# 6. Technical Architecture

Choose a maintainable architecture that supports mobile first and
additional platforms later. Confirm the target platforms before
implementation.

## Suggested stack

A practical default:

-   **Mobile app:** React Native with Expo and TypeScript
-   **Navigation:** Expo Router
-   **UI:** Reusable component system with design tokens
-   **Local storage:** SQLite for structured offline data; secure
    storage for secrets
-   **Backend:** Go API if accounts, sync or managed content are
    required
-   **Database:** PostgreSQL for server-side user and sync data
-   **API format:** REST with versioned endpoints and OpenAPI
    documentation
-   **Notifications:** Platform-supported local notifications, with
    clear delivery limitations
-   **Testing:** Unit, integration and end-to-end tests
-   **Deployment:** Docker for backend services; automated CI/CD

If a web-first implementation is preferred, use React, TypeScript and a
responsive PWA architecture. Do not build two separate implementations
before validating the product.

## Architecture principles

-   Separate UI, domain logic, data access and platform integrations.
-   Use typed models and explicit error states.
-   Cache prayer calculations and content carefully, with a clear
    refresh strategy.
-   Keep the app useful without an account.
-   Do not store precise location history unless there is a clear
    user-facing need and explicit consent.
-   Avoid putting secrets or privileged API keys in the client.
-   Use secure transport and secure server-side secret management.
-   Add observability without logging private religious activity or
    precise location unnecessarily.

## Example domain entities

-   `UserPreferences`
-   `LocationPreference`
-   `PrayerCalculationSettings`
-   `PrayerSchedule`
-   `PrayerNotificationPreference`
-   `Surah`
-   `Ayah`
-   `QuranTranslation`
-   `Reciter`
-   `Dua`
-   `DuaCategory`
-   `HadithCollection`
-   `Hadith`
-   `HadithGrade`
-   `TasbihCounter`
-   `TasbihSession`
-   `Bookmark`
-   `ContentSource`

Use stable IDs and source identifiers. Avoid coupling the UI directly to
a specific content provider's response format.

------------------------------------------------------------------------

# 7. Suggested API Design

Only implement server endpoints that are actually needed. A local-first
app should not require a backend for every read operation.

Potential endpoints:

``` text
GET    /api/v1/prayer-times
GET    /api/v1/prayer-methods
GET    /api/v1/qibla
GET    /api/v1/quran/surahs
GET    /api/v1/quran/surahs/{surahId}/ayahs
GET    /api/v1/quran/search
GET    /api/v1/duas
GET    /api/v1/duas/{duaId}
GET    /api/v1/hadith/collections
GET    /api/v1/hadith
GET    /api/v1/hadith/{hadithId}
GET    /api/v1/content-sources
GET    /api/v1/app-config
```

If optional accounts and sync are implemented later:

``` text
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/logout
GET    /api/v1/me
GET    /api/v1/sync
POST   /api/v1/sync
DELETE /api/v1/me/data
```

Document request validation, pagination, rate limits, caching and error
responses.

------------------------------------------------------------------------

# 8. Development Roadmap

Build in phases. Complete and validate each phase before expanding
scope.

## Phase 0 --- Discovery and foundations

-   Confirm target platforms and primary language.
-   Confirm the app name and brand availability.
-   Select reliable, licensed Quran, dua and hadith datasets.
-   Select prayer calculation provider/library and validate its methods.
-   Define source attribution and content update policy.
-   Create user journeys, wireframes and design tokens.
-   Set up repository, linting, formatting, CI and environments.

**Exit criteria:** Approved architecture, source inventory, wireframes
and implementation backlog.

## Phase 1 --- MVP shell and local experience

-   App navigation and design system.
-   Onboarding and settings.
-   Home dashboard.
-   Local preferences and offline database.
-   Theme, language and accessibility basics.
-   Empty, loading, offline and error states.

**Exit criteria:** App navigation works, preferences persist and core
screens are usable without an account.

## Phase 2 --- Prayer and Qibla

-   Location permission and manual location.
-   Prayer schedule calculation and method selection.
-   Next-prayer display.
-   Per-prayer notification preferences.
-   Qibla compass and calibration guidance.
-   Tests for timezone, date boundaries and calculation settings.

**Exit criteria:** Prayer times are validated against selected reference
methods and Qibla handles unreliable sensor states safely.

## Phase 3 --- Quran

-   Verified Quran text integration.
-   Surah and Juz navigation.
-   Arabic and translation reader.
-   Audio playback where licensing permits.
-   Search, bookmarks and reading progress.
-   Offline caching.

**Exit criteria:** Text integrity, references, navigation and reading
progress pass validation.

## Phase 4 --- Dua and Hadith

-   Dua categories and detail pages.
-   Source references and translations.
-   Hadith collections and search.
-   Authenticity grade display where provided.
-   Bookmark, copy and share.
-   Content validation and attribution.

**Exit criteria:** Every displayed item has traceable source metadata
and no fabricated references or grades.

## Phase 5 --- Tasbih and Library

-   Digital counter and custom counters.
-   Optional haptics and sound.
-   Saved items and reading progress.
-   Local history controls.
-   Export or backup approach, if included.

**Exit criteria:** Counter behaviour is reliable, accessible and works
offline.

## Phase 6 --- Quality, release and operations

-   Accessibility review.
-   Security and privacy review.
-   Performance and battery testing.
-   Device and OS compatibility testing.
-   Content/licensing review.
-   App-store assets and release notes.
-   Crash reporting with privacy-conscious configuration.
-   Backup, monitoring and support process for backend services.

**Exit criteria:** Release checklist signed off, known limitations
documented and rollback plan ready.

## Phase 7 --- Post-MVP improvements

Only after validating the MVP:

-   Optional account and cross-device sync.
-   Widgets for next prayer and quick dhikr.
-   Additional languages and translations.
-   More reciters and audio options.
-   Advanced search and topic collections.
-   User-created notes and collections.
-   Wearable support, if there is demonstrated demand.

------------------------------------------------------------------------

# 9. UX Screen Checklist

Design and implement these screens:

1.  Splash
2.  Welcome and onboarding
3.  Language selection
4.  Location permission and manual location
5.  Prayer calculation settings
6.  Notification permission explanation
7.  Home dashboard
8.  Full prayer schedule
9.  Prayer settings
10. Qibla compass
11. Quran surah list
12. Quran reader
13. Audio player
14. Dua categories
15. Dua detail
16. Hadith collections
17. Hadith list and search
18. Hadith detail
19. Tasbih counter
20. Manage tasbih counters
21. Library and bookmarks
22. Search
23. App settings
24. Content sources and about
25. Privacy and data controls

For every screen, define primary action, secondary actions, loading
state, empty state, error state, offline state and accessibility
behaviour.

------------------------------------------------------------------------

# 10. Quality Assurance and Acceptance Criteria

## Religious content

-   Every canonical content item has source metadata.
-   Quran text is not altered by formatting or typography code.
-   Translation is clearly attributed.
-   Hadith grading is shown only when supplied by a source.
-   No fabricated references or religious claims.
-   Arabic text renders correctly across supported devices.

## Prayer and Qibla

-   Calculation method and Asr method are visible and configurable.
-   Manual location works.
-   Timezone and date changes are tested.
-   Notification permissions are respected.
-   Qibla uncertainty is communicated honestly.

## Product and engineering

-   Core reading and saved content work offline where expected.
-   App remains usable when location permission is denied.
-   No account is required for core features.
-   Settings persist correctly.
-   Touch targets and text scaling are accessible.
-   Search, navigation and audio controls have clear states.
-   No sensitive data is logged unnecessarily.
-   User can clear locally stored data.
-   Errors are understandable and recoverable.

------------------------------------------------------------------------

# 11. What Not to Build in the First Release

Keep the MVP focused. Do not initially build:

-   Social feed or public profiles
-   Public comments or religious debates
-   AI-generated fatwas or religious rulings
-   AI-generated Quran, hadith or dua
-   Complex gamification and competitive leaderboards
-   Unnecessary account registration
-   Paid features before validating core value
-   Too many decorative dashboards or statistics

------------------------------------------------------------------------

# 12. Deliverables Expected from the Development Team

## Before coding

1.  Product requirements document.
2.  User journeys and information architecture.
3.  Low-fidelity wireframes.
4.  Design system and component inventory.
5.  Technical architecture and data-flow diagram.
6.  Content provider and licensing review.
7.  Prioritised MVP backlog.

## During development

1.  Working application in small, reviewable milestones.
2.  Reusable, typed components.
3.  Automated tests.
4.  API documentation where applicable.
5.  Content-source documentation.
6.  Setup and deployment instructions.

## Before release

1.  Tested production build.
2.  Privacy policy and permission explanations.
3.  Content attribution and licence notices.
4.  Accessibility and device compatibility report.
5.  Known limitations.
6.  Release and rollback checklist.

------------------------------------------------------------------------

# 13. Instructions for AI Coding Agents

Work incrementally. Do not attempt to generate the entire product in one
step.

At the start:

1.  Inspect the existing repository and report its current structure.
2.  Identify existing frameworks, conventions and reusable components.
3.  Ask only essential questions that block implementation.
4.  Propose a phased implementation plan and wait for approval if the
    repository is an existing project.
5.  If it is a new project and requirements are clear, scaffold only the
    agreed foundation.

For every phase:

-   State the scope and files expected to change.
-   Implement one coherent feature at a time.
-   Follow the design system.
-   Add tests for domain logic and important user flows.
-   Run lint, type checks and tests.
-   Report what changed, what was tested and what remains.
-   Do not claim a feature works unless it has been implemented and
    tested.
-   Do not use placeholder religious text in production screens. Use
    clearly labelled development fixtures only.
-   Do not silently substitute an unverified data source.
-   Do not add dependencies without explaining why they are needed.

## First task

Produce the Phase 0 discovery document, proposed architecture,
content-source evaluation checklist, initial sitemap and MVP backlog.

Do not start implementing all features immediately. Establish the
foundation, validate the content sources and agree on the MVP scope
first.
