import chapters from "./chapters.json";
import juz from "./juz.json";
import translationCatalog from "./translations/catalog.json";

export type QuranChapter = (typeof chapters)[number];
export type JuzStart = (typeof juz)[number];
export type TranslationEdition = (typeof translationCatalog)[number];
export type QuranVerse = { id: number; text: string };
export type ArabicChapter = { id: number; verses: QuranVerse[] };
export type TranslatedVerse = { id: number; translation: string; footnotes?: string };
export type TranslationChapter = { id: number; verses: TranslatedVerse[] };

export { chapters, juz, translationCatalog };

export const translationFiles: Record<string, () => Promise<{ default: TranslationChapter[] }>> = {
  english_saheeh: () => import("./translations/english_saheeh.json"),
  urdu_kanzuliman: () => import("./translations/urdu_kanzuliman.json"),
  french_rashid: () => import("./translations/french_rashid.json"),
  spanish_garcia: () => import("./translations/spanish_garcia.json"),
  indonesian_sabiq: () => import("./translations/indonesian_sabiq.json"),
  turkish_rwwad: () => import("./translations/turkish_rwwad.json"),
  bengali_zakaria: () => import("./translations/bengali_zakaria.json"),
};

export const arabicTextFile = () => import("./arabic.json");
