import { useId, useState, type ReactNode } from "react";
import styles from "./browse-index.module.css";

export default function BrowseIndex({ title, options, value, onChange, children, embedded = false, initialLimit }: {
  title: string;
  options: { value: string; label: string; count?: number }[];
  value: string;
  onChange: (value: string) => void;
  children?: ReactNode;
  embedded?: boolean;
  initialLimit?: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const optionsId = useId();
  const isLimited = initialLimit !== undefined && options.length > initialLimit;
  let visibleOptions = isLimited && !expanded ? options.slice(0, initialLimit) : options;
  if (isLimited && !expanded && value && !visibleOptions.some((option) => option.value === value)) {
    const selected = options.find((option) => option.value === value);
    if (selected) visibleOptions = [...visibleOptions.slice(0, -1), selected];
  }
  return <aside className={embedded ? styles.embedded : styles.card} aria-label={title}>
    {children}
    <h2>{title}</h2>
    <div id={optionsId} className={styles.options} role="group" aria-label={title}>
      {visibleOptions.map((option) => <button type="button" key={option.value} aria-pressed={value === option.value} onClick={() => onChange(option.value)}>
        <span>{option.label}</span>{option.count !== undefined && <span className={styles.count} aria-hidden="true">{option.count}</span>}
      </button>)}
    </div>
    {isLimited && <button className={styles.showMore} type="button" aria-expanded={expanded} aria-controls={optionsId} onClick={() => setExpanded((current) => !current)}>
      {expanded ? "Show less" : "Show more"}
    </button>}
  </aside>;
}
