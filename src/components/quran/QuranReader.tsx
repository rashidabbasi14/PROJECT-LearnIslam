"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { flushSync } from "react-dom";
import AppSidebar from "@/components/layout/AppSidebar";
import PageHeading from "@/components/layout/PageHeading";
import SurahIdentity from "./SurahIdentity";
import Icon from "@/components/ui/Icon";
import Dropdown, { type DropdownOption } from "@/components/ui/Dropdown";
import GlossaryText from "@/components/ui/GlossaryText";
import { giveFeedback } from "@/lib/feedback";
import { arabicTextFile, chapters, juz, translationCatalog, translationFiles } from "@/database/quran";
import { quranBookmarksChangedEvent, readQuranBookmarks, toggleQuranBookmark } from "@/database/quran/bookmarks";
import type { ArabicChapter, TranslationChapter, TranslationEdition } from "@/database/quran";
import quranStyles from "./quran.module.css";
import pageStyles from "@/components/prophets/prophets.module.css";
import type { QuranReference } from "./QuranReferenceText";

type BrowseMode = "all" | "surah" | "juz";
type ChapterSection = { chapterId: number; verses: { number: number; arabic: string; translation: string; footnotes?: string; basmala?: string }[] };
type SpeechMode = "arabic" | "translation" | "both";
type SpokenVerse = { key: string; chapterId: number; number: number; arabic: string; translation: string };
type QuranReaderProps = { embedded?: boolean; initialReference?: QuranReference; onClose?: () => void };
const selectionStorageKey = "learn-islam-quran-selection";
const BASMALA_TRANSLATION = "In the Name of Allah—the Most Compassionate, Most Merciful";
type SavedSelection = { mode?: BrowseMode; chapterId?: number; juzId?: number; lastSurahId?: number; lastAyah?: number; language?: string; edition?: string };

const languageNames: Record<string, string> = {
  en: "English", ur: "اردو · Urdu", fr: "Français · French", es: "Español · Spanish",
  id: "Bahasa Indonesia", tr: "Türkçe · Turkish", bn: "বাংলা · Bengali",
};
const numberLocales: Record<string, string> = {
  en: "en", ur: "ur-PK-u-nu-arabext", fr: "fr", es: "es", id: "id", tr: "tr", bn: "bn-BD",
};

function formatAyahNumber(number: number, language: string) {
  const digits: Record<string, string> = { ar: "٠١٢٣٤٥٦٧٨٩", ur: "۰۱۲۳۴۵۶۷۸۹", bn: "০১২৩৪৫৬৭৮৯" };
  const localizedDigits = digits[language];
  if (localizedDigits) return String(number).replace(/\d/g, (digit) => localizedDigits[Number(digit)]);
  return new Intl.NumberFormat(numberLocales[language] ?? language, { useGrouping: false }).format(number);
}

