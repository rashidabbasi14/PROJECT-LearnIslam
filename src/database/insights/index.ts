import { chapters } from "@/database/quran";
import english from "@/database/quran/translations/english_saheeh.json";
import { reviewed } from "./reviewed";
import corpus from "./qsac-tags.json";
import ontology from "./qsac-types.json";

const corpusTags: Record<string, string[]> = corpus;
const tagTypes: Record<string, string[]> = ontology;
export const purposes = [
  { label: "Instructions and rulings", types: ["directive", "ruling"] },
  { label: "Events and accounts", types: ["event"] },
  { label: "Worship and practices", types: ["practice"] },
  { label: "Character and conduct", types: ["moral_trait"] },
  { label: "Signs and reflection", types: ["sign"] },
  { label: "People and beings", types: ["entity"] },
  { label: "Beliefs and concepts", types: ["concept"] },
] as const;

export const subPurposes = Array.from(new Set(Object.values(corpusTags).flat())).sort();
const tagPurposes = new Map(subPurposes.map((tag) => [
  tag,
  purposes.filter((purpose) => purpose.types.some((type) => tagTypes[tag]?.includes(type))).map((purpose) => purpose.label),
]));

export function purposesForTag(tag: string): string[] {
  return tagPurposes.get(tag) ?? [];
}

export const insights = english.flatMap((chapter) => chapter.verses.map((verse) => {
  const chapterInfo = chapters[chapter.id - 1];
  const reference = `${chapter.id}:${verse.id}`;
  const classification = reviewed[reference];
  return {
    surah: chapter.id,
    ayah: verse.id,
    reference,
    chapter: chapterInfo.transliteration,
    chapterMeaning: chapterInfo.translation,
    translation: verse.translation,
    footnotes: "footnotes" in verse ? verse.footnotes : undefined,
    topics: classification?.topics ?? [],
    subPurposes: corpusTags[reference] ?? [],
    forms: classification?.forms ?? [],
    classification,
  };
}));

export const reviewedCount = Object.keys(reviewed).length;
