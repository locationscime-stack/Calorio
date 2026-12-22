import type { ThemeId } from "./types";

export type Theme = {
  page: string;
  pageBg?: string; // dégradé (licorne)
  card: string;
  clair: string;
  doux: string;
  moyen: string;
  fonce: string;
  texte: string;
  headerBg: string;
  accent: string;
};

export const THEMES: Record<ThemeId, Theme> = {
  clair: {
    page: "#fbfcf9", card: "#ffffff", clair: "#f5f8f0", doux: "#e3ecda",
    moyen: "#8aa86b", fonce: "#55703a", texte: "#33402a",
    headerBg: "rgba(245,248,240,0.92)", accent: "#8aa86b",
  },
  sombre: {
    page: "#141a14", card: "#1c241c", clair: "#222c22", doux: "#2d3a2d",
    moyen: "#7fa065", fonce: "#c4d8ae", texte: "#dfe8d4",
    headerBg: "rgba(28,36,28,0.92)", accent: "#7fa065",
  },
  licorne: {
    page: "#fdf6ff", pageBg: "linear-gradient(135deg,#fdf6ff 0%,#ffeaf6 60%,#eaf4ff 100%)",
    card: "#ffffff", clair: "#f6ecff", doux: "#ecd9fb",
    moyen: "#a76bd8", fonce: "#7b3fb8", texte: "#4a2a66",
    headerBg: "rgba(246,236,255,0.92)", accent: "#d95cb0",
  },
};
