export const eras = [
  { value: "PREHISTORY", label: "Pre-history" },
  { value: "ANCIENT_ARABIA", label: "Early Arabia · c. 2500–1900 BCE" },
  { value: "PATRIARCHAL", label: "Patriarchs · c. 2000–1200 BCE" },
  { value: "ISRAELITE_KINGS", label: "Israelite & later · c. 1500–1 BCE" },
  { value: "FINAL_ERA", label: "Final era · 1 BCE–632 CE" },
] as const;

export const scriptures = [
  { value: "HAS_SCRIPTURE", label: "Scrolls or revealed books" },
  { value: "SUHUF", label: "Scrolls · Suhuf" },
  { value: "TAWRAT", label: "Tawrat · Torah" },
  { value: "ZABUR", label: "Zabur · Psalms" },
  { value: "INJIL", label: "Injil · Gospel" },
  { value: "QURAN", label: "Quran" },
  { value: "NONE", label: "None / followed prior law" },
] as const;

export const sourceTraditions = [
  { value: "QURAN", label: "Quran", className: "quran" },
  { value: "HADITH_TAFSIR", label: "Hadith · Tafsir · Sirah", className: "hadith" },
  { value: "TORAH", label: "Torah", className: "torah" },
  { value: "HEBREW_BIBLE", label: "Hebrew Bible", className: "torah" },
  { value: "NEW_TESTAMENT", label: "New Testament", className: "gospel" },
  { value: "EXTRA_BIBLICAL", label: "Historical texts", className: "history" },
] as const;
