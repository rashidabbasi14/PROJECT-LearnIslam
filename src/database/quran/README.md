# Quran reader data

The reader uses local JSON snapshots and makes no Quran data API calls. Arabic text, chapter metadata, and juz boundaries are separate files in this folder. Translation editions are separate files under `translations/` and are loaded only when selected.

## Attribution and terms

- Arabic Quran text: Tanzil Project, Uthmani text, version 1.1. Copied verbatim under CC BY 3.0. Do not alter the Arabic text. [Tanzil text license](https://tanzil.net/docs/text_license)
- Chapter metadata and juz boundaries: Tanzil Project metadata, CC BY 3.0. [Tanzil](https://tanzil.net)
- Localized chapter names: [quran-center/quran-meta](https://github.com/quran-center/quran-meta), MIT licensed. Names are bundled in `chapter-names.json`; no runtime API requests are made.
- Translation editions: QuranEnc editions with their author, edition version, source URL, and republication terms recorded in `translations/catalog.json`. The translation text must remain unmodified, retain its publisher/source credit, and be kept current with the source edition.
- JSON dataset packaging: [Quran JSON](https://github.com/ousmaan/quran-dataset), with edition-level rights carried in the catalogue. Local snapshots were downloaded from its static JSON files on 2026-11-29.

The catalog is intentionally limited to complete editions whose source catalogue marks republication as granted. When refreshing a translation, preserve the original verse text and footnotes exactly and update its version and attribution record.
