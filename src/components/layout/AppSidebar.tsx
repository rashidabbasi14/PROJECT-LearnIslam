"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import Icon from "@/components/ui/Icon";
import { giveFeedback } from "@/lib/feedback";
import QuranBookmarksModal from "./QuranBookmarksModal";
import type { ThemeMode } from "@/types/prophet";
import styles from "@/components/prophets/prophets.module.css";

export default function AppSidebar({ active = "prophets" }: { active?: "prophets" | "quran" }) {
  const [expanded, setExpanded] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [themeLoaded, setThemeLoaded] = useState(false);
  const [bookmarksOpen, setBookmarksOpen] = useState(false);

  useLayoutEffect(() => {
    const initial: ThemeMode = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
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
        <a className={styles.sidebarLink} href="/" aria-current={active === "quran" ? "page" : undefined} title={expanded ? undefined : "Quran"} onClick={() => setExpanded(false)}>
          <Icon name="quran" size={19} /><span>Quran</span>
        </a>
        <a className={styles.sidebarLink} href="/prophets" aria-current={active === "prophets" ? "page" : undefined} title={expanded ? undefined : "Prophets History"} onClick={() => setExpanded(false)}>
          <Icon name="book" size={19} /><span>Prophets History</span>
        </a>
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
