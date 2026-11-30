import type { Metadata } from "next";
import PrayerPage from "@/components/prayer/PrayerPage";

export const metadata: Metadata = {
  title: "Prayer Schedule — Learn Islam",
  description: "The five daily prayers, their time windows and rak‘ahs, regular Sunnah prayers, Witr, and additional prayers.",
};

export default function PrayerSchedulePage() {
  return <PrayerPage view="schedule" />;
}
