export type Tags = {
  vegetarien: boolean;
  vegan: boolean;
  gluten: boolean;
  lactose: boolean;
};

export type Ing = {
  nom: string;
  g: number;
  kcal: number; // pour 100 g
  prot: number; // pour 100 g
  gluc: number; // pour 100 g
  lip: number; // pour 100 g
  tags: Tags;
};

export type Plat = {
  nom: string;
  ingredients: Ing[];
  fibre: number; // g / 100 g
  sel: number; // g / 100 g
};

export type Profil = {
  pseudo: string;
  sexe: "H" | "F" | null;
  age: number;
  taille: number; // cm
  poids: number; // kg
} | null;

export type Repas = {
  id: number;
  nom: string;
  photo: string | null;
  kcal: number;
  note: string;
  heure: string;
  date: string; // AAAA-MM-JJ
};

export type ThemeId = "clair" | "sombre" | "licorne";

export type Totals = { kcal: number; prot: number; gluc: number; lip: number; g: number };
