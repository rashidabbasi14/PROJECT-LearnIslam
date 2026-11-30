import { useEffect, useRef, useState } from "react";
import { prayerSteps, recitations, type Recitation } from "@/database/prayer";
import type { PrayerPassage } from "@/database/prayer/quran";
import QuranReferenceText, { type QuranReference } from "@/components/quran/QuranReferenceText";
import GlossaryText from "@/components/ui/GlossaryText";
import Icon from "@/components/ui/Icon";
import PrayerPosture from "./PrayerPosture";
import PrayerReferenceText from "./PrayerReferenceText";
import QuranWord from "@/components/quran/QuranWord";
import styles from "./prayer.module.css";

type OpenQuran = (reference: QuranReference) => void;
type Speech = { active: string; supported: boolean; play: (key: string, text: string, language: "ar" | "en") => void };

function SpeechButton({ speech, speechKey, text, language, label }: { speech: Speech; speechKey: string; text: string; language: "ar" | "en"; label: string }) {
  const active = speech.active === speechKey;
  return <button className={styles.speechButton} type="button" disabled={!speech.supported} aria-label={`${active ? "Stop" : "Play"} ${label}`} title={speech.supported ? `${active ? "Stop" : "Play"} ${label}` : "Speech is unavailable in this browser"} onClick={() => speech.play(speechKey, text, language)}><Icon name={active ? "stop" : "volume"} size={16} /><span>{active ? "Stop" : language === "ar" ? "Listen" : "Listen to meaning"}</span></button>;
}

function ArabicWords({ text, meaning, label, speech }: { text: string; meaning: string; label: string; speech: Speech }) {
  return <p className={styles.arabic} lang="ar" dir="rtl">{text.trim().split(/\s+/u).map((word, index) => {
    const key = `${label}:word:${index}`;
    return <QuranWord key={key} word={word} wordNumber={index + 1} verseKey={label} language="en" active={speech.active === key} translation={meaning} onPlay={() => speech.play(key, word, "ar")} />;
  })}</p>;
}

const fatihaTransliteration = [
  "Bismillahir-rahmanir-rahim.", "Al-hamdu lillahi rabbil-‘alamin.", "Ar-rahmanir-rahim.", "Maliki yawmid-din.",
  "Iyyaka na‘budu wa iyyaka nasta‘in.", "Ihdinas-siratal-mustaqim.", "Siratal-ladhina an‘amta ‘alayhim, ghayril-maghdubi ‘alayhim wa lad-dallin.",
];
const shortSurahTransliteration: Record<number, string[]> = {
  108: ["Bismillahir-rahmanir-rahim. Inna a‘taynakal-kawthar.", "Fa-salli li-rabbika wanhar.", "Inna shani’aka huwal-abtar."],
  112: ["Bismillahir-rahmanir-rahim. Qul huwallahu ahad.", "Allahus-samad.", "Lam yalid wa lam yulad.", "Wa lam yakul-lahu kufuwan ahad."],
};

function RecitationBlock({ item, transliteration, onOpenQuran, onOpenProphet, speech, instance }: { item: Recitation; transliteration: boolean; onOpenQuran: OpenQuran; onOpenProphet: (id: string) => void; speech: Speech; instance: string }) {
  return <div className={styles.recitation}>
    <div className={styles.recitationHeader}><h4>{item.title}</h4>{item.sourceLabel.startsWith("Quran")
      ? <span><QuranReferenceText language="en" onOpen={onOpenQuran}>{item.sourceLabel}</QuranReferenceText></span>
      : <a href={item.source} target="_blank" rel="noreferrer">{item.sourceLabel} ↗</a>}</div>
    <ArabicWords text={item.arabic} meaning={item.meaning} label={`${instance} ${item.title}`} speech={speech} />
    <div className={styles.speechControls}><SpeechButton speech={speech} speechKey={`${instance}:ar`} text={item.arabic} language="ar" label={`Arabic for ${item.title}`} /><SpeechButton speech={speech} speechKey={`${instance}:en`} text={item.meaning} language="en" label={`English meaning of ${item.title}`} /></div>
    {transliteration && <p className={styles.transliteration} lang="ar-Latn">{item.transliteration}</p>}
    <p className={styles.meaning}><span className={styles.smallLabel}>Meaning</span><PrayerReferenceText onOpenQuran={onOpenQuran} onOpenProphet={onOpenProphet}>{item.meaning}</PrayerReferenceText></p>
    {item.note && <p className={styles.recitationNote}><GlossaryText language="en">{item.note}</GlossaryText></p>}
  </div>;
}

