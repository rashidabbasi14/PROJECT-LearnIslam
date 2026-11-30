import { useId } from "react";
import type { PrayerPosture as Posture } from "@/database/prayer";
import styles from "./prayer.module.css";

const labels: Record<Posture, { name: string; description: string }> = {
  takbir: { name: "Takbir", description: "Standing with both hands raised beside the shoulders to begin the prayer." },
  standing: { name: "Qiyam", description: "Standing upright with the hands resting together in front of the body." },
  bowing: { name: "Ruku", description: "Bowing with a level back and the hands resting on the knees." },
  upright: { name: "I‘tidal", description: "Standing fully upright after bowing, before prostrating." },
  prostration: { name: "Sujud", description: "Prostrating with the head, palms, knees, and toes touching the ground and the forearms raised." },
  sitting: { name: "Sitting", description: "Sitting upright with the hands resting on the thighs." },
  salam: { name: "Taslim", description: "Remaining seated and turning the head to the right, then to the left, to end the prayer." },
};

/** Original, scalable posture diagrams. Facial features are intentionally omitted. */
export default function PrayerPosture({ posture }: { posture: Posture }) {
  const titleId = useId();
  const label = labels[posture];
  const standing = ["takbir", "standing", "upright"].includes(posture);
  const seated = posture === "sitting" || posture === "salam";
  return <figure className={styles.posture}>
    <svg viewBox="0 0 240 200" role="img" aria-labelledby={titleId}>
      <title id={titleId}>{label.description}</title>
      <path d="M25 181h190M34 187h172" fill="none" stroke="currentColor" strokeWidth="1.5" opacity=".2" />
      <path d="M39 178v-9h162v9" fill="none" stroke="currentColor" strokeWidth="1.5" opacity=".2" />
      <g fill="var(--surface)" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        {standing && <>
          <path d="M104 130v44h12l4-42 4 42h12v-44" fill="var(--green-wash)" />
          <path d="M103 174h13v5H99m25-5h13l5 5h-18" />
          <circle cx="120" cy="40" r="15" />
          <path d="M112 54v9h16v-9" />
          <path d="M102 64q18-9 36 0l7 80q-25 10-50 0Z" fill="var(--green-wash)" />
          {posture === "takbir" ? <>
            <path d="m104 68-14 28-17-31 9-5 11 17 8-13m35 4 14 28 17-31-9-5-11 17-8-13" fill="var(--green-wash)" />
            <path d="m73 64-4-16q0-6 5-6l8 18m85 4 4-16q0-6-5-6l-8 18" />
          </> : posture === "standing" ? <>
            <path d="m103 68-13 35 26 9 5-11-17-5 7-22m26-6 13 35-26 9-5-11 17-5-7-22" fill="var(--green-wash)" />
            <path d="m114 101 13 4m-12 5 11 3" />
          </> : <><path d="m102 67-12 45 5 14m43-59 12 45-5 14" /><path d="m95 126 1 8m49-8-1 8" /></>}
        </>}
        {posture === "bowing" && <>
          <path d="m137 101 6 72h13l1-66m-14 66-6 6h19m-3-73 16 67h12l-12-81" fill="var(--green-wash)" />
          <path d="M72 81h88q15 0 18 17l-39 14-68-12Z" fill="var(--green-wash)" />
          <circle cx="55" cy="91" r="15" />
          <path d="m74 91 30 8 36 40 9-5-32-48m23 53 6 9 9-1m14 26 14 6h-19" />
        </>}
        {posture === "prostration" && <>
          <path d="m151 139 16 31 21-5 3 10h-30l-26-29m56 29 8-4v-12" fill="var(--green-wash)" />
          <path d="m86 143 49-38q12-7 21 6l20 37-27 19-31-26-22 17Z" fill="var(--green-wash)" />
          <path d="m91 148 10 15-10 12H75m70-9 17 9" />
          <circle cx="65" cy="163" r="14" />
          <path d="m53 171-5 6h15m15-22 10-8" />
        </>}
        {seated && <>
          <path d="M105 144q-27 14-23 27 8 9 28 5l39-1 11 4h-38l-28-5" fill="var(--green-wash)" />
          <path d="m107 101-10 49 29 10 11-14-14-44Z" fill="var(--green-wash)" />
          <path d="m108 106-5 29-17 21 7 6 24-22 2-23m-25 45-10 4" fill="var(--green-wash)" />
          <path d="m111 91-1 12h14l-2-12" />
          <ellipse cx="116" cy="77" rx={posture === "salam" ? 13 : 15} ry="16" transform={posture === "salam" ? "rotate(-16 116 77)" : undefined} />
          {posture === "salam" && <g fill="none" strokeWidth="2" opacity=".65"><path d="M143 65q20 12 0 26m0-26 9 1m-9-1 2 9M87 65q-20 12 0 26m0 0-9-1m9 1-2-9" /></g>}
        </>}
      </g>
    </svg>
    <figcaption>{label.name}</figcaption>
  </figure>;
}
