export const dailyPrayers = [
  { name: "Fajr", arabic: "الفجر", period: "Dawn", window: "True dawn until sunrise.", fard: 2, before: "2 emphasized Sunnah", after: "—", voice: "Both rak‘ahs aloud", icon: "sun" },
  { name: "Dhuhr", arabic: "الظهر", period: "Midday", window: "After the sun passes its highest point until Asr begins.", fard: 4, before: "4 emphasized Sunnah", after: "2 emphasized Sunnah", voice: "Quiet recitation", icon: "sun" },
  { name: "Asr", arabic: "العصر", period: "Afternoon", window: "Afternoon until sunset. Pray before the sun becomes yellow; the start differs by legal school.", fard: 4, before: "4 recommended", after: "—", voice: "Quiet recitation", icon: "sun" },
  { name: "Maghrib", arabic: "المغرب", period: "Sunset", window: "Sunset until the evening twilight disappears.", fard: 3, before: "2 optional", after: "2 emphasized Sunnah", voice: "First 2 rak‘ahs aloud", icon: "moon" },
  { name: "Isha", arabic: "العشاء", period: "Night", window: "After twilight disappears. Aim to pray before the midpoint between sunset and dawn; end-time rulings differ.", fard: 4, before: "2 optional", after: "2 emphasized Sunnah", voice: "First 2 rak‘ahs aloud", icon: "moon" },
] as const;

export const dailyPrayerSequences: Record<string, { units: string; name: string; status: string; kind: "fard" | "sunnah" | "nafl" | "witr" }[]> = {
  Fajr: [
    { units: "2", name: "Sunnah", status: "Emphasized", kind: "sunnah" },
    { units: "2", name: "Fard", status: "Obligatory", kind: "fard" },
  ],
  Dhuhr: [
    { units: "4", name: "Sunnah", status: "Emphasized", kind: "sunnah" },
    { units: "4", name: "Fard", status: "Obligatory", kind: "fard" },
    { units: "2", name: "Sunnah", status: "Emphasized", kind: "sunnah" },
    { units: "2", name: "Nafl", status: "Optional", kind: "nafl" },
  ],
  Asr: [
    { units: "4", name: "Sunnah", status: "Non-emphasized", kind: "sunnah" },
    { units: "4", name: "Fard", status: "Obligatory", kind: "fard" },
  ],
  Maghrib: [
    { units: "3", name: "Fard", status: "Obligatory", kind: "fard" },
    { units: "2", name: "Sunnah", status: "Emphasized", kind: "sunnah" },
    { units: "2", name: "Nafl", status: "Optional", kind: "nafl" },
  ],
  Isha: [
    { units: "4", name: "Sunnah", status: "Non-emphasized", kind: "sunnah" },
    { units: "4", name: "Fard", status: "Obligatory", kind: "fard" },
    { units: "2", name: "Sunnah", status: "Emphasized", kind: "sunnah" },
    { units: "2", name: "Nafl", status: "Optional", kind: "nafl" },
    { units: "3", name: "Witr", status: "Wajib in Hanafi", kind: "witr" },
    { units: "2", name: "Nafl", status: "Optional", kind: "nafl" },
  ],
};

