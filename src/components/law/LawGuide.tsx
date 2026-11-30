"use client";

import { useCallback, useRef, useState } from "react";
import AppSidebar from "@/components/layout/AppSidebar";
import PageHeading from "@/components/layout/PageHeading";
import shellStyles from "@/components/prophets/prophets.module.css";
import QuranReader from "@/components/quran/QuranReader";
import QuranReferenceText, { type QuranReference } from "@/components/quran/QuranReferenceText";
import quranStyles from "@/components/quran/quran.module.css";
import GlossaryText from "@/components/ui/GlossaryText";
import Icon from "@/components/ui/Icon";
import BrowseIndex from "@/components/ui/BrowseIndex";
import { furtherGuidance } from "@/database/law/further";
import { quranGuidance } from "@/database/law/quran";
import { topics, type FurtherGuidance, type QuranGuidance, type TopicId } from "@/database/law/topics";
import { chapters } from "@/database/quran";
import { giveFeedback } from "@/lib/feedback";
import styles from "./law.module.css";

type Entry = QuranGuidance | FurtherGuidance;
type Topic = (typeof topics)[number];

function normalizeSearch(text: string) {
  return text.normalize("NFKD").toLowerCase().replace(/\p{M}/gu, "").replace(/[’'‘]/g, "")
    .replace(/[–—]/g, "-").replace(/[^\p{L}\p{N}:\s-]/gu, " ").trim();
}

function indexEntries<T extends Entry>(entries: readonly T[], topic: Topic) {
  return entries.map((entry) => {
    const citations = "verses" in entry ? ["Quran", ...entry.verses.flatMap((verse) => {
      const [surah, start, end = start] = verse.split(/[:-]/).map(Number);
      const chapter = chapters[surah - 1];
      const ayahs = Array.from({ length: end - start + 1 }, (_, i) => `${surah}:${start + i}`);
      return [verse, chapter.transliteration, chapter.translation, ...ayahs];
    })] : [entry.source, entry.reference];
    const text = [entry.title, entry.summary, entry.keywords, topic.label, topic.keywords, ...citations];
    return { entry, searchText: normalizeSearch(text.join(" ")) };
  });
}

const index = topics.map((topic) => ({
  topic,
  quran: indexEntries(quranGuidance[topic.id], topic),
  further: indexEntries(furtherGuidance[topic.id], topic),
}));

function EntryList({ entries, onOpen }: { entries: Entry[]; onOpen: (reference: QuranReference) => void }) {
  return <ul className={styles.entries}>
    {entries.map((entry) => (
      <li key={entry.title} className={styles.entry}>
        <h4>{entry.title}</h4>
        <p><GlossaryText language="en">{entry.summary}</GlossaryText></p>
        <div className={styles.citations}>
          {"verses" in entry ? entry.verses.map((verse) => (
            <span key={verse}>
              <QuranReferenceText language="en" quranContext onOpen={onOpen}>{verse}</QuranReferenceText>
            </span>
          )) : (
            <a href={entry.url} target="_blank" rel="noreferrer">
              {entry.reference} <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      </li>
    ))}
  </ul>;
}

export default function LawGuide() {
  const [selectedTopic, setSelectedTopic] = useState<TopicId | null>(null);
  const [query, setQuery] = useState("");
  const [showMoreSources, setShowMoreSources] = useState(false);
  const [reference, setReference] = useState<QuranReference | null>(null);
  const citationTrigger = useRef<HTMLElement | null>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const resultList = useRef<HTMLDivElement>(null);

  const openReference = useCallback((next: QuranReference) => {
    citationTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    giveFeedback();
    setReference(next);
  }, []);

  const closeReference = useCallback(() => {
    setReference(null);
    requestAnimationFrame(() => citationTrigger.current?.focus());
  }, []);

  const tokens = normalizeSearch(query).split(/\s+/).filter(Boolean);
  function matchesSearch({ searchText }: { searchText: string }) {
    return tokens.every((token) => /^\d+:\d+(?:-\d+)?$/.test(token)
      ? ` ${searchText} `.includes(` ${token} `)
      : searchText.includes(token));
  }

  const matching = index.map(({ topic, quran, further }) => ({
    topic,
    quran: quran.filter(matchesSearch).map(({ entry }) => entry),
    further: showMoreSources ? further.filter(matchesSearch).map(({ entry }) => entry) : [],
  }));
  const visible = matching.filter(({ topic }) => !selectedTopic || selectedTopic === topic.id);
  const sources = [
    { id: "quran", label: "Quran", groups: visible.map(({ topic, quran }) => ({ topic, entries: quran })) },
    { id: "hadith", label: "Hadith", groups: visible.map(({ topic, further }) => ({ topic, entries: further.filter((entry) => entry.source === "hadith") })) },
    { id: "tafsir", label: "Quran commentary", groups: visible.map(({ topic, further }) => ({ topic, entries: further.filter((entry) => entry.source === "tafsir") })) },
  ].map((source) => ({ ...source, groups: source.groups.filter(({ entries }) => entries.length > 0) }))
    .filter(({ groups }) => groups.length > 0);
  const total = visible.reduce((count, group) => count + group.quran.length + group.further.length, 0);
  const totalAcrossTopics = matching.reduce((count, group) => count + group.quran.length + group.further.length, 0);

  function clearSearch() {
    setQuery("");
    searchInput.current?.focus();
  }

  function selectTopic(topic: TopicId | null) {
    setSelectedTopic(topic);
    const results = resultList.current;
    if (results && results.getBoundingClientRect().top < 70) {
      requestAnimationFrame(() => results.scrollIntoView({ block: "start", behavior: "instant" }));
    }
  }

  return <>
    <div className={shellStyles.appShell} inert={Boolean(reference)}>
      <AppSidebar active="law" />
      <PageHeading title="The Law" />
      <main className={styles.main}>
        <section className={styles.intro} aria-labelledby="law-intro">
          <h2 id="law-intro">Guidance for everyday life</h2>
          <p><GlossaryText language="en">Browse Quranic commands, prohibitions, and guidance on how to worship, care for others, and live with integrity. Open a reference to read the passage in context.</GlossaryText></p>
        </section>
        <div className={styles.controls}>
          <div role="search" aria-label="Search The Law" className={styles.search}>
            <Icon name="search" size={20} />
            <label className={shellStyles.visuallyHidden} htmlFor="law-search">Search guidance</label>
            <input id="law-search" type="search" ref={searchInput} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try parents, zakat, or 4:36" />
            {query && <button type="button" className={styles.clear} aria-label="Clear search" onClick={clearSearch}><Icon name="close" size={18} /></button>}
          </div>
        </div>
        <div className={styles.layout}>
          <BrowseIndex title="Browse by topic" value={selectedTopic ?? ""} onChange={(value) => selectTopic(topics.find((item) => item.id === value)?.id ?? null)} options={[
            { value: "", label: "All topics", count: totalAcrossTopics },
            ...matching.map(({ topic, quran, further }) => ({ value: topic.id, label: topic.label, count: quran.length + further.length })),
          ]}>
            <label className={styles.sourceToggle}>
              <input type="checkbox" checked={showMoreSources} onChange={(event) => { setShowMoreSources(event.target.checked); giveFeedback(); }} />
              <span>Include Hadith and commentary</span>
            </label>
            {sources.length > 1 && <nav className={styles.sourceLinks} aria-label="Jump to a source">
              {sources.map(({ id, label }) => <a key={id} href={`#law-source-${id}`}>{label}</a>)}
            </nav>}
          </BrowseIndex>
          <div ref={resultList} className={styles.results}>
            <p className={styles.count} role="status">
              {total} {total === 1 ? "entry" : "entries"} · {visible.length === 1 ? visible[0].topic.label : "All topics"}
            </p>
            {!total && <div className={styles.empty}>
              <h2>No matching guidance</h2>
              <p><GlossaryText language="en">Try a different search or browse all topics.</GlossaryText></p>
              <button type="button" onClick={() => { setSelectedTopic(null); clearSearch(); }}>Reset filters</button>
            </div>}
            {sources.map(({ id, label, groups }) => (
              <section className={styles.sourceSection} key={id} aria-labelledby={`law-source-${id}`}>
                <h2 id={`law-source-${id}`} className={styles.sourceHeading}>{label}</h2>
                {groups.map(({ topic, entries }) => (
                  <section key={topic.id} className={styles.group} aria-labelledby={`law-${id}-${topic.id}`}>
                    <h3 id={`law-${id}-${topic.id}`}>{topic.label}</h3>
                    <EntryList entries={entries} onOpen={openReference} />
                  </section>
                ))}
              </section>
            ))}
            <footer className={styles.note}>
              <p><GlossaryText language="en">This study index covers selected passages and teachings, including both obligations and recommendations. Read the cited sources for context. Scholars may differ on how particular rulings apply.</GlossaryText></p>
            </footer>
          </div>
        </div>
      </main>
    </div>
    {reference && <div className={quranStyles.referenceOverlayBackdrop}>
      <QuranReader embedded initialReference={reference} onClose={closeReference} />
    </div>}
  </>;
}
