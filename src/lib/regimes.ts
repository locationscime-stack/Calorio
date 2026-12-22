import type { Plat } from "../types";
import { totals } from "./nutrition";

export const REGIMES = [
  { id: "normal", label: "Normal" },
  { id: "vegetarien", label: "Végétarien" },
  { id: "vegan", label: "Vegan" },
  { id: "sansgluten", label: "Sans gluten" },
  { id: "sanslactose", label: "Sans lactose" },
  { id: "lowcarb", label: "Low-carb" },
];

export function compatibilite(plat: Plat, poids: Record<string, number>, regime: string): boolean {
  const ings = plat.ingredients.filter((i) => (poids[i.nom] ?? i.g) > 0);
  if (regime === "vegetarien") return !ings.some((i) => !i.tags.vegetarien);
  if (regime === "vegan") return !ings.some((i) => !i.tags.vegan);
  if (regime === "sansgluten") return !ings.some((i) => i.tags.gluten);
  if (regime === "sanslactose") return !ings.some((i) => i.tags.lactose);
  if (regime === "lowcarb") {
    const t = totals(plat, poids);
    return t.gluc / Math.max(1, t.g / 100) < 12;
  }
  return true;
}
