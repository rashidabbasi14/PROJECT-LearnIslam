export type EvidenceStatus =
  | "quranic"
  | "islamic-tradition"
  | "biblical-tradition"
  | "later-tradition"
  | "uncertain"
  | "unnamed"
  | "unspecified";

export type PersonNote = {
  id: string;
  personId: string;
  text: string;
  evidenceStatus: EvidenceStatus;
  sourceIds: readonly string[];
};

export type FamilyPerson = {
  id: string;
  name: string;
  aliases: readonly string[];
  isProphet: false;
  evidenceStatus: EvidenceStatus;
};

export type FamilyRelationship = {
  id: string;
  fromId: string;
  toId: string;
  kind: "parent-child" | "spouse" | "adoptive-parent" | "guardian";
  role?: "father" | "mother";
  marriageStatus?: "divorced";
  evidenceStatus: EvidenceStatus;
  noteIds: readonly string[];
};

export type FamilySource = {
  id: string;
  label: string;
  kind: "quran" | "hadith" | "biblical" | "islamic-tradition" | "later-tradition";
  surah?: number;
  ayah?: number;
  ayahEnd?: number;
};
