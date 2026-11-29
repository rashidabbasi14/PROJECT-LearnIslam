import type { KeyboardEvent } from "react";
import { getDirectFamily } from "@/database";
import type { Prophet } from "@/types/prophet";
import type { QuranReference } from "@/components/quran/QuranReferenceText";
import QuranReferenceText from "@/components/quran/QuranReferenceText";
import GlossaryText from "@/components/ui/GlossaryText";
import styles from "./prophets.module.css";

type ProphetTableProps = {
  prophets: readonly Prophet[];
  onOpen: (prophet: Prophet) => void;
  onOpenQuran: (reference: QuranReference) => void;
};

function openWithKeyboard(event: KeyboardEvent<HTMLTableRowElement>, action: () => void) {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    action();
  }
}

export default function ProphetTable({ prophets, onOpen, onOpenQuran }: ProphetTableProps) {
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
            {prophets.map((prophet) => {
              const family = getDirectFamily(prophet.id);
              return (
              <tr
                key={prophet.id}
                tabIndex={0}
                role="button"
                aria-label={`Open the profile of Prophet ${prophet.name}`}
                onClick={() => onOpen(prophet)}
                onKeyDown={(event) => openWithKeyboard(event, () => onOpen(prophet))}
              >
                <td className={styles.tableNumber}>{String(prophet.num).padStart(2, "0")}</td>
                <td><GlossaryText>{prophet.dateEra}</GlossaryText></td>
                <th scope="row" className={styles.tableName}>{prophet.name}</th>
                <td><GlossaryText>{prophet.book}</GlossaryText></td>
                <td><GlossaryText>{prophet.age}</GlossaryText></td>
                <td><GlossaryText>{prophet.location}</GlossaryText></td>
                <td>
                  <div className={styles.familyTableRelations}>
                    {([
                      ["Parents", family.parents],
                      ["Wives", family.spouses],
                      ["Children", family.children],
                    ] as const).map(([label, people]) => people.length > 0 && (
                      <span key={label} className={styles.familyTableRelation}>
                        <strong>{label}:</strong> {people.map((person) => person.name).join(", ")}
                      </span>
                    ))}
                  </div>
                </td>
                <td><QuranReferenceText onOpen={onOpenQuran}>{prophet.references}</QuranReferenceText></td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className={styles.tableHint}>Scroll horizontally to see all columns. Select a row to open the full profile.</p>
    </div>
  );
}
