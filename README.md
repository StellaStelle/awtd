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

## Bulma (SSR, farm)
- Chemin 1 « Motarde » : moto en pixel art, revenu toutes les 10 s. Au niveau max : 50 % de trouver une Dragon Ball à chaque manche ; 7 boules = Shenron (+20 % dégâts permanent, stun des ennemis 20 s, ou +1 placement max pour une tour).
- Chemin 2 « Capsule Corp » : la Capsule Corp apparaît à côté d'elle (niveau 3), gros revenu à chaque manche.
- Limite de placements : 2 par personnage LR, 3 pour Bulma (`maxPlace` dans `js/data.js`).

## Effets sonores (fichiers audio)
Le jeu joue des sons synthétisés par défaut. Un son peut être remplacé par un fichier : mets-le dans `assets/sfx/` et déclare-le dans `assets/sfx/manifest.json` (`"nom": "fichier.mp3"`, ou `"nom": { "file": "fichier.mp3", "gain": 1.5 }` pour régler le volume). Sans fichier, le son synthétisé joue comme avant.

Noms utilisés par le jeu : `click`, `place`, `upgrade`, `coin`, `win`, `lose`, `gacha`, `lr`, `bless`, `hit`, `kiki`, `beam`, `masenko`, `kame`, `bullet`, `water`, `potion`, `boom`, `stun`.
Déjà en fichier : `click`, `place`, `upgrade`, `coin`, `win`, `lose`, `gacha`, `bless`.

⚠️ N'ajoute que des sons dont tu as le droit de te servir (CC0, libres de droits ou faits par toi) : le dépôt est public.

Crédits sons : [Kenney – Interface Sounds](https://kenney.nl/assets/interface-sounds) (CC0), voir `assets/sfx/LICENSE-Kenney.txt`.
