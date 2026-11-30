import type { ReactNode, SVGProps } from "react";

export type IconName =
  | "spark"
  | "search"
  | "sun"
  | "moon"
  | "book"
  | "quran"
  | "prayer"
  | "pin"
  | "clock"
  | "grid"
  | "list"
  | "table"
  | "chevron"
  | "chevronLeft"
  | "chevronRight"
  | "close"
  | "arrow"
  | "filter"
  | "quote"
  | "mark"
  | "menu"
  | "branch"
  | "volume"
  | "play"
  | "pause"
  | "stop"
  | "bookmark"
  | "bookmarkFilled"
  | "copy"
  | "share"
  | "trash";

const drawings: Record<IconName, ReactNode> = {
  spark: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" /><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z" /></>,
  search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.2 4.2" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>,
  moon: <path d="M20.8 14.2A8.5 8.5 0 0 1 9.8 3.2 8.7 8.7 0 1 0 20.8 14.2Z" />,
  book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5Z" /><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h8" /></>,
  quran: <><path d="M12 3 4.5 6v12L12 21l7.5-3V6L12 3Z" /><path d="M12 3v18M7.5 8.3 10 9.4m4 5.2 2.5 1.1M16.5 8.3 14 9.4m-4 5.2-2.5 1.1" /></>,
  prayer: <><path d="M3 21h18M5 21V10l3-2m11 13V10l-3-2M8 21v-8a4 4 0 0 1 8 0v8M8 8c0-3 4-5 4-5s4 2 4 5M12 1v2" /></>,
  pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></>,
  grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>,
  list: <><path d="M9 6h11M9 12h11M9 18h11" /><path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01" /></>,
  table: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 10h18M9 4v16M15 10v10" /></>,
  chevron: <path d="m8 10 4 4 4-4" />,
  chevronLeft: <path d="m15 18-6-6 6-6" />,
  chevronRight: <path d="m9 18 6-6-6-6" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
  filter: <><path d="M4 5h16M7 12h10m-7 7h4" /><circle cx="8" cy="5" r="1.5" /><circle cx="15" cy="12" r="1.5" /></>,
  quote: <><path d="M5 11h5v8H3v-5c0-4 2-7 6-9M16 11h5v8h-7v-5c0-4 2-7 6-9" /></>,
  mark: <><path d="M12 3 5 7v5c0 4.4 3 7.3 7 9 4-1.7 7-4.6 7-9V7l-7-4Z" /><path d="m9 12 2 2 4-4" /></>,
  menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
  branch: <><circle cx="6" cy="6" r="2.5" /><circle cx="18" cy="8" r="2.5" /><circle cx="6" cy="18" r="2.5" /><path d="M6 8.5v7M8.5 18H13a5 5 0 0 0 5-5v-2.5" /></>,
  volume: <><path d="M11 5 6 9H3v6h3l5 4V5Z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /></>,
  play: <path d="m8 5 12 7-12 7V5Z" />,
  pause: <><path d="M8 5h3v14H8z" /><path d="M15 5h3v14h-3z" /></>,
  stop: <rect x="6" y="6" width="12" height="12" rx="1" />,
  bookmark: <path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-3.8L6 21V4.5Z" />,
  bookmarkFilled: <path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-3.8L6 21V4.5Z" fill="currentColor" />,
  copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></>,
  share: <><path d="M12 15V3m0 0L8 7m4-4 4 4" /><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" /></>,
  trash: <><path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" /></>,
};

type IconProps = SVGProps<SVGSVGElement> & { name: IconName; size?: number };

export default function Icon({ name, size = 18, ...props }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {drawings[name]}
    </svg>
  );
}
