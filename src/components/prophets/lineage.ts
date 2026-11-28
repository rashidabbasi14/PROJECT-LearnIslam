import type { Prophet } from "@/types/prophet";

export type RelationKind = "parent-child" | "kin" | "lineage";

export type ProphetRelation = {
  from: number;
  to: number;
  kind: RelationKind;
  label: string;
};

export type TreeNodePlacement = {
  num: number;
  /** 1-based start column in a 6-column tree grid (each node spans 2 columns). */
  colStart: 1 | 3 | 5;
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

export const PROPHET_RELATIONS: readonly ProphetRelation[] = [
  { from: 1, to: 2, kind: "lineage", label: "Early prophetic line" },
  { from: 2, to: 3, kind: "lineage", label: "Early prophetic line" },
  { from: 3, to: 4, kind: "lineage", label: "Arabian branch after Nuh" },
  { from: 3, to: 5, kind: "lineage", label: "Arabian branch after Nuh" },
  { from: 3, to: 6, kind: "lineage", label: "Lineage via Sam" },
  { from: 6, to: 7, kind: "kin", label: "Uncle & nephew" },
  { from: 6, to: 8, kind: "parent-child", label: "Father → Son" },
  { from: 6, to: 9, kind: "parent-child", label: "Father → Son" },
  { from: 8, to: 25, kind: "lineage", label: "Northern Arab ancestral line" },
  { from: 9, to: 10, kind: "parent-child", label: "Father → Son" },
  { from: 10, to: 11, kind: "parent-child", label: "Father → Son" },
  { from: 13, to: 14, kind: "kin", label: "Father-in-law" },
  { from: 14, to: 15, kind: "kin", label: "Brothers" },
  { from: 17, to: 18, kind: "parent-child", label: "Father → Son" },
  { from: 19, to: 20, kind: "kin", label: "Mentor & successor" },
  { from: 22, to: 23, kind: "parent-child", label: "Father → Son" },
  { from: 23, to: 24, kind: "kin", label: "Cousins & contemporaries" },
];

export const ERA_TREE_ROWS: Record<string, readonly TreeRowSpec[]> = {
  PREHISTORY: [
    { id: "pre-adam", year: null, nodes: [{ num: 1, colStart: 3 }] },
    { id: "pre-idris", year: null, nodes: [{ num: 2, colStart: 3 }] },
    { id: "pre-nuh", year: null, nodes: [{ num: 3, colStart: 3 }] },
  ],
  ANCIENT_ARABIA: [
    {
      id: "arabia-early",
      year: -2200,
      nodes: [
        { num: 4, colStart: 1 },
        { num: 5, colStart: 5 },
      ],
    },
  ],
  PATRIARCHAL: [
    {
      id: "patriarch-ibrahim",
      year: -1900,
      nodes: [
        { num: 7, colStart: 1 },
        { num: 6, colStart: 3 },
      ],
    },
    {
      id: "patriarch-sons",
      year: -1820,
      nodes: [
        { num: 8, colStart: 1 },
        { num: 9, colStart: 5 },
      ],
    },
    { id: "patriarch-yaqub", year: -1725, nodes: [{ num: 10, colStart: 5 }] },
    { id: "patriarch-yusuf", year: -1650, nodes: [{ num: 11, colStart: 5 }] },
    {
      id: "patriarch-midian",
      year: -1450,
      nodes: [
        { num: 12, colStart: 3 },
        { num: 13, colStart: 5 },
      ],
    },
    {
      id: "patriarch-exodus",
      year: -1250,
      nodes: [
        { num: 14, colStart: 3 },
        { num: 15, colStart: 5 },
      ],
    },
  ],
  ISRAELITE_KINGS: [
    { id: "israel-dhulkifl", year: -1450, nodes: [{ num: 16, colStart: 3 }] },
    { id: "israel-dawud", year: -1005, nodes: [{ num: 17, colStart: 3 }] },
    {
      id: "israel-sulayman-ilyas",
      year: -920,
      nodes: [
        { num: 18, colStart: 3 },
        { num: 19, colStart: 5 },
      ],
    },
    {
      id: "israel-yunus-alyasa",
      year: -775,
      nodes: [
        { num: 21, colStart: 3 },
        { num: 20, colStart: 5 },
      ],
    },
    { id: "israel-zakariya", year: -50, nodes: [{ num: 22, colStart: 5 }] },
  ],
  FINAL_ERA: [
    {
      id: "final-messiah",
      year: 15,
      nodes: [
        { num: 24, colStart: 3 },
        { num: 23, colStart: 5 },
      ],
    },
    { id: "final-muhammad", year: 601, nodes: [{ num: 25, colStart: 1 }] },
  ],
};

export function getDirectParentProphets(num: number, allProphets: readonly Prophet[]): Prophet[] {
  const byNum = new Map(allProphets.map((prophet) => [prophet.num, prophet]));
  return PROPHET_RELATIONS
    .filter((relation) => relation.kind === "parent-child" && relation.to === num)
    .map((relation) => byNum.get(relation.from))
    .filter((item): item is Prophet => Boolean(item));
}

export function getDirectChildProphets(num: number, allProphets: readonly Prophet[]): Prophet[] {
  const byNum = new Map(allProphets.map((prophet) => [prophet.num, prophet]));
  return PROPHET_RELATIONS
    .filter((relation) => relation.kind === "parent-child" && relation.from === num)
    .map((relation) => byNum.get(relation.to))
    .filter((item): item is Prophet => Boolean(item));
}
