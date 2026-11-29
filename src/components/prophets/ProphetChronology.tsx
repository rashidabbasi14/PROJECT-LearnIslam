import { useEffect, useId, useState, type RefObject } from "react";
import type { Prophet } from "@/types/prophet";
import { eras } from "@/database/catalog";
import GlossaryText from "@/components/ui/GlossaryText";
import { TimelineActionButton, TimelineCanvas, type TimelineCamera } from "./TimelineCanvas";
import { ERA_TREE_ROWS, ERA_YEAR_RANGES, HISTORY_MARKERS, PROPHET_RELATIONS } from "./lineage";
import styles from "./prophets.module.css";

const firstYear = -2500;
const lastProphetYear = 632;
const datedStart = 208;
const pixelsPerYear = 0.8;
const majorTickStep = 500;
const railWidth = 92;
const laneSpacing = 152;
const firstLaneX = railWidth + 92;
const nodeWidth = 120;
const nodeHeight = 40;
const durationWidth = 12;
const durationGap = 6;
const durationInset = durationWidth + durationGap;
const arrowRoom = 3;
const yearToY = (year: number) => datedStart + (year - firstYear) * pixelsPerYear;
const dateFormat = new Intl.NumberFormat("en");
const calendarDateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

function yearLabel(year: number) {
  if (year === 0) return "1 BCE / 1 CE";
  return `${dateFormat.format(Math.abs(year))} ${year < 0 ? "BCE" : "CE"}`;
}

const eraBoundaries = Object.values(ERA_YEAR_RANGES).flatMap((range) => range ?? []);
const eraNamesByStartYear = new Map(eras.flatMap(({ value, label }) => {
  const range = ERA_YEAR_RANGES[value];
  const title = value === "ISRAELITE_KINGS" ? "Israelites" : label.split(" · ")[0];
  return range ? [[range[0], title] as const] : [];
}));

function useLocalToday() {
  const [today, setToday] = useState<Date | null>(null);

  useEffect(() => {
    let timer: number;
    function updateToday() {
      const now = new Date();
      setToday(now);
      const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timer = window.setTimeout(updateToday, tomorrow.getTime() - now.getTime());
    }

    updateToday();
    return () => window.clearTimeout(timer);
  }, []);

  return today;
}

function calendarYearPosition(date: Date) {
  const year = date.getFullYear();
  const day = Date.UTC(year, date.getMonth(), date.getDate());
  const firstDay = Date.UTC(year, 0, 1);
  const nextYear = Date.UTC(year + 1, 0, 1);
  return year + (day - firstDay) / (nextYear - firstDay);
}

type NodeDates = { top: number; bottom: number };
type NodePlacement = {
  prophet: Prophet;
  preferredLane: number;
  year: number | null;
  y: number;
  top: number;
  bottom: number;
  duration?: NodeDates;
};
type ChronologyNode = NodePlacement & { x: number };

function getDuration(dateEra: string): NodeDates | undefined {
  // Dates with only a century or competing years provide no definite endpoints.
  const match = /^(?:c\.\s*)?([\d,]+)\s*(BCE|CE)?\s*[-–—]\s*([\d,]+)\s*(BCE|CE)$/i.exec(dateEra.trim());
  if (!match) return undefined;
  const [, start, startEra, end, endEra] = match;
  const toYear = (value: string, era: string) => Number(value.replaceAll(",", "")) * (era.toUpperCase() === "BCE" ? -1 : 1);
  const startYear = toYear(start, startEra ?? endEra);
  const endYear = toYear(end, endEra);
  if (!startYear || !endYear || startYear >= endYear) return undefined;
  return { top: yearToY(startYear), bottom: yearToY(endYear) };
}

function placeNode(prophet: Prophet, preferredLane: number, year: number | null, fallbackY: number): NodePlacement {
  const duration = getDuration(prophet.dateEra);
  const y = duration ? (duration.top + duration.bottom) / 2 : fallbackY;
  return {
    prophet,
    preferredLane,
    year,
    y,
    top: Math.min(y - nodeHeight / 2, duration?.top ?? Infinity),
    bottom: Math.max(y + nodeHeight / 2, duration?.bottom ?? -Infinity),
    duration,
  };
}

