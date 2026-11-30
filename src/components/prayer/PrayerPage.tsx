"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import AppSidebar from "@/components/layout/AppSidebar";
import PageHeading from "@/components/layout/PageHeading";
import QuranReader from "@/components/quran/QuranReader";
import type { QuranReference } from "@/components/quran/QuranReferenceText";
import ProphetDialog from "@/components/prophets/ProphetDialog";
import { prophets, type Prophet } from "@/database";
import type { PrayerPassage } from "@/database/prayer/quran";
import GlossaryText from "@/components/ui/GlossaryText";
import Icon from "@/components/ui/Icon";
import { giveFeedback } from "@/lib/feedback";
import appStyles from "@/components/prophets/prophets.module.css";
import quranStyles from "@/components/quran/quran.module.css";
import PrayerSchedule from "./PrayerSchedule";
import PrayerGuide from "./PrayerGuide";
import styles from "./prayer.module.css";

export default function PrayerPage({ view, passages = [] }: { view: "schedule" | "guide"; passages?: PrayerPassage[] }) {
  const [quranReference, setQuranReference] = useState<QuranReference | null>(null);
  const [activeProphet, setActiveProphet] = useState<Prophet | null>(null);
  const quranTrigger = useRef<HTMLElement | null>(null);
  const prophetTrigger = useRef<HTMLElement | null>(null);
  const isGuide = view === "guide";

  const openQuran = useCallback((reference: QuranReference) => {
    quranTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    giveFeedback();
    setQuranReference(reference);
  }, []);
  const closeQuran = useCallback(() => {
    setQuranReference(null);
    requestAnimationFrame(() => quranTrigger.current?.focus());
  }, []);
  const openProphet = useCallback((id: string) => {
    const prophet = prophets.find((item) => item.id === id);
    if (!prophet) return;
    prophetTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    giveFeedback();
    setActiveProphet(prophet);
  }, []);
  const closeProphet = useCallback(() => {
    setActiveProphet(null);
    requestAnimationFrame(() => prophetTrigger.current?.focus());
  }, []);

  return <>
    <div className={`${appStyles.appShell} ${styles.shell}`} inert={Boolean(quranReference || activeProphet)}>
      <AppSidebar active={isGuide ? "prayer-guide" : "prayer-schedule"} />
      <PageHeading title={isGuide ? "Prayer Guide" : "Prayer Schedule"} />
      <main className={styles.main} id="top">
        <nav className={styles.tabs} aria-label="Prayer pages">
          <span className={styles.tabLabel}><Icon name="prayer" size={17} /> Prayer</span>
          <Link href="/prayer/schedule" aria-current={!isGuide ? "page" : undefined}><Icon name="clock" size={16} />Schedule</Link>
          <Link href="/prayer/guide" aria-current={isGuide ? "page" : undefined}><Icon name="book" size={16} />Guide</Link>
        </nav>
        <section className={styles.hero} aria-labelledby="prayer-intro">
          <div>
            <p className={styles.eyebrow}>{isGuide ? "A PRACTICE TO LEARN, A CONNECTION TO KEEP" : "WORSHIP, THROUGH THE DAY"}</p>
            <h2 id="prayer-intro">{isGuide ? <>Learn the prayer,<br /><em>one step at a time.</em></> : <>Make room<br /><em>for prayer.</em></>}</h2>
            <p className={styles.heroDescription}><GlossaryText language="en">{isGuide
              ? "Prepare with care, move with calmness, and understand the words you recite. A beginner’s guide to salah, with illustrations and English meanings."
              : "Five daily prayers give the day a rhythm of remembrance. Explore their time windows, rak‘ahs, and the additional prayers you can build into your day."}</GlossaryText></p>
            <a className={styles.primaryLink} href={isGuide ? "#preparation" : "#daily-prayers"}>{isGuide ? "Begin the guide" : "Explore the schedule"}<Icon name="arrow" size={16} /></a>
          </div>
          <div className={styles.heroArt} aria-hidden="true">
            <span className={styles.artArch}><Icon name="prayer" size={112} /></span>
            <span className={styles.artCaption}>{isGuide ? "Learn · Practice · Reflect" : "Dawn · Midday · Afternoon · Sunset · Night"}</span>
          </div>
        </section>
        {isGuide ? <PrayerGuide passages={passages} onOpenQuran={openQuran} onOpenProphet={openProphet} overlayOpen={Boolean(quranReference || activeProphet)} /> : <PrayerSchedule onOpenQuran={openQuran} />}
        <footer className={styles.footer}><span>Learn Islam</span><p><GlossaryText language="en">A quiet place to learn, reflect, and explore.</GlossaryText></p><a href="#top">Back to top ↑</a></footer>
      </main>
    </div>
    {activeProphet && <div inert={Boolean(quranReference)}><ProphetDialog prophet={activeProphet} allProphets={prophets} onClose={closeProphet} onNavigate={setActiveProphet} onOpenQuran={openQuran} /></div>}
    {quranReference && <div className={quranStyles.referenceOverlayBackdrop}><QuranReader embedded initialReference={quranReference} onClose={closeQuran} /></div>}
  </>;
}
