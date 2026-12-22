# Calorio

> Suivi alimentaire par photo : prenez votre plat en photo, Calorio identifie les ingrédients (IA Mistral Medium), estime leur poids, calcule les apports et affiche une étiquette nutritionnelle A-F, avec compatibilité par régime.

## Site en ligne

https://calorio-3kns.onrender.com/ — déployé sur Render (serveur Express + proxy API Mistral).

## Installation

```bash
npm install
npm run dev
```

## Déploiement

- **Render uniquement** : `npm run build` (Vite + génération des icônes) puis `node server/index.js`.
- Variable d'environnement requise : `MISTRAL_API_KEY`.
- GitHub Pages désactivé.

## Fonctionnalités

- Profil utilisateur (skippable) : pseudo, sexe, âge, taille, poids, IMC.
- Analyse IA de la photo du repas : nom du plat, ingrédients, poids estimés, macros, tags végétarien/vegan/gluten/lactose.
- Étiquette nutritionnelle A-F, compatibilité par régime (Normal, Végétarien, Vegan, Sans gluten, Sans lactose, Low-carb).
- Journal quotidien, 3 thèmes, code d'accès à 4 chiffres, installable sur mobile (PWA).
