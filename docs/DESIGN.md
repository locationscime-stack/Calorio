# Design system — Calorio

## Tokens par thème

| Token | Clair | Sombre | Licorne |
|---|---|---|---|
| Fond page | #fbfcf9 | #141a14 | dégradé #fdf6ff -> #ffeaf6 -> #eaf4ff |
| Carte | #ffffff | #1c241c | #ffffff |
| Fond clair | #f5f8f0 | #222c22 | #f6ecff |
| Bordure | #e3ecda | #2d3a2d | #ecd9fb |
| Couleur moyenne (boutons) | #8aa86b | #7fa065 | #a76bd8 |
| Couleur foncée (titres) | #55703a | #c4d8ae | #7b3fb8 |
| Texte | #33402a | #dfe8d4 | #4a2a66 |
| Accent | #8aa86b | #7fa065 | #d95cb0 |
| Header | rgba(245,248,240,0.92) | rgba(28,36,28,0.92) | rgba(246,236,255,0.92) |

## Règles

- Rayons : cartes rounded-3xl (24 px), blocs internes rounded-2xl (16 px), boutons rounded-xl.
- Typographie : sans-serif système, titres font-black, labels uppercase + tracking-wide.
- Notes A-F en couleurs fixes indépendantes du thème : A #2e7d32, B #66a23a, C #b9c94b, D #e2a829, E #e07b28, F #cf4436.
- Cycle des thèmes : clair -> sombre -> licorne -> clair.
- Mobile-first, conteneur max-w-3xl, header sticky avec backdrop-blur.
