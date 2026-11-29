"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { Prophet } from "@/types/prophet";
import { eras } from "@/database/catalog";
import Icon from "@/components/ui/Icon";
import GlossaryText from "@/components/ui/GlossaryText";
import { giveFeedback } from "@/lib/feedback";
import {
  ERA_TREE_ROWS,
  getDirectChildProphets,
  getDirectParentProphets,
  PROPHET_RELATIONS,
  type RelationKind,
} from "./lineage";
import styles from "./prophets.module.css";

type ProphetTimelineProps = {
  prophets: readonly Prophet[];
  allProphets?: readonly Prophet[];
  onOpen: (prophet: Prophet) => void;
};

type ComputedConnector = {
  key: string;
  d: string;
  kind: RelationKind;
  label: string;
  isHorizontal: boolean;
};

function splitEraLabel(label: string) {
  const [title, span] = label.split(" · ");
  return {
    title: title ?? label,
    span: span ?? "Earliest generations",
  };
}

export default function ProphetTimeline({ prophets, allProphets, onOpen }: ProphetTimelineProps) {
  const referenceProphets = allProphets ?? prophets;
  const [selectedNum, setSelectedNum] = useState<number | null>(null);
  const [zoom, setZoom] = useState(100);
  const [connectors, setConnectors] = useState<ComputedConnector[]>([]);

  const diagramRef = useRef<HTMLDivElement>(null);
  const backButtonRef = useRef<HTMLButtonElement>(null);
  const lastClickedNumRef = useRef<number | null>(null);
  const linkSignatureRef = useRef("");

  const referenceByNum = useMemo(
    () => new Map(referenceProphets.map((prophet) => [prophet.num, prophet])),
    [referenceProphets],
  );

  const visibleByNum = useMemo(
    () => new Map(prophets.map((prophet) => [prophet.num, prophet])),
    [prophets],
  );

  const selectedProphet = selectedNum !== null ? referenceByNum.get(selectedNum) ?? null : null;

  const eraGroups = useMemo(() => {
    return eras
      .map((era) => {
        const eraProphets = prophets
          .filter((prophet) => prophet.eraGroup === era.value)
          .sort((a, b) => a.num - b.num);
        if (eraProphets.length === 0) return null;

        const rowSpecs = ERA_TREE_ROWS[era.value] ?? [];
        const placedIds = new Set<number>();
        const rows = rowSpecs
          .map((row) => {
            const nodes = row.nodes
              .map((node) => {
                const prophet = visibleByNum.get(node.num);
                if (!prophet) return null;
                placedIds.add(prophet.num);
                return { prophet, colStart: node.colStart };
              })
              .filter((entry): entry is { prophet: Prophet; colStart: 1 | 3 | 5 } => entry !== null);
            return nodes.length > 0 ? { id: row.id, nodes } : null;
          })
          .filter((row): row is NonNullable<typeof row> => row !== null);

        const unplaced = eraProphets.filter((prophet) => !placedIds.has(prophet.num));
        if (unplaced.length > 0) {
          const cols: (1 | 3 | 5)[] = [1, 3, 5];
          rows.push({
            id: `${era.value}-extra`,
            nodes: unplaced.map((prophet, index) => ({
              prophet,
              colStart: cols[index % 3],
            })),
          });
        }

        const { title, span } = splitEraLabel(era.label);
        return {
          value: era.value,
          title,
          span,
          rows,
        };
      })
      .filter((group): group is NonNullable<typeof group> => group !== null);
  }, [prophets, visibleByNum]);

  const computeConnectors = useCallback(() => {
    const diagram = diagramRef.current;
    if (!diagram || selectedProphet) {
      setConnectors([]);
      return;
    }

    const bounds = diagram.getBoundingClientRect();
    if (bounds.width === 0 || bounds.height === 0) return;

    const boxes = new Map<
      number,
      { left: number; right: number; top: number; bottom: number; cx: number; cy: number }
    >();

    diagram.querySelectorAll<HTMLElement>("[data-prophet-id]").forEach((element) => {
      const id = Number(element.dataset.prophetId);
      const rect = element.getBoundingClientRect();
      boxes.set(id, {
        left: rect.left - bounds.left,
        right: rect.right - bounds.left,
        top: rect.top - bounds.top,
        bottom: rect.bottom - bounds.top,
        cx: rect.left - bounds.left + rect.width / 2,
        cy: rect.top - bounds.top + rect.height / 2,
      });
    });

    const nextConnectors: ComputedConnector[] = [];

    for (const relation of PROPHET_RELATIONS) {
      const from = boxes.get(relation.from);
      const to = boxes.get(relation.to);
      if (!from || !to) continue;

      const isHorizontal = Math.abs(from.cy - to.cy) < 20;
      let d: string;

      if (isHorizontal) {
        const leftToRight = from.cx < to.cx;
        const x1 = leftToRight ? from.right : from.left;
        const x2 = leftToRight ? to.left : to.right;
        const y = (from.cy + to.cy) / 2;
        d = `M ${x1.toFixed(1)} ${y.toFixed(1)} H ${x2.toFixed(1)}`;
      } else {
        const fromAbove = from.cy < to.cy;
        const x1 = from.cx;
        const y1 = fromAbove ? from.bottom : from.top;
        const x2 = to.cx;
        const y2 = fromAbove ? to.top : to.bottom;
        const horizontalDelta = Math.abs(x1 - x2);
        const verticalGap = Math.abs(y2 - y1);

        if (horizontalDelta < 4) {
          d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} V ${y2.toFixed(1)}`;
        } else if (relation.from === 3 && (relation.to === 4 || relation.to === 5)) {
          const elbowY = y1 + Math.min(26, verticalGap * 0.45);
          d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} V ${elbowY.toFixed(1)} H ${x2.toFixed(1)} V ${y2.toFixed(1)}`;
        } else {
          const midY = (y1 + y2) / 2;
          d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} V ${midY.toFixed(1)} H ${x2.toFixed(1)} V ${y2.toFixed(1)}`;
        }
      }

      nextConnectors.push({
        key: `${relation.from}->${relation.to}`,
        d,
        kind: relation.kind,
        label: relation.label,
        isHorizontal,
      });
    }

    const signature = `${Math.round(bounds.width)}:${Math.round(bounds.height)}:${nextConnectors
      .map((item) => `${item.key}:${item.d}`)
      .join("|")}`;

    if (signature !== linkSignatureRef.current) {
      linkSignatureRef.current = signature;
      setConnectors(nextConnectors);
    }
  }, [selectedProphet]);

  useLayoutEffect(() => {
    computeConnectors();
    const diagram = diagramRef.current;
    if (!diagram || selectedProphet) return;

    const observer = new ResizeObserver(() => computeConnectors());
    observer.observe(diagram);
    diagram.querySelectorAll("[data-prophet-id]").forEach((node) => observer.observe(node));

    return () => observer.disconnect();
  }, [computeConnectors, eraGroups, zoom, selectedProphet]);

  const handleBackToTree = useCallback(() => {
    giveFeedback();
    const restoreId = lastClickedNumRef.current;
    setSelectedNum(null);
    window.setTimeout(() => {
      if (restoreId !== null) {
        diagramRef.current?.querySelector<HTMLElement>(`[data-prophet-id="${restoreId}"]`)?.focus();
      }
    }, 0);
  }, []);

  useEffect(() => {
    if (!selectedProphet) return;
    backButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        handleBackToTree();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedProphet, handleBackToTree]);

  function openNodeFamily(prophet: Prophet) {
    giveFeedback();
    lastClickedNumRef.current = prophet.num;
    setSelectedNum(prophet.num);
  }

  function adjustZoom(next: number) {
    setZoom(Math.max(80, Math.min(130, Math.round(next / 10) * 10)));
  }

  if (selectedProphet) {
    const parentProphets = getDirectParentProphets(selectedProphet.num, referenceProphets);
    const childProphets = getDirectChildProphets(selectedProphet.num, referenceProphets);

    return (
      <section className={styles.timelineExplorer} aria-label={`${selectedProphet.name} family details`}>
        <div className={styles.treeFamilyView}>
          <div className={styles.treeFamilyTopbar}>
            <button
              ref={backButtonRef}
              type="button"
              className={styles.treeBackButton}
              onClick={handleBackToTree}
            >
              <span aria-hidden="true">←</span> Back to tree
            </button>

            <button
              type="button"
              className={styles.treeFullProfileButton}
              onClick={() => onOpen(selectedProphet)}
            >
              Full profile <Icon name="arrow" size={14} />
            </button>
          </div>

          <header className={styles.treeFamilyHeader}>
            <p className={styles.treeEraSpan}>{selectedProphet.dateEra}</p>
            <h3 className={styles.treeFamilyTitle}>{selectedProphet.name}</h3>
          </header>

          <div className={styles.treeFamilyGrid}>
            <section className={styles.treeFamilyCard} aria-labelledby="node-parents-title">
              <h4 id="node-parents-title">Parents</h4>
              <ul>
                {selectedProphet.parents.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              {parentProphets.length > 0 && (
                <div className={styles.treeFamilyLinks}>
                  {parentProphets.map((parent) => (
                    <button
                      key={parent.num}
                      type="button"
                      className={styles.treeRelationChip}
                      onClick={() => openNodeFamily(parent)}
                    >
                      View {parent.name} <Icon name="arrow" size={13} />
                    </button>
                  ))}
                </div>
              )}
            </section>

            <section className={styles.treeFamilyCard} aria-labelledby="node-wives-title">
              <h4 id="node-wives-title">Wives</h4>
              <ul>
                {selectedProphet.wives.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            <section className={styles.treeFamilyCard} aria-labelledby="node-children-title">
              <h4 id="node-children-title">Children</h4>
              <ul>
                {selectedProphet.children.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              {childProphets.length > 0 && (
                <div className={styles.treeFamilyLinks}>
                  {childProphets.map((child) => (
                    <button
                      key={child.num}
                      type="button"
                      className={styles.treeRelationChip}
                      onClick={() => openNodeFamily(child)}
                    >
                      View {child.name} <Icon name="arrow" size={13} />
                    </button>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.timelineExplorer} aria-label="Prophets tree diagram">
      <div className={styles.treeToolbar}>
        <div className={styles.treeLegend} aria-label="Tree connection legend">
          <span className={styles.treeLegendItem}>
            <i className={styles.legendLineParent} aria-hidden="true" />
            Parent → Child
          </span>
          <span className={styles.treeLegendItem}>
            <i className={styles.legendLineKin} aria-hidden="true" />
            Kin / Brothers / Contemporary
          </span>
          <span className={styles.treeLegendItem}>
            <i className={styles.legendLineLineage} aria-hidden="true" />
            Ancestral branch
          </span>
        </div>

        <div className={styles.treeToolbarRight}>
          <span className={styles.treeInstruction}>Click any name to view parents, wives &amp; children</span>
          <div className={styles.timelineZoom} aria-label="Tree spacing scale">
            <button
              type="button"
              aria-label="Zoom out tree"
              disabled={zoom <= 80}
              onClick={() => adjustZoom(zoom - 10)}
            >
              −
            </button>
            <output aria-live="polite">{zoom}%</output>
            <button
              type="button"
              aria-label="Zoom in tree"
              disabled={zoom >= 130}
              onClick={() => adjustZoom(zoom + 10)}
            >
              +
            </button>
          </div>
        </div>
      </div>

      <div
        ref={diagramRef}
        className={styles.treeDiagram}
        style={{ "--tree-zoom": zoom / 100 } as CSSProperties}
      >
        <svg className={styles.treeLinks} aria-hidden="true">
          <defs>
            <marker id="tree-arrow-parent" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" className={styles.markerParent} />
            </marker>
          </defs>
          {connectors.map((connector) => (
            <path
              key={connector.key}
              d={connector.d}
              markerEnd={connector.kind === "parent-child" && !connector.isHorizontal ? "url(#tree-arrow-parent)" : undefined}
              className={[
                styles.treeLinkPath,
                connector.kind === "parent-child"
                  ? styles.treeLinkParent
                  : connector.kind === "kin"
                    ? styles.treeLinkKin
                    : styles.treeLinkLineage,
              ].join(" ")}
            >
              <title>{connector.label}</title>
            </path>
          ))}
        </svg>

        {eraGroups.map((era) => (
          <section
            key={era.value}
            className={styles.treeEraSection}
            aria-labelledby={`tree-era-${era.value}`}
          >
            <div className={styles.treeEraRail}>
              <span className={styles.treeEraDot} aria-hidden="true" />
              <div className={styles.treeEraRailCard}>
                <p className={styles.treeEraSpan}><GlossaryText>{era.span}</GlossaryText></p>
                <h3 id={`tree-era-${era.value}`} className={styles.treeEraTitle}>
                  <GlossaryText>{era.title}</GlossaryText>
                </h3>
              </div>
            </div>

            <div className={styles.treeEraBody}>
              {era.rows.map((row) => (
                <div key={row.id} className={styles.treeGridRow}>
                  {row.nodes.map(({ prophet, colStart }) => (
                    <button
                      key={prophet.num}
                      type="button"
                      data-prophet-id={prophet.num}
                      style={{ "--col-start": colStart } as CSSProperties}
                      className={styles.treeNodePill}
                      aria-label={`Open family details for Prophet ${prophet.name}`}
                      onClick={() => openNodeFamily(prophet)}
                    >
                      {prophet.name}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}