function QuranPassage({ passage, transliteration, onOpenQuran, onOpenProphet, speech }: { passage: PrayerPassage; transliteration: boolean; onOpenQuran: OpenQuran; onOpenProphet: (id: string) => void; speech: Speech }) {
  const phonetics = passage.surah === 1 ? fatihaTransliteration : shortSurahTransliteration[passage.surah];
  return <div className={styles.passage}>
    <div className={styles.passageHeading}><h4>{passage.name}</h4><QuranReferenceText language="en" onOpen={onOpenQuran}>{`Quran ${passage.surah}:1–${passage.verses.length}`}</QuranReferenceText></div>
    {passage.verses.map((verse, index) => <div className={styles.verse} key={verse.id}>
      <div className={styles.verseTop}><span className={styles.verseNumber}>{verse.id}</span><ArabicWords text={verse.text} meaning={verse.translation} label={`Quran ${passage.surah}:${verse.id}`} speech={speech} /></div>
      <div className={styles.speechControls}><SpeechButton speech={speech} speechKey={`${passage.surah}:${verse.id}:ar`} text={verse.text} language="ar" label={`Arabic for Quran ${passage.surah}:${verse.id}`} /><SpeechButton speech={speech} speechKey={`${passage.surah}:${verse.id}:en`} text={verse.translation} language="en" label={`English translation of Quran ${passage.surah}:${verse.id}`} /></div>
      {transliteration && phonetics?.[index] && <p className={styles.transliteration} lang="ar-Latn">{phonetics[index]}</p>}
      <p className={styles.meaning}><PrayerReferenceText onOpenQuran={onOpenQuran} onOpenProphet={onOpenProphet}>{verse.translation}</PrayerReferenceText></p>
      {verse.footnotes && <details className={styles.footnotes}><summary>Translation notes</summary><p><QuranReferenceText language="en" onOpen={onOpenQuran}>{verse.footnotes}</QuranReferenceText></p></details>}
    </div>)}
  </div>;
}