function stripInlineAyahNumber(text: string, number: number, language: string) {
  const localizedNumbers = new Set([
    String(number),
    formatAyahNumber(number, language),
    formatAyahNumber(number, "ar"),
    formatAyahNumber(number, "ur"),
    formatAyahNumber(number, "bn"),
  ]);
  const numberPattern = [...localizedNumbers]
    .map((value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|");
  const prefixPattern = new RegExp(`^\\s*(?:\\(\\s*(?:${numberPattern})\\s*\\)|(?:${numberPattern})\\s*[.．。])\\s*`, "u");
  return text.replace(prefixPattern, "");
}

function separateOpeningBasmala(text: string, surah: number, ayah: number) {
  if (surah === 1 || ayah !== 1) return { arabic: text };
  const opening = text.match(/^(بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ)\s*/u);
  if (!opening) return { arabic: text };
  return { basmala: opening[1], arabic: text.slice(opening[0].length) };
}

function QuranWord({
  word,
  wordNumber,
  verseKey,
  language,
  active,
  onPlay,
}: {
  word: string;
  wordNumber: number;
  verseKey: string;
  language: string;
  active: boolean;
  onPlay: () => void;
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
      if (target instanceof Node && buttonRef.current?.contains(target)) return;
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
      aria-label={`${active ? "Stop" : "Play"} word ${wordNumber} of verse ${verseKey}`}
      aria-expanded={Boolean(tooltip)}
      aria-describedby={tooltip ? tooltipId : undefined}
      onClick={(event) => { event.preventDefault(); event.stopPropagation(); playWord(); }}
    >{word}</button>{" "}
    {tooltip && typeof document !== "undefined" && createPortal(
      <span ref={tooltipRef} id={tooltipId} className={quranStyles.wordTranslationTooltip} data-placement={tooltip.placement} role="tooltip" style={{ top: tooltip.top, left: tooltip.left }}>
        <span className={quranStyles.wordTooltipArabic} lang="ar" dir="rtl">{word}</span>
        <span>{languageNames[language] ?? language} · Word-by-word translation unavailable</span>
      </span>,
      document.body,
    )}
  </>;
}

function compareRef(a: { chapter: number; ayah: number }, b: { chapter: number; ayah: number }) {
  return a.chapter === b.chapter ? a.ayah - b.ayah : a.chapter - b.chapter;
}

function findJuzForReference(reference: { chapter: number; ayah: number }) {
  let containingJuz = 1;
  for (const boundary of juz) {
    if (compareRef({ chapter: boundary.chapter, ayah: boundary.ayah }, reference) <= 0) containingJuz = boundary.number;
    else break;
  }
  return containingJuz;
}

export default function QuranReader({ embedded = false, initialReference, onClose }: QuranReaderProps) {
  const [mode, setMode] = useState<BrowseMode>("surah");
  const [chapterId, setChapterId] = useState(1);
  const [juzId, setJuzId] = useState(1);
  const [language, setLanguage] = useState("en");
  const [edition, setEdition] = useState("english_saheeh");
  const [arabic, setArabic] = useState<ArabicChapter[] | null>(null);
  const [translation, setTranslation] = useState<TranslationChapter[] | null>(null);
  const [loadingArabic, setLoadingArabic] = useState(true);
  const [loadingTranslation, setLoadingTranslation] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [visibleSectionCount, setVisibleSectionCount] = useState(3);
  const [visibleSectionStart, setVisibleSectionStart] = useState(0);
  const [selectionReady, setSelectionReady] = useState(false);
  const [speechMode, setSpeechMode] = useState<SpeechMode>("arabic");
  const [speechSupported, setSpeechSupported] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSpeechPaused, setIsSpeechPaused] = useState(false);
  const [isContinuousPlayback, setIsContinuousPlayback] = useState(false);
  const [activeVerseKey, setActiveVerseKey] = useState("");
  const [activeWordKey, setActiveWordKey] = useState("");
  const [bookmarkedVerseKeys, setBookmarkedVerseKeys] = useState<Set<string>>(() => new Set());
  const [shareMenuVerseKey, setShareMenuVerseKey] = useState("");
  const [actionNotice, setActionNotice] = useState("");
  const [activeSpeechMode, setActiveSpeechMode] = useState<SpeechMode | "">("");
  const [viewingSurahId, setViewingSurahId] = useState(1);
  const [lastViewedReference, setLastViewedReference] = useState<QuranReference | null>(null);
  const [highlightedReference, setHighlightedReference] = useState<QuranReference | null>(initialReference ?? null);
  const [isStartupResumeHighlight, setIsStartupResumeHighlight] = useState(false);
  const [isExplicitReferenceHighlight, setIsExplicitReferenceHighlight] = useState(false);
  const busy = !selectionReady || loadingArabic || loadingTranslation;
  const playbackRef = useRef({ token: 0, items: [] as SpokenVerse[], continuous: false, mode: "arabic" as SpeechMode, language: "en" });
  const speakItemRef = useRef<(index: number, token: number) => void>(() => undefined);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const readerContentRef = useRef<HTMLElement | null>(null);
  const closeReaderButtonRef = useRef<HTMLButtonElement | null>(null);
  const pendingSurahScrollRef = useRef<number | null>(null);
  const pendingAyahScrollRef = useRef<{ surah: number; ayah?: number } | null>(null);

  useEffect(() => {
    if (!embedded) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeReaderButtonRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [embedded, onClose]);

  useEffect(() => {
    let saved: SavedSelection = {};
    try {
      const raw = window.localStorage.getItem(selectionStorageKey);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (parsed && typeof parsed === "object") saved = parsed as SavedSelection;
      }
    } catch { /* Keep the default selection when local storage is unavailable. */ }

    const restoredMode = saved.mode === "all" || saved.mode === "juz" || saved.mode === "surah" ? saved.mode : "surah";
    const restoredChapter = Number.isInteger(saved.chapterId) && saved.chapterId! >= 1 && saved.chapterId! <= chapters.length ? saved.chapterId! : 1;
    const restoredJuz = Number.isInteger(saved.juzId) && saved.juzId! >= 1 && saved.juzId! <= juz.length ? saved.juzId! : 1;
    const availableEditions = translationCatalog.filter((item) => item.license?.status === "granted");
    const restoredLanguage = typeof saved.language === "string" && availableEditions.some((item) => item.code === saved.language) ? saved.language : "en";
    const restoredEdition = typeof saved.edition === "string" && availableEditions.some((item) => item.edition === saved.edition && item.code === restoredLanguage)
      ? saved.edition
      : availableEditions.find((item) => item.code === restoredLanguage)?.edition ?? "english_saheeh";
    const fallbackBoundary = restoredMode === "juz" ? juz[restoredJuz - 1] : undefined;
    const savedSurahId = Number.isInteger(saved.lastSurahId) && saved.lastSurahId! >= 1 && saved.lastSurahId! <= chapters.length
      ? saved.lastSurahId!
      : restoredMode === "surah" ? restoredChapter : fallbackBoundary?.chapter ?? 1;
    const savedAyah = Number.isInteger(saved.lastAyah) && saved.lastAyah! >= 1 && saved.lastAyah! <= chapters[savedSurahId - 1].total_verses
      ? saved.lastAyah!
      : savedSurahId === fallbackBoundary?.chapter ? fallbackBoundary.ayah : 1;
    const storedReference: QuranReference = { surah: savedSurahId, ayah: savedAyah };
    const requestedValue = new URLSearchParams(window.location.search).get("reference");
    const requestedMatch = requestedValue?.match(/^(\d{1,3}):(\d{1,3})$/);
    const requestedSurah = requestedMatch ? Number(requestedMatch[1]) : 0;
    const requestedAyah = requestedMatch ? Number(requestedMatch[2]) : 0;
    const requestedReference = requestedSurah >= 1 && requestedSurah <= chapters.length && requestedAyah >= 1 && requestedAyah <= chapters[requestedSurah - 1].total_verses
      ? { surah: requestedSurah, ayah: requestedAyah }
      : null;
    if (requestedValue) {
      window.history.replaceState(window.history.state, "", `${window.location.pathname}${window.location.hash}`);
    }
    const hasInitialReference = Boolean(initialReference && initialReference.surah >= 1 && initialReference.surah <= chapters.length);
    const referenceToOpen: QuranReference = (hasInitialReference ? initialReference : undefined) ?? requestedReference ?? storedReference;
    setIsStartupResumeHighlight(!hasInitialReference && !requestedReference);
    setIsExplicitReferenceHighlight(hasInitialReference || Boolean(requestedReference));
    setMode(restoredMode);
    setChapterId(restoredChapter);
    setJuzId(restoredJuz);
    setLanguage(restoredLanguage);
    setEdition(restoredEdition);
    setVisibleSectionCount(3);
    setSearch("");
    setHighlightedReference(referenceToOpen);
    setLastViewedReference({ surah: referenceToOpen.surah, ayah: referenceToOpen.ayah ?? 1 });
    setViewingSurahId(referenceToOpen.surah);

    if (referenceToOpen) {
      const target = { chapter: referenceToOpen.surah, ayah: referenceToOpen.ayah ?? 1 };
      if (restoredMode === "surah") setChapterId(referenceToOpen.surah);
      if (restoredMode === "juz") setJuzId(findJuzForReference(target));
      if (restoredMode === "all") {
        const index = referenceToOpen.surah - 1;
        setVisibleSectionStart(Math.floor(index / 3) * 3);
      }
      pendingAyahScrollRef.current = { surah: referenceToOpen.surah, ayah: referenceToOpen.ayah };
    }
    setSelectionReady(true);
  }, [initialReference]);

  useEffect(() => {
    const refreshBookmarks = () => setBookmarkedVerseKeys(new Set(readQuranBookmarks().map((bookmark) => `${bookmark.surah}:${bookmark.ayah}`)));
    refreshBookmarks();
    window.addEventListener(quranBookmarksChangedEvent, refreshBookmarks);
    window.addEventListener("storage", refreshBookmarks);
    return () => {
      window.removeEventListener(quranBookmarksChangedEvent, refreshBookmarks);
      window.removeEventListener("storage", refreshBookmarks);
    };
  }, []);

  useEffect(() => {
    if (!selectionReady) return;
    try {
      window.localStorage.setItem(selectionStorageKey, JSON.stringify({
        mode,
        chapterId,
        juzId,
        language,
        edition,
        lastSurahId: lastViewedReference?.surah,
        lastAyah: lastViewedReference?.ayah,
      }));
    } catch { /* The reader remains usable when local storage is unavailable. */ }
  }, [selectionReady, mode, chapterId, juzId, language, edition, lastViewedReference]);

  const editionsForLanguage = useMemo(() => translationCatalog.filter((item) => item.code === language && item.license?.status === "granted"), [language]);
  const selectedEdition = translationCatalog.find((item) => item.edition === edition) as TranslationEdition | undefined;

  useEffect(() => {
    let cancelled = false;
    setLoadingArabic(true);
    arabicTextFile().then(({ default: rows }) => {
      if (!cancelled) setArabic(rows as ArabicChapter[]);
    }).catch(() => { if (!cancelled) setError("The Arabic text could not be loaded. Please reload the page."); })
      .finally(() => { if (!cancelled) setLoadingArabic(false); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoadingTranslation(true);
    setError("");
    const load = translationFiles[edition];
    if (!load) {
      setError("This translation is not available in the local library.");
      setTranslation(null);
      setLoadingTranslation(false);
      return;
    }
    load().then(({ default: rows }) => {
      if (!cancelled) setTranslation(rows as TranslationChapter[]);
    }).catch(() => { if (!cancelled) setError("This translation could not be loaded."); })
      .finally(() => { if (!cancelled) setLoadingTranslation(false); });
    return () => { cancelled = true; };
  }, [edition]);

  const sections = useMemo<ChapterSection[]>(() => {
    if (!arabic || !translation) return [];
    const startRef = mode === "juz" ? juz[juzId - 1] : undefined;
    const endRef = mode === "juz" ? juz[juzId] : undefined;

    return chapters.flatMap((chapter) => {
      if (mode === "surah" && chapter.id !== chapterId) return [];
      const localTranslation = translation[chapter.id - 1]?.verses ?? [];
      const chapterArabic = arabic[chapter.id - 1]?.verses ?? [];
      const verses = Array.from({ length: chapter.total_verses }, (_, index) => {
        const number = index + 1;
        const ref = { chapter: chapter.id, ayah: number };
        if (startRef && compareRef(ref, startRef) < 0) return null;
        if (endRef && compareRef(ref, endRef) >= 0) return null;
        const arabicVerse = chapterArabic[index];
        const translatedVerse = localTranslation[index];
        if (!arabicVerse || !translatedVerse) return null;
        const arabicText = separateOpeningBasmala(arabicVerse.text, chapter.id, number);
        return { number, ...arabicText, translation: stripInlineAyahNumber(translatedVerse.translation, number, language), footnotes: translatedVerse.footnotes };
      }).filter((verse): verse is NonNullable<typeof verse> => verse !== null);
      return verses.length ? [{ chapterId: chapter.id, verses }] : [];
    });
  }, [arabic, translation, mode, chapterId, juzId, language]);

  const filteredSections = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return sections;
    return sections.map((section) => ({
      ...section,
      verses: section.verses.filter((verse) => `${verse.translation} ${verse.arabic}`.toLocaleLowerCase().includes(query)),
    })).filter((section) => section.verses.length > 0);
  }, [sections, search]);

  const spokenVerses = useMemo<SpokenVerse[]>(() => filteredSections.flatMap((section) => section.verses.map((verse) => ({
    key: `${section.chapterId}:${verse.number}`,
    chapterId: section.chapterId,
    number: verse.number,
    arabic: verse.arabic,
    translation: verse.translation,
  }))), [filteredSections]);

  const visibleSections = mode === "all" ? filteredSections.slice(visibleSectionStart, visibleSectionStart + visibleSectionCount) : filteredSections;
  const hasMoreSections = mode === "all" && visibleSectionStart + visibleSectionCount < filteredSections.length;

  useEffect(() => {
    if (!hasMoreSections || !loadMoreRef.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setVisibleSectionCount((count) => Math.min(count + 3, filteredSections.length - visibleSectionStart));
    }, { rootMargin: "500px 0px" });
    observer.observe(loadMoreRef.current);
    return () => observer.disconnect();
  }, [filteredSections.length, hasMoreSections, visibleSectionCount, visibleSectionStart]);

  useEffect(() => {
    if (mode !== "all" || !activeVerseKey) return;
    const chapterId = Number(activeVerseKey.split(":")[0]);
    const sectionIndex = filteredSections.findIndex((section) => section.chapterId === chapterId);
    if (sectionIndex < visibleSectionStart || sectionIndex >= visibleSectionStart + visibleSectionCount) {
      setVisibleSectionStart(Math.floor(sectionIndex / 3) * 3);
      setVisibleSectionCount(3);
    }
  }, [activeVerseKey, filteredSections, mode, visibleSectionCount, visibleSectionStart]);

  useEffect(() => {
    if (mode === "surah") {
      setViewingSurahId(chapterId);
      return;
    }
    const reader = readerContentRef.current;
    if (!reader) return;
    const sections = Array.from(reader.querySelectorAll<HTMLElement>("[data-surah-id]"));
    if (sections.length === 0) return;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting);
      if (visible.length === 0) return;
      const ordered = visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      const current = ordered[ordered.length - 1];
      const id = Number((current?.target as HTMLElement | undefined)?.dataset.surahId);
      if (Number.isFinite(id) && id > 0) setViewingSurahId(id);
    }, { rootMargin: "-25% 0px -65% 0px", threshold: 0 });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [chapterId, filteredSections, mode, visibleSectionCount]);

  useEffect(() => {
    if (!selectionReady || busy) return;
    const reader = readerContentRef.current;
    if (!reader) return;
    const verses = Array.from(reader.querySelectorAll<HTMLElement>("[id^='verse-']"));
    if (verses.length === 0) return;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting);
      if (visible.length === 0) return;
      const rootTop = embedded ? reader.getBoundingClientRect().top : 0;
      const rootHeight = embedded ? reader.clientHeight : window.innerHeight;
      const targetY = rootTop + rootHeight * 0.42;
      const closest = visible.sort((a, b) =>
        Math.abs(a.boundingClientRect.top - targetY) - Math.abs(b.boundingClientRect.top - targetY),
      )[0];
      const match = (closest?.target as HTMLElement | undefined)?.id.match(/^verse-(\d+)-(\d+)$/);
      if (!match) return;
      const reference = { surah: Number(match[1]), ayah: Number(match[2]) };
      setLastViewedReference((current) => current?.surah === reference.surah && current.ayah === reference.ayah ? current : reference);
    }, { root: embedded ? reader : null, rootMargin: "-38% 0px -48% 0px", threshold: 0 });
    verses.forEach((verse) => observer.observe(verse));
    return () => observer.disconnect();
  }, [busy, embedded, filteredSections, mode, selectionReady, visibleSectionCount, visibleSectionStart]);

  useEffect(() => {
    const supported = typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
    setSpeechSupported(supported);
    return () => {
      playbackRef.current.token += 1;
      if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => {
    if (embedded) return;
    const attribute = "data-quran-playback-docked";
    document.documentElement.setAttribute(attribute, "true");
    return () => document.documentElement.removeAttribute(attribute);
  }, [embedded]);

  useEffect(() => {
    if (!activeVerseKey || activeWordKey) return;
    const verseNode = document.getElementById(`verse-${activeVerseKey.replace(":", "-")}`);
    if (!verseNode) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    verseNode.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
  }, [activeVerseKey, activeWordKey, visibleSectionCount]);

  useEffect(() => {
    const chapterId = pendingSurahScrollRef.current;
    if (!chapterId) return;
    const target = readerContentRef.current?.querySelector<HTMLElement>(`[data-surah-id="${chapterId}"]`);
    if (!target) return;
    pendingSurahScrollRef.current = null;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  }, [filteredSections, mode, visibleSectionCount]);

  useEffect(() => {
    const reference = pendingAyahScrollRef.current;
    if (!selectionReady || !reference || busy) return;
    const selector = reference.ayah
      ? `#verse-${reference.surah}-${reference.ayah}`
      : `[data-surah-id="${reference.surah}"]`;
    const target = readerContentRef.current?.querySelector<HTMLElement>(selector);
    if (!target) return;
    pendingAyahScrollRef.current = null;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: reference.ayah ? "center" : "start" });
  }, [busy, filteredSections, mode, selectionReady, visibleSectionCount, visibleSectionStart]);

  speakItemRef.current = (index, token) => {
    const playback = playbackRef.current;
    if (token !== playback.token) return;
    const verse = playback.items[index];
    if (!verse) {
      playbackRef.current.continuous = false;
      setIsSpeaking(false);
      setIsSpeechPaused(false);
      setIsContinuousPlayback(false);
      setActiveVerseKey("");
      setActiveWordKey("");
      setActiveSpeechMode("");
      return;
    }

    const parts: { text: string; language: string; mode: SpeechMode }[] = playback.mode === "arabic"
      ? [{ text: verse.arabic, language: "ar", mode: "arabic" }]
      : playback.mode === "translation"
        ? [{ text: verse.translation, language: playback.language, mode: "translation" }]
        : [{ text: verse.arabic, language: "ar", mode: "arabic" }, { text: verse.translation, language: playback.language, mode: "translation" }];
    let partIndex = 0;

    const speakNextPart = () => {
      if (token !== playbackRef.current.token) return;
      if (partIndex >= parts.length) {
        if (playbackRef.current.continuous) speakItemRef.current(index + 1, token);
        else {
          setIsSpeaking(false);
          setIsSpeechPaused(false);
          setIsContinuousPlayback(false);
          setActiveVerseKey("");
          setActiveWordKey("");
          setActiveSpeechMode("");
        }
        return;
      }
      const part = parts[partIndex];
      const utterance = new SpeechSynthesisUtterance(part.text);
      utterance.lang = part.language;
      flushSync(() => {
        setActiveVerseKey(verse.key);
        setActiveSpeechMode(part.mode);
      });
      utterance.onend = () => {
        if (token !== playbackRef.current.token) return;
        partIndex += 1;
        speakNextPart();
      };
      utterance.onerror = () => {
        if (token !== playbackRef.current.token) return;
        playbackRef.current.continuous = false;
        setIsSpeaking(false);
        setIsSpeechPaused(false);
        setIsContinuousPlayback(false);
        setActiveVerseKey("");
        setActiveWordKey("");
        setActiveSpeechMode("");
      };
      window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
        if (token === playbackRef.current.token) window.speechSynthesis.speak(utterance);
      }));
    };

    speakNextPart();
  };

  function startSpeech(items: SpokenVerse[], continuous: boolean, modeOverride: SpeechMode = speechMode, wordKey = "") {
    if (!speechSupported) {
      return;
    }
    if (items.length === 0) {
      return;
    }
    const token = playbackRef.current.token + 1;
    playbackRef.current = { token, items, continuous, mode: modeOverride, language: selectedEdition?.code ?? language };
    window.speechSynthesis.cancel();
    setIsSpeaking(true);
    setIsSpeechPaused(false);
    setIsContinuousPlayback(continuous);
    setActiveWordKey(wordKey);
    giveFeedback();
    speakItemRef.current(0, token);
  }

  function pauseOrResumeSpeech() {
    if (!isSpeaking || !speechSupported) return;
    if (isSpeechPaused) {
      window.speechSynthesis.resume();
      setIsSpeechPaused(false);
    } else {
      window.speechSynthesis.pause();
      setIsSpeechPaused(true);
    }
    giveFeedback();
  }

  function stopSpeech(shouldFeedback = true) {
    playbackRef.current = { ...playbackRef.current, token: playbackRef.current.token + 1, items: [], continuous: false };
    if (speechSupported) window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setIsSpeechPaused(false);
    setIsContinuousPlayback(false);
    setActiveVerseKey("");
    setActiveWordKey("");
    setActiveSpeechMode("");
    if (shouldFeedback) giveFeedback();
  }

  function changeLanguage(nextLanguage: string) {
    if (isSpeaking) stopSpeech(false);
    const nextEdition = translationCatalog.find((item) => item.code === nextLanguage && item.license?.status === "granted");
    setLanguage(nextLanguage);
    if (nextEdition) setEdition(nextEdition.edition);
    giveFeedback();
  }

  function changeMode(nextMode: BrowseMode) {
    if (isSpeaking) stopSpeech(false);
    const target = lastViewedReference ?? { surah: viewingSurahId, ayah: 1 };
    setMode(nextMode);
    setSearch("");
    setVisibleSectionCount(3);
    if (nextMode === "surah") setChapterId(target.surah);
    if (nextMode === "juz") setJuzId(findJuzForReference({ chapter: target.surah, ayah: target.ayah ?? 1 }));
    if (nextMode === "all") setVisibleSectionStart(Math.floor((target.surah - 1) / 3) * 3);
    setHighlightedReference(target);
    setIsStartupResumeHighlight(false);
    setIsExplicitReferenceHighlight(false);
    pendingAyahScrollRef.current = target;
    giveFeedback();
  }

  function playFromVerse(verseKey: string) {
    const startIndex = spokenVerses.findIndex((verse) => verse.key === verseKey);
    if (startIndex >= 0) startSpeech(spokenVerses.slice(startIndex), true);
  }

  function playArabicWord(spokenVerse: SpokenVerse, word: string, wordNumber: number) {
    const wordKey = `${spokenVerse.key}:${wordNumber}`;
    const isSameWordPlaying = isSpeaking && activeWordKey === wordKey;
    if (isSameWordPlaying) {
      stopSpeech();
      return;
    }
    const wordVerse = { ...spokenVerse, arabic: word };
    startSpeech([wordVerse], false, "arabic", wordKey);
  }

  function openBookmarkTarget(surah: number, ayah: number) {
    const url = new URL("/", window.location.origin);
    url.searchParams.set("reference", `${surah}:${ayah}`);
    return url.toString();
  }

  function toggleBookmarkForVerse(surah: number, ayah: number) {
    const result = toggleQuranBookmark(surah, ayah);
    setBookmarkedVerseKeys(new Set(result.bookmarks.map((bookmark) => `${bookmark.surah}:${bookmark.ayah}`)));
    setActionNotice(result.bookmarked ? "Ayah bookmarked" : "Bookmark removed");
    giveFeedback();
  }

  async function copyAyah(verse: SpokenVerse) {
    const chapter = chapters[verse.chapterId - 1];
    const url = openBookmarkTarget(verse.chapterId, verse.number);
    const text = `${verse.arabic}\n${verse.translation}\n— ${chapter.transliteration} ${verse.chapterId}:${verse.number}\n${url}`;
    try {
      await navigator.clipboard.writeText(text);
      setActionNotice("Ayah and link copied");
      giveFeedback();
    } catch {
      setActionNotice("Copy is unavailable in this browser");
    }
  }

  async function copyAyahLink(surah: number, ayah: number) {
    try {
      await navigator.clipboard.writeText(openBookmarkTarget(surah, ayah));
      setActionNotice("Ayah link copied");
      giveFeedback();
    } catch {
      setActionNotice("Copy is unavailable in this browser");
    }
    setShareMenuVerseKey("");
  }

  async function shareAyah(verse: SpokenVerse) {
    const chapter = chapters[verse.chapterId - 1];
    const url = openBookmarkTarget(verse.chapterId, verse.number);
    const title = `${chapter.transliteration} ${verse.chapterId}:${verse.number}`;
    const text = `${verse.arabic}\n${verse.translation}`;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url });
        giveFeedback();
      } catch (shareError) {
        if (shareError instanceof DOMException && shareError.name === "AbortError") return;
        setShareMenuVerseKey(verse.key);
      }
    } else {
      setShareMenuVerseKey((current) => current === verse.key ? "" : verse.key);
    }
  }

  function navigateToSurah(chapterId: number) {
    if (chapterId < 1 || chapterId > chapters.length) return;
    if (isSpeaking) stopSpeech(false);

    if (mode === "surah") {
      setViewingSurahId(chapterId);
      setChapterId(chapterId);
      const target = { surah: chapterId, ayah: 1 };
      setLastViewedReference(target);
      setHighlightedReference(target);
      setIsStartupResumeHighlight(false);
      setIsExplicitReferenceHighlight(false);
      setSearch("");
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    } else {
      const sectionIndex = filteredSections.findIndex((section) => section.chapterId === chapterId);
      if (sectionIndex < 0) return;
      setViewingSurahId(chapterId);
      const firstVisibleVerse = filteredSections[sectionIndex]?.verses[0]?.number ?? 1;
      const target = { surah: chapterId, ayah: firstVisibleVerse };
      setLastViewedReference(target);
      setHighlightedReference(target);
      setIsStartupResumeHighlight(false);
      setIsExplicitReferenceHighlight(false);
      pendingSurahScrollRef.current = chapterId;
      if (mode === "all" && (sectionIndex < visibleSectionStart || sectionIndex >= visibleSectionStart + visibleSectionCount)) {
        setVisibleSectionStart(Math.floor(sectionIndex / 3) * 3);
        setVisibleSectionCount(3);
      } else {
        const target = readerContentRef.current?.querySelector<HTMLElement>(`[data-surah-id="${chapterId}"]`);
        if (target) {
          pendingSurahScrollRef.current = null;
          const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
        }
      }
    }
    giveFeedback();
  }

  const activeTitle = mode === "all" ? "All Surahs" : mode === "surah" ? chapters[chapterId - 1]?.transliteration : `Juz ${juzId}`;
  const toolbarSurahIds = mode === "surah" ? chapters.map((chapter) => chapter.id) : filteredSections.map((section) => section.chapterId);
  const toolbarSurahId = mode === "surah" ? chapterId : viewingSurahId;
  const toolbarSurahOptions: DropdownOption[] = toolbarSurahIds.map((id) => {
    const chapter = chapters[id - 1];
    return {
      value: String(id),
      label: `Surah ${id} · ${chapter.transliteration}`,
      content: <SurahIdentity chapter={chapter} language={selectedEdition?.code ?? language} direction={selectedEdition?.direction} variant="option" />,
    };
  });
  const playbackControls = () => <div className={quranStyles.playbackActions}>
    <div className={quranStyles.audioModeField}>
      <span className={pageStyles.visuallyHidden}>Spoken content</span>
      <Dropdown className={quranStyles.audioModeDropdown} triggerClassName={quranStyles.audioModeTrigger} ariaLabel="Spoken content" value={speechMode} options={[
        { value: "arabic", label: "Arabic" },
        { value: "translation", label: "Translation" },
        { value: "both", label: "Arabic + translation" },
      ]} onChange={(value) => { if (isSpeaking) stopSpeech(false); setSpeechMode(value as SpeechMode); giveFeedback(); }} />
    </div>
    <div className={quranStyles.listenButtons} role="group" aria-label="Speech playback">
      <button type="button" aria-label={isSpeaking ? "Stop playback" : "Play selected verses"} title={isSpeaking ? "Stop" : "Play"} disabled={!speechSupported || (busy && !isSpeaking) || (!isSpeaking && spokenVerses.length === 0)} onClick={() => isSpeaking ? stopSpeech() : startSpeech(spokenVerses, true)}><Icon name={isSpeaking ? "stop" : "play"} size={17} /></button>
      {isSpeaking && <button type="button" aria-label={isSpeechPaused ? "Resume speech" : "Pause speech"} title={isSpeechPaused ? "Resume" : "Pause"} disabled={!speechSupported} onClick={pauseOrResumeSpeech}><Icon name={isSpeechPaused ? "play" : "pause"} size={17} /></button>}
    </div>
  </div>;

  return <div className={`${embedded ? quranStyles.readerOverlay : pageStyles.appShell} ${!embedded && !selectionReady ? quranStyles.readerLoadingShell : ""}`} role={embedded ? "dialog" : undefined} aria-modal={embedded ? true : undefined} aria-label={embedded ? "Quran reference reader" : undefined}>
    {embedded ? <header className={quranStyles.readerOverlayHeader}>
      <div className={quranStyles.readerOverlayTitle}><p>QURAN REFERENCE</p><h2>{chapters[highlightedReference?.surah ? highlightedReference.surah - 1 : chapterId - 1]?.transliteration ?? "The Quran"}</h2>
        {highlightedReference && <span>{`Surah ${highlightedReference.surah}${highlightedReference.ayah ? ` · Ayah ${highlightedReference.ayah}${highlightedReference.ayahEnd && highlightedReference.ayahEnd !== highlightedReference.ayah ? `–${highlightedReference.ayahEnd}` : ""}` : ""}`}</span>}
      </div>
      <button ref={closeReaderButtonRef} type="button" onClick={onClose} aria-label="Close Quran reference"><Icon name="close" size={19} /><span>Close</span></button>
    </header> : <><AppSidebar active="quran" /><PageHeading title="The Quran" /></>}
    <main ref={readerContentRef} data-preferences-ready={selectionReady ? "true" : "false"} aria-busy={!selectionReady || busy} className={`${pageStyles.container} ${quranStyles.readerPage} ${quranStyles.readerPageDocked}`}>
      {!selectionReady && <div className={quranStyles.readerBootState} role="status"><span className={quranStyles.spinner} />Restoring your last reading place…</div>}
      <section className={quranStyles.readerControls} aria-label="Quran reading controls">
        <div className={quranStyles.modeSwitch} role="group" aria-label="Browse the Quran by">
          <button type="button" aria-pressed={mode === "surah"} className={mode === "surah" ? quranStyles.modeActive : ""} onClick={() => changeMode("surah")}>Surah</button>
          <button type="button" aria-pressed={mode === "juz"} className={mode === "juz" ? quranStyles.modeActive : ""} onClick={() => changeMode("juz")}>Juz</button>
          <button type="button" aria-pressed={mode === "all"} className={mode === "all" ? quranStyles.modeActive : ""} onClick={() => changeMode("all")}>All</button>
        </div>
        {mode !== "all" && <div className={quranStyles.controlField}>
          <span>{mode === "surah" ? "Surah" : "Juz"}</span>
          <Dropdown className={quranStyles.controlDropdown} ariaLabel={mode === "surah" ? "Select surah" : "Select juz"} value={String(mode === "surah" ? chapterId : juzId)} options={mode === "surah" ? chapters.map((chapter) => ({ value: String(chapter.id), label: `${chapter.id}. ${chapter.transliteration} · ${chapter.translation}` })) : juz.map((part) => ({ value: String(part.number), label: `Juz ${part.number}` }))} onChange={(selectedValue) => {
            if (isSpeaking) stopSpeech(false);
            const value = Number(selectedValue);
            const target = mode === "surah"
              ? { surah: value, ayah: 1 }
              : { surah: juz[value - 1].chapter, ayah: juz[value - 1].ayah };
            if (mode === "surah") setChapterId(value);
            else setJuzId(value);
            setLastViewedReference(target);
            setHighlightedReference(target);
            setIsStartupResumeHighlight(false);
            setIsExplicitReferenceHighlight(false);
            pendingAyahScrollRef.current = target;
            setSearch("");
            giveFeedback();
          }} />
        </div>}
        <div className={quranStyles.controlField}>
          <span>Language</span>
          <Dropdown className={quranStyles.controlDropdown} ariaLabel="Select language" value={language} options={Array.from(new Set(translationCatalog.filter((item) => item.license?.status === "granted").map((item) => item.code))).map((code) => ({ value: code, label: languageNames[code] ?? code }))} onChange={changeLanguage} />
        </div>
        <div className={quranStyles.controlField}>
          <span>Translation</span>
          <Dropdown className={quranStyles.controlDropdown} ariaLabel="Select translation edition" value={edition} options={editionsForLanguage.map((item) => ({ value: item.edition, label: item.author }))} onChange={(value) => { if (isSpeaking) stopSpeech(false); setEdition(value); giveFeedback(); }} />
        </div>
        <label className={quranStyles.searchField}>
          <Icon name="search" size={17} />
          <input type="search" value={search} onChange={(event) => { if (isSpeaking) stopSpeech(false); setVisibleSectionCount(3); setSearch(event.target.value); }} placeholder="Find in this selection" aria-label="Search verses in this selection" />
        </label>
      </section>

      <div className={`${quranStyles.listenBar} ${quranStyles.listenBarDocked} ${embedded ? quranStyles.embeddedDocked : ""}`}>
        <div className={quranStyles.toolbarSurahNav}>
          {chapters[toolbarSurahId - 1] && <Dropdown className={quranStyles.toolbarSurahDropdown} triggerClassName={quranStyles.toolbarSurahTrigger} menuPlacement="bottom" ariaLabel="Choose surah" value={String(toolbarSurahId)} options={toolbarSurahOptions} onChange={(value) => navigateToSurah(Number(value))} />}
        </div>
        {playbackControls()}
      </div>

      <div className={quranStyles.readerMeta} aria-live="polite">
        <div><p className={quranStyles.sectionEyebrow}>NOW READING</p><h2>{activeTitle}</h2></div>
        <p>{selectedEdition?.author ?? "Choose a translation"}{selectedEdition?.version && ` · v${selectedEdition.version}`}</p>
      </div>
      {actionNotice && <div className={quranStyles.actionNotice} role="status">{actionNotice}<button type="button" aria-label="Dismiss message" onClick={() => setActionNotice("")}><Icon name="close" size={13} /></button></div>}

      <section className={`${quranStyles.verseList} ${mode !== "surah" ? quranStyles.verseListGrouped : ""}`} aria-label={`${activeTitle} verses`} translate="no">
        {busy ? <div className={quranStyles.loadingState} role="status"><span className={quranStyles.spinner} />Loading Quran text…</div> : error ? <div className={quranStyles.errorState} role="alert">{error}</div> : filteredSections.length === 0 ? <div className={quranStyles.loadingState}>No verses match that search.</div> : visibleSections.map((section) => {
          const chapter = chapters[section.chapterId - 1];
          return <div className={quranStyles.chapterGroup} key={section.chapterId} data-surah-id={section.chapterId}>
            {mode !== "surah" && <SurahIdentity chapter={chapter} language={selectedEdition?.code ?? language} direction={selectedEdition?.direction} variant="header" />}
            {section.verses[0]?.number === 1 && section.verses[0].basmala && <div className={quranStyles.basmalaBlock}>
              <p className={quranStyles.basmala} lang="ar" dir="rtl">{section.verses[0].basmala}</p>
              <p className={quranStyles.basmalaTranslation} lang="en" dir="ltr">{BASMALA_TRANSLATION}</p>
            </div>}
            <article className={`${quranStyles.chapterSection} ${mode !== "surah" ? quranStyles.chapterCard : ""}`}>
            {section.verses.map((verse) => {
              const verseKey = `${section.chapterId}:${verse.number}`;
              const spokenVerse = { key: verseKey, chapterId: section.chapterId, number: verse.number, arabic: verse.arabic, translation: verse.translation };
              const isActiveVerse = activeVerseKey === verseKey;
              const isActiveWordPlayback = isSpeaking && activeWordKey.startsWith(`${verseKey}:`);
              const isVerseHighlightActive = isActiveVerse && !isActiveWordPlayback;
              const citationEnd = highlightedReference?.ayahEnd ?? highlightedReference?.ayah;
              const isCitationVerse = isExplicitReferenceHighlight && highlightedReference?.surah === section.chapterId && highlightedReference.ayah !== undefined &&
                verse.number >= highlightedReference.ayah && verse.number <= (citationEnd ?? highlightedReference.ayah);
              const isStartupResumeVerse = isStartupResumeHighlight && highlightedReference?.surah === section.chapterId && highlightedReference.ayah === verse.number;
              const isActiveContinuousPlayback = isSpeaking && isContinuousPlayback && isActiveVerse;
              const isBookmarkedVerse = bookmarkedVerseKeys.has(verseKey);
              const arabicWords = verse.arabic.trim().split(/\s+/u);
              const isArabicSpeaking = isSpeaking && isActiveVerse && activeSpeechMode === "arabic";
              const isTranslationSpeaking = isSpeaking && isActiveVerse && activeSpeechMode === "translation";
              return <div id={`verse-${section.chapterId}-${verse.number}`} className={`${quranStyles.verse} ${isCitationVerse && !isStartupResumeVerse ? quranStyles.verseCitationTarget : ""} ${isStartupResumeVerse ? quranStyles.verseResumeTarget : ""} ${isVerseHighlightActive ? quranStyles.verseActive : ""}`} key={verseKey} aria-current={isVerseHighlightActive ? "true" : undefined} data-speaking-mode={isVerseHighlightActive ? activeSpeechMode : undefined}>
              <div className={quranStyles.verseReference}>
                <span>{chapter.id}:{verse.number}</span><span className={quranStyles.verseDot} />
                <div className={quranStyles.verseActions}>
                  <button className={`${quranStyles.verseActionButton} ${isBookmarkedVerse ? quranStyles.verseActionActive : ""}`} type="button" aria-label={isBookmarkedVerse ? `Remove bookmark for ${verseKey}` : `Bookmark ${verseKey}`} aria-pressed={isBookmarkedVerse} title={isBookmarkedVerse ? "Remove bookmark" : "Bookmark ayah"} onClick={() => toggleBookmarkForVerse(section.chapterId, verse.number)}><Icon name={isBookmarkedVerse ? "bookmarkFilled" : "bookmark"} size={15} /></button>
                  <button className={quranStyles.verseActionButton} type="button" aria-label={`Copy ayah ${verseKey}`} title="Copy ayah and link" onClick={() => void copyAyah(spokenVerse)}><Icon name="copy" size={15} /></button>
                  <button className={quranStyles.verseActionButton} type="button" aria-label={`Share ayah ${verseKey}`} title="Share ayah" aria-expanded={shareMenuVerseKey === verseKey} onClick={() => void shareAyah(spokenVerse)}><Icon name="share" size={15} /></button>
                  {shareMenuVerseKey === verseKey && <div className={quranStyles.shareMenu} aria-label={`Share verse ${verseKey}`}>
                    <button type="button" onClick={() => void copyAyahLink(section.chapterId, verse.number)}>Copy link</button>
                    <a href={`https://wa.me/?text=${encodeURIComponent(`${verse.arabic}\n${verse.translation}\n${openBookmarkTarget(section.chapterId, verse.number)}`)}`} target="_blank" rel="noreferrer" onClick={() => setShareMenuVerseKey("")}>WhatsApp</a>
                    <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(openBookmarkTarget(section.chapterId, verse.number))}`} target="_blank" rel="noreferrer" onClick={() => setShareMenuVerseKey("")}>Facebook</a>
                  </div>}
                  <button className={quranStyles.versePlayButton} type="button" aria-label={isActiveContinuousPlayback ? `Stop continuous playback at verse ${verseKey}` : `Play continuously from verse ${verseKey}`} title={isActiveContinuousPlayback ? "Stop playback" : "Play from this verse"} disabled={!speechSupported} onClick={() => isActiveContinuousPlayback ? stopSpeech() : playFromVerse(verseKey)}>
                    <Icon name={isActiveContinuousPlayback ? "stop" : "play"} size={14} />
                  </button>
                </div>
              </div>
              <div className={`${quranStyles.verseTextRow} ${quranStyles.arabicTextRow}`}>
                <p className={quranStyles.arabicText} lang="ar" dir="rtl">{arabicWords.map((word, index) => <QuranWord key={`${verseKey}:${index + 1}`} word={word} wordNumber={index + 1} verseKey={verseKey} language={selectedEdition?.code ?? language} active={activeWordKey === `${verseKey}:${index + 1}`} onPlay={() => playArabicWord(spokenVerse, word, index + 1)} />)}<button className={`${quranStyles.ayahMark} ${quranStyles.arabicAyahPlayButton}`} type="button" lang="ar" dir="rtl" aria-label={isArabicSpeaking ? `Stop playback of verse ${verseKey}` : `Play verse ${verseKey}`} title={isArabicSpeaking ? "Stop playback" : "Play ayah in Arabic"} disabled={!speechSupported} onClick={() => isArabicSpeaking ? stopSpeech() : startSpeech([spokenVerse], false, "arabic")}>{formatAyahNumber(verse.number, "ar")}</button></p>
              </div>
              <div className={`${quranStyles.verseTextRow} ${quranStyles.translationTextRow}`} dir={selectedEdition?.direction}>
                <button className={quranStyles.verseSpeakButton} type="button" aria-label={isTranslationSpeaking ? `Stop translation for verse ${chapter.id}:${verse.number}` : `Speak ${languageNames[selectedEdition?.code ?? language] ?? "translation"} translation for verse ${chapter.id}:${verse.number}`} title={isTranslationSpeaking ? "Stop translation" : "Speak translation"} disabled={!speechSupported} onClick={() => isTranslationSpeaking ? stopSpeech() : startSpeech([spokenVerse], false, "translation")}>
                  <Icon name={isTranslationSpeaking ? "stop" : "volume"} size={14} />
                </button>
                <p className={quranStyles.translationText} lang={selectedEdition?.code ?? language}>{selectedEdition?.code === "en" ? <GlossaryText language={selectedEdition.code}>{verse.translation}</GlossaryText> : verse.translation}<span className={quranStyles.translationAyahSpacer} aria-hidden="true" /><span className={`${quranStyles.ayahMark} ${quranStyles.translationAyahMark}`} aria-hidden="true">{formatAyahNumber(verse.number, selectedEdition?.code ?? language)}</span></p>
              </div>
              {verse.footnotes && <details className={quranStyles.footnotes}><summary>Translation notes</summary><p>{selectedEdition?.code === "en" ? <GlossaryText language={selectedEdition.code}>{verse.footnotes}</GlossaryText> : verse.footnotes}</p></details>}
            </div>;
            })}
            </article>
          </div>;
        })}
        {hasMoreSections && <div ref={loadMoreRef} className={quranStyles.loadMoreSentinel} role="status" aria-label="Loading more surahs"><span className={quranStyles.spinner} /></div>}
      </section>

      <aside className={quranStyles.sourceNote}>
        <Icon name="mark" size={18} />
        <p>Arabic text: <a href="https://tanzil.net" target="_blank" rel="noreferrer">Tanzil Project</a>. Translation: <a href={selectedEdition?.source ?? "https://quranenc.com"} target="_blank" rel="noreferrer">{selectedEdition?.author ?? "QuranEnc"}</a>{selectedEdition?.source.includes("quranenc.com") && " · QuranEnc.com"} · <a href={selectedEdition?.license?.url ?? "https://quranenc.com/en/home/api"} target="_blank" rel="noreferrer">Edition reuse terms</a>. English translation meaning is an interpretation; the Quran is in Arabic.</p>
      </aside>
    </main>
    {!embedded && selectionReady && <footer className={quranStyles.readerFooter}><a href="/prophets">← Back to Prophets History</a></footer>}
  </div>;
}
