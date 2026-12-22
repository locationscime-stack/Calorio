import type { Plat, Tags } from "../types";

export const F = (over: Partial<Tags> = {}): Tags => ({
  vegetarien: true,
  vegan: true,
  gluten: false,
  lactose: false,
  ...over,
});

// Base de démo : en production, remplacer par l'API de vision + CIQUAL/Open Food Facts
export const PLATS: Plat[] = [
  {
    nom: "Poulet rôti, riz et brocolis",
    fibre: 1.8, sel: 0.9,
    ingredients: [
      { nom: "Blanc de poulet", g: 160, kcal: 165, prot: 31, gluc: 0, lip: 3.6, tags: F() },
      { nom: "Riz basmati cuit", g: 180, kcal: 130, prot: 2.7, gluc: 28, lip: 0.3, tags: F() },
      { nom: "Brocolis vapeur", g: 120, kcal: 35, prot: 2.4, gluc: 7, lip: 0.4, tags: F() },
      { nom: "Huile d'olive", g: 8, kcal: 884, prot: 0, gluc: 0, lip: 100, tags: F() },
    ],
  },
  {
    nom: "Salade César au poulet grillé",
    fibre: 1.4, sel: 1.3,
    ingredients: [
      { nom: "Salade romaine", g: 100, kcal: 17, prot: 1.2, gluc: 3, lip: 0.3, tags: F() },
      { nom: "Poulet grillé", g: 130, kcal: 165, prot: 31, gluc: 0, lip: 3.6, tags: F() },
      { nom: "Parmesan", g: 20, kcal: 402, prot: 35, gluc: 0, lip: 28, tags: F({ vegan: false, lactose: true }) },
      { nom: "Croûtons (pain)", g: 30, kcal: 400, prot: 13, gluc: 45, lip: 10, tags: F({ vegan: false, gluten: true }) },
      { nom: "Sauce César", g: 30, kcal: 210, prot: 1, gluc: 4, lip: 21, tags: F({ vegan: false, lactose: true }) },
    ],
  },
  {
    nom: "Pâtes bolognaise",
    fibre: 2.1, sel: 1.1,
    ingredients: [
      { nom: "Pâtes cuites", g: 200, kcal: 158, prot: 5.8, gluc: 31, lip: 0.9, tags: F({ vegan: false, gluten: true }) },
      { nom: "Bœuf haché 5%", g: 120, kcal: 137, prot: 21, gluc: 0, lip: 5, tags: F({ vegetarien: false, vegan: false }) },
      { nom: "Sauce tomate", g: 100, kcal: 32, prot: 1.2, gluc: 6, lip: 0.4, tags: F() },
      { nom: "Huile d'olive", g: 7, kcal: 884, prot: 0, gluc: 0, lip: 100, tags: F() },
    ],
  },
  {
    nom: "Bowl végétarien quinoa, pois chiches, avocat",
    fibre: 4.2, sel: 0.6,
    ingredients: [
      { nom: "Quinoa cuit", g: 150, kcal: 120, prot: 4.4, gluc: 21, lip: 1.9, tags: F() },
      { nom: "Pois chiches", g: 100, kcal: 164, prot: 8.9, gluc: 27, lip: 2.6, tags: F() },
      { nom: "Avocat", g: 60, kcal: 160, prot: 2, gluc: 9, lip: 15, tags: F() },
      { nom: "Tomates cerises", g: 80, kcal: 18, prot: 0.9, gluc: 4, lip: 0.2, tags: F() },
      { nom: "Feta", g: 30, kcal: 264, prot: 14, gluc: 4, lip: 21, tags: F({ vegan: false, lactose: true }) },
    ],
  },
  {
    nom: "Saumon, patate douce et épinards",
    fibre: 2.0, sel: 0.7,
    ingredients: [
      { nom: "Pavé de saumon", g: 150, kcal: 208, prot: 20, gluc: 0, lip: 13, tags: F() },
      { nom: "Patate douce cuite", g: 180, kcal: 90, prot: 2, gluc: 21, lip: 0.1, tags: F() },
      { nom: "Épinards", g: 100, kcal: 23, prot: 2.9, gluc: 3.6, lip: 0.4, tags: F() },
      { nom: "Huile d'olive", g: 6, kcal: 884, prot: 0, gluc: 0, lip: 100, tags: F() },
    ],
  },
  {
    nom: "Pizza margherita",
    fibre: 2.3, sel: 1.4,
    ingredients: [
      { nom: "Pâte à pizza", g: 180, kcal: 270, prot: 9, gluc: 53, lip: 2, tags: F({ vegan: false, gluten: true }) },
      { nom: "Sauce tomate", g: 70, kcal: 32, prot: 1.2, gluc: 6, lip: 0.4, tags: F() },
      { nom: "Mozzarella", g: 80, kcal: 300, prot: 22, gluc: 2, lip: 22, tags: F({ vegan: false, lactose: true }) },
      { nom: "Basilic", g: 5, kcal: 23, prot: 3.2, gluc: 1, lip: 0.6, tags: F() },
    ],
  },
  {
    nom: "Petit-déjeuner : flocons, banane et yaourt grec",
    fibre: 2.6, sel: 0.3,
    ingredients: [
      { nom: "Flocons d'avoine", g: 60, kcal: 379, prot: 13, gluc: 60, lip: 7, tags: F({ vegan: false, gluten: true }) },
      { nom: "Yaourt grec", g: 150, kcal: 97, prot: 9, gluc: 4, lip: 5, tags: F({ vegan: false, lactose: true }) },
      { nom: "Banane", g: 100, kcal: 89, prot: 1.1, gluc: 23, lip: 0.3, tags: F() },
      { nom: "Miel", g: 12, kcal: 304, prot: 0.3, gluc: 82, lip: 0, tags: F({ vegan: false }) },
    ],
  },
  {
    nom: "Curry de légumes et lentilles corail",
    fibre: 4.5, sel: 0.9,
    ingredients: [
      { nom: "Lentilles corail cuites", g: 180, kcal: 116, prot: 9, gluc: 20, lip: 0.4, tags: F() },
      { nom: "Lait de coco", g: 80, kcal: 230, prot: 2.3, gluc: 3, lip: 24, tags: F() },
      { nom: "Courgette", g: 120, kcal: 17, prot: 1.2, gluc: 3, lip: 0.3, tags: F() },
      { nom: "Riz basmati cuit", g: 150, kcal: 130, prot: 2.7, gluc: 28, lip: 0.3, tags: F() },
      { nom: "Épices curry", g: 5, kcal: 50, prot: 1, gluc: 6, lip: 1, tags: F() },
    ],
  },
];
