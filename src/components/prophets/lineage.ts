import { peopleById } from "@/database";

export type RelationKind = "parent-child" | "kin" | "lineage";

export type ProphetRelation = {
  fromId: string;
  toId: string;
  kind: RelationKind;
  label: string;
};

export type TreeNodePlacement = {
  id: string;
  lane: 0 | 1 | 2 | 3;
};

export type TreeRowSpec = {
  id: string;
  /** Approximate chronological year (negative = BCE, positive = CE, null = pre-history). */
  year: number | null;
  nodes: readonly TreeNodePlacement[];
};

export const ERA_YEAR_RANGES: Record<string, readonly [number, number] | null> = {
  PREHISTORY: null,
  ANCIENT_ARABIA: [-2500, -1900],
  PATRIARCHAL: [-2000, -1200],
  ISRAELITE_KINGS: [-1500, -1],
  FINAL_ERA: [-4, 632],
};

type HistoryMarker = {
  year: number;
  name: string;
  milestone: string;
  approximate?: boolean;
  islamicHistory?: boolean;
};

// These milestones place overlapping periods on the ruler using a recognizable reference year.
export const HISTORY_MARKERS: readonly HistoryMarker[] = [
  { year: 500, name: "Middle Ages", approximate: true, milestone: "A common reference point for the early Middle Ages in Europe." },
  { year: 632, name: "Early Caliphs", islamicHistory: true, milestone: "The period of the first caliphs begins after Muhammad's death." },
  { year: 750, name: "Abbasid Era", islamicHistory: true, milestone: "The Abbasid caliphate begins. Baghdad later becomes a major center of learning." },
  { year: 1258, name: "Ilkhanid Era", milestone: "The Ilkhanids take Baghdad, ending Abbasid rule in the city." },
  { year: 1400, name: "Renaissance", approximate: true, milestone: "A reference point for the early Italian Renaissance." },
  { year: 1455, name: "Print Era", approximate: true, milestone: "Gutenberg's Bible marks a turning point in European printing." },
  { year: 1543, name: "Scientific Revolution", milestone: "Copernicus publishes his model of a Sun-centered solar system." },
  { year: 1760, name: "Industrial Era", approximate: true, milestone: "Industrialization accelerates in Britain." },
  { year: 1882, name: "Electric Era", milestone: "Pearl Street Station starts supplying electricity in New York City." },
  { year: 1957, name: "Space Age", milestone: "Sputnik 1 becomes the first artificial satellite." },
  { year: 1971, name: "Digital Era", milestone: "Intel releases the 4004 microprocessor." },
  { year: 1989, name: "Web Era", milestone: "Tim Berners-Lee proposes the World Wide Web at CERN." },
  { year: 2022, name: "AI Era", milestone: "The public launch of ChatGPT marks wider access to generative AI." },
];

export const PROPHET_RELATIONS: readonly ProphetRelation[] = [
  { fromId: "adam", toId: "idris", kind: "lineage", label: "Early prophetic line" },
  { fromId: "idris", toId: "nuh", kind: "lineage", label: "Early prophetic line" },
  { fromId: "nuh", toId: "hud", kind: "lineage", label: "Arabian branch after Nuh" },
  { fromId: "nuh", toId: "salih", kind: "lineage", label: "Arabian branch after Nuh" },
  { fromId: "nuh", toId: "ibrahim", kind: "lineage", label: "Lineage via Sam" },
  { fromId: "ibrahim", toId: "lut", kind: "kin", label: "Uncle & nephew" },
  { fromId: "ibrahim", toId: "ismail", kind: "parent-child", label: "Father → Son" },
  { fromId: "ibrahim", toId: "ishaq", kind: "parent-child", label: "Father → Son" },
  { fromId: "ismail", toId: "muhammad", kind: "lineage", label: "Northern Arab ancestral line" },
  { fromId: "ishaq", toId: "yaqub", kind: "parent-child", label: "Father → Son" },
  { fromId: "yaqub", toId: "yusuf", kind: "parent-child", label: "Father → Son" },
  { fromId: "shuayb", toId: "musa", kind: "kin", label: "Father-in-law" },
  { fromId: "musa", toId: "harun", kind: "kin", label: "Brothers" },
  { fromId: "dawud", toId: "sulayman", kind: "parent-child", label: "Father → Son" },
  { fromId: "ilyas", toId: "al-yasa", kind: "kin", label: "Mentor & successor" },
  { fromId: "zakariya", toId: "yahya", kind: "parent-child", label: "Father → Son" },
  { fromId: "yahya", toId: "isa", kind: "kin", label: "Cousins & contemporaries" },
];

