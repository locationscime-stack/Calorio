import type { Plat, Totals } from "../types";

export function totals(plat: Plat, poids: Record<string, number>): Totals {
  let kcal = 0, prot = 0, gluc = 0, lip = 0, g = 0;
  for (const ing of plat.ingredients) {
    const q = poids[ing.nom] ?? ing.g;
    g += q;
    kcal += (q / 100) * ing.kcal;
    prot += (q / 100) * ing.prot;
    gluc += (q / 100) * ing.gluc;
    lip += (q / 100) * ing.lip;
  }
  return { kcal, prot, gluc, lip, g };
}

// Étiquette A-F, Nutri-Score simplifié (par 100 g). Pas la formule officielle.
export function scoreABCF(t: Totals, plat: Plat): string {
  if (t.g === 0) return "A";
  const per100 = (v: number) => (v / t.g) * 100;
  const densite = per100(t.kcal);
  const sucres = Math.max(0, per100(t.gluc) - 8);
  const satures = per100(t.lip) * 0.4;
  const sel = plat.sel * 10;
  let pts = 0;
  pts += Math.min(10, densite / 34);
  pts += Math.min(10, sucres / 2.2);
  pts += Math.min(10, satures / 1.6);
  pts += Math.min(10, sel / 0.09);
  pts -= Math.min(7, plat.fibre / 0.8);
  pts -= Math.min(5, per100(t.prot) / 1.6);
  return pts <= 0 ? "A" : pts <= 2 ? "B" : pts <= 4.5 ? "C" : pts <= 8 ? "D" : pts <= 12 ? "E" : "F";
}

export const COULEURS: Record<string, string> = {
  A: "#2e7d32", B: "#66a23a", C: "#b9c94b", D: "#e2a829", E: "#e07b28", F: "#cf4436",
};

export function imcInfo(imc: number) {
  if (imc < 18.5) return { label: "Insuffisance pondérale", couleur: "#4a90d9" };
  if (imc < 25) return { label: "Corpulence normale", couleur: "#2e7d32" };
  if (imc < 30) return { label: "Surpoids", couleur: "#e2a829" };
  if (imc < 35) return { label: "Obésité modérée", couleur: "#e07b28" };
  if (imc < 40) return { label: "Obésité sévère", couleur: "#cf4436" };
  return { label: "Obésité morbide", couleur: "#a02020" };
}
