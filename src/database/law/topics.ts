export const topics = [
  { id: "faith", label: "Faith & character", keywords: "belief worship tawhid repentance intentions virtues taqwa" },
  { id: "worship", label: "Worship & purification", keywords: "salah salat namaz prayer wudu ghusl tayammum mosque friday jummah" },
  { id: "fasting", label: "Fasting & pilgrimage", keywords: "ramadan roza hajj umrah ihram eid" },
  { id: "family", label: "Parents & relatives", keywords: "family mother father siblings kinship elders" },
  { id: "marriage", label: "Marriage & spouses", keywords: "family nikah spouse spouses spouce husband wife wives couple divorce talaq mahr" },
  { id: "children", label: "Children & orphans", keywords: "family child parenting baby kids guardians adoption" },
  { id: "neighbors", label: "Neighbours & community", keywords: "neighbors neighbour neighbor guests hospitality friendship community" },
  { id: "speech", label: "Speech & privacy", keywords: "manners honesty lies gossip backbiting social media slander homes" },
  { id: "food", label: "Food, dress & daily manners", keywords: "halal haram diet drink alcohol modesty hijab clothing hygiene animals" },
  { id: "charity", label: "Charity & care", keywords: "zakat zakah sadaqah donation volunteering poverty generosity" },
  { id: "trade", label: "Trade, work & money", keywords: "business commerce finance jobs salary wages debts loans interest riba gambling contracts" },
  { id: "inheritance", label: "Inheritance & wills", keywords: "family estate deceased death heirs bequest shares wasiyyah succession" },
  { id: "justice", label: "Justice & public responsibility", keywords: "testimony courts disputes rights crime evidence punishment justice leadership" },
  { id: "peace", label: "Peace, treaties & coexistence", keywords: "disputes conflict reconciliation agreements asylum interfaith religion non muslim war" },
] as const;

export type TopicId = (typeof topics)[number]["id"];
type Guidance = { title: string; summary: string; keywords?: string };

export type QuranGuidance = Guidance & { verses: readonly [string, ...string[]] };
export type FurtherGuidance = Guidance & {
  source: "hadith" | "tafsir";
  reference: string;
  url: string;
};
