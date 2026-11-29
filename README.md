# Learn Islam

A responsive reference app for exploring the 25 prophets named in the Quran. It includes searchable profiles, chronology and table views, source traditions, family details, and scholarly notes.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project structure

- `src/database/people/` — one JSON file per prophet profile plus ID-linked family records and relationships.
- `src/database/index.ts` — exposes the people collection, ID index, and family graph to the UI.
- `src/database/catalog.ts` — filter and source-tradition data.
- `src/database/notes.ts` — scholarly notes shown below the collection.
- `src/database/quran/` — local Quran text, surah and juz metadata, translations, and their source and license details. Translation files are loaded on demand; the reader makes no Quran content API calls.
- `src/components/prophets/` — reusable cards, timeline entries, table, dialog, and explorer.
- `src/components/quran/` — Quran reader with Surah and Juz/Sipara navigation, search, and language and translation selectors.
- `src/components/layout/AppSidebar.tsx` — shared site navigation and theme control.
- `src/components/prophets/prophets.module.css` — shared, scoped interface styles.
- `src/app/globals.css` — design tokens, base styles, and reduced-motion defaults.
- `src/lib/feedback.ts` — centralized tactile feedback with a browser fallback, ready for a native Capacitor adapter.

## Build and hosting

```bash
npm run build
```

The build creates a static site in `out/`. The app uses static data and browser interactions, keeping it suitable for Vercel and a future Capacitor shell. When Capacitor is added, install its platform packages and connect their haptics API through `src/lib/feedback.ts`.

Static export keeps the app portable to Vercel and native WebViews. If the project later needs server-only Next.js features, remove `output: "export"` in `next.config.ts` and deploy it with the Next.js runtime instead.

## Quran reader data

The Quran reader uses bundled local JSON files under `src/database/quran/`. It includes Arabic text and seven complete translation editions across English, Urdu, French, Spanish, Indonesian, Turkish, and Bengali. Edition credits, versions, and reuse terms are in `translations/catalog.json`; source notices are in `README.md` and `sources.json` within that folder.

## Source and editorial note

Traditional dates, locations, family details, and later narratives can differ between sources. Profiles retain their source references and identify the tradition behind each account.
