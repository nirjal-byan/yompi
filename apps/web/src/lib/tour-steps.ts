import type { MascotPose } from "@/components/shared/mascot-svg";

export interface TourStep {
  target?: string;
  pose: MascotPose;
  title: string;
  text: string;
}

export const TOUR_STEPS: TourStep[] = [
  {
    pose: "wave",
    title: "Namaste, I'm Yompi!",
    text: "I'll show you around in under a minute. Ready to hop?",
  },
  {
    target: "/",
    pose: "point",
    title: "Explore the map",
    text: "Nepal as a game board. Tap peaks, lakes and trek flags to learn about them.",
  },
  {
    target: "/treks",
    pose: "scout",
    title: "Find your trek",
    text: "Filter by region, price and altitude, then compare up to three side by side.",
  },
  {
    target: "/stays",
    pose: "point",
    title: "Pick where to sleep",
    text: "Choose a destination to see its teahouses, with a shortcut to Google Maps.",
  },
  {
    target: "/conditions",
    pose: "think",
    title: "Check the trail",
    text: "Weather notes and reports live here. Always confirm locally before you set off.",
  },
  {
    target: "currency",
    pose: "think",
    title: "Your currency",
    text: "Switch prices between Nepali rupees and US dollars.",
  },
  {
    target: "/adventures",
    pose: "wave",
    title: "Your Base Camp",
    text: "Sign in to save treks and see them all in one place. Happy trails!",
  },
];
