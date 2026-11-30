import type { ReactNode } from "react";
import QuranReferenceText, { type QuranReference } from "@/components/quran/QuranReferenceText";
import styles from "./prayer.module.css";

/** Keep names in English meanings connected to the existing prophet profiles. */
export default function PrayerReferenceText({ children, onOpenQuran, onOpenProphet }: {
  children: string;
  onOpenQuran: (reference: QuranReference) => void;
  onOpenProphet: (id: string) => void;
}) {
  const parts: ReactNode[] = [];
  const names = /\b(Mu[ḥh]ammad|Ibrahim|Abraham)\b/giu;
  let cursor = 0;
  for (const match of children.matchAll(names)) {
    const index = match.index;
    if (index > cursor) parts.push(<QuranReferenceText language="en" key={`text-${cursor}`} onOpen={onOpenQuran}>{children.slice(cursor, index)}</QuranReferenceText>);
    const id = /^mu/i.test(match[0]) ? "muhammad" : "ibrahim";
    parts.push(<button key={`name-${index}`} className={styles.inlineLink} type="button" aria-label={`Open Prophet ${match[0]} profile`} onClick={() => onOpenProphet(id)}>{match[0]}</button>);
    cursor = index + match[0].length;
  }
  if (cursor < children.length) parts.push(<QuranReferenceText language="en" key={`text-${cursor}`} onOpen={onOpenQuran}>{children.slice(cursor)}</QuranReferenceText>);
  return <>{parts}</>;
}
