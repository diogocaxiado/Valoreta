export type ThemeId = "christmas" | "valorant" | "cyberpunk" | "eclipse";

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  description: string;
  badge?: string;
  swatches: [string, string, string];
}

export const THEME_STORAGE_KEY = "valoreta_theme";
export const DEFAULT_THEME_ID: ThemeId = "christmas";

export const THEMES: ThemeDefinition[] = [
  {
    id: "christmas",
    name: "Natal",
    badge: "Especial",
    description: "Vermelho natalino, dourado, verde pinheiro e neve caindo.",
    swatches: ["#ea1f36", "#fbd131", "#1eb866"],
  },
  {
    id: "valorant",
    name: "Valorant Clássico",
    description: "Visual tático original em vermelho e ciano neon.",
    swatches: ["#ff4654", "#00ffff", "#1eff3c"],
  },
  {
    id: "cyberpunk",
    name: "Neon Tokyo",
    description: "Magenta, roxo elétrico e brilho futurista.",
    swatches: ["#f43f97", "#a855f7", "#22d3ee"],
  },
  {
    id: "eclipse",
    name: "Ouro Imperial",
    description: "Dourado intenso, champagne e fagulhas quentes.",
    swatches: ["#eab308", "#fde047", "#f97316"],
  },
];

export function getThemeById(id: string | null | undefined): ThemeDefinition {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}
