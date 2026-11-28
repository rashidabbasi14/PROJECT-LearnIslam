"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { prophets } from "@/database";
import { eras, scriptures, sourceTraditions } from "@/database/catalog";
import { scholarlyNotes } from "@/database/notes";
import type { Prophet, ThemeMode, ViewMode } from "@/types/prophet";
import Icon from "@/components/ui/Icon";
import { giveFeedback } from "@/lib/feedback";
import { ProphetCard } from "./ProphetCard";
import ProphetTable from "./ProphetTable";
import ProphetTimeline from "./ProphetTimeline";
import ProphetDialog from "./ProphetDialog";
import { noteClassName, sourceClassName } from "./presentation";
import styles from "./prophets.module.css";

const views: { value: ViewMode; label: string; icon: "grid" | "list" | "table" }[] = [
  { value: "cards", label: "Cards", icon: "grid" },
  { value: "timeline", label: "Timeline", icon: "list" },
  { value: "table", label: "Table", icon: "table" },
];

export default function ProphetExplorer() {
  const [search, setSearch] = useState("");
  const [era, setEra] = useState("ALL");
  const [scripture, setScripture] = useState("ALL");
  const [source, setSource] = useState("ALL");
  const [view, setView] = useState<ViewMode>("cards");
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [themeReady, setThemeReady] = useState(false);
  const [activeProphet, setActiveProphet] = useState<Prophet | null>(null);
  const [notice, setNotice] = useState("");
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let initialTheme: ThemeMode = "light";
    try {
      const saved = window.localStorage.getItem("prophets-theme");
      if (saved === "light" || saved === "dark") initialTheme = saved;
      else if (window.matchMedia("(prefers-color-scheme: dark)").matches) initialTheme = "dark";
    } catch {
      // The app remains usable when browser storage is unavailable.
    }
    setTheme(initialTheme);
    document.documentElement.dataset.theme = initialTheme;
    setThemeReady(true);
  }, []);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSidebarExpanded(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  useEffect(() => {
    if (!themeReady) return;
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem("prophets-theme", theme);
    } catch {
      // The selected theme still applies for the current visit.
    }
  }, [theme, themeReady]);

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

  function toggleTheme() {
    setTheme((current) => current === "light" ? "dark" : "light");
    giveFeedback();
  }

  function toggleSidebar() {
    setSidebarExpanded((expanded) => !expanded);
    giveFeedback();
  }

  const handleSearch = (event: ChangeEvent<HTMLInputElement>) => setSearch(event.target.value);

  return (
    <div className={styles.appShell}>
      <header className={styles.siteHeader}>
        <div className={`${styles.container} ${styles.headerInner}`}>
          <a className={styles.brand} href="#top" aria-label="Prophets of Islam home">
            <span className={styles.brandMark}><Icon name="spark" size={20} /></span>
            <span><strong>THE PROPHETIC</strong><small>REFERENCE</small></span>
          </a>
          <nav className={styles.headerNav} aria-label="Main navigation">
            <a href="#library">Explore</a>
            <a href="#notes">Scholarly notes</a>
          </nav>
        </div>
      </header>

      {sidebarExpanded && <button className={styles.sidebarBackdrop} type="button" aria-label="Close sidebar" onClick={() => setSidebarExpanded(false)} />}
      <aside id="site-sidebar" className={`${styles.sidebar} ${sidebarExpanded ? styles.sidebarExpanded : ""}`} aria-label="Site sidebar">
        <button
          className={styles.menuButton}
          type="button"
          aria-label={sidebarExpanded ? "Collapse sidebar" : "Expand sidebar"}
          aria-expanded={sidebarExpanded}
          aria-controls="site-sidebar"
          onClick={toggleSidebar}
        >
          <Icon name="menu" size={19} />
        </button>
        <nav className={styles.sidebarNav}>
          <a className={styles.sidebarLink} href="#library" title={sidebarExpanded ? undefined : "Prophets History"} onClick={() => setSidebarExpanded(false)}>
            <Icon name="book" size={19} />
            <span>Prophets History</span>
          </a>
        </nav>
        <div className={styles.sidebarBottom}>
          <button
            className={`${styles.themeButton} ${styles.sidebarThemeButton}`}
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
            title={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
          >
            <Icon name={theme === "light" ? "moon" : "sun"} size={18} />
            <span>{theme === "light" ? "Night theme" : "Day theme"}</span>
          </button>
        </div>
      </aside>

      <main id="top" className={styles.container}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroPattern} aria-hidden="true" />
          <div className={styles.heroContent}>
            <p className={styles.eyebrow}><span /> A considered guide to the Quranic tradition</p>
            <h1 id="hero-title">Stories of faith,<br /><em>across the ages.</em></h1>
            <p className={styles.heroDescription}>
              Meet the 25 prophets named in the Quran. Follow their chronology, explore their stories, and see the traditions that preserve their legacy.
            </p>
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

        <section id="library" className={styles.library} aria-labelledby="library-title">
          <div className={styles.sectionIntro}>
            <div>
              <p className={styles.sectionEyebrow}>Explore the collection</p>
              <h2 id="library-title">A journey through the prophets</h2>
            </div>
            <p>Search every profile, source, place, and story.<br className={styles.desktopBreak} /> Select any name for a deeper look.</p>
          </div>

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
                <span className={styles.selectControl}>
                  <select value={era} onChange={(event) => setEra(event.target.value)} aria-label="Filter by era">
                    <option value="ALL">All eras</option>
                    {eras.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                  </select>
                  <Icon name="chevron" size={16} />
                </span>
              </label>
              <label className={styles.field}>
                <span className={styles.fieldLabel}>Scripture</span>
                <span className={styles.selectControl}>
                  <select value={scripture} onChange={(event) => setScripture(event.target.value)} aria-label="Filter by scripture">
                    <option value="ALL">All scripture</option>
                    {scriptures.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                  </select>
                  <Icon name="chevron" size={16} />
                </span>
              </label>
              <label className={styles.field}>
                <span className={styles.fieldLabel}>Source tradition</span>
                <span className={styles.selectControl}>
                  <select value={source} onChange={(event) => setSource(event.target.value)} aria-label="Filter by source tradition">
                    <option value="ALL">All sources</option>
                    {sourceTraditions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                  </select>
                  <Icon name="chevron" size={16} />
                </span>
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
              {filteredProphets.map((prophet, index) => <ProphetCard key={prophet.num} prophet={prophet} index={index} onOpen={openProfile} />)}
            </div>
          ) : view === "timeline" ? (
            <ProphetTimeline prophets={filteredProphets} allProphets={prophets} onOpen={openProfile} />
          ) : (
            <ProphetTable prophets={filteredProphets} onOpen={openProfile} />
          )}
        </section>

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
                <p>{note.body}</p>
              </article>
            ))}
          </div>
        </section>

        <aside className={styles.editorialNote}>
          <Icon name="mark" size={20} />
          <p><strong>A note on sources.</strong> Dates, locations, and biographical details are often traditional estimates. The original sources differ, and some accounts are debated. Each profile identifies its source tradition.</p>
        </aside>
      </main>

      <footer className={styles.siteFooter}>
        <div className={`${styles.container} ${styles.footerInner}`}>
          <a className={styles.brand} href="#top"><span className={styles.brandMark}><Icon name="spark" size={18} /></span><span><strong>THE PROPHETIC</strong><small>REFERENCE</small></span></a>
          <p>A quiet place to learn, reflect, and explore.</p>
          <a href="#top" className={styles.backToTop}>Back to top ↑</a>
        </div>
      </footer>

      {activeProphet && (
        <ProphetDialog
          prophet={activeProphet}
          allProphets={prophets}
          onClose={closeProfile}
          onNavigate={(nextProphet) => {
            giveFeedback();
            setActiveProphet(nextProphet);
          }}
        />
      )}

      <div className={`${styles.toast} ${notice ? styles.toastVisible : ""}`} role="status" aria-live="polite">
        <Icon name="mark" size={16} />{notice}
      </div>
    </div>
  );
}
