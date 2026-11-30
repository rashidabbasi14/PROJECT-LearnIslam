"use client";

import { useState } from "react";
import AppSidebar from "@/components/layout/AppSidebar";
import PageHeading from "@/components/layout/PageHeading";
import QuranReader from "@/components/quran/QuranReader";
import QuranReferenceText, { type QuranReference } from "@/components/quran/QuranReferenceText";
import quranStyles from "@/components/quran/quran.module.css";
import GlossaryText from "@/components/ui/GlossaryText";
import { people, qualities, teachings, timeline, type StudyEntry } from "@/database/muhammad";
import { giveFeedback } from "@/lib/feedback";
import shell from "./prophets.module.css";
import styles from "./muhammad.module.css";

const views = [
  { id: "timeline", label: "Life & timeline", heading: "A life in context", intro: "Follow the major stages of his life, from Mecca to Medina.", entries: timeline },
  { id: "qualities", label: "Qualities", heading: "Character in practice", intro: "Explore qualities associated with the Prophet and reflect on their meaning.", entries: qualities },
  { id: "people", label: "Family & companions", heading: "The people around him", intro: "Meet some of the family members and companions who supported him and preserved his story.", entries: people },
  { id: "teachings", label: "Teachings", heading: "Themes to study", intro: "Begin with themes in the Quran that shaped his message and the community.", entries: teachings },
] as const;

type ViewId = (typeof views)[number]["id"];

function Entry({ entry, onOpen }: { entry: StudyEntry; onOpen: (reference: QuranReference) => void }) {
  return <article className={styles.entry}>
    <p className={styles.entryLabel}>{entry.label}</p>
    <h3>{entry.title}</h3>
    <p className={styles.entryBody}><QuranReferenceText language="en" onOpen={onOpen}>{entry.body}</QuranReferenceText></p>
    {entry.source && <a className={styles.source} href={entry.source.url} target="_blank" rel="noreferrer">{entry.source.label} ↗</a>}
  </article>;
}

export default function MuhammadExplorer() {
  const [view, setView] = useState<ViewId>("timeline");
  const [reference, setReference] = useState<QuranReference | null>(null);
  const selected = views.find((item) => item.id === view)!;

  function openReference(next: QuranReference) {
    giveFeedback();
    setReference(next);
  }

  return <div className={shell.appShell}>
    <AppSidebar active="prophet-muhammad" />
    <PageHeading title="Prophet Muhammad" />
    <main id="top" className={`${shell.container} ${styles.main}`}>
      <section className={styles.hero} aria-labelledby="muhammad-title">
        <div className={styles.heroContent}>
          <p className={styles.eyebrow}>A guide to his life and legacy</p>
          <h2 id="muhammad-title">Prophet Muhammad <span>ﷺ</span></h2>
          <p className={styles.heroLead}><GlossaryText language="en">Discover his story, the people who stood beside him, and the teachings and qualities that continue to inspire Muslims around the world.</GlossaryText></p>
          <a href="#explore" className={styles.heroLink}>Start exploring <span aria-hidden="true">↓</span></a>
        </div>
        <div className={styles.heroAside}>
          <span className={styles.arabic} lang="ar" dir="rtl">مُحَمَّدٌ رَسُولُ اللَّهِ</span>
          <p><GlossaryText language="en">Messenger of God</GlossaryText></p>
          <div className={styles.heroDates}>c. 570–632 CE <span>·</span> Mecca & Medina</div>
        </div>
      </section>

      <section id="explore" className={styles.explore} aria-labelledby="explore-title">
        <div className={styles.sectionTop}>
          <div><p className={styles.eyebrow}>Choose your path</p><h2 id="explore-title">Explore his story</h2></div>
          <p><GlossaryText language="en">Start with a timeline or follow the people, character, and teachings that bring the story to life.</GlossaryText></p>
        </div>
        <div className={styles.viewSwitch} role="group" aria-label="Choose a way to explore">
          {views.map((item) => <button type="button" key={item.id} aria-pressed={view === item.id} onClick={() => { setView(item.id); giveFeedback(); }}>{item.label}</button>)}
        </div>
        <div className={styles.viewHeading} aria-live="polite">
          <div><p className={styles.eyebrow}>{selected.label}</p><h2>{selected.heading}</h2><p><GlossaryText language="en">{selected.intro}</GlossaryText></p></div>
          <span>{selected.entries.length} {view === "timeline" ? "chapters" : "topics"}</span>
        </div>
        <div className={view === "timeline" ? styles.timeline : styles.grid}>
          {selected.entries.map((entry) => <Entry key={entry.title} entry={entry} onOpen={openReference} />)}
        </div>
      </section>

      <aside className={styles.note}>
        <h2>Reading with care</h2>
        <p><GlossaryText language="en">This is an introduction, not an exhaustive biography. The Quran, hadith, and historical biographies are distinct sources; dates and details in early accounts can differ. Follow the references to continue studying in context.</GlossaryText></p>
        <a href="/prophets">Explore all prophets <span aria-hidden="true">→</span></a>
      </aside>
    </main>
    {reference && <div className={quranStyles.referenceOverlayBackdrop}><QuranReader embedded initialReference={reference} onClose={() => setReference(null)} /></div>}
  </div>;
}
