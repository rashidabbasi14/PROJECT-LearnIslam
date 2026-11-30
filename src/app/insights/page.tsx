import type { Metadata } from "next";
import Insights from "@/components/insights/Insights";

export const metadata: Metadata = {
  title: "Quran Insights — Learn Islam",
  description: "Explore Quran ayahs by topic, Surah, and searchable text.",
};

export default function InsightsPage() {
  return <Insights />;
}
