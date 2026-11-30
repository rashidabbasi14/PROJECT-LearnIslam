"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import AppSidebar from "@/components/layout/AppSidebar";
import PageHeading from "@/components/layout/PageHeading";
import shell from "@/components/prophets/prophets.module.css";
import QuranReader from "@/components/quran/QuranReader";
import type { QuranReference } from "@/components/quran/QuranReferenceText";
import quranStyles from "@/components/quran/quran.module.css";
import GlossaryText from "@/components/ui/GlossaryText";
import BrowseIndex from "@/components/ui/BrowseIndex";
import { insights, purposes, purposesForTag, reviewedCount, subPurposes } from "@/database/insights";
import styles from "./insights.module.css";

const pageSize = 30;

export default function Insights() {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("");
  const [form, setForm] = useState("");
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const [indexesExpanded, setIndexesExpanded] = useState(false);
  const indexesId = useId();
  const [reference, setReference] = useState<QuranReference | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const loadTrigger = useRef<HTMLDivElement | null>(null);

  const { results, topicOptions, purposeOptions } = useMemo(() => {
    const words = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    const matching = insights.filter((verse) => {
      const text = [verse.reference, verse.chapter, verse.chapterMeaning, verse.translation, verse.classification?.context, ...verse.topics, ...verse.subPurposes, ...verse.forms].join(" ").toLocaleLowerCase();
      return words.every((word) => text.includes(word));
    });
    const topicMatch = (verse: typeof insights[number]) => !topic || verse.subPurposes.includes(topic);
    const formMatch = (verse: typeof insights[number]) => !form || verse.subPurposes.some((tag) => purposesForTag(tag).includes(form));
    const forTopics = matching.filter(formMatch);
    const forPurposes = matching.filter(topicMatch);
    const counts = new Map<string, number>();
    for (const verse of forTopics) {
      for (const tag of new Set(verse.subPurposes)) counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
    return {
      results: forTopics.filter(topicMatch),
      topicOptions: [
        { value: "", label: "All sub-purposes", count: forTopics.length },
        ...subPurposes.filter((name) => !form || purposesForTag(name).includes(form)).map((name) => ({ value: name, label: name, count: counts.get(name) ?? 0 })),
      ],
      purposeOptions: [
        { value: "", label: "All ayahs", count: forPurposes.length },
        ...purposes.map(({ label }) => ({ value: label, label, count: forPurposes.filter((verse) => verse.subPurposes.some((tag) => purposesForTag(tag).includes(label))).length })),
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
          <p><GlossaryText language="en">{`Sub-purposes use AI-assisted QSAC tags. Main purposes group those tags by their ontology types and do not independently determine an ayah’s intent. ${reviewedCount} ayahs have individually AI-reviewed context notes. Read the surrounding passage and consult commentary before drawing conclusions.`}</GlossaryText></p>
        </div>
        <section className={styles.filters} aria-label="Filter ayahs">
          <label>Search<input type="search" value={query} placeholder="Search a word or 2:255" onChange={(event) => { setQuery(event.target.value); setVisibleCount(pageSize); }} /></label>
        </section>
        <div className={styles.layout}>
        <div id={indexesId} className={styles.indexCard}>
          <BrowseIndex embedded initialLimit={10} expanded={indexesExpanded} title="Sub-purpose" value={topic} onChange={(value) => { setTopic(value); setVisibleCount(pageSize); }} options={topicOptions} />
          <BrowseIndex embedded initialLimit={10} expanded={indexesExpanded} title="Main purpose" value={form} onChange={(value) => { setForm(value); setTopic(""); setVisibleCount(pageSize); }} options={purposeOptions} />
          {(topicOptions.length > 10 || purposeOptions.length > 10) && <button className={styles.indexExpand} type="button" aria-expanded={indexesExpanded} aria-controls={indexesId} onClick={() => setIndexesExpanded((current) => !current)}>
            {indexesExpanded ? "Show less" : "Show more"}
          </button>}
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
                {verse.subPurposes.map((tag) => <span key={tag}>QSAC · {tag}</span>)}
                {verse.forms.map((tag) => <span key={tag}>{tag}</span>)}
                {!verse.classification && <span>Context and purpose awaiting review</span>}
              </div>
            </article>
          </section>)}
        </div>
        {hasMore && <div ref={loadTrigger} className={styles.loadMore}>
          <button type="button" onClick={() => setVisibleCount((count) => Math.min(count + pageSize, results.length))}>Load more ayahs</button>
        </div>}
        <footer className={styles.credit}><p><GlossaryText language="en">English translation by Noor International Center, version 1.1.2, provided by QuranEnc.com. Sub-purpose tags and ontology types adapted from Ahmad Bilal’s QSAC version 1.0, licensed under CC BY 4.0.</GlossaryText></p><a href="https://quranenc.com/en/browse/english_saheeh/" target="_blank" rel="noreferrer">Translation source ↗</a>{" · "}<a href="https://github.com/dev-ahmadbilal/quran-semantic-annotation-corpus" target="_blank" rel="noreferrer">QSAC dataset ↗</a>{" · "}<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0 ↗</a></footer>
        </div>
        </div>
      </main>
    </div>
    {reference && <div className={quranStyles.referenceOverlayBackdrop}><QuranReader embedded initialReference={reference} onClose={close} /></div>}
  </>;
}
