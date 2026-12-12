# AWTD – Anime Wars Tower Defense

Tower defense en HTML/CSS/JS pur (aucune dépendance, aucun build). Menu : **Story / Team / Summon / Options**.

## Lancer
- En ligne : activer **GitHub Pages** (Settings → Pages → Branch `main` / root).
- En local : `python3 -m http.server` puis ouvrir `http://localhost:8000`.

## Contenu actuel
- Chapitre 1 (test) : niveau test jouable (8 vagues : normal, haste, powerful, boss).
- Bannière test : Megumin & Mirai Gohan (LR). 100💎 ×1 / 900💎 ×10, pity LR 50.
- Récompenses : 100💎 par niveau (1ʳᵉ victoire), 500💎 pour un chapitre complet.
- Sauvegarde dans le `localStorage`.

## Personnages
Deux chemins d'amélioration (6 niveaux chacun). Si un chemin dépasse 2, l'autre est plafonné à 2.
Voir `js/data.js` pour modifier stats, coûts, améliorations, ennemis, niveaux.

## Cinématique Kamehameha
Dépose ta vidéo dans `assets/fx/kamehameha.mp4` : elle sera jouée automatiquement. Sans fichier, une animation de secours est utilisée.

## Crédits sprites
Megumin par OXO · Mirai Gohan par Que · Trunks/Gohan : sheets fournies par l'auteur du projet.

## Mobile
Jouable sur téléphone (mode **paysage** pour les combats) : touche une carte de ton équipe puis le terrain (l'aperçu est décalé au-dessus du doigt, glisse pour ajuster et relâche pour poser). Bouton ⛶ pour le plein écran.
