# Shared vocabulary

Vocabulary is stored by language. Each JSON file maps a word to the short definition shown in its tap-to-open tooltip.

To add a language, create a file such as `ur.json` and register it in `index.ts`. Wrap text with the shared `GlossaryText` component and pass the language code when it is not English:

```tsx
<GlossaryText language="ur">{text}</GlossaryText>
```

`QuranReferenceText` also uses `GlossaryText` for its surrounding prose, so Quran citations and vocabulary explanations can appear together.
