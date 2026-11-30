import type { Metadata } from "next";
import LawGuide from "@/components/law/LawGuide";

export const metadata: Metadata = {
  title: "The Law — Learn Islam",
  description: "Explore Quranic guidance for daily life by topic, with optional Hadith and commentary.",
};

export default function LawPage() {
  return <LawGuide />;
}
