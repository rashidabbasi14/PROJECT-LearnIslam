export type QuranBookmark = { surah: number; ayah: number; savedAt: number };

export const quranBookmarksStorageKey = "learn-islam-quran-bookmarks";
export const quranBookmarksChangedEvent = "learn-islam:quran-bookmarks-changed";

export function readQuranBookmarks(): QuranBookmark[] {
  if (typeof window === "undefined") return [];
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(quranBookmarksStorageKey) ?? "[]");
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is QuranBookmark => Boolean(
      item && typeof item === "object" &&
      Number.isInteger(item.surah) && item.surah >= 1 && item.surah <= 114 &&
      Number.isInteger(item.ayah) && item.ayah >= 1 &&
      Number.isFinite(item.savedAt),
    ));
  } catch {
    return [];
  }
}

function writeQuranBookmarks(bookmarks: QuranBookmark[]) {
  try {
    window.localStorage.setItem(quranBookmarksStorageKey, JSON.stringify(bookmarks));
    window.dispatchEvent(new CustomEvent(quranBookmarksChangedEvent));
  } catch { /* The reader remains usable if browser storage is unavailable. */ }
}

export function toggleQuranBookmark(surah: number, ayah: number) {
  const bookmarks = readQuranBookmarks();
  const existingIndex = bookmarks.findIndex((bookmark) => bookmark.surah === surah && bookmark.ayah === ayah);
  if (existingIndex >= 0) {
    const updated = bookmarks.filter((_, index) => index !== existingIndex);
    writeQuranBookmarks(updated);
    return { bookmarked: false, bookmarks: updated };
  }
  const updated = [...bookmarks, { surah, ayah, savedAt: Date.now() }].sort((a, b) => a.surah - b.surah || a.ayah - b.ayah);
  writeQuranBookmarks(updated);
  return { bookmarked: true, bookmarks: updated };
}

export function removeQuranBookmark(surah: number, ayah: number) {
  const updated = readQuranBookmarks().filter((bookmark) => bookmark.surah !== surah || bookmark.ayah !== ayah);
  writeQuranBookmarks(updated);
  return updated;
}
