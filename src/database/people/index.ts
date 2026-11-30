import prophet1 from "./01-adam.json";
import prophet2 from "./02-idris.json";
import prophet3 from "./03-nuh.json";
import prophet4 from "./04-hud.json";
import prophet5 from "./05-salih.json";
import prophet6 from "./06-ibrahim.json";
import prophet7 from "./07-lut.json";
import prophet8 from "./08-ismail.json";
import prophet9 from "./09-ishaq.json";
import prophet10 from "./10-yaqub.json";
import prophet11 from "./11-yusuf.json";
import prophet12 from "./12-ayyub.json";
import prophet13 from "./13-shu-ayb.json";
import prophet14 from "./14-musa.json";
import prophet15 from "./15-harun.json";
import prophet16 from "./16-dhul-kifl.json";
import prophet17 from "./17-dawud.json";
import prophet18 from "./18-sulayman.json";
import prophet19 from "./19-ilyas.json";
import prophet20 from "./20-al-yasa.json";
import prophet21 from "./21-yunus.json";
import prophet22 from "./22-zakariya.json";
import prophet23 from "./23-yahya.json";
import prophet24 from "./24-isa.json";
import prophet25 from "./25-muhammad.json";
import { familyMembers, familyNotes, familyRelationships, familySources } from "./family";

const prophetRecords = [
  prophet1, prophet2, prophet3, prophet4, prophet5,
  prophet6, prophet7, prophet8, prophet9, prophet10,
  prophet11, prophet12, prophet13, prophet14, prophet15,
  prophet16, prophet17, prophet18, prophet19, prophet20,
  prophet21, prophet22, prophet23, prophet24, prophet25,
] as const;

const prophetIdsByNum: Record<number, string> = {
  1: "adam", 2: "idris", 3: "nuh", 4: "hud", 5: "salih",
  6: "ibrahim", 7: "lut", 8: "ismail", 9: "ishaq", 10: "yaqub",
  11: "yusuf", 12: "ayyub", 13: "shuayb", 14: "musa", 15: "harun",
  16: "dhul-kifl", 17: "dawud", 18: "sulayman", 19: "ilyas", 20: "al-yasa",
  21: "yunus", 22: "zakariya", 23: "yahya", 24: "isa", 25: "muhammad",
};

export const prophets = prophetRecords.map((record) => ({
  ...record,
  id: prophetIdsByNum[record.num],
  isProphet: true as const,
}));

export const people = [...prophets, ...familyMembers] as const;
export const peopleById = new Map(people.map((person) => [person.id, person]));
export { familyMembers, familyNotes, familyRelationships, familySources };

export function getDirectFamily(personId: string) {
  const parents = familyRelationships.filter((relation) => relation.kind === "parent-child" && relation.toId === personId).map((relation) => relation.fromId);
  const spouses = familyRelationships
    .filter((relation) => relation.kind === "spouse" && (relation.fromId === personId || relation.toId === personId))
    .map((relation) => relation.fromId === personId ? relation.toId : relation.fromId);
  const children = familyRelationships.filter((relation) => relation.kind === "parent-child" && relation.fromId === personId).map((relation) => relation.toId);

  const resolve = (ids: readonly string[]) => Array.from(new Set(ids))
    .map((id) => peopleById.get(id))
    .filter((person): person is Person => person !== undefined);

  return { parents: resolve(parents), spouses: resolve(spouses), children: resolve(children) };
}

function requireUniqueIds(label: string, ids: readonly string[]) {
  const uniqueIds = new Set(ids);
  if (uniqueIds.size !== ids.length) throw new Error(`Duplicate ${label} id found in the People database.`);
}

requireUniqueIds("person", people.map((person) => person.id));
requireUniqueIds("family relationship", familyRelationships.map((relation) => relation.id));
requireUniqueIds("family note", familyNotes.map((item) => item.id));
requireUniqueIds("family source", familySources.map((source) => source.id));

const relationshipKeys = familyRelationships.map((relation) => relation.kind === "spouse"
  ? `${relation.kind}:${[relation.fromId, relation.toId].sort().join("<>")}`
  : `${relation.kind}:${relation.fromId}->${relation.toId}`);
requireUniqueIds("family relationship pair", relationshipKeys);

const personIds = new Set(people.map((person) => person.id));
const noteIds = new Set(familyNotes.map((item) => item.id));
const sourceIds = new Set(familySources.map((source) => source.id));
for (const relation of familyRelationships) {
  if (!personIds.has(relation.fromId) || !personIds.has(relation.toId)) {
    throw new Error(`Family relationship ${relation.id} points to an unknown person id.`);
  }
  if (relation.marriageStatus && relation.kind !== "spouse") {
    throw new Error(`Family relationship ${relation.id} has a marriage status on a non-spouse relationship.`);
  }
  for (const noteId of relation.noteIds) {
    if (!noteIds.has(noteId)) throw new Error(`Family relationship ${relation.id} points to an unknown note id.`);
  }
}
for (const item of familyNotes) {
  if (!personIds.has(item.personId)) throw new Error(`Family note ${item.id} points to an unknown person id.`);
  for (const sourceId of item.sourceIds) {
    if (!sourceIds.has(sourceId)) throw new Error(`Family note ${item.id} points to an unknown source id.`);
  }
}

export type Person = (typeof people)[number];
export type Prophet = (typeof prophets)[number];
