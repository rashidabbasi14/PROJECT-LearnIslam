import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Prophets of Islam — A Guided Reference",
  description:
    "Explore the 25 prophets named in the Quran through concise profiles, a chronological timeline, and source traditions.",
  applicationName: "Prophets of Islam",
  appleWebApp: { capable: true, title: "Prophets of Islam", statusBarStyle: "default" },
  formatDetection: { telephone: false },
  openGraph: {
    title: "Prophets of Islam — A Guided Reference",
    description: "A thoughtful, searchable guide to the 25 prophets named in the Quran.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f7f6f2",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
