"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import type { Prophet } from "@/types/prophet";
import Icon from "@/components/ui/Icon";
import GlossaryText from "@/components/ui/GlossaryText";
import QuranReferenceText, { type QuranReference } from "@/components/quran/QuranReferenceText";
import { giveFeedback } from "@/lib/feedback";
import { familyNotes, familyRelationships, familySources, peopleById } from "@/database";
import type { EvidenceStatus, FamilyRelationship, FamilySource, PersonNote } from "@/types/person";
import { TimelineActionButton, TimelineBand, TimelineCanvas, type TimelineCamera } from "./TimelineCanvas";
import ProphetChronology from "./ProphetChronology";
import styles from "./prophets.module.css";

type ProphetTimelineProps = {
  prophets: readonly Prophet[];
  allProphets?: readonly Prophet[];
  onOpen: (prophet: Prophet) => void;
  onOpenQuran: (reference: QuranReference) => void;
};

type ComputedFamilyConnector = {
  key: string;
  d: string;
  kind: FamilyRelationship["kind"];
  marriageStatus?: FamilyRelationship["marriageStatus"];
  evidenceStatus: EvidenceStatus;
};

type FamilyDisplayPerson = {
  id: string;
  name: string;
  isProphet: boolean;
  evidenceStatus?: EvidenceStatus;
  aliases?: readonly string[];
};

type ActiveFamilyNote = {
  personId: string;
  role: string;
  relationNoteIds: readonly string[];
};

const evidenceLabels: Record<EvidenceStatus, string> = {
  quranic: "Quranic",
  "islamic-tradition": "Islamic tradition",
  "biblical-tradition": "Biblical tradition",
  "later-tradition": "Later tradition",
  uncertain: "Uncertain identification",
  unnamed: "Unnamed",
  unspecified: "Not specified",
};

function displayPersonName(person: { id: string; name: string }) {
  return person.id.endsWith("-unnamed") ? "Unnamed" : person.name;
}

