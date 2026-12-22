# Calorio

> Suivi alimentaire par photo : prenez votre plat en photo, Calorio identifie les ingrédients, estime leur poids, calcule les apports et affiche une étiquette nutritionnelle A-F, avec compatibilité par régime.

## Fonctionnalités

- **Profil utilisateur (skippable)** : pseudo, sexe, âge, taille, poids, calcul et catégorisation de l'IMC. Sans profil : mode invité.
- **Prise de photo** : appareil photo (mobile) ou import d'image.
- **Analyse du plat** : reconnaissance simulée (démo), composition proposée, poids estimé par ingrédient, ajustable manuellement.
- **Apports** : énergie (kcal), protéines, glucides, lipides, poids total, recalculés en direct.
- **Étiquette A-F** : score nutritionnel par 100 g (simplification du Nutri-Score, pas la formule officielle).
- **Compatibilité régime** : végétarien, vegan, sans gluten, sans lactose, low-carb.
- **Journal du jour** : repas horodatés, objectif quotidien, progression.
- **Thèmes** : clair (défaut, blanc et vert olive pastel), sombre, licorne.

## Stack

- React 18 + TypeScript + Vite
- Tailwind CSS v4 (via plugin Vite)
- Aucun backend requis pour la démo : l'analyse est simulée côté client.

## Installation

```bash
git clone https://github.com/locationscime-stack/Calorio.git
cd Calorio
npm install
npm run dev
```

## Structure

```
Calorio/
├── README.md
├── LICENSE                # MIT
├── docs/
│   ├── SPEC.md            # spécification fonctionnelle
│   └── DESIGN.md          # design system (tokens, thèmes)
├── index.html
├── vite.config.ts
├── tsconfig.json
└── src/
    ├── main.tsx
    ├── App.tsx            # écrans profil + principal
    ├── index.css
    ├── types.ts           # types partagés
    ├── themes.ts          # clair, sombre, licorne
    ├── data/plats.ts      # base de plats de démo
    └── lib/
        ├── nutrition.ts   # totals, score A-F, IMC
        └── regimes.ts     # compatibilité régimes
```

## Analyse : démo vs production

La démo simule l'API de vision (sélection pseudo-aléatoire stable, latence 1,6 s, confiance 88-96 %).
Le pipeline production à brancher :

1. Classification du plat (modèle vision ou API dédiée).
2. Segmentation des composants alimentaires.
3. Estimation volume puis poids par ingrédient (référence d'échelle + densités).
4. Composition proposée avec score de confiance.
5. Base nutritionnelle : CIQUAL (ANSES) pour les ingrédients bruts, Open Food Facts pour les produits.

## Roadmap

- v0.1 (actuel) : profil + IMC, photo, analyse simulée, étiquette A-F, régimes, journal, 3 thèmes.
- v0.2 : API vision réelle, persistance locale du journal et du profil.
- v0.3 : historique multi-jours, graphiques, besoins caloriques (BMR/TDEE) depuis le profil.
- v0.4 : Nutri-Score officiel v2, scan codes-barres (Open Food Facts), régimes additionnels.
- v1.0 : comptes optionnels, sync cloud, export des données.

## Licence

MIT — voir [LICENSE](LICENSE).
