import { useEffect, useRef } from "react";
import type { KeyboardEvent } from "react";
import type { Prophet } from "@/types/prophet";
import { getDirectFamily } from "@/database";
import type { Person } from "@/database";
import { sourceTraditions } from "@/database/catalog";
import Icon from "@/components/ui/Icon";
import { sourceClassName } from "./presentation";
import styles from "./prophets.module.css";
import QuranReferenceText, { type QuranReference } from "@/components/quran/QuranReferenceText";
import quranStyles from "@/components/quran/quran.module.css";

type ProphetDialogProps = {
  prophet: Prophet;
  onClose: () => void;
  onNavigate: (prophet: Prophet) => void;
  onOpenQuran: (reference: QuranReference) => void;
  allProphets: readonly Prophet[];
};

export default function ProphetDialog({ prophet, onClose, onNavigate, onOpenQuran, allProphets }: ProphetDialogProps) {
  const closeButton = useRef<HTMLButtonElement>(null);
  const currentIndex = allProphets.findIndex((item) => item.num === prophet.num);
  const previous = allProphets[currentIndex - 1];
  const next = allProphets[currentIndex + 1];
  const directFamily = getDirectFamily(prophet.id);

  function renderFamilyPeople(members: readonly Person[]) {
    if (members.length === 0) return <p className={styles.familyEmpty}>No named relatives recorded here.</p>;
    return (
      <div className={styles.familyPersonList}>
        {members.map((person) => {
          const relatedProphet = person.isProphet ? allProphets.find((item) => item.id === person.id) : undefined;
          const personStatus = person.isProphet
            ? "Prophet"
            : "evidenceStatus" in person
              ? person.evidenceStatus.replaceAll("-", " ")
              : "family member";
          const content = (
            <>
              <strong>{person.name}</strong>
              <small>{personStatus}</small>
            </>
          );

          return relatedProphet ? (
            <button
              key={person.id}
              type="button"
              className={styles.familyPersonLink}
              onClick={() => onNavigate(relatedProphet)}
            >
              {content}
            </button>
          ) : (
            <div key={person.id} className={styles.familyPersonLink}>
              {content}
            </div>
          );
        })}
      </div>
    );
  }

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
    }
    if (event.key === "ArrowLeft" && previous) onNavigate(previous);
    if (event.key === "ArrowRight" && next) onNavigate(next);
    if (event.key === "Tab") {
      const focusable = event.currentTarget.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
  }

  return (
    <div
      className={styles.dialogBackdrop}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-title"
        tabIndex={-1}
        onKeyDown={handleKeyDown}
      >
        <header className={styles.dialogHeader}>
          <div className={styles.dialogIdentity}>
            <span className={styles.dialogNumber}>{String(prophet.num).padStart(2, "0")}</span>
            <div>
              <p className={styles.dialogEra}>{prophet.dateEra}</p>
              <h2 id="profile-title" className={styles.dialogTitle}>{prophet.name}</h2>
            </div>
          </div>
          <button ref={closeButton} className={styles.iconButton} type="button" onClick={onClose} aria-label="Close profile">
            <Icon name="close" size={20} />
          </button>
        </header>

        <div className={styles.dialogBody} key={prophet.num}>
          <p className={styles.alignmentNote}><QuranReferenceText onOpen={onOpenQuran}>{prophet.alignmentNote}</QuranReferenceText></p>

          <dl className={styles.profileFacts}>
            <div><dt>Traditional age</dt><dd><QuranReferenceText onOpen={onOpenQuran}>{prophet.age}</QuranReferenceText></dd></div>
            <div><dt>Revealed scripture</dt><dd><QuranReferenceText onOpen={onOpenQuran}>{prophet.book}</QuranReferenceText></dd></div>
            <div><dt>Traditional locations</dt><dd><QuranReferenceText onOpen={onOpenQuran}>{prophet.location}</QuranReferenceText></dd></div>
            <div className={styles.factWide}><dt>Additional references</dt><dd><QuranReferenceText onOpen={onOpenQuran}>{prophet.references}</QuranReferenceText></dd></div>
          </dl>

          <div className={styles.profileSections}>
            <section className={styles.profileSection}>
              <h3>Life &amp; legacy</h3>
              <div className={styles.bulletColumns}>
                <div><h4>Characteristics</h4><ul>{prophet.characteristics.map((item) => <li key={item}><QuranReferenceText onOpen={onOpenQuran}>{item}</QuranReferenceText></li>)}</ul></div>
                <div><h4>Achievements</h4><ul>{prophet.achievements.map((item) => <li key={item}><QuranReferenceText onOpen={onOpenQuran}>{item}</QuranReferenceText></li>)}</ul></div>
                <div><h4>Key details</h4><ul>{prophet.keyDetails.map((item) => <li key={item}><QuranReferenceText onOpen={onOpenQuran}>{item}</QuranReferenceText></li>)}</ul></div>
              </div>
            </section>

            <section className={styles.familyGrid} aria-label="Family connections">
              <div className={styles.familyCard}><h3>Parents</h3>{renderFamilyPeople(directFamily.parents)}</div>
              <div className={styles.familyCard}><h3>Wives &amp; spouses</h3>{renderFamilyPeople(directFamily.spouses)}</div>
              <div className={styles.familyCard}><h3>Children</h3>{renderFamilyPeople(directFamily.children)}</div>
            </section>

            <section className={styles.profileSection}>
              <div className={styles.sectionHeading}>
                <div><p className={styles.sectionEyebrow}>Across the sources</p><h3>Accounts &amp; traditions</h3></div>
                <span>{prophet.detailedStories.length} sources</span>
              </div>
              <div className={styles.storyList}>
                {prophet.detailedStories.map((story) => {
                  const tradition = sourceTraditions.find((item) => item.value === story.category);
                  const traditionClass = sourceClassName(tradition?.className ?? "quran");
                  return (
                    <article key={`${story.source}-${story.title}`} className={styles.storyCard}>
                      <div className={styles.storyMeta}>
                        <span className={`${styles.sourceTag} ${traditionClass}`}>{tradition?.label ?? story.category}</span>
                        <span><QuranReferenceText className={quranStyles.quranCitationLink} quranContext={/quran/i.test(story.category)} onOpen={onOpenQuran}>{story.source}</QuranReferenceText></span>
                      </div>
                      <h4><QuranReferenceText quranContext={/quran/i.test(story.category)} onOpen={onOpenQuran}>{story.title}</QuranReferenceText></h4>
                      <p><QuranReferenceText quranContext={/quran/i.test(story.category)} onOpen={onOpenQuran}>{story.text}</QuranReferenceText></p>
                    </article>
                  );
                })}
              </div>
            </section>

            <aside className={styles.sourceCaution}>
              <Icon name="mark" size={17} />
              <p><QuranReferenceText onOpen={onOpenQuran}>Dates, locations, family details, and some later narratives come from traditional or cross-scriptural sources. They can vary and are not all equally established.</QuranReferenceText></p>
            </aside>
          </div>
        </div>

        <footer className={styles.dialogFooter}>
          <button className={styles.navButton} type="button" onClick={() => previous && onNavigate(previous)} disabled={!previous}>
            <span aria-hidden="true">←</span> Previous
          </button>
          <span className={styles.dialogPosition}>{prophet.num} of {allProphets.length}</span>
          <button className={`${styles.navButton} ${styles.nextButton}`} type="button" onClick={() => next && onNavigate(next)} disabled={!next}>
            Next <span aria-hidden="true">→</span>
          </button>
        </footer>
      </div>
    </div>
  );
}
