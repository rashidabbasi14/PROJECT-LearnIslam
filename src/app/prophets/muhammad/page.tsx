import type { Metadata } from "next";
import MuhammadExplorer from "@/components/prophets/MuhammadExplorer";

export const metadata: Metadata = {
  title: "Prophet Muhammad — Learn Islam",
  description: "Explore the life, character, companions, and teachings of Prophet Muhammad.",
};

export default function MuhammadPage() {
  return <MuhammadExplorer />;
}
