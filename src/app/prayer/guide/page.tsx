import type { Metadata } from "next";
import PrayerPage from "@/components/prayer/PrayerPage";
import { getPrayerPassages } from "@/database/prayer/quran";

export const metadata: Metadata = {
  title: "Prayer Guide — Learn Islam",
  description: "Learn salah with illustrated steps, Arabic recitations, transliteration, English meanings, and in-page Quran references.",
};

export default function PrayerGuidePage() {
  return <PrayerPage view="guide" passages={getPrayerPassages()} />;
}
