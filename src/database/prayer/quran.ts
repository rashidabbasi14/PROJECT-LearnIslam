import arabic from "@/database/quran/arabic.json";
import english from "@/database/quran/translations/english_saheeh.json";

export type PrayerPassage = {
  surah: number;
  name: string;
  notice: string;
  verses: { id: number; text: string; translation: string; footnotes?: string }[];
};

/** Select on the server so the guide receives only the three short chapters it displays. */
export function getPrayerPassages(): PrayerPassage[] {
  return [{ surah: 1, name: "Al-Fatihah" }, { surah: 108, name: "Al-Kawthar" }, { surah: 112, name: "Al-Ikhlas" }].map(({ surah, name }) => {
    const chapter = arabic.find((item) => item.id === surah)!;
    const translation = english.find((item) => item.id === surah)!;
    return {
      surah, name, notice: arabic[0].notice,
      verses: chapter.verses.map((verse) => {
        const meaning = translation.verses.find((item) => item.id === verse.id)!;
        return { ...verse, translation: meaning.translation, footnotes: "footnotes" in meaning ? meaning.footnotes : undefined };
      }),
    };
  });
}