export const additionalPrayers = [
  { name: "Witr", arabic: "الوتر", status: "Wajib in Hanafi practice; emphasized Sunnah in other Sunni schools", units: "3 in Hanafi practice; other schools allow 1 or other odd totals", time: "After Isha and before Fajr", note: "Usually the last prayer of the night. Qunut and the way the rak‘ahs are joined differ by school.", source: "https://sunnah.com/bukhari:990", sourceLabel: "Bukhari 990" },
  { name: "Duha / Ishraq", arabic: "الضحى", status: "Voluntary", units: "2 or more", time: "After the sun has risen well above the horizon until before solar noon", note: "Ishraq is commonly used for Duha prayed early in its time. Avoid the sunrise and solar-noon prohibited periods.", source: "https://sunnah.com/muslim:720", sourceLabel: "Muslim 720" },
  { name: "Tahajjud / Qiyam", arabic: "قيام الليل", status: "Voluntary night prayer", units: "2 at a time; no single compulsory total", time: "After Isha until Fajr; the last third of the night is especially encouraged", note: "Tahajjud commonly refers to night prayer after sleeping. If you already prayed Witr, do not repeat it that night.", source: "https://sunnah.com/bukhari:990", sourceLabel: "Bukhari 990" },
  { name: "Tarawih", arabic: "التراويح", status: "Sunnah in Ramadan", units: "2 at a time; totals vary, commonly 8 or 20, excluding Witr", time: "After Isha during Ramadan", note: "Follow your mosque’s congregation. This is Ramadan night prayer, in addition to the five daily prayers.", source: "https://sunnah.com/bukhari:2009", sourceLabel: "Bukhari 2009" },
  { name: "Tahiyyat al-Masjid", arabic: "تحية المسجد", status: "Recommended", units: "2", time: "On entering the mosque, before sitting", note: "If the obligatory congregation has started, join it. Application during restricted prayer times differs by school.", source: "https://sunnah.com/bukhari:444", sourceLabel: "Bukhari 444" },
  { name: "After wudu", arabic: "صلاة الوضوء", status: "Recommended", units: "2", time: "After making wudu, at a permissible prayer time", note: "Pray attentively after purification. These are additional rak‘ahs, not a sixth daily obligation.", source: "https://sunnah.com/bukhari:159", sourceLabel: "Bukhari 159" },
  { name: "Istikharah", arabic: "الاستخارة", status: "Recommended", units: "2 non-obligatory rak‘ahs", time: "When seeking Allah’s guidance about a permissible decision", note: "Follow with the supplication of Istikharah. A dream is not required; use sound judgment and seek advice.", source: "https://sunnah.com/bukhari:1166", sourceLabel: "Bukhari 1166" },
] as const;

export type Recitation = { id: string; title: string; arabic: string; transliteration: string; meaning: string; note?: string; source: string; sourceLabel: string };

