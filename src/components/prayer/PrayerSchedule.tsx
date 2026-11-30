import Link from "next/link";
import { additionalPrayers, dailyPrayers, dailyPrayerSequences } from "@/database/prayer";
import GlossaryText from "@/components/ui/GlossaryText";
import Icon from "@/components/ui/Icon";
import QuranReferenceText, { type QuranReference } from "@/components/quran/QuranReferenceText";
import styles from "./prayer.module.css";

export default function PrayerSchedule({ onOpenQuran }: { onOpenQuran: (reference: QuranReference) => void }) {
  return <>
    <div className={styles.stats} aria-label="Daily prayer at a glance">
      <div><strong>05</strong><span>Daily obligatory prayers</span></div>
      <div><strong>17</strong><span><GlossaryText language="en">Fard rak‘ahs each day</GlossaryText></span></div>
      <div><strong>12</strong><span><GlossaryText language="en">Emphasized Sunnah rak‘ahs in this schedule</GlossaryText></span></div>
    </div>
    <aside className={styles.note}><Icon name="pin" size={20} /><div><strong>Use your local prayer timetable</strong><p><GlossaryText language="en">These are time windows, rather than clock times. Exact times change with your location, date, and calculation method. Use your local mosque’s timetable for the adhan and congregation.</GlossaryText></p></div></aside>
    <section className={styles.section} id="daily-prayers" aria-labelledby="daily-heading">
      <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>THE DAILY FOUNDATION</p><h2 id="daily-heading">The five prayers</h2></div><Link className={styles.textLink} href="/prayer/guide">Learn how to pray <Icon name="arrow" size={15} /></Link></div>
      <p className={styles.sectionIntro}><QuranReferenceText language="en" onOpen={onOpenQuran}>Prayer is prescribed at appointed times: Quran 4:103. The rows show a common Hanafi sequence for a resident, including optional prayers. Swipe or scroll each row from left to right to follow the order.</QuranReferenceText></p>
      <p className={styles.scrollHint}>Scroll across the table to see every column →</p>
      <div className={styles.tableScroll} role="region" aria-label="Five daily prayers table; scroll horizontally" tabIndex={0}>
        <table className={`${styles.scheduleTable} ${styles.dailyTable}`}>
          <caption>Daily prayers, time windows, and rak‘ahs in prayer order</caption>
          <thead><tr><th scope="col">Prayer</th><th scope="col">Prayer sequence</th><th scope="col">Time window</th><th scope="col">Recitation</th></tr></thead>
          <tbody>{dailyPrayers.map((prayer) => <tr key={prayer.name}>
            <th scope="row"><div className={styles.dailyIdentity}><span className={styles.prayerIcon}><Icon name={prayer.icon} size={19} /></span><div><strong>{prayer.name}</strong><span className={styles.arabicName} lang="ar" dir="rtl">{prayer.arabic}</span><small>{prayer.period}</small></div></div></th>
            <td><div className={styles.sequenceLabel}><span>PRAY IN THIS ORDER</span><span>Scroll →</span></div><div className={styles.sequenceScroll} role="region" aria-label={`${prayer.name} prayer sequence; scroll horizontally`} tabIndex={0}>
              <ol className={styles.sequence}>{dailyPrayerSequences[prayer.name].map((item, index) => <li key={`${item.name}-${index}`} className={styles.sequenceItem} data-kind={item.kind}>
                <span className={styles.sequenceOrder}>{String(index + 1).padStart(2, "0")}</span><div><strong>{item.units}</strong><span>rak‘ahs</span></div><b><GlossaryText language="en">{item.name}</GlossaryText></b><small><GlossaryText language="en">{item.status}</GlossaryText></small>
              </li>)}</ol>
            </div></td>
            <td><GlossaryText language="en">{prayer.window}</GlossaryText></td>
            <td><GlossaryText language="en">{prayer.voice}</GlossaryText></td>
          </tr>)}</tbody>
        </table>
      </div>

    </section>
    <section className={styles.section} id="additional-prayers" aria-labelledby="additional-heading">
      <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>BEYOND THE FIVE</p><h2 id="additional-heading">Additional prayers</h2></div><span className={styles.badge}>Witr · Sunnah · Nafl</span></div>
      <p className={styles.sectionIntro}><GlossaryText language="en">Build these around the obligatory prayers. Witr is listed separately because its status differs by school: it is wajib in Hanafi practice and an emphasized Sunnah in the other Sunni schools.</GlossaryText></p>
      <p className={styles.scrollHint}>Scroll across the table to see every column →</p>
      <div className={styles.tableScroll} role="region" aria-label="Additional prayers table; scroll horizontally on small screens" tabIndex={0}>
        <table className={`${styles.scheduleTable} ${styles.additionalTable}`}>
          <caption>Additional prayers: status, rak‘ahs, timing, and guidance</caption>
          <thead><tr><th scope="col">Prayer</th><th scope="col">Status & rak‘ahs</th><th scope="col">When to pray</th><th scope="col">Guidance</th></tr></thead>
          <tbody>{additionalPrayers.map((prayer) => <tr key={prayer.name}>
            <th scope="row"><strong>{prayer.name}</strong><span className={styles.arabicName} lang="ar" dir="rtl">{prayer.arabic}</span></th>
            <td><span className={styles.status}><GlossaryText language="en">{prayer.status}</GlossaryText></span><p><GlossaryText language="en">{prayer.units}</GlossaryText></p></td>
            <td><GlossaryText language="en">{prayer.time}</GlossaryText></td>
            <td><p><GlossaryText language="en">{prayer.note}</GlossaryText></p><a href={prayer.source} target="_blank" rel="noreferrer">{prayer.sourceLabel} ↗</a></td>
          </tr>)}</tbody>
        </table>
      </div>
      <p className={styles.smallPrint}><GlossaryText language="en">Voluntary prayers have restricted times, especially at sunrise, solar noon, and sunset, and generally after the Fajr and Asr obligatory prayers. Exceptions differ by school.</GlossaryText> <a href="https://sunnah.com/muslim:831" target="_blank" rel="noreferrer">Muslim 831 ↗</a> · <a href="https://sunnah.com/bukhari:586" target="_blank" rel="noreferrer">Bukhari 586 ↗</a></p>
    </section>
    <div className={styles.tableNotes}>
        <p><GlossaryText language="en">The 12 emphasized Sunnah rak‘ahs shown here are 2 before Fajr, 4 before Dhuhr, and 2 each after Dhuhr, Maghrib, and Isha. Nafl and non-emphasized Sunnah are optional; more voluntary rak‘ahs can be offered at permissible times. Practices differ between schools.</GlossaryText> <a href="https://sunnah.com/tirmidhi:415" target="_blank" rel="noreferrer">Tirmidhi 415 ↗</a> · <a href="https://jalaliamosque.org.uk/learn/" target="_blank" rel="noreferrer">Hanafi schedule ↗</a></p>
        <p><GlossaryText language="en">“Aloud” describes the imam’s Quran recitation; a person praying alone follows their school’s guidance. Quiet recitation still involves reciting. For Isha, the midpoint of the night is halfway between sunset and true dawn, not necessarily 12:00 am.</GlossaryText> <a href="https://sunnah.com/muslim:612a" target="_blank" rel="noreferrer">Muslim 612a ↗</a></p>
        <p><GlossaryText language="en">Witr is wajib in Hanafi practice and an emphasized Sunnah in other Sunni schools, where its number and arrangement may differ. The optional Nafl after Witr is permitted; if you expect to pray later at night, you may instead leave Witr until the end. During Ramadan, Tarawih is commonly prayed after Isha and before Witr.</GlossaryText> <a href="https://sunnah.com/bukhari:998" target="_blank" rel="noreferrer">Bukhari 998 ↗</a></p>
        <p><GlossaryText language="en">Some Sunni schools also offer two optional rak‘ahs before Maghrib. The sequence above follows common Hanafi practice, which gives priority to praying Maghrib promptly. On Friday, a valid Jumu‘ah replaces Dhuhr for those attending.</GlossaryText> <a href="https://sunnah.com/bukhari:1183" target="_blank" rel="noreferrer">Bukhari 1183 ↗</a></p>
      </div>
    <section className={styles.section} aria-labelledby="occasional-heading">
      <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>FRIDAY & SPECIAL OCCASIONS</p><h2 id="occasional-heading">Prayers with a different format</h2></div></div>
      <div className={styles.infoGrid}>
        <article className={styles.infoCard}><Icon name="prayer" size={23} /><h3>Jumu‘ah</h3><p><QuranReferenceText language="en" onOpen={onOpenQuran}>The Friday congregational prayer has 2 fard rak‘ahs after the khutbah, replacing Dhuhr for those attending a valid Jumu‘ah. It is obligatory for those who meet its conditions. See the call to Friday prayer in Quran 62:9.</QuranReferenceText></p></article>
        <article className={styles.infoCard}><Icon name="sun" size={23} /><h3>Eid</h3><p><GlossaryText language="en">Two congregational rak‘ahs with additional takbirs. Its ruling differs: wajib in Hanafi practice, a communal obligation in Hanbali practice, and emphasized Sunnah in Maliki and Shafi‘i practice. Follow your imam for its format.</GlossaryText></p></article>
        <article className={styles.infoCard}><Icon name="book" size={23} /><h3>Janazah</h3><p><GlossaryText language="en">A communal obligation for the deceased, performed standing with takbirs and supplications. There is no bowing or prostration. Its method is different from the everyday rak‘ah sequence.</GlossaryText></p></article>
      </div>
    </section>
    <aside className={styles.note}><Icon name="book" size={20} /><div><strong>Prayer traditions and further reading</strong><p><GlossaryText language="en">This is a Sunni learning overview. Schools differ on some time boundaries, additional rak‘ahs, and prayer details. Follow a trusted teacher for your school’s practice.</GlossaryText></p><div className={styles.sourceLinks}><a href="https://risala.prh.gov.sa/dv/contents/118" target="_blank" rel="noreferrer">Prayer method and additional prayers ↗</a><a href="https://seekersguidance.org/answers/hanafi-fiqh/can-i-pray-my-missed-witr-prayers-as-one-rakat-instead-of-three/" target="_blank" rel="noreferrer">Hanafi Witr guidance ↗</a></div></div></aside>
  </>;
}
