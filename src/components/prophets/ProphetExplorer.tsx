"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { prophets } from "@/database";
import { eras, scriptures, sourceTraditions } from "@/database/catalog";
import { scholarlyNotes } from "@/database/notes";
import type { Prophet, ViewMode } from "@/types/prophet";
import type { QuranReference } from "@/components/quran/QuranReferenceText";
import QuranReferenceText from "@/components/quran/QuranReferenceText";
import QuranReader from "@/components/quran/QuranReader";
import quranStyles from "@/components/quran/quran.module.css";
import GlossaryText from "@/components/ui/GlossaryText";
import Icon from "@/components/ui/Icon";
import Dropdown from "@/components/ui/Dropdown";
import AppSidebar from "@/components/layout/AppSidebar";
import PageHeading from "@/components/layout/PageHeading";
import { giveFeedback } from "@/lib/feedback";
import { ProphetCard } from "./ProphetCard";
import ProphetTable from "./ProphetTable";
import ProphetTimeline from "./ProphetTimeline";
import ProphetDialog from "./ProphetDialog";
import { noteClassName, sourceClassName } from "./presentation";
import styles from "./prophets.module.css";

const views: { value: ViewMode; label: string; icon: "grid" | "list" | "table" }[] = [
  { value: "timeline", label: "Timeline", icon: "list" },
  { value: "cards", label: "Cards", icon: "grid" },
  { value: "table", label: "Table", icon: "table" },
];

