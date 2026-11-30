// Dates are approximate where the early historical sources do not agree.
export type StudyEntry = { title: string; label: string; body: string; source?: { label: string; url: string } };

const biography = { label: "Historical overview · Encyclopaedia Britannica", url: "https://www.britannica.com/biography/Muhammad" };
const revelation = { label: "Hadith · Sahih al-Bukhari 3", url: "https://sunnah.com/bukhari:3" };

export const timeline: StudyEntry[] = [
  { label: "c. 570 CE · Mecca", title: "Birth and early life", body: "Muhammad was born among the Quraysh in Mecca. His father Abdullah died before his birth, and his mother Aminah died during his childhood. His grandfather and then his uncle Abu Talib cared for him.", source: biography },
  { label: "Before prophethood · Mecca", title: "Work and family", body: "He worked in trade and married Khadijah bint Khuwaylid. Together they raised a family; Khadijah remained a source of support throughout the early years of his mission.", source: biography },
  { label: "c. 610 CE · Hira", title: "The first revelation", body: "During a retreat in the cave of Hira, the angel brought the first revelation. Shaken by the experience, Muhammad returned to Khadijah, who comforted him. Read Quran 96:1–5 alongside the hadith account.", source: revelation },
  { label: "c. 610–622 CE · Mecca", title: "A message and a community", body: "He called people to worship one God, care for those in need, and prepare for accountability. Early believers faced opposition and persecution; some sought safety in Abyssinia. Quran 16:90 expresses a related call to justice and kindness.", source: biography },
  { label: "Before the migration", title: "Loss and the Night Journey", body: "Khadijah and Abu Talib died during the Meccan period. The Quran describes the Night Journey in Quran 17:1; accounts of the ascension are preserved in hadith. The precise dating of these events is discussed in the sources.", source: biography },
  { label: "622 CE · Mecca to Medina", title: "The Hijrah", body: "Muhammad and the early Muslims migrated to Medina. Abu Bakr accompanied him on the journey; Quran 9:40 refers to the two in the cave. The migration became the starting point of the Islamic calendar.", source: biography },
  { label: "624–627 CE · Medina", title: "A community under pressure", body: "The community built a shared life in Medina while facing armed conflict with Mecca. Badr, Uhud, and the Trench were major episodes. Quran 3:123–125 and Quran 3:152 discuss Badr and Uhud respectively.", source: biography },
  { label: "628 CE · Hudaybiyyah", title: "A treaty and a turning point", body: "An agreement at Hudaybiyyah established a truce with the Meccans and opened a new phase in relations. Quran 48:1–4 describes a clear victory and reassurance for the believers.", source: biography },
  { label: "630 CE · Mecca", title: "Return to Mecca", body: "Muhammad entered Mecca and the sanctuary was cleared of idols. The return marked a decisive change in Arabia and was followed by further delegations and agreements.", source: biography },
  { label: "632 CE · Mecca and Medina", title: "Farewell pilgrimage and passing", body: "In his final year, he performed the pilgrimage and addressed the community. He died in Medina in 632 CE. Muslims continue to study the Quran and his example through the traditions preserved by those who knew him.", source: biography },
];

export const qualities: StudyEntry[] = [
  { label: "Character", title: "Mercy", body: "The Quran presents his mission as a mercy to the worlds in Quran 21:107. Study this alongside the way he taught and cared for people in the hadith literature." },
  { label: "Character", title: "Gentleness", body: "Quran 3:159 speaks of gentleness, forgiveness, and consultation with the community. These qualities are presented together in a moment of difficulty." },
  { label: "Character", title: "Patience and trust", body: "The Meccan years involved rejection, loss, and hardship. Quran 93:3–5 offers reassurance, while Quran 9:40 recalls trust in God during the migration." },
  { label: "Character", title: "Service and generosity", body: "In the account of the first revelation, Khadijah recalls his care for relatives, those in need, guests, and people facing hardship. Her words provide a window into his conduct before the public mission.", source: revelation },
  { label: "Character", title: "Exemplary conduct", body: "Quran 68:4 praises his character, and Quran 33:21 presents the Messenger as an example for those who hope in God and the Last Day." },
  { label: "Character", title: "Consultation and justice", body: "The Quran calls the community to consultation in Quran 42:38 and to uphold justice in Quran 4:135. These principles offer a way to reflect on leadership and responsibility." },
];

export const people: StudyEntry[] = [
  { label: "Family · wife and companion", title: "Khadijah bint Khuwaylid", body: "His first wife and an early believer, Khadijah supported him at the beginning of revelation. The account in Sahih al-Bukhari describes her reassurance and her introduction of Muhammad to Waraqah.", source: revelation },
  { label: "Family · daughter", title: "Fatimah", body: "A daughter of Muhammad and Khadijah, Fatimah was part of his household and married Ali ibn Abi Talib. Her descendants through Hasan and Husayn hold an important place in Muslim history.", source: biography },
  { label: "Family · wife and companion", title: "Aishah bint Abi Bakr", body: "Aishah narrated many reports about the Prophet's life and teaching. Her account of the beginning of revelation is preserved in Sahih al-Bukhari 3.", source: revelation },
  { label: "Companion · migration", title: "Abu Bakr al-Siddiq", body: "An early believer and close companion, Abu Bakr accompanied Muhammad on the migration to Medina. Quran 9:40 refers to their time in the cave. He became the first caliph after the Prophet's death.", source: biography },
  { label: "Family · cousin and companion", title: "Ali ibn Abi Talib", body: "Muhammad's cousin and son-in-law Ali was among the early Muslims. He later became the fourth caliph; his place in leadership and religious authority is understood differently across Muslim traditions.", source: biography },
  { label: "Companion · community", title: "Bilal ibn Rabah", body: "Bilal was an early Muslim who endured persecution in Mecca. He is remembered for calling the community to prayer and for his steadfastness.", source: { label: "Biography · Encyclopaedia Britannica", url: "https://www.britannica.com/biography/Bilal-ibn-Rabah" } },
  { label: "Companion · teacher", title: "Umm Salamah", body: "A wife of the Prophet and a companion, Umm Salamah is remembered as a narrator of hadith and for her counsel during important moments in the community's life.", source: biography },
  { label: "Companion · service", title: "Anas ibn Malik", body: "Anas served the Prophet in Medina and later transmitted reports about his daily life and conduct. His narrations are a significant source for learning about the Prophet's character.", source: { label: "Hadith · Sahih Muslim 2309a", url: "https://sunnah.com/muslim:2309a" } },
];

export const teachings: StudyEntry[] = [
  { label: "Faith", title: "Worship one God", body: "The central call of the Quran is to worship God alone. Quran 112:1–4 expresses divine oneness in a short passage." },
  { label: "Practice", title: "Prayer and remembrance", body: "The Quran connects prayer with remembrance of God in Quran 20:14. Prayer became a central practice in the life of the Muslim community." },
  { label: "Community", title: "Care for others", body: "Quran 2:177 connects faith and worship with giving to relatives, orphans, people in need, and travelers. It also speaks of patience and keeping commitments." },
  { label: "Ethics", title: "Justice and dignity", body: "Quran 49:13 speaks of human diversity and honor through righteousness. Quran 4:135 calls believers to stand firmly for justice, even when doing so is difficult." },
  { label: "Relationships", title: "Mercy and reconciliation", body: "Quran 49:10 encourages reconciliation between believers. Quran 41:34 calls for responding to wrong with what is better." },
  { label: "Learning", title: "Knowledge and reflection", body: "The opening revelation begins with a call to read in Quran 96:1–5. Quran 39:9 invites reflection on the difference between those who know and those who do not." },
];