export const recitations: Record<string, Recitation> = {
  takbir: {
    id: "takbir", title: "Opening takbir", arabic: "اللَّهُ أَكْبَرُ", transliteration: "Allahu akbar.", meaning: "Allah is greater than all.",
    source: "https://sunnah.com/muslim:498", sourceLabel: "Muslim 498",
  },
  opening: {
    id: "opening", title: "An opening supplication", arabic: "سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، وَتَبَارَكَ اسْمُكَ، وَتَعَالَى جَدُّكَ، وَلَا إِلَهَ غَيْرُكَ",
    transliteration: "Subhanakallahumma wa bi-hamdika, wa tabarakasmuka, wa ta‘ala jadduka, wa la ilaha ghayruk.",
    meaning: "Glory and praise belong to You, O Allah. Blessed is Your name, exalted is Your majesty, and there is no god besides You.",
    note: "A customary opening, recited once after the first takbir. Other transmitted openings are also used.", source: "https://sunnah.com/muslim:399c", sourceLabel: "Muslim 399c",
  },
  refuge: {
    id: "refuge", title: "Seeking refuge before reciting", arabic: "أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ", transliteration: "A‘udhu billahi minash-shaytanir-rajim.",
    meaning: "I seek Allah’s protection from Satan, the outcast.", source: "https://quran.com/16/98", sourceLabel: "Quran 16:98",
  },
  amin: { id: "amin", title: "After Al-Fatihah", arabic: "آمِينَ", transliteration: "Amin.", meaning: "O Allah, answer our prayer.", note: "Said after Al-Fatihah; it is not a verse of the surah.", source: "https://sunnah.com/bukhari:780", sourceLabel: "Bukhari 780" },
  ruku: {
    id: "ruku", title: "While bowing", arabic: "سُبْحَانَ رَبِّيَ الْعَظِيمِ", transliteration: "Subhana rabbiyal-‘azim.",
    meaning: "Glory belongs to my Lord, the Magnificent.", note: "Commonly repeated three times, with calmness. Three is not a universal condition for validity.", source: "https://sunnah.com/muslim:772", sourceLabel: "Muslim 772",
  },
  rising: {
    id: "rising", title: "When rising from bowing", arabic: "سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ", transliteration: "Sami‘allahu liman hamidah.",
    meaning: "Allah hears the one who praises Him.", note: "Said by the imam and a person praying alone. A follower’s wording differs by school; all say the praise below.", source: "https://sunnah.com/bukhari:795", sourceLabel: "Bukhari 795",
  },
  praise: {
    id: "praise", title: "Standing upright after bowing", arabic: "رَبَّنَا وَلَكَ الْحَمْدُ", transliteration: "Rabbana wa lakal-hamd.", meaning: "Our Lord, to You belongs all praise.",
    source: "https://sunnah.com/bukhari:795", sourceLabel: "Bukhari 795",
  },
  sujud: {
    id: "sujud", title: "During each prostration", arabic: "سُبْحَانَ رَبِّيَ الْأَعْلَى", transliteration: "Subhana rabbiyal-a‘la.",
    meaning: "Glory belongs to my Lord, the Most High.", note: "Commonly repeated three times. Recite this praise in each of the two prostrations.", source: "https://sunnah.com/muslim:772", sourceLabel: "Muslim 772",
  },
  sitting: {
    id: "sitting", title: "Between the two prostrations", arabic: "رَبِّ اغْفِرْ لِي، رَبِّ اغْفِرْ لِي", transliteration: "Rabbighfir li, Rabbighfir li.", meaning: "My Lord, forgive me. My Lord, forgive me.",
    source: "https://sunnah.com/ibnmajah:897", sourceLabel: "Ibn Majah 897",
  },
  tashahhud: {
    id: "tashahhud", title: "Tashahhud", arabic: "التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ",
    transliteration: "At-tahiyyatu lillahi was-salawatu wat-tayyibat. As-salamu ‘alayka ayyuhan-nabiyyu wa rahmatullahi wa barakatuh. As-salamu ‘alayna wa ‘ala ‘ibadillahis-salihin. Ashhadu an la ilaha illallah, wa ashhadu anna Muhammadan ‘abduhu wa rasuluh.",
    meaning: "All honors, prayers, and good things belong to Allah. Peace be upon you, O Prophet, with Allah’s mercy and blessings. Peace be upon us and Allah’s righteous servants. I testify that there is no god but Allah, and that Muhammad is His servant and messenger.",
    note: "The wording taught to Ibn Mas‘ud. Other authentic forms of tashahhud are also used.", source: "https://sunnah.com/bukhari:831", sourceLabel: "Bukhari 831",
  },
  salawat: {
    id: "salawat", title: "Salawat / Durood Ibrahim", arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ. اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ",
    transliteration: "Allahumma salli ‘ala Muhammadin wa ‘ala ali Muhammad, kama sallayta ‘ala Ibrahima wa ‘ala ali Ibrahim, innaka hamidun majid. Allahumma barik ‘ala Muhammadin wa ‘ala ali Muhammad, kama barakta ‘ala Ibrahima wa ‘ala ali Ibrahim, innaka hamidun majid.",
    meaning: "O Allah, honor Muhammad and the family of Muhammad as You honored Ibrahim and the family of Ibrahim. You are worthy of all praise, full of glory. O Allah, bless Muhammad and the family of Muhammad as You blessed Ibrahim and the family of Ibrahim. You are worthy of all praise, full of glory.",
    source: "https://sunnah.com/bukhari:3370", sourceLabel: "Bukhari 3370",
  },
  dua: {
    id: "dua", title: "A supplication before the salam", arabic: "اللَّهُمَّ إِنِّي ظَلَمْتُ نَفْسِي ظُلْمًا كَثِيرًا، وَلَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ، فَاغْفِرْ لِي مَغْفِرَةً مِنْ عِنْدِكَ، وَارْحَمْنِي، إِنَّكَ أَنْتَ الْغَفُورُ الرَّحِيمُ",
    transliteration: "Allahumma inni zalamtu nafsi zulman kathira, wa la yaghfirudh-dhunuba illa anta, faghfir li maghfiratan min ‘indika warhamni, innaka antal-ghafurur-rahim.",
    meaning: "O Allah, I have greatly wronged myself, and only You forgive sins. Grant me forgiveness from You and have mercy on me. You are the All-Forgiving, the Merciful.",
    note: "One transmitted supplication; this particular wording is not compulsory.", source: "https://sunnah.com/bukhari:834", sourceLabel: "Bukhari 834",
  },
  qunutHanafi: {
    id: "qunutHanafi", title: "Dua Qunoot · Common Hanafi wording",
    arabic: "اللَّهُمَّ إِنَّا نَسْتَعِينُكَ وَنَسْتَغْفِرُكَ وَنُؤْمِنُ بِكَ وَنَتَوَكَّلُ عَلَيْكَ وَنُثْنِي عَلَيْكَ الْخَيْرَ وَنَشْكُرُكَ وَلَا نَكْفُرُكَ وَنَخْلَعُ وَنَتْرُكُ مَنْ يَفْجُرُكَ. اللَّهُمَّ إِيَّاكَ نَعْبُدُ وَلَكَ نُصَلِّي وَنَسْجُدُ وَإِلَيْكَ نَسْعَى وَنَحْفِدُ وَنَرْجُو رَحْمَتَكَ وَنَخْشَى عَذَابَكَ إِنَّ عَذَابَكَ بِالْكُفَّارِ مُلْحِقٌ",
    transliteration: "Allahumma inna nasta‘inuka wa nastaghfiruka wa nu’minu bika wa natawakkalu ‘alayka wa nuthni ‘alaykal-khayra wa nashkuruka wa la nakfuruka wa nakhla‘u wa natruku man yafjuruk. Allahumma iyyaka na‘budu wa laka nusalli wa nasjudu wa ilayka nas‘a wa nahfidu wa narju rahmataka wa nakhsha ‘adhabaka inna ‘adhabaka bil-kuffari mulhiq.",
    meaning: "O Allah, we seek Your help and forgiveness, believe in You and trust in You. We praise You for all good, thank You and are not ungrateful to You. We turn away from and leave those who disobey You. O Allah, You alone we worship; to You we pray and prostrate. We strive and hasten toward You, hoping for Your mercy and fearing Your punishment. Surely Your punishment overtakes the disbelievers.",
    note: "A commonly taught Hanafi wording. Other supplications may be used for qunut; this exact wording is not the only valid form.", source: "https://islamqa.org/hanafi/hadithanswers/120003/", sourceLabel: "Hanafi Qunut sources",
  },
  qunutHasan: {
    id: "qunutHasan", title: "Another Qunoot taught for Witr",
    arabic: "اللَّهُمَّ اهْدِنِي فِيمَنْ هَدَيْتَ، وَعَافِنِي فِيمَنْ عَافَيْتَ، وَتَوَلَّنِي فِيمَنْ تَوَلَّيْتَ، وَبَارِكْ لِي فِيمَا أَعْطَيْتَ، وَقِنِي شَرَّ مَا قَضَيْتَ، فَإِنَّكَ تَقْضِي وَلَا يُقْضَى عَلَيْكَ، وَإِنَّهُ لَا يَذِلُّ مَنْ وَالَيْتَ، تَبَارَكْتَ رَبَّنَا وَتَعَالَيْتَ",
    transliteration: "Allahumma ihdini fiman hadayt, wa ‘afini fiman ‘afayt, wa tawallani fiman tawallayt, wa barik li fima a‘tayt, wa qini sharra ma qadayt, fa innaka taqdi wa la yuqda ‘alayk, wa innahu la yadhillu man walayt, tabarakta rabbana wa ta‘alayt.",
    meaning: "O Allah, guide me among those You have guided, grant me well-being among those You have granted well-being, and take me into Your care among those You have taken into Your care. Bless me in what You have given and protect me from the evil of what You have decreed. You decree, and none decrees over You. The one You befriend is not brought low. Blessed and exalted are You, our Lord.",
    note: "A supplication taught to Al-Hasan for Witr. Schools differ on the timing and use of qunut.", source: "https://sunnah.com/tirmidhi:464", sourceLabel: "Tirmidhi 464",
  },
  salam: {
    id: "salam", title: "Closing salam", arabic: "السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ", transliteration: "As-salamu ‘alaykum wa rahmatullah.", meaning: "Peace be upon you, and Allah’s mercy.",
    note: "Say this while turning the head to the right, then repeat it while turning to the left.", source: "https://sunnah.com/abudawud:996", sourceLabel: "Abu Dawud 996",
  },
};

