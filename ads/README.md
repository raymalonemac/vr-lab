# Publicités de marque

## Changer ou retirer une publicité, sans toucher au code

- **Changer l’image :** `Add file` → `Upload files`, avec une image qui porte **exactement le même nom** qu’ici (même fin, `.jpg` ou `.png`). Puis `Commit changes`.
- **Retirer une publicité :** ouvre `ads.json`, touche le crayon, remplace `"actif": true` par `"actif": false` sur sa ligne. Puis `Commit changes`. Remets `true` pour la ramener.
- **Tout retirer d’un coup :** remplace tout le contenu de `ads.json` par `[]`.

Une publicité retirée laisse la place à l’affiche d’origine du VR Lab, jamais à un trou. Compte quelques minutes, puis rouvre le lab.

| image | où elle est |
|---|---|
| `guru-panneau.jpg` | les 6 panneaux sur les toits |
| `guru-rue.jpg` | affiches des trottoirs et abribus |
| `guru-affiche.jpg` | stations de métro, et au-dessus du piano dans le pub |
| `guru-canette.jpg` | la canette dans la main gauche de Ray : l’étiquette déroulée, tout le tour |
| `guinness-nom.png` | robinet, sous-verres et miroir du pub |
| `guinness-affiche.jpg` | mur de gauche du pub |
| `guinness-pintes.jpg` | entre le foyer et les fléchettes, dans le pub |

## Ajouter une marque

Une ligne dans `ads.json` par publicité, l’image à côté, dans ce dossier.
Ne mets une marque ici qu’avec son accord écrit. Ce dossier est public :
garde les accords ailleurs.

```json
[
  { "nom": "Marque A", "image": "marque-a.png", "place": "biere-1", "adultes": true, "debut": "2027-01-15", "fin": "2027-03-31", "fond": "#ffffff" }
]
```

- `debut` et `fin` : facultatifs, les deux jours compris. Rien n’est à retirer à la main.
- `adultes` : obligatoire. `true` pour la bière, les boissons énergisantes, tout ce qui n’est pas pour les enfants.
  Dans le pub, elles sont toujours là. Dans la rue, elles n’apparaissent qu’à la personne qui est entrée au pub
  avec le mot de passe pendant sa visite, sur son écran seulement. Ray, avec son code, les voit toujours. La bière reste dans le pub : ne lui donne pas de place dans la rue.
- `place` : une place, ou une liste, par exemple `["panneau-1", "affiche-2"]`.
- `fond` : couleur derrière l’image (facultatif). L’image n’est jamais coupée ni étirée.

| place | où | image |
|---|---|---|
| `panneau-1` à `panneau-6` | panneaux sur les toits : 1 casse-croûte, 2 pub, 3 local à louer, 4 librairie, 5 barbier, 6 disquaire | 2048 × 1024 |
| `affiche-1` à `affiche-5` | affiches des trottoirs et des abribus | 1024 × 2048 |
| `metro` | affiches des quais, dans toutes les stations (quatre par station) | 1024 × 1424 |
| `canette` | la canette dans la main gauche de Ray | l’étiquette déroulée, 1024 × 768 |
| `biere-1` à `biere-3` | une bière : robinet, sous-verres et grand miroir | logo carré, 1024 × 1024, fond transparent |
| `pub-1` | affiche lumineuse au-dessus du piano | 1024 × 1536 |
| `pub-2` | affiche lumineuse entre le foyer et les fléchettes | 1024 × 1536 |
| `pub-3` | affiche lumineuse, mur de gauche, près de l’ardoise | 1024 × 1536 |

Le cadre des affiches du pub prend la forme de l’image.
