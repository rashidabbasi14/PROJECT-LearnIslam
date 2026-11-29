import { chapters } from "@/database/quran";
import type { ReactNode } from "react";
import styles from "./quran.module.css";
import GlossaryText from "@/components/ui/GlossaryText";

export type QuranReference = { surah: number; ayah?: number; ayahEnd?: number };

type QuranReferenceTextProps = {
  children: string;
  onOpen: (reference: QuranReference) => void;
  className?: string;
  quranContext?: boolean;
  language?: string;
};

function normalizeSurahName(value: string) {
  return value.toLocaleLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]/g, "").replace(/h$/, "");
}

/** Renders Quran citations as reusable in-page reader actions. */
export default function QuranReferenceText({ children, onOpen, className, quranContext = false, language = "en" }: QuranReferenceTextProps) {
  const referencePattern = /\b(\d{1,3}):(\d{1,3})(?:\s*[–—-]\s*(\d{1,3}))?\b|\bSurah\s+(\d{1,3}|[\p{L}'’-]+(?:\s+[\p{L}'’-]+){0,3})/giu;
  const contextPattern = /\b(qur['’]?an|surah|torah|bible|genesis|exodus|leviticus|numbers|deuteronomy|old testament|new testament|hebrew bible|gospel|kings|chronicles|peter|luke|matthew|john|psalms?|isaiah|jeremiah|ezekiel|samuel|corinthians|romans|revelation)\b/giu;
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = referencePattern.exec(children))) {
    const namedSurah = Boolean(match[4] && !/^\d+$/.test(match[4]));
    const surahNumber = match[1] ? Number(match[1]) : /^\d+$/.test(match[4] ?? "") ? Number(match[4]) : undefined;
    const ayah = match[2] ? Number(match[2]) : undefined;
    const ayahEnd = match[3] ? Number(match[3]) : undefined;
    if (surahNumber && !quranContext) {
      let latestContext = "";
      let contextMatch: RegExpExecArray | null;
      contextPattern.lastIndex = 0;
      while ((contextMatch = contextPattern.exec(children)) && contextMatch.index < match.index) latestContext = contextMatch[1].toLocaleLowerCase();
      if (!latestContext.startsWith("qur") && latestContext !== "surah") continue;
    }
    let surah = surahNumber;
    let citation = match[0];
    if (!surah) {
      const words = (match[4] ?? "").trim().split(/\s+/);
      const groupStart = match[0].lastIndexOf(match[4] ?? "");
      for (let length = words.length; length > 0; length -= 1) {
        const name = normalizeSurahName(words.slice(0, length).join(" "));
        const found = chapters.find((chapter) => [chapter.transliteration, chapter.translation]
          .some((candidate) => normalizeSurahName(candidate) === name));
        if (!found) continue;
        surah = found.id;
        if (namedSurah) citation = match[0].slice(0, groupStart + words.slice(0, length).join(" ").length);
        break;
      }
    }
    const valid = surah !== undefined && surah >= 1 && surah <= chapters.length &&
      (ayah === undefined || (ayah >= 1 && ayah <= chapters[surah - 1].total_verses)) &&
      (ayahEnd === undefined || (ayahEnd >= (ayah ?? 1) && ayahEnd <= chapters[surah - 1].total_verses));
    if (!valid) continue;

    if (match.index > lastIndex) parts.push(<GlossaryText language={language} key={`glossary-${lastIndex}`}>{children.slice(lastIndex, match.index)}</GlossaryText>);
    parts.push(
      <button
        className={className ?? styles.quranCitationLink}
        key={`${match.index}-${citation}`}
        type="button"
        title={`Open Surah ${surah}${ayah ? `, ayah ${ayah}${ayahEnd ? ` to ${ayahEnd}` : ""}` : ""} in the Quran`}
        onClick={(event) => { event.stopPropagation(); onOpen({ surah: surah!, ayah, ayahEnd }); }}
        onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") event.stopPropagation(); }}
      >
        {citation}
      </button>,
    );
    lastIndex = match.index + citation.length;
  }

  if (lastIndex === 0) return <GlossaryText language={language}>{children}</GlossaryText>;
  if (lastIndex < children.length) parts.push(<GlossaryText language={language} key={`glossary-tail-${lastIndex}`}>{children.slice(lastIndex)}</GlossaryText>);
  return <>{parts}</>;
}
