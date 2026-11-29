import type { Metadata, Viewport } from "next";
import Script from "next/script";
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
      <body id="page-content">
        <Script id="learn-islam-theme-init" strategy="beforeInteractive">
          {`(() => { try { const savedTheme = localStorage.getItem("prophets-theme"); const initialTheme = savedTheme === "light" || savedTheme === "dark" ? savedTheme : (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"); document.documentElement.dataset.theme = initialTheme; } catch { document.documentElement.dataset.theme = "light"; } })();`}
        </Script>
        {children}
        <MobileScrollRail />
      </body>
    </html>
  );
}
