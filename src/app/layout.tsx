import type { Metadata, Viewport } from "next";
import MobileScrollRail from "@/components/layout/MobileScrollRail";
import "./globals.css";

export const metadata: Metadata = {
  title: "Learn Islam — A Guided Reference",
  description:
    "Explore the 25 prophets named in the Quran through concise profiles, a chronological timeline, and source traditions.",
  applicationName: "Learn Islam",
  other: { google: "notranslate" },
  appleWebApp: { capable: true, title: "Learn Islam", statusBarStyle: "default" },
  formatDetection: { telephone: false },
  openGraph: {
    title: "Learn Islam — A Guided Reference",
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
    <html lang="en" suppressHydrationWarning>
      <head>
        <script src="/theme-init.js" async blocking="render" />
      </head>
      <body id="page-content">
        {children}
        <MobileScrollRail />
      </body>
    </html>
  );
}