function getNodes(prophets: readonly Prophet[]) {
  const visible = new Map(prophets.map((prophet) => [prophet.id, prophet]));
  const undatedRows = ERA_TREE_ROWS.PREHISTORY;
  const placements: NodePlacement[] = [];

  for (const row of Object.values(ERA_TREE_ROWS).flat()) {
    const y = row.year === null ? 50 + undatedRows.indexOf(row) * 56 : yearToY(row.year);
    for (const { id, lane } of row.nodes) {
      const prophet = visible.get(id);
      if (!prophet) continue;
      placements.push(placeNode(prophet, lane, row.year, y));
      visible.delete(id);
    }
  }

  // Keep any new profiles discoverable while they await a chronology entry.
  Array.from(visible.values()).forEach((prophet, index) => {
    placements.push(placeNode(prophet, 0, null, yearToY(lastProphetYear) + 82 + index * 58));
  });

  // Reserve lanes for the dated intervals first so a point cannot split a branch.
  placements.sort((a, b) => Number(Boolean(b.duration)) - Number(Boolean(a.duration)) || a.top - b.top || a.preferredLane - b.preferredLane);
  const lanes: NodePlacement[][] = [[], [], [], []];
  const nodes = placements.map((placement) => {
    const candidates = lanes.map((_, index) => index).sort(
      (a, b) => Math.abs(a - placement.preferredLane) - Math.abs(b - placement.preferredLane),
    );
    const lane = candidates.find((index) => lanes[index].every(
      (other) => placement.bottom + 8 <= other.top || placement.top >= other.bottom + 8,
    )) ?? lanes.length;
    (lanes[lane] ??= []).push(placement);
    return { ...placement, x: firstLaneX + lane * laneSpacing };
  });
  return nodes.sort((a, b) => a.top - b.top || a.x - b.x);
}

function getTicks(lastYear: number, today: Date | null, showWorldEras: boolean) {
  const ticks = new Map<number, "minor" | "major" | "boundary" | "today">();
  const historyByYear = new Map<number, (typeof HISTORY_MARKERS)[number]>();
  const minorStep = majorTickStep / 5;
  for (let year = Math.ceil(firstYear / minorStep) * minorStep; year <= lastYear; year += minorStep) {
    ticks.set(year, year % majorTickStep === 0 ? "major" : "minor");
  }
  for (const year of eraBoundaries) ticks.set(year, "boundary");
  for (const marker of HISTORY_MARKERS) {
    if (marker.year > lastYear || (!showWorldEras && !marker.islamicHistory)) continue;
    historyByYear.set(marker.year, marker);
    ticks.set(marker.year, "boundary");
  }
  if (today) ticks.set(lastYear, "today");

  return Array.from(ticks, ([year, kind]) => {
    const history = historyByYear.get(year);
    return {
      year,
      y: yearToY(year),
      kind,
      eraName: kind === "today" ? "Today" : history?.name ?? eraNamesByStartYear.get(year),
      label: kind === "today" && today ? calendarDateFormat.format(today) : `${history?.approximate ? "c. " : ""}${yearLabel(year)}`,
      milestone: history?.milestone,
    };
  }).sort((a, b) => a.year - b.year);
}

function durationX(node: ChronologyNode) {
  return node.x - nodeWidth / 2 - durationGap - durationWidth / 2;
}

function sideX(node: ChronologyNode, side: number, y: number) {
  const onLabel = Math.abs(node.y - y) <= nodeHeight / 2;
  if (!node.duration || (side > 0 && onLabel)) return node.x + side * nodeWidth / 2;
  return durationX(node) + side * durationWidth / 2;
}

