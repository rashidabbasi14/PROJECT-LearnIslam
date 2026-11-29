import english from "./en.json";

/** Add a language file here when its vocabulary is ready. */
export const vocabularyByLanguage: Record<string, Record<string, string>> = { en: english };

export function vocabularyForLanguage(language: string) {
  return vocabularyByLanguage[language.toLocaleLowerCase().split("-")[0]];
}
