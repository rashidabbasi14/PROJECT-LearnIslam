import localizedNames from "@/database/quran/chapter-names.json";
import type { QuranChapter } from "@/database/quran";
import quranStyles from "./quran.module.css";

const namesByLanguage = localizedNames as Record<string, string[]>;

export default function SurahIdentity({
  chapter,
  language,
  direction,
  variant,
}: {
  chapter: QuranChapter;
  language: string;
  direction?: string;
  variant: "header" | "toolbar" | "option";
}) {
  const localizedName = namesByLanguage[language]?.[chapter.id - 1] ?? chapter.translation;
  const isHeader = variant === "header";
  const isOption = variant === "option";

  return <div className={`${quranStyles.surahIdentity} ${isHeader ? quranStyles.chapterHeading : isOption ? quranStyles.surahDropdownOption : quranStyles.surahIdentityToolbar}`}>
    <div className={quranStyles.surahIdentityTitleRow}>
      <span className={quranStyles.surahIdentityLabel}>Surah {chapter.id}</span>
      <strong lang={language} dir={direction === "rtl" ? "rtl" : "ltr"} className={quranStyles.surahTranslationName}>{localizedName}</strong>
    </div>
    <div className={quranStyles.surahIdentityArabicLine}>
      <span lang="en" className={quranStyles.surahTransliteration}>{chapter.transliteration}</span>
      <span className={quranStyles.surahNameSeparator} aria-hidden="true" />
      <bdi lang="ar" className={quranStyles.surahArabicName}>{chapter.name}</bdi>
    </div>
  </div>;
}
