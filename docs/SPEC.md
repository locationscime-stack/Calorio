# Spécification fonctionnelle — Calorio v0.1

## 1. Profil

| Champ | Type | Requis | Règles |
|---|---|---|---|
| Pseudo | texte | non | défaut « Invité » si vide |
| Sexe | H / F | non | informatif |
| Âge | nombre | non | > 0 |
| Taille | cm | non | > 0, nécessaire à l'IMC |
| Poids | kg | non | > 0, nécessaire à l'IMC |

- **IMC** = poids / (taille en m)². Catégories OMS : < 18,5 insuffisance pondérale ; 18,5-24,9 normale ; 25-29,9 surpoids ; 30-34,9 obésité modérée ; 35-39,9 sévère ; >= 40 morbide.
- Bouton **Passer** : accès direct en mode invité. Profil modifiable depuis l'écran principal (icône profil).

## 2. Parcours utilisateur

```mermaid
flowchart LR
    A[Lancement] --> B{Profil existant ?}
    B -- Non --> C[Écran profil skippable]
    C --> D[Écran principal]
    B -- Oui --> D
    D --> E[Photo du plat]
    E --> F[Analyse]
    F --> G[Composition + poids ajustables]
    G --> H[Étiquette A-F + régime]
    H --> I[Journal du jour]
    I --> E
```

## 3. Analyse du plat

- Entrée : image (JPEG/HEIC, idéalement prise du dessus avec un ustensile de référence).
- Démo : sélection pseudo-aléatoire stable dans la base locale (8 plats), latence 1,6 s, confiance 88-96 %.
- L'utilisateur corrige les poids (slider ou saisie en grammes) : énergie et macros recalculés en direct.

## 4. Étiquette A-F

Points négatifs (par 100 g) : densité énergétique, sucres (approx. glucides - 8 g), lipides saturés (approx. 40 % des lipides), sel. Points positifs : fibres, protéines.

Seuils : A <= 0 ; B <= 2 ; C <= 4,5 ; D <= 8 ; E <= 12 ; F > 12.

Implémentation simplifiée, pas la formule officielle Nutri-Score.

## 5. Compatibilité régime

Verdict par ingrédient (tags : viande, lactose, gluten, vegan) puis par plat. Le régime low-carb est un calcul : glucides / 100 g < 12 g. Régimes futurs : halal, cacher, sans porc, FODMAP, paléo.

## 6. Journal

- Repas horodatés : photo vignette, nom, kcal, note A-F, heure.
- Objectif quotidien réglable (défaut 2200 kcal), barre de progression.
- Suppression unitaire possible.
