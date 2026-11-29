"use client";

import { memo, useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { vocabularyForLanguage } from "@/database/vocabulary";
import styles from "./glossary.module.css";

type GlossaryTextProps = { children: string; language?: string };
type Placement = "above" | "below";

function normalize(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase().replace(/[’']/g, "").replace(/[^\p{L}\p{N}]/gu, "");
}

const accentGroups: Record<string, string> = {
  a: "aàáâãäåāăą", c: "cçćč", e: "eèéêëēĕėęě", i: "iìíîïĩīĭįı", n: "nñńň",
  o: "oòóôõöøōŏő", s: "sśš", u: "uùúûüũūŭůűų", y: "yýÿ",
  z: "zźżž",
};
const expressionCache = new WeakMap<Record<string, string>, RegExp>();
const normalizedVocabularyCache = new WeakMap<Record<string, string>, Record<string, string>>();

function vocabularyPattern(term: string) {
  return Array.from(term.toLocaleLowerCase()).map((character) => {
    const variants = accentGroups[character];
    return variants ? `[${variants}]` : character.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }).join("");
}

function findDefinition(term: string, vocabulary: Record<string, string>) {
  let normalizedVocabulary = normalizedVocabularyCache.get(vocabulary);
  if (!normalizedVocabulary) {
    normalizedVocabulary = Object.fromEntries(Object.entries(vocabulary).map(([key, value]) => [normalize(key), value]));
    normalizedVocabularyCache.set(vocabulary, normalizedVocabulary);
  }
  const word = normalize(term);
  return normalizedVocabulary[word] ?? (word.endsWith("es") ? normalizedVocabulary[word.slice(0, -2)] : undefined) ??
    (word.endsWith("s") ? normalizedVocabulary[word.slice(0, -1)] : undefined);
}

function GlossaryWord({ word, definition }: { word: string; definition: string }) {
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ top: number; left: number; placement: Placement } | null>(null);

  useEffect(() => {
    if (!position) return;
    const closeIfOutside = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Node && (triggerRef.current?.contains(target) || tooltipRef.current?.contains(target))) return;
      setPosition(null);
    };
    const closeOnLayoutChange = () => setPosition(null);
    document.addEventListener("pointerdown", closeIfOutside);
    document.addEventListener("scroll", closeOnLayoutChange, true);
    window.addEventListener("resize", closeOnLayoutChange);
    return () => {
      document.removeEventListener("pointerdown", closeIfOutside);
      document.removeEventListener("scroll", closeOnLayoutChange, true);
      window.removeEventListener("resize", closeOnLayoutChange);
    };
  }, [position]);

  function toggleTooltip() {
    if (position) {
      setPosition(null);
      return;
    }
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const placement: Placement = rect.top < 130 ? "below" : "above";
    const left = Math.max(140, Math.min(window.innerWidth - 140, rect.left + rect.width / 2));
    setPosition({ top: placement === "above" ? rect.top - 8 : rect.bottom + 8, left, placement });
  }

  return <>
    <button
      ref={triggerRef}
      className={styles.glossaryWord}
      type="button"
      aria-expanded={Boolean(position)}
      aria-describedby={position ? id : undefined}
      onClick={(event) => { event.preventDefault(); event.stopPropagation(); toggleTooltip(); }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && position) {
          event.preventDefault();
          event.stopPropagation();
          setPosition(null);
        }
        if (event.key === "Enter" || event.key === " ") event.stopPropagation();
      }}
    >
      {word}
    </button>
    {position && typeof document !== "undefined" && createPortal(
      <div
        ref={tooltipRef}
        id={id}
        role="tooltip"
        className={styles.glossaryTooltip}
        data-placement={position.placement}
        style={{ top: position.top, left: position.left }}
        onPointerDown={(event) => event.stopPropagation()}
        onClick={(event) => { event.preventDefault(); event.stopPropagation(); }}
      >
        {definition}
      </div>,
      document.body,
    )}
  </>;
}

function renderKnownWords(text: string, vocabulary: Record<string, string>, keyPrefix: string) {
  let expression = expressionCache.get(vocabulary);
  if (!expression) {
    const entries = Object.keys(vocabulary).sort((a, b) => b.length - a.length);
    const pattern = `(?<![\\p{L}\\p{N}])(${entries.map(vocabularyPattern).join("|")})(?:s|es)?(?![\\p{L}\\p{N}])`;
    expression = new RegExp(pattern, "giu");
    expressionCache.set(vocabulary, expression);
  }
  expression.lastIndex = 0;
  const parts: ReactNode[] = [];
  let cursor = 0;
  let match: RegExpExecArray | null;
  while ((match = expression.exec(text))) {
    const matchedWord = match[0];
    const dictionaryEntry = findDefinition(matchedWord, vocabulary);
    if (!dictionaryEntry) continue;
    if (match.index > cursor) parts.push(text.slice(cursor, match.index));
    parts.push(<GlossaryWord key={`${keyPrefix}-${match.index}-${normalize(matchedWord)}`} word={matchedWord} definition={dictionaryEntry} />);
    cursor = match.index + matchedWord.length;
  }
  if (cursor < text.length) parts.push(text.slice(cursor));
  return parts.length ? parts : [text];
}

/** Use around English prose to convert shared vocabulary into tap-to-explain words. */
function GlossaryText({ children, language = "en" }: GlossaryTextProps) {
  const vocabulary = vocabularyForLanguage(language);
  if (!vocabulary || !children) return children;

  const pieces: ReactNode[] = [];
  const inlineDefinition = /([\p{L}][\p{L}’'-]*)\s+\(([^()]*)\)/gu;
  let cursor = 0;
  let match: RegExpExecArray | null;
  while ((match = inlineDefinition.exec(children))) {
    const definition = findDefinition(match[1], vocabulary);
    if (!definition) continue;
    if (match.index > cursor) pieces.push(...renderKnownWords(children.slice(cursor, match.index), vocabulary, `plain-${match.index}`));
    pieces.push(<GlossaryWord key={`inline-${match.index}`} word={match[1]} definition={definition} />);
    cursor = match.index + match[0].length;
  }
  if (cursor < children.length) pieces.push(...renderKnownWords(children.slice(cursor), vocabulary, `plain-${cursor}`));
  return <>{pieces.length ? pieces : renderKnownWords(children, vocabulary, "text")}</>;
}

export default memo(GlossaryText);
