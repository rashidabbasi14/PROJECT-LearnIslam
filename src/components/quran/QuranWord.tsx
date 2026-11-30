"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import quranStyles from "./quran.module.css";

const languageNames: Record<string, string> = { en: "English", ur: "Urdu", fr: "French", es: "Spanish", id: "Indonesian", tr: "Turkish", bn: "Bengali" };

export default function QuranWord({
  word,
  wordNumber,
  verseKey,
  language,
  active,
  onPlay,
  translation,
}: {
  word: string;
  wordNumber: number;
  verseKey: string;
  language: string;
  active: boolean;
  onPlay: () => void;
  translation?: string;
}) {
  const tooltipId = useId();
  const [tooltip, setTooltip] = useState<{ top: number; left: number; placement: "above" | "below" } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const tooltipRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!tooltip) return;
    const tooltipWidth = tooltipRef.current?.getBoundingClientRect().width ?? 0;
    if (tooltipWidth) {
      const edgePadding = 12;
      const minLeft = edgePadding + tooltipWidth / 2;
      const maxLeft = window.innerWidth - edgePadding - tooltipWidth / 2;
      const clampedLeft = Math.max(minLeft, Math.min(maxLeft, tooltip.left));
      if (Math.abs(clampedLeft - tooltip.left) > 0.5) {
        setTooltip((current) => current ? { ...current, left: clampedLeft } : current);
      }
    }
    const close = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Node && (buttonRef.current?.contains(target) || tooltipRef.current?.contains(target))) return;
      setTooltip(null);
    };
    const closeOnLayoutChange = () => setTooltip(null);
    document.addEventListener("pointerdown", close);
    document.addEventListener("scroll", closeOnLayoutChange, true);
    window.addEventListener("resize", closeOnLayoutChange);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("scroll", closeOnLayoutChange, true);
      window.removeEventListener("resize", closeOnLayoutChange);
    };
  }, [tooltip]);

  function playWord() {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (rect) {
      const placement = rect.top < 160 ? "below" : "above";
      setTooltip({ top: placement === "above" ? rect.top - 8 : rect.bottom + 8, left: rect.left + rect.width / 2, placement });
    }
    onPlay();
  }

  return <>
    <button
      ref={buttonRef}
      type="button"
      className={quranStyles.arabicWord}
      lang="ar"
      dir="rtl"
      data-active={active || undefined}
      aria-label={`${active ? "Stop" : "Play"} word ${wordNumber} of ${verseKey}`}
      aria-expanded={Boolean(tooltip)}
      aria-describedby={tooltip ? tooltipId : undefined}
      onClick={(event) => { event.preventDefault(); event.stopPropagation(); playWord(); }}
    >{word}</button>{" "}
    {tooltip && typeof document !== "undefined" && createPortal(
      <span ref={tooltipRef} id={tooltipId} className={quranStyles.wordTranslationTooltip} data-placement={tooltip.placement} role="tooltip" style={{ top: tooltip.top, left: tooltip.left }}>
        <span className={quranStyles.wordTooltipArabic} lang="ar" dir="rtl">{word}</span>
        <span>{translation ? `Meaning of this passage: ${translation}` : `${languageNames[language] ?? language} · Word-by-word translation unavailable`}</span>
      </span>,
      document.body,
    )}
  </>;
}