function getLinks(nodes: ChronologyNode[]) {
  const byId = new Map(nodes.map((node) => [node.prophet.id, node]));
  const links = PROPHET_RELATIONS.flatMap((relation) => {
    const from = byId.get(relation.fromId);
    const to = byId.get(relation.toId);
    return from && to ? [{ ...relation, from, to }] : [];
  });
  const branchY = new Map<string, number>();
  const starts = new Map<string, number[]>();
  for (const { fromId, from, to, kind } of links) {
    if (kind === "kin" || to.top <= from.bottom || (fromId === "ismail" && to.prophet.id === "muhammad")) continue;
    const end = (to.duration?.top ?? to.top) - arrowRoom;
    starts.set(fromId, [...(starts.get(fromId) ?? []), end]);
  }
  for (const [id, ends] of starts) {
    if (ends.length < 2) continue;
    const start = byId.get(id)!.bottom;
    branchY.set(id, start + Math.min(44, (Math.min(...ends) - start) / 2));
  }

  return links.map(({ from, to, fromId, toId, kind, label }) => {
    const arrow = kind === "parent-child";
    const endClearance = arrow ? arrowRoom : 0;
    let path: string;
    const overlapStart = Math.max(from.duration?.top ?? from.top, to.duration?.top ?? to.top);
    const overlapEnd = Math.min(from.duration?.bottom ?? from.bottom, to.duration?.bottom ?? to.bottom);

    if (fromId === "ismail" && toId === "muhammad") {
      const x = railWidth + 6;
      path = `M ${sideX(from, -1, from.y)} ${from.y} H ${x} V ${to.y} H ${sideX(to, -1, to.y)}`;
    } else if (from.x !== to.x && overlapStart <= overlapEnd) {
      const side = Math.sign(to.x - from.x);
      const y = arrow ? overlapStart : (overlapStart + overlapEnd) / 2;
      path = `M ${sideX(from, side, y)} ${y} H ${sideX(to, -side, y) - side * endClearance}`;
    } else {
      const down = to.y > from.y;
      const start = down ? from.duration?.bottom ?? from.bottom : from.duration?.top ?? from.top;
      const target = down ? to.duration?.top ?? to.top : to.duration?.bottom ?? to.bottom;
      const end = target + (down ? -endClearance : endClearance);
      const fromX = from.duration ? durationX(from) : from.x;
      const toX = to.duration ? durationX(to) : to.x;
      if (fromX === toX) {
        path = `M ${fromX} ${start} V ${end}`;
      } else {
        const elbow = branchY.get(fromId) ?? (start + end) / 2;
        path = `M ${fromX} ${start} V ${elbow} H ${toX} V ${end}`;
      }
    }
    return { id: `${fromId}:${toId}`, kind, arrow, label, path };
  });
}