function getTextEvidenceStatus(text: string): EvidenceStatus {
  if (/not named|not specified|not individually named|names? (?:are )?not|unnamed/i.test(text)) return "unspecified";
  if (/qur['’]?an/i.test(text)) return "quranic";
  if (/genesis|exodus|torah|bible|biblical|1 kings|2 kings|samuel/i.test(text)) return "biblical-tradition";
  if (/hadith|islamic tradition|classical islamic/i.test(text)) return "islamic-tradition";
  if (/later lore|later tradition/i.test(text)) return "later-tradition";
  return "uncertain";
}

function getProphetFamilyNotes(prophet: Prophet): PersonNote[] {
  return ([
    ["parents", "Parents", prophet.parents],
    ["wives", "Wives", prophet.wives],
    ["children", "Children", prophet.children],
  ] as const).flatMap(([topic, label, items]) => items.map((text, index) => ({
    id: `note:${prophet.id}:${topic}:${index + 1}`,
    personId: prophet.id,
    text: `${label}: ${text}`,
    evidenceStatus: getTextEvidenceStatus(text),
    sourceIds: [],
  })));
}

function FamilyPersonNode({
  person,
  role,
  selected,
  side,
  date,
  marker,
  onSelect,
  onOpenNotes,
}: {
  person: FamilyDisplayPerson;
  role: string;
  selected?: boolean;
  side?: "left" | "right";
  date?: string;
  marker?: "divorced" | "adoptive-parent" | "adopted-child" | "guardian" | "ward" | "uncertain";
  onSelect: (person: FamilyDisplayPerson, role: string, trigger: HTMLButtonElement) => void;
  onOpenNotes: (person: FamilyDisplayPerson, role: string, trigger: HTMLButtonElement) => void;
}) {
  const displayName = displayPersonName(person);
  const action = selected ? (person.isProphet ? "Open profile." : "Open notes.") : "Explore family.";
  const markerLabel = marker === "divorced" ? "Divorced"
    : marker === "adoptive-parent" ? "Adoptive parent"
    : marker === "adopted-child" ? "Adopted child"
    : marker === "guardian" ? "Guardian"
    : marker === "ward" ? "In their care"
    : marker === "uncertain" ? "Uncertain" : null;
  return (
    <div className={styles.familyTreePerson} style={side ? { gridColumn: side === "right" ? 2 : 1 } : undefined}>
      <span className={styles.familyTreePersonRole}>{role}</span>
      <TimelineActionButton
        className={`${styles.treeNodePill} ${styles.familyTreePersonNode} ${person.isProphet ? styles.familyTreeProphetRelatedNode : ""} ${selected ? styles.familyTreePersonSelected : ""} ${marker === "divorced" ? styles.familyNodeDivorced : marker === "adoptive-parent" || marker === "adopted-child" ? styles.familyNodeAdopted : marker === "guardian" || marker === "ward" ? styles.familyNodeGuardian : marker === "uncertain" ? styles.familyNodeUncertain : ""}`}
        onSelect={(trigger) => onSelect(person, role, trigger)}
        onLongPress={(trigger) => onOpenNotes(person, role, trigger)}
        familyPersonId={person.id}
        selected={selected}
        ariaLabel={`${role}: ${displayName}. ${markerLabel ? `${markerLabel}. ` : ""}${action} Shift+Enter opens notes.`}
      >
        <strong>
          {displayName}
          {person.aliases?.length ? <> <span className={styles.familyTreePersonAliases}>({person.aliases.join(" · ")})</span></> : null}
        </strong>
        {date ? <small>{date}</small> : null}
        {markerLabel && <small className={styles.familyRelationshipBadge}>{markerLabel}</small>}
      </TimelineActionButton>
    </div>
  );
}

function FamilyNotesDialog({
  activeNote,
  person,
  notes,
  sourcesById,
  selectedId,
  closeRef,
  onClose,
  onOpenQuran,
  onExplore,
}: {
  activeNote: ActiveFamilyNote;
  person: NonNullable<ReturnType<typeof peopleById.get>>;
  notes: readonly PersonNote[];
  sourcesById: Map<string, FamilySource>;
  selectedId: string | null;
  closeRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onOpenQuran: (reference: QuranReference) => void;
  onExplore: (person: FamilyDisplayPerson, role: string) => void;
}) {
  const evidenceStatus = "evidenceStatus" in person ? person.evidenceStatus : undefined;
  const displayName = displayPersonName(person);
  const aliases = "aliases" in person ? person.aliases : [];
  const hasFamilyInfo = familyRelationships.some((relation) => relation.fromId === person.id || relation.toId === person.id);
  const canExplore = person.id !== selectedId && hasFamilyInfo;
  const explorePerson: FamilyDisplayPerson = {
    id: person.id,
    name: person.name,
    isProphet: person.isProphet,
    evidenceStatus,
    aliases,
  };

  return (
    <div
      className={styles.dialogBackdrop}
      data-family-notes-dialog
      onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <section
        className={`${styles.dialog} ${styles.familyNotesDialog}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="family-notes-title"
        onKeyDown={(event) => { if (event.key === "Escape") { event.stopPropagation(); onClose(); } }}
      >
        <header className={styles.dialogHeader}>
          <div className={styles.dialogIdentity}>
            <span className={styles.dialogNumber} aria-hidden="true">{person.isProphet ? "P" : "•"}</span>
            <div>
              <p className={styles.dialogEra}>{activeNote.role}</p>
              <div className={styles.familyNotesTitleLine}>
                <h2 id="family-notes-title" className={styles.dialogTitle}>{displayName}</h2>
                {aliases.length ? <span className={styles.familyNotesAlias}>({aliases.join(" · ")})</span> : null}
              </div>
            </div>
          </div>
          <button ref={closeRef} type="button" className={styles.iconButton} aria-label="Close notes" onClick={onClose}>×</button>
        </header>
        <div className={styles.dialogBody}>
          <div className={styles.familyNotesMeta}>
            {person.isProphet ? <span className={styles.familyNotesStatus}>Prophet</span> : evidenceStatus !== "unnamed" ? (
              <span className={styles.familyNotesStatus}>{evidenceLabels[evidenceStatus ?? "uncertain"]}</span>
            ) : null}
          </div>
          {notes.length ? (
            <div className={styles.familyNotesMessages}>
              {notes.map((note) => (
                <article className={styles.familyNotesMessage} key={note.id}>
                  <p><QuranReferenceText onOpen={onOpenQuran}>{note.text}</QuranReferenceText></p>
                  <div className={styles.familyNotesSources}>
                    <span className={styles.familyNotesEvidence}>{evidenceLabels[note.evidenceStatus]}</span>
                    {note.sourceIds.map((sourceId) => {
                      const source = sourcesById.get(sourceId);
                      if (!source) return null;
                      if (source.kind === "quran" && source.surah && source.ayah) {
                        return <button key={source.id} type="button" onClick={() => onOpenQuran({ surah: source.surah!, ayah: source.ayah, ayahEnd: source.ayahEnd })}>{source.label}</button>;
                      }
                      return <span key={source.id}>{source.label}</span>;
                    })}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className={styles.familyNotesEmpty}><GlossaryText>No additional family notes are recorded for this person.</GlossaryText></p>
          )}
          {canExplore ? (
            <button type="button" className={styles.familyNotesOpenTree} onClick={() => onExplore(explorePerson, activeNote.role)}>
              Explore {displayName}&apos;s family timeline
            </button>
          ) : null}
        </div>
      </section>
    </div>
  );
}

type DocumentWithViewTransitions = Document & {
  startViewTransition?: (callback: () => void) => { updateCallbackDone: Promise<void> };
};

function transitionTimeline(update: () => void) {
  const transitionDocument = document as DocumentWithViewTransitions;
  if (!transitionDocument.startViewTransition) {
    update();
    return Promise.resolve();
  }

  try {
    return transitionDocument.startViewTransition(() => flushSync(update)).updateCallbackDone.catch(() => undefined);
  } catch {
    update();
    return Promise.resolve();
  }
}

export default function ProphetTimeline({ prophets, allProphets, onOpen, onOpenQuran }: ProphetTimelineProps) {
  const referenceProphets = allProphets ?? prophets;
  const [focusPath, setFocusPath] = useState<Array<{ id: string; role: string }>>([]);
  const [showWorldEras, setShowWorldEras] = useState(false);
  const [familyConnectors, setFamilyConnectors] = useState<ComputedFamilyConnector[]>([]);
  const [activeFamilyNote, setActiveFamilyNote] = useState<ActiveFamilyNote | null>(null);
  const diagramRef = useRef<HTMLDivElement>(null);
  const familyDiagramRef = useRef<HTMLDivElement>(null);
  const backButtonRef = useRef<HTMLButtonElement>(null);
  const familyNoteCloseRef = useRef<HTMLButtonElement>(null);
  const familyNoteTriggerRef = useRef<HTMLButtonElement | null>(null);
  const familyLinkSignatureRef = useRef("");
  const overviewCamera = useRef<TimelineCamera | undefined>(undefined);
  const familyCameras = useRef(new Map<string, TimelineCamera>());
  const pagePositions = useRef(new Map<string | null, number>());
  const referenceById = useMemo(
    () => new Map(referenceProphets.map((prophet) => [prophet.id, prophet])),
    [referenceProphets],
  );

  const selectedEntry = focusPath[focusPath.length - 1] ?? null;
  const selectedId = selectedEntry?.id ?? null;
  const selectedPerson = selectedId !== null ? peopleById.get(selectedId) ?? null : null;
  const selectedProphet = selectedId !== null ? referenceById.get(selectedId) ?? null : null;

  const selectedFamily = useMemo(() => {
    if (!selectedPerson || !selectedId) return null;
    const parents = familyRelationships.filter((relation) => relation.kind === "parent-child" && relation.toId === selectedId);
    const careParents = familyRelationships.filter((relation) => (relation.kind === "adoptive-parent" || relation.kind === "guardian") && relation.toId === selectedId);
    const spouses = familyRelationships.filter((relation) => relation.kind === "spouse" && (relation.fromId === selectedId || relation.toId === selectedId));
    const children = familyRelationships.filter((relation) => relation.kind === "parent-child" && relation.fromId === selectedId);
    const careChildren = familyRelationships.filter((relation) => (relation.kind === "adoptive-parent" || relation.kind === "guardian") && relation.fromId === selectedId);
    const childIds = new Set(children.map((relation) => relation.toId));
    const spouseIds = new Set(spouses.map((relation) => relation.fromId === selectedId ? relation.toId : relation.fromId));
    const spouseChildRelations = familyRelationships.filter((relation) =>
      relation.kind === "parent-child" && spouseIds.has(relation.fromId) && childIds.has(relation.toId),
    );
    const directRelations = [...parents, ...careParents, ...spouses, ...children, ...careChildren, ...spouseChildRelations];

    const asPerson = (id: string): FamilyDisplayPerson | null => {
      const person = peopleById.get(id);
      if (!person) return null;
      return {
        id: person.id,
        name: person.name,
        isProphet: person.isProphet,
        evidenceStatus: "evidenceStatus" in person ? person.evidenceStatus : undefined,
        aliases: "aliases" in person ? person.aliases : undefined,
      };
    };

    const uniquePeople = (ids: string[]) => Array.from(new Set(ids))
      .map(asPerson)
      .filter((person): person is FamilyDisplayPerson => person !== null);

    const spousePeople = uniquePeople([...spouseIds]).map((person) => ({
      person,
      role: spouses.some((relation) => relation.fromId === person.id) ? "Husband" : "Wife",
      relation: spouses.find((relation) => relation.fromId === person.id || relation.toId === person.id)!,
    }));
    const childOrder = new Map<string, number>();
    for (const [index, { person }] of spousePeople.entries()) {
      for (const relation of spouseChildRelations) {
        if (relation.fromId === person.id && !childOrder.has(relation.toId)) childOrder.set(relation.toId, index);
      }
    }
    const childPeople = uniquePeople([...childIds]).sort(
      (a, b) => (childOrder.get(a.id) ?? spousePeople.length) - (childOrder.get(b.id) ?? spousePeople.length),
    );
    return {
      parents: parents.map((relation) => ({ person: asPerson(relation.fromId)!, role: relation.role, relation })),
      careParents: careParents.map((relation) => ({ person: asPerson(relation.fromId)!, relation })),
      spouses: spousePeople,
      children: childPeople,
      careChildren: careChildren.map((relation) => ({ person: asPerson(relation.toId)!, relation })),
      relations: directRelations,
    };
  }, [selectedPerson, selectedId]);

  const notesById = useMemo(() => new Map(familyNotes.map((item) => [item.id, item])), []);
  const sourcesById = useMemo(() => new Map(familySources.map((source) => [source.id, source])), []);
  const notesForPerson = useCallback((personId: string, relationNoteIds: readonly string[] = []) => {
    const combined = [
      ...familyNotes.filter((item) => item.personId === personId),
      ...relationNoteIds.map((noteId) => notesById.get(noteId)).filter((item): item is PersonNote => item !== undefined),
    ];
    return Array.from(new Map(combined.map((item) => [item.id, item])).values());
  }, [notesById]);

  const computeFamilyConnectors = useCallback(() => {
    const diagram = familyDiagramRef.current;
    if (!diagram || !selectedFamily || !diagram.offsetWidth) return;

    const bounds = diagram.getBoundingClientRect();
    const scale = bounds.width / diagram.offsetWidth;
    const boxes = new Map<string, { top: number; bottom: number; cx: number; cy: number }>();

    diagram.querySelectorAll<HTMLElement>("[data-family-person-id]").forEach((element) => {
      const id = element.dataset.familyPersonId;
      if (!id) return;
      const rect = element.getBoundingClientRect();
      const left = (rect.left - bounds.left) / scale;
      const top = (rect.top - bounds.top) / scale;
      const width = rect.width / scale;
      const height = rect.height / scale;
      boxes.set(id, {
        top,
        bottom: top + height,
        cx: left + width / 2,
        cy: top + height / 2,
      });
    });

    const nextConnectors: ComputedFamilyConnector[] = [];
    for (const relation of selectedFamily.relations) {
      const from = boxes.get(relation.fromId);
      const to = boxes.get(relation.toId);
      if (!from || !to) continue;

      const direction = from.cy < to.cy ? 1 : -1;
      const startY = Math.round(direction > 0 ? from.bottom : from.top);
      const endY = Math.round(direction > 0 ? to.top : to.bottom) - (relation.kind !== "spouse" ? direction * 4 : 0);
      const startX = Math.round(from.cx);
      const endX = Math.round(to.cx);
      const midY = (startY + endY) / 2;
      const skipsSpouses = selectedFamily.spouses.length > 0 && relation.kind !== "spouse" && relation.fromId === selectedId;
      const d = skipsSpouses
        ? `M ${startX} ${startY} V ${startY + 12} H 22 V ${endY - 14} H ${endX} V ${endY}`
        : `M ${startX} ${startY} V ${midY} H ${endX} V ${endY}`;
      nextConnectors.push({ key: relation.id, d, kind: relation.kind, marriageStatus: relation.marriageStatus, evidenceStatus: relation.evidenceStatus });
    }

    const signature = `${diagram.offsetWidth}:${diagram.offsetHeight}:${nextConnectors.map((item) => `${item.key}:${item.kind}:${item.marriageStatus}:${item.evidenceStatus}:${item.d}`).join("|")}`;
    if (signature !== familyLinkSignatureRef.current) {
      familyLinkSignatureRef.current = signature;
      setFamilyConnectors(nextConnectors);
    }
  }, [selectedFamily, selectedId]);

  useLayoutEffect(() => {
    const diagram = familyDiagramRef.current;
    if (!diagram || !selectedFamily) return;
    computeFamilyConnectors();

    const observer = new ResizeObserver(computeFamilyConnectors);
    observer.observe(diagram);
    diagram.querySelectorAll("[data-family-person-id]").forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [computeFamilyConnectors, selectedFamily]);

  const handleBackToTree = useCallback(() => {
    giveFeedback();
    const restoreId = focusPath.at(-1)?.id;
    const pageTop = pagePositions.current.get(focusPath.at(-2)?.id ?? null);
    void transitionTimeline(() => setFocusPath((path) => path.length > 1 ? path.slice(0, -1) : [])).then(() => window.setTimeout(() => {
      if (pageTop !== undefined) window.scrollTo({ top: pageTop, behavior: "instant" });
      if (!restoreId) return;
      if (focusPath.length > 1) {
        familyDiagramRef.current?.querySelector<HTMLElement>(`[data-family-person-id="${restoreId}"]`)?.focus({ preventScroll: true });
      } else {
        diagramRef.current?.querySelector<HTMLElement>(`[data-person-id="${restoreId}"]`)?.focus({ preventScroll: true });
      }
    }, 0));
  }, [focusPath]);

  useEffect(() => {
    if (!selectedPerson) return;
    backButtonRef.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
    backButtonRef.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (event.defaultPrevented || document.querySelector('[role="dialog"][aria-modal="true"]')) return;
        event.preventDefault();
        handleBackToTree();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedPerson, handleBackToTree]);

  useEffect(() => {
    if (activeFamilyNote) familyNoteCloseRef.current?.focus();
  }, [activeFamilyNote]);

  function openNodeFamily(person: FamilyDisplayPerson | Prophet, role = person.isProphet ? "Prophet" : "Person") {
    if (selectedId === person.id) return;
    giveFeedback();
    pagePositions.current.set(selectedId, window.scrollY);
    transitionTimeline(() => setFocusPath((path) => {
      const existingIndex = path.findIndex((entry) => entry.id === person.id);
      if (existingIndex >= 0) return path.slice(0, existingIndex + 1);
      return [...path, { id: person.id, role }];
    }));
  }

  function openFamilyNotes(person: FamilyDisplayPerson, role: string, trigger: HTMLButtonElement) {
    giveFeedback();
    familyNoteTriggerRef.current = trigger;
    const relatedEdges = familyRelationships.filter((relation) => relation.fromId === person.id || relation.toId === person.id);
    setActiveFamilyNote({ personId: person.id, role, relationNoteIds: relatedEdges.flatMap((relation) => relation.noteIds) });
  }

  function selectFamilyPerson(person: FamilyDisplayPerson, role: string, trigger: HTMLButtonElement) {
    if (person.id !== selectedId) {
      openNodeFamily(person, role);
    } else if (selectedProphet) {
      trigger.focus({ preventScroll: true });
      onOpen(selectedProphet);
    } else {
      openFamilyNotes(person, role, trigger);
    }
  }

  function closeFamilyNotes() {
    setActiveFamilyNote(null);
    window.setTimeout(() => familyNoteTriggerRef.current?.focus({ preventScroll: true }), 0);
  }

  const openedFamilyPerson = activeFamilyNote ? peopleById.get(activeFamilyNote.personId) ?? null : null;
  const openedProphet = activeFamilyNote ? referenceById.get(activeFamilyNote.personId) ?? null : null;
  const activeNotes = activeFamilyNote ? [
    ...notesForPerson(activeFamilyNote.personId, activeFamilyNote.relationNoteIds),
    ...(openedProphet ? getProphetFamilyNotes(openedProphet) : []),
  ] : [];
  const notesDialog = activeFamilyNote && openedFamilyPerson ? (
    <FamilyNotesDialog
      activeNote={activeFamilyNote}
      person={openedFamilyPerson}
      notes={activeNotes}
      sourcesById={sourcesById}
      selectedId={selectedId}
      closeRef={familyNoteCloseRef}
      onClose={closeFamilyNotes}
      onOpenQuran={onOpenQuran}
      onExplore={(person, role) => { closeFamilyNotes(); openNodeFamily(person, role); }}
    />
  ) : null;

  if (selectedPerson && selectedFamily) {
    const family = selectedFamily;
    const selectedDisplayPerson: FamilyDisplayPerson = {
      id: selectedPerson.id,
      name: selectedPerson.name,
      isProphet: selectedPerson.isProphet,
      evidenceStatus: "evidenceStatus" in selectedPerson ? selectedPerson.evidenceStatus : undefined,
      aliases: "aliases" in selectedPerson ? selectedPerson.aliases : undefined,
    };
    const renderFamilyPerson = (
      person: FamilyDisplayPerson,
      role: string,
      side?: "left" | "right",
      marker?: "divorced" | "adoptive-parent" | "adopted-child" | "guardian" | "ward" | "uncertain",
    ) => (
      <FamilyPersonNode
        key={person.id}
        person={person}
        role={role}
        date={referenceById.get(person.id)?.dateEra}
        side={side}
        marker={marker}
        selected={person.id === selectedPerson.id}
        onSelect={selectFamilyPerson}
        onOpenNotes={openFamilyNotes}
      />
    );
    const name = displayPersonName(selectedPerson);
    const previousId = focusPath.at(-2)?.id;
    const previousPerson = previousId ? peopleById.get(previousId) : undefined;
    const previousName = previousPerson ? displayPersonName(previousPerson) : null;
    const hasDivorce = family.relations.some((relation) => relation.marriageStatus === "divorced");
    const hasAdoption = family.relations.some((relation) => relation.kind === "adoptive-parent");
    const hasGuardian = family.relations.some((relation) => relation.kind === "guardian");
    const hasUncertainty = family.relations.some((relation) => relation.evidenceStatus === "uncertain");

    return (
      <section className={styles.timelineExplorer} aria-label={`${name} family tree`}>
        <div className={styles.timelinePanel}>
          <TimelineCanvas
            key={selectedPerson.id}
            canvasRef={familyDiagramRef}
            className={styles.familyTreeDiagram}
            label={`Family tree for ${name}. Use the arrow keys or drag to pan.`}
            heading={(
              <div className={styles.treeToolbar}>
                <button
                  ref={backButtonRef}
                  type="button"
                  className={styles.treeBackButton}
                  aria-label={previousName ? `Back to ${previousName}` : "Back to timeline"}
                  onClick={handleBackToTree}
                >
                  <Icon name="arrow" size={18} />
                </button>
                <h3 className={styles.treeFamilyTitle}>{name}&apos;s family</h3>
                {selectedProphet && (
                  <button type="button" className={styles.treeFullProfileButton} onClick={() => onOpen(selectedProphet)}>
                    Full profile <Icon name="arrow" size={14} />
                  </button>
                )}
                <div className={styles.familyRelationshipLegend} aria-label="Family relationship legend">
                  {family.relations.some((relation) => relation.kind === "parent-child") && <span><i className={styles.familyLegendParent} aria-hidden="true" />Parent and child</span>}
                  {family.relations.some((relation) => relation.kind === "spouse" && !relation.marriageStatus) && <span><i className={styles.familyLegendSpouse} aria-hidden="true" />Spouse</span>}
                  {hasDivorce && <span><i className={styles.familyLegendDivorced} aria-hidden="true" />Divorced</span>}
                  {hasAdoption && <span><i className={styles.familyLegendAdopted} aria-hidden="true" />Adopted</span>}
                  {hasGuardian && <span><i className={styles.familyLegendGuardian} aria-hidden="true" />Guardian</span>}
                  {hasUncertainty && <span><i className={styles.familyLegendUncertain} aria-hidden="true" />Uncertain</span>}
                </div>
              </div>
            )}
            helperText="Family order · Hold a name for notes"
            savedCamera={familyCameras.current.get(selectedPerson.id)}
            onCameraChange={(camera) => familyCameras.current.set(selectedPerson.id, camera)}
            initialMinimumZoom={0.52}
            centerOnFit
          >
            <svg className={styles.familyTreeLinks} aria-hidden="true">
              <defs>
                <marker id="family-tree-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                  <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" className={styles.markerParent} />
                </marker>
                <marker id="family-adopted-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                  <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#8d75c7" />
                </marker>
                <marker id="family-guardian-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                  <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#508cc3" />
                </marker>
                <marker id="family-uncertain-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                  <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#b38c46" />
                </marker>
              </defs>
              {familyConnectors.map((connector) => (
                <path
                  key={connector.key}
                  d={connector.d}
                  markerEnd={connector.kind === "spouse" ? undefined : `url(#${connector.kind === "adoptive-parent" ? "family-adopted-arrow" : connector.kind === "guardian" ? "family-guardian-arrow" : connector.evidenceStatus === "uncertain" ? "family-uncertain-arrow" : "family-tree-arrow"})`}
                  className={[
                    connector.kind === "spouse" ? styles.familyTreeSpouseLink : styles.treeLinkParent,
                    connector.marriageStatus === "divorced" ? styles.familyLinkDivorced
                      : connector.kind === "adoptive-parent" ? styles.familyLinkAdopted
                      : connector.kind === "guardian" ? styles.familyLinkGuardian
                      : connector.evidenceStatus === "uncertain" ? styles.familyLinkUncertain : "",
                  ].join(" ")}
                >
                  <title>{connector.marriageStatus === "divorced" ? "Divorced" : connector.kind === "adoptive-parent" ? "Adoptive parent" : connector.kind === "guardian" ? "Guardian" : connector.kind === "spouse" ? "Spouse" : "Parent and child"}{connector.evidenceStatus === "uncertain" ? " (uncertain)" : ""}</title>
                </path>
              ))}
            </svg>

            {family.parents.length > 0 && (
              <TimelineBand>
                <div className={styles.familyTreeParentNodes}>
                  {family.parents.map(({ person, role, relation }, index) => renderFamilyPerson(
                    person,
                    role === "father" ? "Father" : role === "mother" ? "Mother" : "Parent",
                    role === "mother" || (!role && index === 1) ? "right" : "left",
                    relation.evidenceStatus === "uncertain" ? "uncertain" : undefined,
                  ))}
                </div>
              </TimelineBand>
            )}

            {family.careParents.length > 0 && (
              <TimelineBand>
                <div className={styles.familyTreeSingleRow}>
                  {family.careParents.map(({ person, relation }) => renderFamilyPerson(
                    person,
                    relation.kind === "guardian" ? "Guardian" : relation.role === "mother" ? "Adoptive mother" : relation.role === "father" ? "Adoptive father" : "Adoptive parent",
                    undefined,
                    relation.kind === "guardian" ? "guardian" : "adoptive-parent",
                  ))}
                </div>
              </TimelineBand>
            )}

            <TimelineBand>
              <div className={styles.familyTreeCenter}>{renderFamilyPerson(selectedDisplayPerson, selectedPerson.isProphet ? "Prophet" : "Focus")}</div>
            </TimelineBand>

            {family.spouses.length > 0 && (
              <TimelineBand>
                <div className={styles.familyTreeSingleRow}>
                  {family.spouses.map(({ person, role, relation }) => renderFamilyPerson(person, role, undefined,
                    relation.marriageStatus === "divorced" ? "divorced" : relation.evidenceStatus === "uncertain" ? "uncertain" : undefined))}
                </div>
              </TimelineBand>
            )}
            {family.careChildren.length > 0 && (
              <TimelineBand>
                <div className={styles.familyTreeSingleRow}>
                  {family.careChildren.map(({ person, relation }) => renderFamilyPerson(
                    person, relation.kind === "guardian" ? "In care" : "Adopted child", undefined,
                    relation.kind === "guardian" ? "ward" : "adopted-child",
                  ))}
                </div>
              </TimelineBand>
            )}

            {family.children.length > 0 && (
              <TimelineBand>
                <div className={styles.familyTreeSingleRow}>
                  {family.children.map((person) => renderFamilyPerson(person, "Child"))}
                </div>
              </TimelineBand>
            )}
            {family.relations.length === 0 && (
              <p className={styles.familyTimelineEmpty}>
                <GlossaryText>No family links are recorded for this person.</GlossaryText>
              </p>
            )}
          </TimelineCanvas>
        </div>
        {notesDialog}
      </section>
    );
  }

  return (
    <section className={styles.timelineExplorer} aria-label="Prophets timeline">
      <div className={styles.timelinePanel}>
        <ProphetChronology
          prophets={prophets}
          showWorldEras={showWorldEras}
          onToggleWorldEras={() => setShowWorldEras((visible) => !visible)}
          onSelect={openNodeFamily}
          onProfile={onOpen}
          savedCamera={overviewCamera.current}
          onCameraChange={(camera) => { overviewCamera.current = camera; }}
          canvasRef={diagramRef}
        />
      </div>
    </section>
  );
}
