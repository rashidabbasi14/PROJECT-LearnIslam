import type { KeyboardEvent } from "react";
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
  const source = prophet.detailedStories[0];
  const tradition = sourceTraditions.find((item) => item.value === source?.category);
  const traditionClass = sourceClassName(tradition?.className ?? "quran");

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
        <span className={styles.numberBadge}>{String(prophet.num).padStart(2, "0")}</span>
        <span className={`${styles.sourceTag} ${traditionClass}`}>
          {tradition?.label ?? "Quran"}
        </span>
      </div>

      <div className={styles.cardTitleBlock}>
        <p className={styles.cardEra}>{prophet.dateEra}</p>
        <h3 className={styles.cardName}>{prophet.name}</h3>
      </div>

      <p className={styles.cardSummary}>{prophet.characteristics[0]}</p>

      <div className={styles.cardDetails}>
        <span><Icon name="book" size={15} />{prophet.book}</span>
        <span><Icon name="pin" size={15} />{prophet.location}</span>
      </div>

      <div className={styles.cardFooter}>
        <span>{prophet.detailedStories.length} source {prophet.detailedStories.length === 1 ? "account" : "accounts"}</span>
        <span className={styles.cardReadMore}>Explore profile <Icon name="arrow" size={15} /></span>
      </div>
    </article>
  );
}