export default function ProphetChronology({
  prophets, onSelect, onProfile, savedCamera, onCameraChange, canvasRef, showWorldEras, onToggleWorldEras,
}: {
  prophets: readonly Prophet[];
  onSelect: (prophet: Prophet) => void;
  onProfile: (prophet: Prophet) => void;
  savedCamera?: TimelineCamera;
  onCameraChange: (camera: TimelineCamera) => void;
  canvasRef: RefObject<HTMLDivElement | null>;
  showWorldEras: boolean;
  onToggleWorldEras: () => void;
}) {
  const today = useLocalToday();
  const lastYear = today ? calendarYearPosition(today) : lastProphetYear;
  const nodes = getNodes(prophets);
  const links = getLinks(nodes);
  const ticks = getTicks(lastYear, today, showWorldEras);
  const canvasWidth = Math.max(firstLaneX + laneSpacing * 3, ...nodes.map(({ x }) => x)) + nodeWidth / 2 + 24;
  const height = Math.max(yearToY(lastYear), ...nodes.map(({ bottom }) => bottom)) + 24;
  const arrowId = useId();
  // Keep nearby labels legible while leaving their ticks at their actual years.
  let nextLabelY = Infinity;
  const dateLabels = ticks.slice().reverse().map((tick) => {
    const headingRoom = tick.eraName ? (tick.eraName.length > 14 ? 34 : 19) : 0;
    const labelY = Math.min(tick.y, nextLabelY - headingRoom);
    nextLabelY = labelY - 15;
    return { ...tick, labelY };
  }).reverse();
  const rail = (
    <>
      <div className={styles.chronologyAxis} style={{ bottom: height - yearToY(lastYear) }} />
      <div className={styles.chronologyPrehistory}>
        <h3>Earlier Generations</h3>
        <span>Pre-history</span>
      </div>
      {ticks.map(({ year, y, kind }) => (
        <span
          key={year}
          className={[
            styles.chronologyTick,
            kind === "minor" ? styles.chronologyTickMinor : kind === "boundary" ? styles.chronologyTickBoundary : "",
            kind === "today" ? styles.chronologyTodayTick : "",
          ].join(" ")}
          style={{ top: y }}
          aria-hidden="true"
        />
      ))}
      <svg className={styles.chronologyLabelLeaders} width={railWidth} height={height} aria-hidden="true">
        {dateLabels.filter(({ labelY, y }) => y - labelY >= 2).map(({ year, labelY, y }) => (
          <line key={year} x1={railWidth - 9} y1={labelY - 2} x2={railWidth - 1} y2={y} />
        ))}
      </svg>
      {dateLabels.map(({ year, labelY, eraName, kind, label, milestone }) => (
        <div
          key={year}
          title={milestone}
          className={`${styles.chronologyLabel} ${kind === "today" ? styles.chronologyTodayLabel : ""}`}
          style={{ top: labelY }}
        >
          <span className={`${styles.chronologyYear} ${kind === "minor" ? styles.chronologyYearMinor : ""}`}>{label}</span>
          {eraName && <h3 className={styles.chronologyEra}><GlossaryText>{eraName}</GlossaryText></h3>}
        </div>
      ))}
    </>
  );

  return (
    <TimelineCanvas
      canvasRef={canvasRef}
      className={styles.chronologyCanvas}
      label="Prophets chronology. Use the arrow keys or drag to pan."
      heading={(
        <div className={styles.treeToolbar}>
          <div className={styles.treeLegend} aria-label="Tree connection legend">
            <span className={styles.treeLegendItem}><i className={styles.legendLineParent} aria-hidden="true" />Parent → Child</span>
            <span className={styles.treeLegendItem}><i className={styles.legendLineKin} aria-hidden="true" />Other relationship</span>
            <span className={styles.treeLegendItem}><i className={styles.legendLineLineage} aria-hidden="true" />Ancestral line</span>
          </div>
        </div>
      )}
      helperText="Select a node to explore · Pinch to zoom · Drag to move"
      savedCamera={savedCamera}
      onCameraChange={onCameraChange}
      endActionLabel={today ? "Today" : undefined}
      actions={(
        <button
          type="button"
          className={`${styles.timelineFit} ${styles.timelineEraToggle}`}
          aria-pressed={showWorldEras}
          onClick={onToggleWorldEras}
        >
          World eras
        </button>
      )}
      rail={rail}
      railWidth={railWidth}
    >
      <div style={{ width: canvasWidth, height }}>
        <div className={styles.chronologyEarlierBand} style={{ height: datedStart }} aria-hidden="true" />
        {ticks.map(({ year, kind, y }) => (
          <div
            key={year}
            className={[
              styles.chronologyGuide,
              kind === "boundary" ? styles.chronologyGuideBoundary : kind === "minor" ? styles.chronologyGuideMinor : "",
              kind === "today" ? styles.chronologyTodayGuide : "",
            ].join(" ")}
            style={{ top: y }}
            aria-hidden="true"
          />
        ))}
        <svg className={styles.treeLinks} width={canvasWidth} height={height} aria-hidden="true">
          <defs>
            <marker id={arrowId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
              <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" className={styles.markerParent} />
            </marker>
          </defs>
          {links.map(({ id, kind, arrow, label, path }) => (
            <path
              key={id}
              d={path}
              className={`${styles.treeLinkPath} ${kind === "parent-child" ? styles.treeLinkParent : kind === "kin" ? styles.treeLinkKin : styles.treeLinkLineage}`}
              markerEnd={arrow ? `url(#${arrowId})` : undefined}
            >
              <title>{label}</title>
            </path>
          ))}
        </svg>
        {nodes.map(({ prophet, x, y, year, top, bottom, duration }) => {
          const conflictingDates = prophet.dateEra.includes(" or ");
          const date = duration || year === null || conflictingDates ? prophet.dateEra : `c. ${yearLabel(year)}`;
          return (
            <TimelineActionButton
              key={prophet.id}
              personId={prophet.id}
              className={`${styles.chronologyNode} ${duration ? styles.chronologyDurationNode : styles.treeNodePill}`}
              style={{ left: x - nodeWidth / 2 - (duration ? durationInset : 0), top, width: nodeWidth + (duration ? durationInset : 0), height: bottom - top }}
              ariaLabel={`${prophet.name}, ${date}. Open family tree. Shift+Enter opens profile.`}
              onSelect={() => onSelect(prophet)}
              onLongPress={() => onProfile(prophet)}
            >
              {duration ? (
                <>
                  <span
                    className={styles.chronologyDuration}
                    style={{ top: duration.top - top, height: duration.bottom - duration.top, width: durationWidth }}
                    aria-hidden="true"
                  />
                  <span
                    className={`${styles.treeNodePill} ${styles.chronologyCaption}`}
                    style={{ top: y - top - nodeHeight / 2, left: durationInset, width: nodeWidth, height: nodeHeight }}
                  >
                    <span>{prophet.name}</span>
                    <small>{date.replace(/\s+–\s+/g, "–")}</small>
                  </span>
                </>
              ) : (
                <>
                  <span>{prophet.name}</span>
                  {year !== null && <small>{date}</small>}
                </>
              )}
            </TimelineActionButton>
          );
        })}
      </div>
    </TimelineCanvas>
  );
}
