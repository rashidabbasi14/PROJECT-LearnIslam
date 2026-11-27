import type { KeyboardEvent } from "react";
import type { Prophet } from "@/types/prophet";
import Icon from "@/components/ui/Icon";
import styles from "./prophets.module.css";

type TimelineEntryProps = {
  prophet: Prophet;
  index: number;
  onOpen: (prophet: Prophet) => void;
};

function openWithKeyboard(event: KeyboardEvent<HTMLElement>, action: () => void) {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    action();
  }
}

export default function TimelineEntry({ prophet, index, onOpen }: TimelineEntryProps) {
  return (
    <article className={styles.timelineEntry} style={{ animationDelay: `${Math.min(index * 40, 320)}ms` }}>
      <span className={styles.timelineMarker}>{String(prophet.num).padStart(2, "0")}</span>
      <div
        className={styles.timelineCard}
        role="button"
        tabIndex={0}
        aria-label={`Open the profile of Prophet ${prophet.name}`}
        onClick={() => onOpen(prophet)}
        onKeyDown={(event) => openWithKeyboard(event, () => onOpen(prophet))}
      >
        <div className={styles.timelineDate}>{prophet.dateEra}</div>
        <div className={styles.timelineContent}>
          <div>
            <h3 className={styles.timelineName}>{prophet.name}</h3>
            <p className={styles.timelineSummary}>{prophet.achievements[0]}</p>
          </div>
          <div className={styles.timelineMeta}>
            <span><Icon name="book" size={15} />{prophet.book}</span>
            <span><Icon name="pin" size={15} />{prophet.location}</span>
          </div>
        </div>
        <div className={styles.timelineLink}>View profile <Icon name="arrow" size={15} /></div>
      </div>
    </article>
  );
}
