import { chapters } from "@/database/quran";
import english from "@/database/quran/translations/english_saheeh.json";
import { reviewed } from "./reviewed";
import { quranGuidance } from "@/database/law/quran";
import { topics } from "@/database/law/topics";

const suggestions = [
  { label: "Prayer", pattern: /\b(pray(?:er|ers|ing)?|prostrat\w*)\b/i },
  { label: "Charity", pattern: /\b(charity|alms|zaka[ht]+)\b/i },
  { label: "Family", pattern: /\b(parents?|mother|father|children|wives|wife|husband|spouse|relatives?)\b/i },
  { label: "Creation", pattern: /\b(creat(?:e|ed|ion)|heavens|earth|mountains?|rain)\b/i },
  { label: "Afterlife", pattern: /\b(hereafter|resurrection|paradise|hellfire|judgment)\b/i },
  { label: "Mercy", pattern: /\b(mercy|merciful|forgiv(?:e|en|ing|eness))\b/i },
  { label: "Prophets", pattern: /\b(prophets?|messengers?|moses|abraham|noah|jesus|joseph|muhammad)\b/i },
  { label: "Faith", pattern: /\b(believe(?:rs?|d)?|faith|disbelieve(?:rs?|d)?)\b/i },
  { label: "Justice", pattern: /\b(justice|justly|unjust|oppress(?:ion|ors?|ed)?)\b/i },
] as const;
const forms = [
  { label: "Possible instruction", pattern: /\b(o you who have believed|do not|fear all[aā]h|establish prayer)\b/i },
  { label: "Possible story or account", pattern: /\b(moses|abraham|noah|joseph|pharaoh|children of israel|said to (?:him|them|his people))\b/i },
  { label: "Possible warning", pattern: /\b(punishment|hellfire|warning|warn(?:ed|ing)?)\b/i },
  { label: "Possible promise", pattern: /\b(paradise|gardens beneath|reward|promised)\b/i },
  { label: "Possible supplication", pattern: /\b(our lord|my lord|we seek refuge|i seek refuge)\b/i },
] as const;

const lawTopics = new Map<string, Set<string>>();
for (const topic of topics) {
  for (const entry of quranGuidance[topic.id]) {
    for (const reference of entry.verses) {
      const [surah, first, last = first] = reference.split(/[:-]/).map(Number);
      for (let ayah = first; ayah <= last; ayah++) {
        const key = `${surah}:${ayah}`;
        const tags = lawTopics.get(key) ?? new Set<string>();
        tags.add(topic.label);
        lawTopics.set(key, tags);
      }
    }
  }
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
    lawTopics: Array.from(lawTopics.get(reference) ?? []),
    suggestedTopics: suggestions.filter(({ pattern }) => pattern.test(verse.translation)).map(({ label }): string => label),
    suggestedForms: forms.filter(({ pattern }) => pattern.test(verse.translation)).map(({ label }): string => label),
    forms: classification?.forms ?? [],
    classification,
  };
}));

export const topicOptions = [...topics.map(({ label }) => label), ...suggestions.map(({ label }) => label)];
export const suggestedForms = forms.map(({ label }) => label);
export const reviewedForms = Array.from(new Set(Object.values(reviewed).flatMap((item) => item.forms))).sort();
export const reviewedCount = Object.keys(reviewed).length;
