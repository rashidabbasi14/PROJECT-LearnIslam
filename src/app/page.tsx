import QuranReader from "@/components/quran/QuranReader";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "The Quran — Learn Islam",
  description: "Read Quran text offline with Surah and Juz navigation and translations in multiple languages.",
};

export default function HomePage() {
  return <QuranReader />;
}
