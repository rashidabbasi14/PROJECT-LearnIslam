"use client";

import { useEffect, useMemo, useState } from "react";
import Icon from "@/components/ui/Icon";
import { chapters, juz } from "@/database/quran";
import { quranBookmarksChangedEvent, readQuranBookmarks, removeQuranBookmark, type QuranBookmark } from "@/database/quran/bookmarks";
import styles from "./bookmarks.module.css";

type BrowseMode = "surah" | "juz";

function juzForBookmark(bookmark: QuranBookmark) {
  let number = 1;
  for (const marker of juz) {
    if (bookmark.surah > marker.chapter || (bookmark.surah === marker.chapter && bookmark.ayah >= marker.ayah)) number = marker.number;
    else break;
  }
  return number;
}

export default function QuranBookmarksModal({ onClose }: { onClose: () => void }) {
  const [bookmarks, setBookmarks] = useState<QuranBookmark[]>([]);
  const [mode, setMode] = useState<BrowseMode>("surah");

  useEffect(() => {
    const refresh = () => setBookmarks(readQuranBookmarks());
    refresh();
    window.addEventListener(quranBookmarksChangedEvent, refresh);
    window.addEventListener("storage", refresh);
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener(quranBookmarksChangedEvent, refresh);
      window.removeEventListener("storage", refresh);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [onClose]);

  const groups = useMemo(() => {
    const bucket = new Map<number, QuranBookmark[]>();
    for (const bookmark of bookmarks) {
      const groupId = mode === "juz" ? juzForBookmark(bookmark) : bookmark.surah;
      bucket.set(groupId, [...(bucket.get(groupId) ?? []), bookmark]);
    }
    return [...bucket.entries()].sort(([a], [b]) => a - b);
  }, [bookmarks, mode]);

  function openReference(bookmark: QuranBookmark) {
    const url = new URL("/", window.location.origin);
    url.searchParams.set("reference", `${bookmark.surah}:${bookmark.ayah}`);
    window.location.assign(url.toString());
  }

  function deleteBookmark(bookmark: QuranBookmark) {
    setBookmarks(removeQuranBookmark(bookmark.surah, bookmark.ayah));
  }

  return <div className={styles.backdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="saved-bookmarks-title">
      <header className={styles.header}>
        <div><p>YOUR READING LIST</p><h2 id="saved-bookmarks-title">Saved bookmarks</h2></div>
        <button type="button" className={styles.closeButton} aria-label="Close bookmarks" onClick={onClose}><Icon name="close" size={18} /></button>
      </header>
      <div className={styles.body}>
        <div className={styles.modeSwitch} role="group" aria-label="Group bookmarks by">
          {(["surah", "juz"] as BrowseMode[]).map((item) => <button key={item} type="button" aria-pressed={mode === item} className={mode === item ? styles.modeActive : ""} onClick={() => setMode(item)}>Group by {item === "juz" ? "Juz" : "Surah"}</button>)}
        </div>
        {groups.length === 0 ? <div className={styles.empty}><Icon name="bookmark" size={24} /><p>Your saved ayahs will appear here.</p><span>Use the bookmark icon beside an ayah to save it.</span></div> : <div className={styles.groups}>
          {groups.map(([groupId, items]) => {
            const groupName = mode === "juz" ? `Juz ${groupId}` : `Surah ${groupId} · ${chapters[groupId - 1].transliteration}`;
            return <section className={styles.group} key={groupId}>
              <h3>{groupName}</h3>
              {items.map((bookmark) => <div className={styles.bookmarkRow} key={`${bookmark.surah}:${bookmark.ayah}`}>
                <button type="button" className={styles.referenceButton} onClick={() => openReference(bookmark)}>
                  <span>{chapters[bookmark.surah - 1].transliteration}</span><strong>{bookmark.surah}:{bookmark.ayah}</strong>
                  {mode === "juz" && <small>Surah {bookmark.surah}</small>}
                </button>
                <button type="button" className={styles.removeButton} aria-label={`Remove bookmark ${bookmark.surah}:${bookmark.ayah}`} title="Remove bookmark" onClick={() => deleteBookmark(bookmark)}><Icon name="trash" size={16} /></button>
              </div>)}
            </section>;
          })}
        </div>}
      </div>
    </section>
  </div>;
}
