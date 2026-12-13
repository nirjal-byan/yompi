import type { MascotPose } from "@/components/shared/mascot-svg";

export interface MascotTip {
  pose: MascotPose;
  text: string;
}

interface RouteTips {
  route: string;
  tips: MascotTip[];
}

const ROUTE_TIPS: RouteTips[] = [
  {
    route: "/treks/compare",
    tips: [
      {
        pose: "think",
        text: "Side by side, the hard days really stand out. Check the altitude row first.",
      },
      { pose: "point", text: "Longer isn't always harder. Look at the highest point too." },
    ],
  },
  {
    route: "/treks",
    tips: [
      {
        pose: "wave",
        text: "Namaste, I'm Yompi, your guide for the trail ahead. Tap a card to see a trek's day-by-day plan.",
      },
      { pose: "point", text: "Hit + Compare on up to three treks to see them side by side." },
      { pose: "think", text: "Filter by region or altitude. High passes need extra rest days." },
      {
        pose: "scout",
        text: "New to trekking? A shorter route like Mardi Himal is a gentle first hop.",
      },
    ],
  },
  {
    route: "/stays",
    tips: [
      {
        pose: "scout",
        text: "Teahouses fill up in peak season, March to May and October to November. Book ahead when you can.",
      },
      { pose: "think", text: "Prices change by season, so treat the ranges as a guide." },
    ],
  },
  {
    route: "/conditions",
    tips: [
      {
        pose: "scout",
        text: "Trail reports older than 30 days might be out of date. Always check locally.",
      },
      { pose: "point", text: "Mountain weather changes fast. Pack layers." },
    ],
  },
  {
    route: "/adventures",
    tips: [
      { pose: "wave", text: "These are your saved treks. Compare them to pick your favourite." },
      { pose: "point", text: "Add a trek from its page with the save button." },
    ],
  },
  {
    route: "/join",
    tips: [
      { pose: "wave", text: "Pop in your email and I'll send a sign-in link. No password needed." },
    ],
  },
  {
    route: "/treks/",
    tips: [
      {
        pose: "point",
        text: "Scroll down to the budget calculator to see what this trek costs for your group.",
      },
      { pose: "scout", text: "Don't forget your permits. They're listed on this page." },
      { pose: "think", text: "Acclimatise: climb high, sleep low." },
    ],
  },
];

const FALLBACK_TIPS: MascotTip[] = [
  { pose: "wave", text: "Hop around. I'm here if you need a guide." },
];

export function tipsForPath(pathname: string): MascotTip[] {
  const match = ROUTE_TIPS.find(({ route }) =>
    route.endsWith("/") ? pathname.startsWith(route) : pathname === route,
  );
  return match?.tips ?? FALLBACK_TIPS;
}
