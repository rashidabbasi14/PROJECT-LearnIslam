import prophet1 from "./prophets/01-adam.json";
import prophet2 from "./prophets/02-idris.json";
import prophet3 from "./prophets/03-nuh.json";
import prophet4 from "./prophets/04-hud.json";
import prophet5 from "./prophets/05-salih.json";
import prophet6 from "./prophets/06-ibrahim.json";
import prophet7 from "./prophets/07-lut.json";
import prophet8 from "./prophets/08-ismail.json";
import prophet9 from "./prophets/09-ishaq.json";
import prophet10 from "./prophets/10-yaqub.json";
import prophet11 from "./prophets/11-yusuf.json";
import prophet12 from "./prophets/12-ayyub.json";
import prophet13 from "./prophets/13-shu-ayb.json";
import prophet14 from "./prophets/14-musa.json";
import prophet15 from "./prophets/15-harun.json";
import prophet16 from "./prophets/16-dhul-kifl.json";
import prophet17 from "./prophets/17-dawud.json";
import prophet18 from "./prophets/18-sulayman.json";
import prophet19 from "./prophets/19-ilyas.json";
import prophet20 from "./prophets/20-al-yasa.json";
import prophet21 from "./prophets/21-yunus.json";
import prophet22 from "./prophets/22-zakariya.json";
import prophet23 from "./prophets/23-yahya.json";
import prophet24 from "./prophets/24-isa.json";
import prophet25 from "./prophets/25-muhammad.json";

export const prophets = [
  prophet1,
  prophet2,
  prophet3,
  prophet4,
  prophet5,
  prophet6,
  prophet7,
  prophet8,
  prophet9,
  prophet10,
  prophet11,
  prophet12,
  prophet13,
  prophet14,
  prophet15,
  prophet16,
  prophet17,
  prophet18,
  prophet19,
  prophet20,
  prophet21,
  prophet22,
  prophet23,
  prophet24,
  prophet25
];

export type Prophet = (typeof prophets)[number];
