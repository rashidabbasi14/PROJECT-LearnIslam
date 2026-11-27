import type { prophets } from "@/database";

export type Prophet = (typeof prophets)[number];
export type Story = Prophet["detailedStories"][number];
export type ViewMode = "cards" | "timeline" | "table";
export type ThemeMode = "light" | "dark";