export const ERA_TREE_ROWS: Record<string, readonly TreeRowSpec[]> = {
  PREHISTORY: [
    { id: "pre-adam", year: null, nodes: [{ id: "adam", lane: 1 }] },
    { id: "pre-idris", year: null, nodes: [{ id: "idris", lane: 1 }] },
    { id: "pre-nuh", year: null, nodes: [{ id: "nuh", lane: 1 }] },
  ],
  ANCIENT_ARABIA: [
    {
      id: "arabia-early",
      year: -2200,
      nodes: [
        { id: "hud", lane: 0 },
        { id: "salih", lane: 2 },
      ],
    },
  ],
  PATRIARCHAL: [
    {
      id: "patriarch-ibrahim",
      year: -1900,
      nodes: [
        { id: "lut", lane: 0 },
        { id: "ibrahim", lane: 1 },
      ],
    },
    {
      id: "patriarch-sons",
      year: -1820,
      nodes: [
        { id: "ismail", lane: 0 },
        { id: "ishaq", lane: 2 },
      ],
    },
    { id: "patriarch-yaqub", year: -1725, nodes: [{ id: "yaqub", lane: 2 }] },
    { id: "patriarch-yusuf", year: -1650, nodes: [{ id: "yusuf", lane: 2 }] },
    { id: "patriarch-ayyub", year: -1550, nodes: [{ id: "ayyub", lane: 1 }] },
    {
      id: "patriarch-midian",
      year: -1450,
      nodes: [
        { id: "shuayb", lane: 2 },
      ],
    },
    {
      id: "patriarch-exodus",
      year: -1250,
      nodes: [
        { id: "musa", lane: 2 },
        { id: "harun", lane: 3 },
      ],
    },
  ],
  ISRAELITE_KINGS: [
    { id: "israel-dhulkifl", year: -1500, nodes: [{ id: "dhul-kifl", lane: 3 }] },
    { id: "israel-dawud", year: -1010, nodes: [{ id: "dawud", lane: 2 }] },
    { id: "israel-sulayman", year: -945, nodes: [{ id: "sulayman", lane: 2 }] },
    { id: "israel-ilyas", year: -870, nodes: [{ id: "ilyas", lane: 3 }] },
    {
      id: "israel-yunus-alyasa",
      year: -775,
      nodes: [
        { id: "yunus", lane: 1 },
        { id: "al-yasa", lane: 3 },
      ],
    },
    { id: "israel-zakariya", year: -65, nodes: [{ id: "zakariya", lane: 2 }] },
  ],
  FINAL_ERA: [
    {
      id: "final-messiah",
      year: 15,
      nodes: [
        { id: "yahya", lane: 2 },
        { id: "isa", lane: 3 },
      ],
    },
    { id: "final-muhammad", year: 601, nodes: [{ id: "muhammad", lane: 0 }] },
  ],
};

const positionedIds = Object.values(ERA_TREE_ROWS).flatMap((rows) => rows.flatMap((row) => row.nodes.map((node) => node.id)));
const uniquePositionedIds = new Set(positionedIds);
if (uniquePositionedIds.size !== positionedIds.length) throw new Error("A prophet appears more than once in the timeline tree layout.");
for (const id of positionedIds) {
  if (!peopleById.get(id)?.isProphet) throw new Error(`Timeline tree node ${id} does not resolve to a prophet person id.`);
}

const timelineRelationKeys = new Set<string>();
for (const relation of PROPHET_RELATIONS) {
  if (!peopleById.get(relation.fromId)?.isProphet || !peopleById.get(relation.toId)?.isProphet) {
    throw new Error(`Timeline relationship ${relation.fromId}->${relation.toId} does not resolve to prophet person ids.`);
  }
  const key = `${relation.fromId}->${relation.toId}`;
  if (timelineRelationKeys.has(key)) throw new Error(`Duplicate timeline relationship ${key}.`);
  timelineRelationKeys.add(key);
}
