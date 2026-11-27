import type { KeyboardEvent } from "react";
import type { Prophet } from "@/types/prophet";
import styles from "./prophets.module.css";

type ProphetTableProps = {
  prophets: readonly Prophet[];
  onOpen: (prophet: Prophet) => void;
};

function openWithKeyboard(event: KeyboardEvent<HTMLTableRowElement>, action: () => void) {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    action();
  }
}

export default function ProphetTable({ prophets, onOpen }: ProphetTableProps) {
  return (
    <div className={styles.tableShell}>
      <div className={styles.tableScroll}>
        <table className={styles.referenceTable}>
          <caption className={styles.visuallyHidden}>Reference details for the prophets named in the Quran</caption>
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Period</th>
              <th scope="col">Prophet</th>
              <th scope="col">Scripture</th>
              <th scope="col">Traditional age</th>
              <th scope="col">Location</th>
              <th scope="col">Family</th>
              <th scope="col">Source references</th>
            </tr>
          </thead>
          <tbody>
            {prophets.map((prophet) => (
              <tr
                key={prophet.num}
                tabIndex={0}
                role="button"
                aria-label={`Open the profile of Prophet ${prophet.name}`}
                onClick={() => onOpen(prophet)}
                onKeyDown={(event) => openWithKeyboard(event, () => onOpen(prophet))}
              >
                <td className={styles.tableNumber}>{String(prophet.num).padStart(2, "0")}</td>
                <td>{prophet.dateEra}</td>
                <th scope="row" className={styles.tableName}>{prophet.name}</th>
                <td>{prophet.book}</td>
                <td>{prophet.age}</td>
                <td>{prophet.location}</td>
                <td>{prophet.familySummary}</td>
                <td>{prophet.references}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={styles.tableHint}>Scroll horizontally to see all columns. Select a row to open the full profile.</p>
    </div>
  );
}
