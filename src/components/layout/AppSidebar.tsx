"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import Icon from "@/components/ui/Icon";
import { giveFeedback } from "@/lib/feedback";
import QuranBookmarksModal from "./QuranBookmarksModal";
import type { ThemeMode } from "@/types/prophet";
import styles from "@/components/prophets/prophets.module.css";
import navStyles from "./sidebar-prayer.module.css";

function getInitialTheme(): ThemeMode {
  const applied = document.documentElement.dataset.theme;
  if (applied === "light" || applied === "dark") return applied;

  try {
    const saved = window.localStorage.getItem("prophets-theme");
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  } catch {
    return "light";
  }
}

export default function AppSidebar({ active = "prophets" }: { active?: "prophets" | "prophet-muhammad" | "quran" | "prayer-schedule" | "prayer-guide" | "law" | "insights" }) {
  const [expanded, setExpanded] = useState(false);
  const quranActive = active === "quran" || active === "law" || active === "insights";
  const prayerActive = active === "prayer-schedule" || active === "prayer-guide";
  const prophetsActive = active === "prophets" || active === "prophet-muhammad";
  const [quranExpanded, setQuranExpanded] = useState(quranActive);
  const [prophetsExpanded, setProphetsExpanded] = useState(prophetsActive);
  const [prayerExpanded, setPrayerExpanded] = useState(prayerActive);
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [themeLoaded, setThemeLoaded] = useState(false);
  const [bookmarksOpen, setBookmarksOpen] = useState(false);

  useLayoutEffect(() => {
    // The sidebar can mount before the theme script has loaded.
    const initial = getInitialTheme();
    document.documentElement.dataset.theme = initial;
    setTheme(initial);
    setThemeLoaded(true);
  }, []);

  useEffect(() => {
    if (!themeLoaded) return;
    document.documentElement.dataset.theme = theme;
    try { window.localStorage.setItem("prophets-theme", theme); } catch { /* Theme still applies for this visit. */ }
  }, [theme, themeLoaded]);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setExpanded(false); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  return <>
    {expanded && <button className={styles.sidebarBackdrop} type="button" aria-label="Close sidebar" onClick={() => setExpanded(false)} />}
    <aside id="site-sidebar" className={`${styles.sidebar} ${expanded ? styles.sidebarExpanded : ""}`} aria-label="Site sidebar">
      <button className={styles.menuButton} type="button" aria-label={expanded ? "Close sidebar" : "Open sidebar"} aria-expanded={expanded} aria-controls="site-sidebar" onClick={() => { setExpanded((value) => !value); giveFeedback(); }}>
        <Icon name="menu" size={19} />
      </button>
      <a className={styles.sidebarBrand} href="/" aria-label="Learn Islam home">
        <strong>Learn</strong><span>Islam</span>
      </a>
      <nav className={styles.sidebarNav} aria-label="Main navigation">
        <div>
          <button className={`${styles.sidebarLink} ${navStyles.toggle}`} type="button" aria-label="Quran" aria-expanded={expanded && quranExpanded} aria-controls="quran-navigation" data-active={quranActive} title={expanded ? undefined : "Quran"} onClick={() => { setExpanded(true); setQuranExpanded(!expanded || !quranExpanded); giveFeedback(); }}>
            <Icon name="quran" size={19} /><span>Quran</span><Icon className={navStyles.chevron} name="chevron" size={14} />
          </button>
          <div id="quran-navigation" className={navStyles.subnav} hidden={!expanded || !quranExpanded}>
            <a href="/" aria-current={active === "quran" ? "page" : undefined} onClick={() => setExpanded(false)}><Icon name="quran" size={15} />Read Quran</a>
            <a href="/law" aria-current={active === "law" ? "page" : undefined} onClick={() => setExpanded(false)}><Icon name="mark" size={15} />The Law</a>
            <a href="/insights" aria-current={active === "insights" ? "page" : undefined} onClick={() => setExpanded(false)}><Icon name="spark" size={15} />Insights</a>
          </div>
        </div>
        <div>
          <button className={`${styles.sidebarLink} ${navStyles.toggle}`} type="button" aria-label="Prophets" aria-expanded={expanded && prophetsExpanded} aria-controls="prophets-navigation" data-active={prophetsActive} title={expanded ? undefined : "Prophets"} onClick={() => { setExpanded(true); setProphetsExpanded(!expanded || !prophetsExpanded); giveFeedback(); }}>
            <Icon name="book" size={19} /><span>Prophets</span><Icon className={navStyles.chevron} name="chevron" size={14} />
          </button>
          <div id="prophets-navigation" className={navStyles.subnav} hidden={!expanded || !prophetsExpanded}>
            <a href="/prophets" aria-current={active === "prophets" ? "page" : undefined} onClick={() => setExpanded(false)}><Icon name="book" size={15} />Prophets History</a>
            <a href="/prophets/muhammad" aria-current={active === "prophet-muhammad" ? "page" : undefined} onClick={() => setExpanded(false)}><Icon name="book" size={15} />Prophet Muhammad</a>
          </div>
        </div>
        <div>
          <button
            className={`${styles.sidebarLink} ${navStyles.toggle}`}
            type="button"
            aria-label="Prayer"
            aria-expanded={expanded && prayerExpanded}
            aria-controls="prayer-navigation"
            data-active={prayerActive}
            title={expanded ? undefined : "Prayer"}
            onClick={() => { setExpanded(true); setPrayerExpanded(!expanded || !prayerExpanded); giveFeedback(); }}
          >
            <Icon name="prayer" size={19} /><span>Prayer</span>
            <Icon className={navStyles.chevron} name="chevron" size={14} />
          </button>
          <div id="prayer-navigation" className={navStyles.subnav} hidden={!expanded || !prayerExpanded}>
            <a href="/prayer/schedule" aria-current={active === "prayer-schedule" ? "page" : undefined} onClick={() => setExpanded(false)}><Icon name="clock" size={15} />Schedule</a>
            <a href="/prayer/guide" aria-current={active === "prayer-guide" ? "page" : undefined} onClick={() => setExpanded(false)}><Icon name="book" size={15} />Guide</a>
          </div>
        </div>
      </nav>
      <div className={styles.sidebarBottom}>
        <button className={`${styles.sidebarLink} ${styles.sidebarBookmarkLink}`} type="button" onClick={() => { setBookmarksOpen(true); setExpanded(false); giveFeedback(); }} aria-label="Open saved bookmarks" title="Saved bookmarks">
          <Icon name="bookmark" size={18} /><span>Bookmarks</span>
        </button>
        <button className={`${styles.themeButton} ${styles.sidebarThemeButton}`} type="button" onClick={() => { setTheme((value) => value === "light" ? "dark" : "light"); giveFeedback(); }} aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`} title={`Switch to ${theme === "light" ? "dark" : "light"} theme`}>
          <Icon name={theme === "light" ? "moon" : "sun"} size={18} /><span>{theme === "light" ? "Night theme" : "Day theme"}</span>
        </button>
      </div>
    </aside>
    {bookmarksOpen && <QuranBookmarksModal onClose={() => setBookmarksOpen(false)} />}
  </>;
}