export default function ProphetExplorer() {
  const [search, setSearch] = useState("");
  const [era, setEra] = useState("ALL");
  const [scripture, setScripture] = useState("ALL");
  const [source, setSource] = useState("ALL");
  const [view, setView] = useState<ViewMode>("timeline");
  const [activeProphet, setActiveProphet] = useState<Prophet | null>(null);
  const [quranReference, setQuranReference] = useState<QuranReference | null>(null);
  const [notice, setNotice] = useState("");
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      if (target instanceof HTMLElement && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      event.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  useEffect(() => () => {
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
  }, []);

  const filteredProphets = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return prophets.filter((prophet) => {
      if (era !== "ALL" && prophet.eraGroup !== era) return false;
      if (scripture === "HAS_SCRIPTURE" && prophet.bookGroup === "NONE") return false;
      if (scripture !== "ALL" && scripture !== "HAS_SCRIPTURE" && prophet.bookGroup !== scripture) return false;
      if (source !== "ALL" && !prophet.detailedStories.some((story) => story.category === source)) return false;
      if (query && !JSON.stringify(prophet).toLocaleLowerCase().includes(query)) return false;
      return true;
    });
  }, [era, scripture, source, search]);
  const accountCount = prophets.reduce((total, prophet) => total + prophet.detailedStories.length, 0);

  const filtersActive = Boolean(search.trim()) || era !== "ALL" || scripture !== "ALL" || source !== "ALL";
  const filterSummary = useMemo(() => {
    if (!filtersActive) return "All 25 prophets named in the Quran";
    const parts = [];
    if (era !== "ALL") parts.push(eras.find((item) => item.value === era)?.label ?? era);
    if (scripture !== "ALL") parts.push(scriptures.find((item) => item.value === scripture)?.label ?? scripture);
    if (source !== "ALL") parts.push(sourceTraditions.find((item) => item.value === source)?.label ?? source);
    if (search.trim()) parts.push(`“${search.trim()}”`);
    return parts.join(" · ");
  }, [filtersActive, era, scripture, source, search]);

  const showNotice = useCallback((message: string) => {
    setNotice(message);
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(""), 2400);
  }, []);

  function openProfile(prophet: Prophet) {
    lastTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    giveFeedback();
    setActiveProphet(prophet);
  }

  function closeProfile() {
    setActiveProphet(null);
    window.setTimeout(() => lastTrigger.current?.focus(), 0);
  }

  function openQuranReference(reference: QuranReference) {
    giveFeedback();
    setQuranReference(reference);
  }

  const closeQuranReference = useCallback(() => setQuranReference(null), []);

  function resetFilters() {
    setSearch("");
    setEra("ALL");
    setScripture("ALL");
    setSource("ALL");
    giveFeedback();
    showNotice("Filters cleared");
  }

  function selectView(nextView: ViewMode) {
    setView(nextView);
    giveFeedback();
  }

  const handleSearch = (event: ChangeEvent<HTMLInputElement>) => setSearch(event.target.value);

  return (
    <div className={styles.appShell}>
      <AppSidebar active="prophets" />
      <PageHeading title="Prophets History" />

      <main id="top" className={styles.container}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroPattern} aria-hidden="true" />
          <div className={styles.heroContent}>
            <p className={styles.eyebrow}><span /> A considered guide to the Quranic tradition</p>
            <h1 id="hero-title">Stories of faith,<br /><em>across the ages.</em></h1>
            <p className={styles.heroDescription}><GlossaryText>
              Meet the 25 prophets named in the Quran. Follow their chronology, explore their stories, and see the traditions that preserve their legacy.
            </GlossaryText></p>
            <div className={styles.heroActions}>
              <a className={styles.primaryCta} href="#library" onClick={() => giveFeedback()}>
                Begin exploring <Icon name="arrow" size={17} />
              </a>
              <span className={styles.heroFootnote}><Icon name="book" size={15} /> A living tradition, thoughtfully gathered</span>
            </div>
          </div>
          <div className={styles.heroAside} aria-hidden="true">
            <div className={styles.ornamentOuter}><div className={styles.ornamentInner}><Icon name="spark" size={31} /></div></div>
            <p className={styles.heroArabic} lang="ar" dir="rtl">سَلَامٌ عَلَى الْمُرْسَلِينَ</p>
            <p className={styles.heroTranslation}>Peace be upon the messengers</p>
          </div>
          <div className={styles.heroStats}>
            <div><strong>{prophets.length}</strong><span>prophets named in the Quran</span></div>
            <div><strong>{eras.length}</strong><span>eras in the chronology</span></div>
            <div><strong>{accountCount}</strong><span>source accounts gathered</span></div>
          </div>
        </section>

        <section id="library" className={styles.library} aria-label="Prophet profiles">
          <section className={styles.filterPanel} aria-label="Search and filter the prophets">
            <div className={styles.filterGrid}>
              <label className={`${styles.field} ${styles.searchField}`}>
                <span className={styles.fieldLabel}>Search the collection</span>
                <span className={styles.searchControl}>
                  <Icon name="search" size={18} />
                  <input
                    ref={searchRef}
                    type="search"
                    value={search}
                    onChange={handleSearch}
                    placeholder="Name, place, source, or story…"
                    aria-label="Search prophets, places, sources, and stories"
                  />
                  <kbd aria-hidden="true">/</kbd>
                </span>
              </label>
              <label className={styles.field}>
                <span className={styles.fieldLabel}>Era</span>
                <Dropdown className={styles.selectControl} value={era} ariaLabel="Filter by era" options={[{ value: "ALL", label: "All eras" }, ...eras.map((item) => ({ value: item.value, label: item.label }))]} onChange={setEra} />
              </label>
              <label className={styles.field}>
                <span className={styles.fieldLabel}>Scripture</span>
                <Dropdown className={styles.selectControl} value={scripture} ariaLabel="Filter by scripture" options={[{ value: "ALL", label: "All scripture" }, ...scriptures.map((item) => ({ value: item.value, label: item.label }))]} onChange={setScripture} />
              </label>
              <label className={styles.field}>
                <span className={styles.fieldLabel}>Source tradition</span>
                <Dropdown className={styles.selectControl} value={source} ariaLabel="Filter by source tradition" options={[{ value: "ALL", label: "All sources" }, ...sourceTraditions.map((item) => ({ value: item.value, label: item.label }))]} onChange={setSource} />
              </label>
            </div>

            <div className={styles.filterBottom}>
              <div className={styles.filterSummary} aria-live="polite">
                <span className={styles.resultCount}>{filteredProphets.length}</span>
                <span>of 25 profiles</span>
                {filtersActive && <span className={styles.filterContext}>· {filterSummary}</span>}
              </div>
              <div className={styles.filterActions}>
                {filtersActive && <button className={styles.resetButton} type="button" onClick={resetFilters}>Clear filters</button>}
                <div className={styles.viewSwitch} role="group" aria-label="Choose collection view">
                  {views.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      className={`${styles.viewButton} ${view === item.value ? styles.viewButtonActive : ""}`}
                      aria-pressed={view === item.value}
                      onClick={() => selectView(item.value)}
                    >
                      <Icon name={item.icon} size={16} /><span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <div className={styles.sourceLegend} role="region" aria-label="Source tradition legend" tabIndex={0}>
            <span className={styles.legendLead}>Sources:</span>
            {sourceTraditions.map((item) => (
              <span key={item.value} className={`${styles.legendItem} ${sourceClassName(item.className)}`}>
                <span className={styles.legendDot} />{item.label}
              </span>
            ))}
          </div>

          {filteredProphets.length === 0 ? (
            <div className={styles.emptyState} role="status">
              <span className={styles.emptyIcon}><Icon name="search" size={24} /></span>
              <p className={styles.sectionEyebrow}>No results this time</p>
              <h3>Try a broader search</h3>
              <p>Adjust your filters or clear them to see all 25 profiles again.</p>
              <button className={styles.primaryCta} type="button" onClick={resetFilters}>Clear filters <Icon name="arrow" size={17} /></button>
            </div>
          ) : view === "cards" ? (
            <div className={styles.cardGrid} key={`cards-${search}-${era}-${scripture}-${source}`}>
              {filteredProphets.map((prophet, index) => <ProphetCard key={prophet.id} prophet={prophet} index={index} onOpen={openProfile} onOpenQuran={openQuranReference} />)}
            </div>
          ) : view === "timeline" ? (
            <ProphetTimeline prophets={filteredProphets} allProphets={prophets} onOpen={openProfile} onOpenQuran={openQuranReference} />
          ) : (
            <ProphetTable prophets={filteredProphets} onOpen={openProfile} onOpenQuran={openQuranReference} />
          )}
        </section>

        {view !== "timeline" && (
          <section id="notes" className={styles.notesSection} aria-labelledby="notes-title">
            <div className={styles.notesIntro}>
              <span className={styles.notesIcon}><Icon name="quote" size={21} /></span>
              <div><p className={styles.sectionEyebrow}>Beyond the 25</p><h2 id="notes-title">Names remembered in the tradition</h2></div>
            </div>
            <p className={styles.notesLead}>Some figures appear in Quranic passages and later scholarship without being counted among the 25 named prophets. Their status is discussed with care.</p>
            <div className={styles.notesGrid}>
              {scholarlyNotes.map((note) => (
                <article key={note.title} className={`${styles.noteCard} ${noteClassName(note.tone)}`}>
                  <p className={styles.noteEyebrow}>{note.eyebrow}</p>
                  <h3>{note.title}</h3>
                  <p><QuranReferenceText onOpen={openQuranReference}>{note.body}</QuranReferenceText></p>
                </article>
              ))}
            </div>
          </section>
        )}

        <aside className={styles.editorialNote}>
          <Icon name="mark" size={20} />
          <p><strong>A note on sources.</strong> <GlossaryText>Dates, locations, and biographical details are often traditional estimates. The original sources differ, and some accounts are debated. Each profile identifies its source tradition.</GlossaryText></p>
        </aside>
      </main>

      <footer className={styles.siteFooter}>
        <div className={`${styles.container} ${styles.footerInner}`}>
          <a className={styles.brand} href="#top"><span className={styles.brandMark}><Icon name="spark" size={18} /></span><span><strong>LEARN</strong><small>ISLAM</small></span></a>
          <p><GlossaryText>A quiet place to learn, reflect, and explore.</GlossaryText></p>
          <a href="#top" className={styles.backToTop}>Back to top ↑</a>
        </div>
      </footer>

      {activeProphet && (
        <ProphetDialog
          prophet={activeProphet}
          allProphets={prophets}
          onClose={closeProfile}
          onOpenQuran={openQuranReference}
          onNavigate={(nextProphet) => {
            giveFeedback();
            setActiveProphet(nextProphet);
          }}
        />
      )}

      {quranReference && <div className={quranStyles.referenceOverlayBackdrop}><QuranReader embedded initialReference={quranReference} onClose={closeQuranReference} /></div>}

      <div className={`${styles.toast} ${notice ? styles.toastVisible : ""}`} role="status" aria-live="polite">
        <Icon name="mark" size={16} />{notice}
      </div>
    </div>
  );
}