export type PrayerPosture = "takbir" | "standing" | "bowing" | "upright" | "prostration" | "sitting" | "salam";
export type PrayerStep = { id: string; title: string; posture: PrayerPosture; guidance: string; recitations: string[]; tip?: string };

export const prayerSteps: PrayerStep[] = [
  { id: "begin", title: "Make your intention and begin", posture: "takbir", guidance: "Face the Qiblah and intend in your heart which prayer you are offering for Allah. A spoken intention is not required. Stand if able, raise your hands, and begin with the opening takbir.", recitations: ["takbir"], tip: "Hand height, placement, and later hand-raising differ among schools. Follow the method you learn from your teacher." },
  { id: "recite", title: "Stand and recite", posture: "standing", guidance: "Place your hands as taught in your school. A customary opening supplication may be said, followed by seeking refuge. Recite Al-Fatihah, including the basmalah according to your school, then say Amin. In the first two rak‘ahs, add a surah or passage you know.", recitations: [], tip: "Al-Fatihah is the central recitation. No particular second surah is fixed for every prayer. Rules for reciting behind an imam differ by school." },
  { id: "bow", title: "Bow in ruku", posture: "bowing", guidance: "Say Allahu akbar as you bow. Place your hands on your knees, keep the back level as comfortably as you can, and let your head follow the line of your back. Pause calmly and recite the praise.", recitations: ["ruku"] },
  { id: "rise", title: "Return to standing", posture: "upright", guidance: "Rise from bowing with the words below, as appropriate for an imam, follower, or person praying alone. Stand fully upright and pause before going down to prostration.", recitations: ["rising", "praise"] },
  { id: "prostrate", title: "Make the first prostration", posture: "prostration", guidance: "Say Allahu akbar and lower into sujud. Rest the forehead and nose, both palms, both knees, and the toes of both feet on the ground, as you are able. Keep your forearms lifted from the ground and recite the praise calmly.", recitations: ["sujud"] },
  { id: "sit", title: "Sit between the prostrations", posture: "sitting", guidance: "Say Allahu akbar and sit upright. Place your hands on your thighs, pause with calmness, and ask Allah for forgiveness.", recitations: ["sitting"] },
  { id: "prostrate-again", title: "Make the second prostration", posture: "prostration", guidance: "Say Allahu akbar and prostrate a second time, reciting the same praise as in the first prostration. These two prostrations complete one rak‘ah.", recitations: ["sujud"] },
  { id: "repeat", title: "Rise for the next rak‘ah", posture: "standing", guidance: "Say Allahu akbar and stand for the second rak‘ah. Repeat Al-Fatihah, another Quran passage, bowing, standing upright, and both prostrations with the sitting between them. Do not repeat the opening takbir or the opening supplication.", recitations: [], tip: "This example teaches a two-rak‘ah prayer. The section below explains how to continue for Maghrib and four-rak‘ah prayers." },
  { id: "testify", title: "Sit and recite the tashahhud", posture: "sitting", guidance: "After the second rak‘ah’s two prostrations, say Allahu akbar and remain seated. Recite the tashahhud. The way the index finger is used during this testimony differs among schools.", recitations: ["tashahhud"] },
  { id: "blessings", title: "Send blessings and make dua", posture: "sitting", guidance: "In the final sitting, recite the blessings upon the Prophet, then make a transmitted supplication before ending the prayer. The following is one common form of each.", recitations: ["salawat", "dua"] },
  { id: "finish", title: "End with the salam", posture: "salam", guidance: "To complete this two-rak‘ah prayer, turn your head to the right and say the salam. Then turn to the left and repeat it. Keep the body facing the Qiblah.", recitations: ["salam"] },
];
