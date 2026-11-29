<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Shared glossary and Quran references

- Render user-facing English body copy with the shared `GlossaryText` component from `src/components/ui/GlossaryText.tsx`. It adds dotted, tappable terms with short definition tooltips. Avoid adding new inline parenthetical word definitions; put definitions in the language-specific files under `src/database/vocabulary/` instead.
- Keep vocabulary language-aware. Add definitions to the appropriate file such as `src/database/vocabulary/en.json`, register new language files in `src/database/vocabulary/index.ts`, and pass the selected language code to `GlossaryText`. Do not apply the English glossary to non-English text until that language has its own vocabulary file.
- When prose contains Quran citations, use `QuranReferenceText` from `src/components/quran/QuranReferenceText.tsx` and pass its `onOpen` handler. It renders Surah and ayah references, including ranges, as in-page Quran reader actions while also applying the glossary to surrounding prose.
- Quran references from Prophet History and future pages should open `QuranReader` in embedded mode, with the close control and no app sidebar. Keep the saved Surah/Juz/All browsing preference and open the referenced Surah or containing Juz and ayah within that mode; do not send the reader to a standalone route for these in-page references.
