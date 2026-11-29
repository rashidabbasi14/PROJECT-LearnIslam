import ProphetExplorer from "@/components/prophets/ProphetExplorer";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Prophets History — Learn Islam",
  description: "Explore the prophets named in the Quran through concise profiles, a chronological timeline, and source traditions.",
};

export default function ProphetsPage() {
  return <ProphetExplorer />;
}
