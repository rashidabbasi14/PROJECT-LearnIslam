"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import AppSidebar from "@/components/layout/AppSidebar";
import PageHeading from "@/components/layout/PageHeading";
import shell from "@/components/prophets/prophets.module.css";
import QuranReader from "@/components/quran/QuranReader";
import type { QuranReference } from "@/components/quran/QuranReferenceText";
import quranStyles from "@/components/quran/quran.module.css";
import GlossaryText from "@/components/ui/GlossaryText";
import BrowseIndex from "@/components/ui/BrowseIndex";
import { insights, reviewedCount, reviewedForms, suggestedForms, topicOptions as allTopics } from "@/database/insights";
import styles from "./insights.module.css";

const pageSize = 30;

export default function Insights() {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("");
  const [form, setForm] = useState("");
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const [reference, setReference] = useState<QuranReference | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const loadTrigger = useRef<HTMLDivElement | null>(null);

  const { results, topicOptions, purposeOptions } = useMemo(() => {
    const words = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    const matching = insights.filter((verse) => {
      const text = [verse.reference, verse.chapter, verse.chapterMeaning, verse.translation, verse.classification?.context, ...verse.topics, ...verse.lawTopics, ...verse.suggestedTopics, ...verse.forms, ...verse.suggestedForms].join(" ").toLocaleLowerCase();
      return words.every((word) => text.includes(word));
    });
    const topicMatch = (verse: typeof insights[number]) => !topic || verse.lawTopics.includes(topic) || verse.suggestedTopics.includes(topic);
    const formMatch = (verse: typeof insights[number]) => !form || (form === "unclassified" ? verse.suggestedForms.length === 0 : verse.forms.includes(form) || verse.suggestedForms.includes(form));
    const forTopics = matching.filter(formMatch);
    const forPurposes = matching.filter(topicMatch);
    const counts = new Map<string, number>();
    for (const verse of forTopics) {
      for (const tag of new Set([...verse.lawTopics, ...verse.suggestedTopics])) counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
    return {
      results: forTopics.filter(topicMatch),
      topicOptions: [
        { value: "", label: "All topics", count: forTopics.length },
        ...allTopics.map((name) => ({ value: name, label: name, count: counts.get(name) ?? 0 })),
      ],
      purposeOptions: [
        { value: "", label: "All ayahs", count: forPurposes.length },
        ...[...suggestedForms, ...reviewedForms].map((name) => ({ value: name, label: name, count: forPurposes.filter((verse) => verse.forms.includes(name) || verse.suggestedForms.includes(name)).length })),
        { value: "unclassified", label: "No suggested purpose", count: forPurposes.filter((verse) => verse.suggestedForms.length === 0).length },
      ],
    };
  }, [query, topic, form]);
  const visible = results.slice(0, visibleCount);
  const hasMore = visibleCount < results.length;

  useEffect(() => {
    const target = loadTrigger.current;
    if (!target || !hasMore || reference || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setVisibleCount((count) => Math.min(count + pageSize, results.length));
    }, { rootMargin: "400px 0px" });
    observer.observe(target);
    return () => observer.disconnect();
  }, [hasMore, visibleCount, results.length, reference]);

  const open = useCallback((next: QuranReference) => {
    trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setReference(next);
  }, []);
  const close = useCallback(() => {
    setReference(null);
    requestAnimationFrame(() => trigger.current?.focus());
  }, []);

  return <>
    <div className={shell.appShell} inert={Boolean(reference)}>
      <AppSidebar active="insights" />
      <PageHeading title="Insights" />
      <main className={styles.main}>
        <header className={styles.intro}>
          <h2>Explore the Quran, ayah by ayah</h2>
          <p><GlossaryText language="en">Search the Quran and explore related themes. Open an ayah in the reader to study it alongside the verses around it.</GlossaryText></p>
        </header>
        <div className={styles.notice}>
          <p><GlossaryText language="en">{`Topics include references from The Law and automatic word matches. Suggested purposes are also word matches and can miss context. ${reviewedCount} ayahs have individually AI-reviewed context and purpose labels. Read the surrounding passage and consult commentary before drawing conclusions.`}</GlossaryText></p>
        </div>
        <section className={styles.filters} aria-label="Filter ayahs">
          <label>Search<input type="search" value={query} placeholder="Search a word or 2:255" onChange={(event) => { setQuery(event.target.value); setVisibleCount(pageSize); }} /></label>
        </section>
        <div className={styles.layout}>
        <div className={styles.indexCard}>
          <BrowseIndex embedded initialLimit={10} title="Browse by topic" value={topic} onChange={(value) => { setTopic(value); setVisibleCount(pageSize); }} options={topicOptions} />
          <BrowseIndex embedded initialLimit={10} title="Purpose" value={form} onChange={(value) => { setForm(value); setVisibleCount(pageSize); }} options={purposeOptions} />
        </div>
        <div className={styles.results}>
        <p className={styles.count} role="status">Showing {visible.length.toLocaleString("en-US")} of {results.length.toLocaleString("en-US")} ayahs</p>
        {visible.length === 0 && <p className={styles.empty}><GlossaryText language="en">No ayahs match these filters. Try another search or clear a filter.</GlossaryText></p>}
        <div className={styles.list}>
          {visible.map((verse, index) => <section className={styles.item} key={verse.reference}>
            {(index === 0 || visible[index - 1].surah !== verse.surah) && <h3 className={styles.chapter}>Surah {verse.surah} · {verse.chapter} <span>{verse.chapterMeaning}</span></h3>}
            <article className={styles.card}>
              <div className={styles.cardHead}><strong>{verse.reference}</strong><button type="button" onClick={() => open({ surah: verse.surah, ayah: verse.ayah })}>Read in context ↗</button></div>
              <p className={styles.verse} lang="en">{verse.translation}</p>
              {verse.footnotes && <details className={styles.footnotes}><summary>Translation notes</summary><p>{verse.footnotes}</p></details>}
              {verse.classification && <div className={styles.context}>
                <p><GlossaryText language="en">{verse.classification.context}</GlossaryText></p>
                <button type="button" onClick={() => open({ surah: verse.surah, ayah: verse.classification!.passage[0], ayahEnd: verse.classification!.passage[1] })}>Read passage {verse.surah}:{verse.classification.passage[0]}–{verse.classification.passage[1]}</button>
                <a href={verse.classification.source} target="_blank" rel="noreferrer">Ibn Kathir commentary ↗</a>
              </div>}
              <div className={styles.tags}>
                {verse.topics.map((tag) => <span key={tag} className={styles.curated}>AI-reviewed · {tag}</span>)}
                {verse.lawTopics.map((tag) => <span key={tag} className={styles.curated}>Law topic · {tag}</span>)}
                {verse.suggestedTopics.map((tag) => <span key={tag}>Word match · {tag}</span>)}
                {verse.forms.map((tag) => <span key={tag}>{tag}</span>)}
                {verse.suggestedForms.map((tag) => <span key={tag}>{tag}</span>)}
                {!verse.classification && <span>Context and purpose awaiting review</span>}
              </div>
            </article>
          </section>)}
        </div>
        {hasMore && <div ref={loadTrigger} className={styles.loadMore}>
          <button type="button" onClick={() => setVisibleCount((count) => Math.min(count + pageSize, results.length))}>Load more ayahs</button>
        </div>}
        <footer className={styles.credit}><p><GlossaryText language="en">English translation by Noor International Center, version 1.1.2, provided by QuranEnc.com.</GlossaryText></p><a href="https://quranenc.com/en/browse/english_saheeh/" target="_blank" rel="noreferrer">Translation source ↗</a></footer>
        </div>
        </div>
      </main>
    </div>
    {reference && <div className={quranStyles.referenceOverlayBackdrop}><QuranReader embedded initialReference={reference} onClose={close} /></div>}
  </>;
}