export default function PrayerGuide({ passages, onOpenQuran, onOpenProphet, overlayOpen }: { passages: PrayerPassage[]; onOpenQuran: OpenQuran; onOpenProphet: (id: string) => void; overlayOpen: boolean }) {
  const [transliteration, setTransliteration] = useState(true);
  const [active, setActive] = useState("");
  const [supported, setSupported] = useState(false);
  const playbackToken = useRef(0);
  useEffect(() => {
    setSupported("speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined");
    return () => { playbackToken.current += 1; if ("speechSynthesis" in window) window.speechSynthesis.cancel(); };
  }, []);
  useEffect(() => {
    if (!overlayOpen) return;
    playbackToken.current += 1;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setActive("");
  }, [overlayOpen]);
  const speech: Speech = { active, supported, play: (key, text, language) => {
    if (!supported) return;
    const token = ++playbackToken.current;
    window.speechSynthesis.cancel();
    if (active === key) { setActive(""); return; }
    setActive(key);
    const utterance = new SpeechSynthesisUtterance(text.replace(/\[\d+\]/g, "").replace(/^\(\d+\)\s*/, ""));
    utterance.lang = language;
    utterance.onend = utterance.onerror = () => { if (token === playbackToken.current) setActive(""); };
    requestAnimationFrame(() => requestAnimationFrame(() => { if (token === playbackToken.current) window.speechSynthesis.speak(utterance); }));
  } };
  const fatiha = passages.find((item) => item.surah === 1);
  const r = (id: string, instance = id) => <RecitationBlock key={instance} item={recitations[id]} instance={instance} speech={speech} transliteration={transliteration} onOpenQuran={onOpenQuran} onOpenProphet={onOpenProphet} />;
  const prophetLink = (id: string, name: string) => <button type="button" className={styles.inlineLink} onClick={() => onOpenProphet(id)}>{name}<Icon name="chevronRight" size={12} /></button>;

  return <>
    <aside className={styles.note}><Icon name="book" size={20} /><div><strong>A beginner’s Sunni prayer guide</strong><p><GlossaryText language="en">This sequence teaches a common two-rak‘ah prayer when praying alone. Hand placement, recitation behind an imam, and the legal status of some actions differ by school. Learn your school’s details with a trusted teacher. The drawings illustrate the main postures.</GlossaryText></p><p><GlossaryText language="en">Learn about the prayer taught by </GlossaryText>{prophetLink("muhammad", "Prophet Muhammad ﷺ")}. <a href="https://sunnah.com/bukhari:631" target="_blank" rel="noreferrer">Bukhari 631 ↗</a></p></div></aside>
    <nav className={styles.jumpLinks} aria-label="Guide sections"><a href="#preparation">Before you begin</a><a href="#prayer-steps">Step by step</a><a href="#short-surahs">Short surahs</a><a href="#longer-prayers">3 & 4 rak‘ahs</a><a href="#dua-qunoot">Dua Qunoot</a></nav>
    <section className={styles.section} id="preparation" aria-labelledby="preparation-heading">
      <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>PREPARE WITH CARE</p><h2 id="preparation-heading">Before you begin</h2></div></div>
      <div className={styles.preparationGrid}>
        <article className={styles.infoCard}><span className={styles.cardNumber}>01</span><h3>Purify yourself</h3><p><QuranReferenceText language="en" onOpen={onOpenQuran}>Have wudu, and make ghusl when required. A basic wudu includes washing the face, arms through the elbows, wiping the head, and washing the feet through the ankles; schools teach its full order and details. See Quran 5:6.</QuranReferenceText></p></article>
        <article className={styles.infoCard}><span className={styles.cardNumber}>02</span><h3>Prepare your space</h3><p><GlossaryText language="en">Keep your body, clothes, and prayer place free of ritual impurity. Wear clothing that covers the required awrah. A prayer mat is useful but is not a requirement.</GlossaryText></p></article>
        <article className={styles.infoCard}><span className={styles.cardNumber}>03</span><h3>Time & direction</h3><p><QuranReferenceText language="en" onOpen={onOpenQuran}>Check that the prayer time has begun and face the Qiblah, toward the Ka‘bah in Makkah. See Quran 4:103 and Quran 2:144. Make your intention in your heart.</QuranReferenceText></p></article>
        <article className={styles.infoCard}><span className={styles.cardNumber}>04</span><h3>Pray as you are able</h3><p><GlossaryText language="en">Stand for obligatory prayer if you can. If you cannot stand, pray sitting; if you cannot sit, pray on your side, adapting the movements to your ability. In congregation, follow the imam without preceding him.</GlossaryText></p><a href="https://sunnah.com/bukhari:1117" target="_blank" rel="noreferrer">Bukhari 1117 ↗</a></article>
      </div>
    </section>
    <section className={styles.section} id="prayer-steps" aria-labelledby="steps-heading">
      <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>FROM THE FIRST TAKBIR TO THE SALAM</p><h2 id="steps-heading">A two-rak‘ah prayer, step by step</h2></div><button className={styles.settingButton} type="button" aria-pressed={transliteration} onClick={() => setTransliteration((value) => !value)}>{transliteration ? "Hide" : "Show"} transliteration</button></div>
      <p className={styles.sectionIntro}><GlossaryText language="en">Take your time in each posture. Tap an Arabic word to hear it and see the meaning of its verse or supplication. Use the listening buttons to hear the Arabic or English meaning. Voices are provided by your device; learn pronunciation with a teacher or reliable reciter.</GlossaryText> <a href="https://sunnah.com/bukhari:757" target="_blank" rel="noreferrer">Bukhari 757 ↗</a></p>
      <ol className={styles.steps}>
        {prayerSteps.map((step, index) => <li className={styles.step} key={step.id} id={`step-${step.id}`}>
          <div className={styles.stepVisual}><span className={styles.stepNumber}>STEP {String(index + 1).padStart(2, "0")}</span><PrayerPosture posture={step.posture} /></div>
          <div className={styles.stepBody}><h3>{step.title}</h3><p className={styles.guidance}><GlossaryText language="en">{step.guidance}</GlossaryText></p>
            {step.id === "recite" && <>
              <details className={styles.openingDetails}><summary>Opening supplication & seeking refuge</summary>{r("opening")}{r("refuge")}</details>
              <p className={styles.requiredLabel}>The central Quran recitation</p>
              {fatiha && <QuranPassage passage={fatiha} speech={speech} transliteration={transliteration} onOpenQuran={onOpenQuran} onOpenProphet={onOpenProphet} />}
              {r("amin")}
              <a className={styles.textLink} href="#short-surahs">Choose a short surah to learn <Icon name="arrow" size={15} /></a>
            </>}
            {step.recitations.map((id) => r(id, `${step.id}-${id}`))}
            {step.id === "blessings" && <p className={styles.profileContext}><GlossaryText language="en">Explore the prophets named in these blessings: </GlossaryText>{prophetLink("muhammad", "Muhammad ﷺ")}<span> · </span>{prophetLink("ibrahim", "Ibrahim عليه السلام")}.</p>}
            {step.tip && <p className={styles.stepTip}><Icon name="spark" size={15} /><span><GlossaryText language="en">{step.tip}</GlossaryText></span></p>}
          </div>
        </li>)}
      </ol>
    </section>
    <section className={styles.section} id="short-surahs" aria-labelledby="surahs-heading">
      <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>BUILD YOUR RECITATION</p><h2 id="surahs-heading">Two short surahs to learn</h2></div><span className={styles.badge}>Optional choices after Al-Fatihah</span></div>
      <p className={styles.sectionIntro}><GlossaryText language="en">These are examples, not two fixed selections for every prayer. After Al-Fatihah, recite a surah or passage you know. You may repeat a surah while learning. The Arabic text below includes the basmalah at the beginning; its English meaning appears with Al-Fatihah above. Follow your school’s practice when reciting it.</GlossaryText></p>
      <div className={styles.surahGrid}>{passages.filter((item) => item.surah !== 1).map((passage) => <QuranPassage key={passage.surah} passage={passage} speech={speech} transliteration={transliteration} onOpenQuran={onOpenQuran} onOpenProphet={onOpenProphet} />)}</div>
    </section>
    <section className={styles.section} id="longer-prayers" aria-labelledby="longer-heading">
      <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>CONTINUE THE SAME FOUNDATION</p><h2 id="longer-heading">Three and four rak‘ahs</h2></div></div>
      <div className={styles.infoGrid}>
        <article className={styles.infoCard}><span className={styles.cardNumber}>2</span><h3>Fajr & two-rak‘ah prayers</h3><p><GlossaryText language="en">After the second rak‘ah, complete the final sitting with tashahhud, salawat, and a supplication, then end with the salam as shown above.</GlossaryText></p></article>
        <article className={styles.infoCard}><span className={styles.cardNumber}>3</span><h3>Maghrib</h3><p><GlossaryText language="en">After two rak‘ahs, sit for the first tashahhud. Rise with Allahu akbar for the third rak‘ah and recite Al-Fatihah. Complete bowing and both prostrations, then sit for the final tashahhud, salawat, supplication, and salam.</GlossaryText></p></article>
        <article className={styles.infoCard}><span className={styles.cardNumber}>4</span><h3>Dhuhr, Asr & Isha</h3><p><GlossaryText language="en">After two rak‘ahs, sit for the first tashahhud, then rise for the third and fourth rak‘ahs. In these later fard rak‘ahs, Al-Fatihah is the usual recitation. After the fourth, complete the final sitting and salam.</GlossaryText></p></article>
      </div>
      <aside className={styles.note}><Icon name="moon" size={20} /><div><strong>Witr has its own details</strong><p><GlossaryText language="en">In Hanafi practice, Witr has three rak‘ahs, Quran recitation in all three, and qunut in the third before bowing. Other Sunni schools use different arrangements, including two rak‘ahs followed by one, and differ on qunut. The Maghrib instructions above are not a complete Witr method; learn the form you follow.</GlossaryText></p><div className={styles.sourceLinks}><a href="https://seekersguidance.org/answers/hanafi-fiqh/can-i-pray-my-missed-witr-prayers-as-one-rakat-instead-of-three/" target="_blank" rel="noreferrer">Hanafi Witr guidance ↗</a><a href="https://www.dar-alifta.org/en/fatwa/details/23880/juristic-views-on-qunut-in-witr-and-fajr-prayers" target="_blank" rel="noreferrer">Qunut across the schools ↗</a></div></div></aside>
      <p className={styles.smallPrint}><GlossaryText language="en">Additional Quran recitation is generally included in every rak‘ah of Sunnah and nafl prayers. Follow your school for four-rak‘ah Sunnah arrangements. If you make a mistake or miss a prayer, ask a teacher about the appropriate correction or make-up method.</GlossaryText></p>
    </section>
    <section className={styles.section} id="dua-qunoot" aria-labelledby="qunoot-heading">
      <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>A SUPPLICATION IN WITR</p><h2 id="qunoot-heading">Dua Qunoot</h2></div></div>
      <p className={styles.sectionIntro}><GlossaryText language="en">In Hanafi Witr, after Al-Fatihah and another surah in the third rak‘ah, say Allahu akbar, raise your hands, then fold them again and recite qunut while standing. Continue with Allahu akbar into ruku, then complete the prayer. The first wording below is commonly taught in Hanafi practice; the second is another transmitted supplication. The timing and use of qunut differ between schools.</GlossaryText></p>
      {r("qunutHanafi")}
      {r("qunutHasan")}
    </section>
    <section className={styles.credits} aria-labelledby="sources-heading"><h2 id="sources-heading">Sources & text credits</h2>
      <p><GlossaryText language="en">The method and recitations link to their source reports beside the relevant step. Several authentic wordings exist; a single common form is shown for learning.</GlossaryText> <a href="https://sunnah.com/muslim:498" target="_blank" rel="noreferrer">Prayer sequence: Muslim 498 ↗</a></p>
      <p><GlossaryText language="en">Arabic Quran text: Tanzil Project, Uthmani text v1.1, CC BY 3.0. English translation: Noor International Center via QuranEnc, edition english_saheeh v1.1.2. Quran verses, translations, and accompanying notes are reproduced from the app’s local dataset without modification. Other recitation meanings are explanatory English renderings.</GlossaryText> <a href="https://tanzil.net" target="_blank" rel="noreferrer">Tanzil ↗</a> · <a href="https://quranenc.com/en/browse/english_saheeh/" target="_blank" rel="noreferrer">QuranEnc ↗</a></p>
      {fatiha?.notice && <details className={styles.footnotes}><summary>Quran text copyright & license</summary><p><GlossaryText language="en">{fatiha.notice}</GlossaryText></p><a href="https://tanzil.net/docs/text_license" target="_blank" rel="noreferrer">Full Tanzil license ↗</a></details>}
    </section>
  </>;
}
