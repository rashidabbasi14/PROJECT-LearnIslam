import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { Prophet } from "@/types/prophet";
import { sourceTraditions } from "@/database/catalog";
import Icon from "@/components/ui/Icon";
import { sourceClassName } from "./presentation";
import styles from "./prophets.module.css";

type ProphetCardProps = {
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

export function ProphetCard({ prophet, index, onOpen }: ProphetCardProps) {
  const [isScrollingSources, setIsScrollingSources] = useState(false);
  const sourceScrollTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (sourceScrollTimeout.current) clearTimeout(sourceScrollTimeout.current);
  }, []);

  function handleSourceScroll() {
    setIsScrollingSources(true);
    if (sourceScrollTimeout.current) clearTimeout(sourceScrollTimeout.current);
    sourceScrollTimeout.current = setTimeout(() => setIsScrollingSources(false), 650);
  }

  const traditions = Array.from(new Set(prophet.detailedStories.map((story) => story.category))).flatMap((category) => {
    const tradition = sourceTraditions.find((item) => item.value === category);
    if (!tradition) return [];

    return [{
      ...tradition,
      references: prophet.detailedStories
        .filter((story) => story.category === category)
        .map((story) => story.source),
    }];
  });

  return (
    <article
      className={styles.prophetCard}
      role="button"
      tabIndex={0}
      aria-label={`Open the profile of Prophet ${prophet.name}`}
      onClick={() => onOpen(prophet)}
      onKeyDown={(event) => openWithKeyboard(event, () => onOpen(prophet))}
      style={{ animationDelay: `${Math.min(index * 45, 360)}ms` }}
    >
      <div className={styles.cardTopline}>
        <div className={styles.cardIdentity}>
          <span className={styles.numberBadge}>{String(prophet.num).padStart(2, "0")}</span>
          <div className={styles.cardIdentityText}>
            <h3 className={styles.cardName}>{prophet.name}</h3>
            <p className={styles.cardEra}>{prophet.dateEra}</p>
          </div>
        </div>
        <div
          className={`${styles.cardSources} ${isScrollingSources ? styles.cardSourcesScrolling : ""}`}
          role="group"
          aria-label={`Mentioned in ${traditions.map((item) => item.label).join(", ")}`}
          tabIndex={0}
          onClick={(event) => event.stopPropagation()}
          onScroll={handleSourceScroll}
        >
          {traditions.map((tradition) => (
            <span
              key={tradition.value}
              className={`${styles.sourceTag} ${sourceClassName(tradition.className)}`}
              title={tradition.references.join("; ")}
            >
              {tradition.label}
            </span>
          ))}
        </div>
      </div>

      <p className={styles.cardSummary}>{prophet.characteristics[0]}</p>

      <div className={styles.cardDetails}>
        <span className={styles.cardDetailRow}>
          <Icon name="book" size={15} />
          <span className={styles.cardDetailText}>{prophet.book}</span>
        </span>
        <span className={styles.cardDetailRow}>
          <Icon name="pin" size={15} />
          <span className={styles.cardDetailText}>{prophet.location}</span>
        </span>
      </div>

      <div className={styles.cardFooter}>
        <span>{prophet.detailedStories.length} source {prophet.detailedStories.length === 1 ? "account" : "accounts"}</span>
        <span className={styles.cardReadMore}>Explore profile <Icon name="arrow" size={15} /></span>
      </div>
    </article>
  );
}
