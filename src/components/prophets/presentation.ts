import styles from "./prophets.module.css";

const sourceClasses = {
  quran: styles.source_quran,
  hadith: styles.source_hadith,
  torah: styles.source_torah,
  gospel: styles.source_gospel,
  history: styles.source_history,
};

const noteClasses = {
  green: styles.note_green,
  sand: styles.note_sand,
  blue: styles.note_blue,
  violet: styles.note_violet,
};

export function sourceClassName(tone: keyof typeof sourceClasses = "quran") {
  return sourceClasses[tone];
}

export function noteClassName(tone: keyof typeof noteClasses) {
  return noteClasses[tone];
}
