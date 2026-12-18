/* ==========  DONNÉES DU JEU  ========== */
const A = (p) => 'assets/' + p + '.png';
const seq = (dir, name, n) => Array.from({ length: n }, (_, i) => A(`${dir}/${name}${i}`));

const SPRITES = {
  megumin: {
    idle: seq('megumin', 'idle', 4), melee: seq('megumin', 'melee', 5), throw: seq('megumin', 'throw', 3),
    charge: [A('megumin/charge')], down: [A('megumin/down')], stun: [A('megumin/stun')], portrait: A('megumin/portrait'),
  },
  bulma: {
    idle: seq('bulma', 'idle', 2), cheer: seq('bulma', 'cheer', 2), down: [A('bulma/down')],
    moto: A('bulma/moto'), lab: A('bulma/lab'), capsule: A('bulma/capsule'), portrait: A('bulma/portrait'),
  },
  aqua: { idle: seq('aqua', 'idle', 4), atk: seq('aqua', 'atk', 3), portrait: A('aqua/portrait') },
  enemies: { ch1: { normal: seq('enemies', 'normal', 4), powerful: seq('enemies', 'powerful', 4), haste: seq('enemies', 'fast', 4), boss: seq('enemies', 'boss', 4) } },
  // chapitre 1 : mêmes ennemis, boss différent selon le niveau
  _ch1boss: { 2: seq('enemies', 'boss2_', 4), 3: seq('enemies', 'boss3_', 4), 4: seq('enemies', 'boss4_', 4), 5: seq('enemies', 'boss5_', 4) },
  anby: { idle: seq('anby', 'idle', 2), slash: seq('anby', 'slash', 3) },
  billy: { idle: seq('billy', 'idle', 2), shoot: seq('billy', 'shoot', 2) },
  freischutz: { idle: seq('freischutz', 'idle', 3), aim: [A('freischutz/aim')], bullet: A('freischutz/bullet'), ring: A('freischutz/ring'), portrait: A('freischutz/portrait') },
  pink: { idle: seq('pink', 'idle', 4), throw: seq('pink', 'throw', 3), sing: seq('pink', 'sing', 19), battle: seq('pink', 'battle', 5), bthrow: seq('pink', 'bthrow', 5), cat: seq('pink', 'cat', 4), spark: seq('pink', 'spark', 8), bomb: A('pink/bomb'), portrait: A('pink/portrait') },
  naruto: { idle: seq('naruto', 'idle', 4), throw: seq('naruto', 'throw', 4), run: seq('naruto', 'run', 7), smoke: seq('naruto', 'smoke', 6), kunai: A('naruto/kunai'), portrait: A('naruto/portrait') },
  nicole: { idle: seq('nicole', 'idle', 4), swing: seq('nicole', 'swing', 4), shoot: seq('nicole', 'shoot', 3), hole: A('nicole/hole'), portrait: A('nicole/portrait') },
  goku: { idle: seq('goku', 'idle', 6), punch: seq('goku', 'punch', 4), kame: seq('goku', 'kame', 4), staff: seq('goku', 'staff', 7), portrait: A('goku/portrait') },
  gohan: {
    idle: seq('gohan', 'idle', 6), kiki: seq('gohan', 'kiki', 4), mas: seq('gohan', 'mas', 5), kame: seq('gohan', 'kame', 7),
    down: [A('gohan/down')], aura: [A('gohan/aura')], portrait: A('gohan/portrait'),
  },
  trunks: {
    idle: seq('trunks', 'idle', 4), trans: seq('trunks', 'trans', 11),
    kiki: seq('trunks', 'kiki', 4), pairmas: seq('trunks', 'pairmas', 5), portrait: A('trunks/portrait'),
  },
  fx: {
    masenko: A('fx/masenko_beam'), kame: A('fx/kame_beam'), kikiBall: A('fx/kiki_ball'),
    kikiCyan: A('fx/kiki_cyan'), kikiCyan2: A('fx/kiki_cyan2'), pairA: A('fx/pair_beam_a'), pairB: A('fx/pair_beam_b'),
    swirl: A('fx/swirl'), dballs: Array.from({ length: 7 }, (_, i) => A('fx/db' + (i + 1))), potionFire: A('fx/potion_fire'), potionBomb: A('fx/potion_bomb'), circles: A('fx/magic_circles'),
  },
};

const RARITY = {
  R:   { rate: 50, color: '#8ec5ff', label: 'R' },
  SR:  { rate: 24, color: '#c58bff', label: 'SR' },
  SSR: { rate: 5,  color: '#ffd45e', label: 'SSR' },
  LR:  { rate: 1,  color: '#ff5e7e', label: 'LR' },
};
const PITY_LR = 50;
const SUMMON_COST = { 1: 100, 10: 900 };
const MAX_LEVEL = 6;

/* Chaque upgrade : name, desc, cost (en cash de combat), mods = bonus de stats cumulés */
const CHARACTERS = {
  freischutz: {
    id: 'freischutz', name: 'Der Freischütz', title: 'Le tireur aux sept balles magiques', rarity: 'SSR', cost: 300, maxPlace: 1,
    portrait: SPRITES.freischutz.portrait, idle: 'freischutz',
    base: { dmg: 38, range: 85, cd: 1.5 },
    pathNames: ['Flamme bleue', 'The seven magic bullets'],
    passives: [
      { n: 'Coup de crosse', d: 'Frappe de la crosse en tenant le canon (courte portée).', p: 0, lv: 0 },
      { n: 'Balle de flamme bleue', d: 'Tire une balle en ligne droite qui traverse toute la map (portée de visée limitée). Elle inflige la Flamme bleue : un burn bleu qui amplifie (+60%) le burn que l\'ennemi avait déjà. Il arrête les coups de crosse.', p: 0, lv: 3 },
      { n: 'The seven magic bullets', d: 'À la dernière amélioration, il arrête la crosse et tire 7 balles magiques, une toutes les 8 s : chaque tir est plus fort et plus large. Le 7e touche toute la map, puis Der Freischütz disparaît (non remboursé).', p: 1, lv: 6 },
    ],
    paths: [
      [
        { name: 'Crosse lourde', desc: '+20% dégâts.', cost: 150, mods: { dmg: 1.2 } },
        { name: 'Poigne de fer', desc: '+15% dégâts, +10 portée.', cost: 280, mods: { dmg: 1.15, range: 10 } },
        { name: 'Balle de flamme bleue', desc: 'Remplace la crosse : une balle en ligne (toute la map) qui inflige la Flamme bleue. Long délai.', cost: 480, mods: { dmg: 1.0 }, unlock: 'bullet' },
        { name: 'Poudre maudite', desc: '+25% dégâts.', cost: 800, mods: { dmg: 1.25 } },
        { name: 'Flamme ardente', desc: 'Flamme bleue plus longue et plus puissante, tire plus vite. +20% dégâts.', cost: 1300, mods: { dmg: 1.2 }, unlock: 'bullet2' },
        { name: 'Balle perforante', desc: 'Balle plus large, délai encore réduit. +35% dégâts.', cost: 2000, mods: { dmg: 1.35 }, unlock: 'bullet3' },
      ],
      [
        { name: 'Crosse du maudit', desc: '+30% dégâts de crosse.', cost: 150, mods: { dmg: 1.3 } },
        { name: 'Poigne de fer', desc: '+25% dégâts, +10 portée.', cost: 280, mods: { dmg: 1.25, range: 10 } },
        { name: 'Coup de grâce', desc: '+30% dégâts.', cost: 480, mods: { dmg: 1.3 } },
        { name: 'Pacte scellé', desc: '+30% dégâts.', cost: 800, mods: { dmg: 1.3 } },
        { name: 'Dernier pas', desc: '+35% dégâts.', cost: 1300, mods: { dmg: 1.35 } },
        { name: 'The seven magic bullets', desc: 'Il arrête la crosse et tire 7 balles (1 toutes les 8 s) de plus en plus fortes et larges. Le 7e tir touche toute la map, puis il meurt (non remboursé).', cost: 2000, mods: { dmg: 1.2 }, unlock: 'seven' },
      ],
    ],
  },
  nicole_ssr: {
    id: 'nicole_ssr', name: 'Nicole Demara', title: 'La négociatrice de Cunning Hares', rarity: 'SSR', cost: 250, maxPlace: 2, evolved: true,
    portrait: SPRITES.nicole.portrait, idle: 'nicole',
    base: { dmg: 20, range: 115, cd: 0.5 },
    pathNames: ['Cunning Hares', 'Singularité'],
    passives: [
      { n: 'Coups de valise', d: 'Frappes rapides de la valise (courte portée).', p: 0, lv: 0 },
      { n: 'Cunning Hares', d: 'Chaque coup rapporte beaucoup d\'argent (+3 💰, puis +5 et +8). Anby et Billy apparaissent à ses côtés : Anby donne des coups d\'épée électrique (stun 3 s + éclair qui rebondit sur 5 ennemis à 50% des dégâts et 1 s de stun) ; Billy tire autour de lui toutes les ~20 s (AoE totale).', p: 0, lv: 3 },
      { n: 'Trou noir', d: 'Tire un trou noir plus gros et plus spectaculaire (~5 s) qui blesse les ennemis et les ralentit de 30%. Attente ~3 s. Remplace ses coups.', p: 1, lv: 3 },
      { n: 'Gravité renforcée', d: 'Les ennemis dans le trou noir sont ralentis de 30% (au lieu de 10% pour Nicole R).', p: 1, lv: 3 },
    ],
    paths: [
      [
        { name: 'Négociation musclée', desc: '+30% dégâts.', cost: 150, mods: { dmg: 1.3 } },
        { name: 'Valise blindée', desc: '+25% dégâts, +30 portée.', cost: 280, mods: { dmg: 1.25, range: 30 } },
        { name: 'Cunning Hares', desc: 'Chaque coup rapporte +3 💰. Anby (épée électrique, stun) et Billy (tir en zone toutes les ~20 s) apparaissent à ses côtés.', cost: 480, mods: { dmg: 1.1 }, unlock: 'ally' },
        { name: 'Gros contrat', desc: '+40% dégâts, +15 portée.', cost: 800, mods: { dmg: 1.4, range: 15 } },
        { name: 'Prime de risque', desc: '+5 💰 par coup. Anby frappe plus vite, Billy tire toutes les ~17 s. +30% dégâts.', cost: 1300, mods: { dmg: 1.3 }, unlock: 'ally2' },
        { name: 'Monopole', desc: '+8 💰 par coup. Anby encore plus vite, Billy toutes les ~14 s. +50% dégâts.', cost: 2000, mods: { dmg: 1.5 }, unlock: 'ally3' },
      ],
      [
        { name: 'Calcul froid', desc: '+30% dégâts.', cost: 150, mods: { dmg: 1.3 } },
        { name: 'Valise lourde', desc: '+25% dégâts, +10 portée.', cost: 280, mods: { dmg: 1.25, range: 10 } },
        { name: 'Trou noir', desc: 'Tire un gros trou noir (~5 s) qui blesse et ralentit de 30% les ennemis. Attente ~3 s. Remplace ses coups.', cost: 480, mods: { dmg: 1.2 }, unlock: 'hole' },
        { name: 'Singularité', desc: '+40% dégâts.', cost: 800, mods: { dmg: 1.4 } },
        { name: 'Recharge rapide', desc: 'Moins d\'attente entre deux trous noirs. +30% dégâts.', cost: 1300, mods: { dmg: 1.3 }, unlock: 'hole2' },
        { name: 'Horizon des événements', desc: 'Trou noir encore plus large et plus long. +50% dégâts.', cost: 2000, mods: { dmg: 1.5 }, unlock: 'hole3' },
      ],
    ],
  },
  pink: {
    id: 'pink', name: 'Pink', title: 'L\'idole aux chats et aux bombes', rarity: 'SR', cost: 180, maxPlace: 2,
    portrait: SPRITES.pink.portrait, idle: 'pink',
    base: { dmg: 21, range: 150, cd: 1.35 },
    pathNames: ['Bombes-pièges', 'Concert'],
    passives: [
      { n: 'Chatons express', d: 'Lance 3 petits chats à la suite, très vite, qui poursuivent un ennemi.', p: 0, lv: 0 },
      { n: 'Bombes-pièges', d: 'Remplace les chats : toutes les 8 s elle pose 2 bombes sur le chemin (même sans ennemi en vue) qui durent 20 s. Quand un ennemi les touche, elles explosent en ligne (étincelles).', p: 0, lv: 3 },
      { n: 'Concert', d: 'Elle garde ses chats mais se met à chanter : toutes les tours dans sa zone gagnent des dégâts et de la portée.', p: 1, lv: 3 },
    ],
    paths: [
      [
        { name: 'Chats affûtés', desc: '+25% dégâts.', cost: 90, mods: { dmg: 1.25 } },
        { name: 'Lancer précis', desc: '+25% dégâts, +10 portée.', cost: 160, mods: { dmg: 1.25, range: 10 } },
        { name: 'Bombes-pièges', desc: 'Remplace les chats : 2 bombes toutes les 8 s sur le chemin (20 s), explosion en ligne au contact.', cost: 280, mods: { dmg: 1.1 }, unlock: 'bomb' },
        { name: 'Poudre renforcée', desc: '+40% dégâts.', cost: 460, mods: { dmg: 1.4 } },
        { name: 'Triple pose', desc: '3 bombes par lancer. +30% dégâts.', cost: 740, mods: { dmg: 1.3 }, unlock: 'bomb2' },
        { name: 'Réaction en chaîne', desc: 'Explosion en ligne beaucoup plus longue. +60% dégâts.', cost: 1150, mods: { dmg: 1.6 }, unlock: 'bomb3' },
      ],
      [
        { name: 'Chats affûtés', desc: '+25% dégâts.', cost: 90, mods: { dmg: 1.25 } },
        { name: 'Lancer précis', desc: '+25% dégâts, +10 portée.', cost: 160, mods: { dmg: 1.2, range: 10, cd: 0.9 } },
        { name: 'Concert', desc: 'Elle chante : +10% dégâts et +10 portée pour toutes les tours dans sa zone.', cost: 280, mods: { dmg: 1.1 }, unlock: 'conc' },
        { name: 'Voix d\'or', desc: '+40% dégâts à ses chats.', cost: 460, mods: { dmg: 1.4 } },
        { name: 'Rappel', desc: 'Concert amélioré : +17% dégâts, +18 portée. Zone plus grande.', cost: 740, mods: { dmg: 1.2 }, unlock: 'conc2' },
        { name: 'Tournée mondiale', desc: 'Concert ultime : +25% dégâts, +28 portée. +50% dégâts à ses chats.', cost: 1150, mods: { dmg: 1.5 }, unlock: 'conc3' },
      ],
    ],
  },
  naruto: {
    id: 'naruto', name: 'Naruto (enfant)', title: 'Le petit ninja qui veut devenir Hokage', rarity: 'R', cost: 100, maxPlace: 3,
    portrait: SPRITES.naruto.portrait, idle: 'naruto',
    base: { dmg: 18, range: 135, cd: 0.95 },
    pathNames: ['Clones de la route', 'Clones kunai'],
    passives: [
      { n: 'Clones d\'attaque', d: 'Les clones kunai font 50% des dégâts de Naruto ; les clones de la route en font 150%.', p: 0, lv: 0 },
      { n: 'Clones de la route', d: 'Ses kunai restent faibles, mais il invoque un clone sur le chemin, côté base, qui remonte vers les ennemis (un toutes les ~22 s).', p: 0, lv: 3 },
      { n: 'Clones kunai', d: '2 clones apparaissent à ses côtés et lancent des kunai en rafale (50% des dégâts).', p: 1, lv: 3 },
    ],
    paths: [
      [
        { name: 'Entraînement ninja', desc: '+25% dégâts.', cost: 55, mods: { dmg: 1.25 } },
        { name: 'Kunai affûtés', desc: '+25% dégâts, +10 portée.', cost: 100, mods: { dmg: 1.25, range: 10 } },
        { name: 'Clone de la route', desc: 'Ses kunai deviennent plus faibles, mais un clone apparaît sur le chemin côté base toutes les ~22 s (150% des dégâts).', cost: 180, mods: { dmg: 1.1 }, unlock: 'pclone' },
        { name: 'Chakra amélioré', desc: '+40% dégâts.', cost: 300, mods: { dmg: 1.4 } },
        { name: 'Invocation rapide', desc: 'Un clone toutes les ~18 s, qui dure plus longtemps. +30% dégâts.', cost: 500, mods: { dmg: 1.3 }, unlock: 'pclone2' },
        { name: 'Armée de clones', desc: 'Un clone toutes les ~15 s, jusqu\'à 4 en même temps. +60% dégâts.', cost: 780, mods: { dmg: 1.6 }, unlock: 'pclone3' },
      ],
      [
        { name: 'Visée', desc: '+25% dégâts.', cost: 55, mods: { dmg: 1.25 } },
        { name: 'Lancer rapide', desc: '+25% dégâts, +10 portée.', cost: 100, mods: { dmg: 1.2, range: 10, cd: 0.9 } },
        { name: 'Clones kunai', desc: '2 clones apparaissent à ses côtés et spamment des kunai (50% des dégâts chacun).', cost: 180, mods: { dmg: 1.1 }, unlock: 'kclone' },
        { name: 'Pluie de kunai', desc: '+40% dégâts.', cost: 300, mods: { dmg: 1.4 } },
        { name: 'Clones agiles', desc: 'Les clones lancent plus vite. +30% dégâts.', cost: 500, mods: { dmg: 1.3 }, unlock: 'kclone2' },
        { name: 'Tempête de kunai', desc: '+60% dégâts, les clones lancent encore plus vite.', cost: 780, mods: { dmg: 1.6 }, unlock: 'kclone3' },
      ],
    ],
  },
  nicole: {
    id: 'nicole', name: 'Nicole', title: 'La businesswoman à la valise', rarity: 'R', cost: 100, maxPlace: 3,
    portrait: SPRITES.nicole.portrait, idle: 'nicole',
    base: { dmg: 11, range: 100, cd: 0.55 },
    pathNames: ['Valise en or', 'Trou noir'],
    passives: [
      { n: 'Coups rentables', d: 'Chaque coup de valise rapporte un peu d\'argent (bien moins que Bulma) : +1 💰 puis jusqu\'à +3 par coup.', p: 0, lv: 3 },
      { n: 'Trou noir', d: 'Tire un trou noir qui reste ~5 s sur le terrain et blesse les ennemis à répétition, puis ~3 s d\'attente avant le suivant. Elle perd ses coups de valise.', p: 1, lv: 3 },
      { n: 'Gravité', d: 'Les ennemis dans le trou noir sont ralentis de 10%.', p: 1, lv: 3 },
    ],
    paths: [
      [
        { name: 'Négociation musclée', desc: '+25% dégâts.', cost: 55, mods: { dmg: 1.25 } },
        { name: 'Valise renforcée', desc: '+25% dégâts, +25 portée.', cost: 100, mods: { dmg: 1.25, range: 25 } },
        { name: 'Coups rentables', desc: 'Chaque coup de valise rapporte +1 💰.', cost: 180, mods: { dmg: 1.1 }, unlock: 'cash' },
        { name: 'Gros contrat', desc: '+40% dégâts, +15 portée.', cost: 300, mods: { dmg: 1.4, range: 15 } },
        { name: 'Pourboires', desc: '+2 💰 par coup, frappe plus vite.', cost: 500, mods: { dmg: 1.2, cd: 0.85 }, unlock: 'cash2' },
        { name: 'Empire commercial', desc: '+3 💰 par coup. +50% dégâts, +15 portée.', cost: 780, mods: { dmg: 1.5, range: 15 }, unlock: 'cash3' },
      ],
      [
        { name: 'Calcul froid', desc: '+25% dégâts.', cost: 55, mods: { dmg: 1.25 } },
        { name: 'Valise lourde', desc: '+25% dégâts, +10 portée.', cost: 100, mods: { dmg: 1.25, range: 10 } },
        { name: 'Trou noir', desc: 'Tire un trou noir (~5 s) qui blesse et ralentit de 10% les ennemis. Attente ~3 s. Remplace ses coups.', cost: 180, mods: { dmg: 1.1, range: 50 }, unlock: 'hole' },
        { name: 'Singularité', desc: '+40% dégâts.', cost: 300, mods: { dmg: 1.4 } },
        { name: 'Recharge rapide', desc: 'Moins d\'attente entre deux trous noirs. +30% dégâts.', cost: 500, mods: { dmg: 1.3 }, unlock: 'hole2' },
        { name: 'Horizon des événements', desc: 'Trou noir plus large et plus long. +50% dégâts.', cost: 780, mods: { dmg: 1.5 }, unlock: 'hole3' },
      ],
    ],
  },
  goku: {
    id: 'goku', name: 'Goku (enfant)', title: 'Le petit garçon à la queue de singe', rarity: 'R', cost: 100, maxPlace: 3,
    portrait: SPRITES.goku.portrait, idle: 'goku',
    base: { dmg: 20, range: 90, cd: 1.1 },
    pathNames: ['Bâton magique', 'Kamehameha'],
    passives: [
      { n: 'Esprit combatif', d: '+5% de dégâts par autre tour posée sur le terrain (max +25%).', p: 0, lv: 0 },
      { n: 'Bâton magique', d: 'Fait tourner son bâton : frappe TOUS les ennemis dans sa portée (petite portée, long délai). Il perd alors son coup de poing.', p: 0, lv: 3 },
      { n: 'Kamehameha', d: 'Tire un Kamehameha en ligne (portée un peu plus grande, délai plus court). Il perd alors son coup de poing.', p: 1, lv: 3 },
    ],
    paths: [
      [
        { name: 'Entraînement', desc: '+25% dégâts.', cost: 55, mods: { dmg: 1.25 } },
        { name: 'Poigne ferme', desc: '+25% dégâts, +10 portée.', cost: 100, mods: { dmg: 1.25, range: 10 } },
        { name: 'Bâton magique', desc: 'Fait tourner son bâton : frappe tous les ennemis à portée (zone, long délai). Remplace le coup de poing.', cost: 180, mods: { dmg: 1.1 }, unlock: 'staff' },
        { name: 'Force du singe', desc: '+40% dégâts.', cost: 300, mods: { dmg: 1.4 } },
        { name: 'Rotation rapide', desc: 'Le bâton tourne plus souvent. +30% dégâts.', cost: 500, mods: { dmg: 1.3 }, unlock: 'staff2' },
        { name: 'Maître du bâton', desc: '+60% dégâts, rotation encore plus rapide.', cost: 780, mods: { dmg: 1.6 }, unlock: 'staff3' },
      ],
      [
        { name: 'Concentration', desc: '+25% dégâts.', cost: 55, mods: { dmg: 1.25 } },
        { name: 'Ki croissant', desc: '+25% dégâts, +15 portée.', cost: 100, mods: { dmg: 1.25, range: 15 } },
        { name: 'Kamehameha', desc: 'Tire un Kamehameha en ligne (portée plus grande, délai plus court). Remplace le coup de poing.', cost: 180, mods: { dmg: 1.1, range: 30 }, unlock: 'gkame' },
        { name: 'Ki explosif', desc: '+40% dégâts.', cost: 300, mods: { dmg: 1.4 } },
        { name: 'Kamehameha rapide', desc: 'Le Kamehameha se recharge plus vite. +30% dégâts.', cost: 500, mods: { dmg: 1.3 }, unlock: 'gkame2' },
        { name: 'Kamehameha ultime', desc: '+60% dégâts, rayon plus large et encore plus rapide.', cost: 780, mods: { dmg: 1.6 }, unlock: 'gkame3' },
      ],
    ],
  },
  megumin: {
    id: 'megumin', name: 'Megumin', title: 'Archimage de l\'Explosion', rarity: 'LR', cost: 250, maxPlace: 2,
    portrait: SPRITES.megumin.portrait, idle: 'megumin',
    base: { dmg: 75, range: 135, cd: 0.8 },
    passives: [
      { n: 'Brûlure', d: 'Les coups de bâton infligent Brûlure (10%/s pendant 5 s).', p: 0, lv: 1 },
      { n: 'Potions de feu', d: 'Lance des potions en zone qui brûlent.', p: 0, lv: 3 },
      { n: 'Aqua', d: 'Aqua ralentit un ennemi ou buff (+25% dégâts, 8 s) et purifie un allié (retire stun/affaiblissement).', p: 1, lv: 3 },
      { n: 'Explosion', d: 'Compétence active géante, puis Megumin est stun 30 s.', p: 1, lv: 5 },
    ],
    pathNames: ['Alchimiste du feu', 'Duo Aqua & Explosion'],
    paths: [
      [
        { name: 'Bâton enflammé', desc: '+50% dégâts. Chaque coup inflige Brûlure (10%/s pendant 5s).', cost: 150, mods: { dmg: 1.5 } },
        { name: 'Prise renforcée', desc: '+25% dégâts, +15 portée.', cost: 250, mods: { dmg: 1.25, range: 15 } },
        { name: 'Potions de feu', desc: 'Lance des potions de feu en AoE (brûlure).', cost: 500, mods: { dmg: 1.2 }, unlock: 'firePotion' },
        { name: 'Alchimie avancée', desc: '+55% dégâts, +33% vitesse.', cost: 800, mods: { dmg: 1.55, cd: 0.75 } },
        { name: 'Potions explosives', desc: 'Les potions deviennent explosives : AoE plus large, plus de dégâts.', cost: 1300, mods: { dmg: 1.3 }, unlock: 'explosivePotion' },
        { name: 'Maîtresse des flammes', desc: '+85% dégâts, brûlure 15%/s.', cost: 2200, mods: { dmg: 1.85 }, unlock: 'burn2' },
      ],
      [
        { name: 'Concentration', desc: '+45% dégâts.', cost: 150, mods: { dmg: 1.45 } },
        { name: 'Ruban de mana', desc: '+25% vitesse, +10 portée.', cost: 250, mods: { cd: 0.8, range: 10 } },
        { name: 'Aqua arrive !', desc: 'Aqua apparaît : laser d\'eau (ralentit -10% / 10s) ou buff + purification d\'un allié.', cost: 600, mods: { dmg: 1.2 }, unlock: 'aqua' },
        { name: 'Bénédiction', desc: '+55% dégâts. Aqua tire plus souvent.', cost: 900, mods: { dmg: 1.55 }, unlock: 'aqua2' },
        { name: 'EXPLOSION !', desc: 'Compétence active : explosion énorme (3500% dégâts, zone géante) puis Megumin est stun 30s.', cost: 1500, mods: { dmg: 1.3 }, unlock: 'explosion' },
        { name: 'Pouvoir ultime', desc: '+85% dégâts, l\'Explosion recharge plus vite.', cost: 2400, mods: { dmg: 1.85 }, unlock: 'explosion2' },
      ],
    ],
  },
  gohan: {
    id: 'gohan', name: 'Mirai Gohan', title: 'Super Saiyan du futur', rarity: 'LR', cost: 300, maxPlace: 2,
    portrait: SPRITES.gohan.portrait, idle: 'gohan',
    base: { dmg: 160, range: 210, cd: 1.2 },
    passives: [
      { n: 'Masenko', d: 'Laser en ligne qui remplace les kikohas.', p: 0, lv: 3 },
      { n: 'Kamehameha', d: 'Compétence active : ligne énorme.', p: 0, lv: 5 },
      { n: 'Soutien de Trunks', d: 'Un stun est retiré mais -50% de dégâts pendant sa durée.', p: 1, lv: 3 },
      { n: 'Double Masenko', d: 'Gohan et Trunks tirent chacun un Masenko, plus large et plus puissant.', p: 1, lv: 6 },
    ],
    pathNames: ['Guerrier solitaire', 'Duo Gohan & Trunks'],
    paths: [
      [
        { name: 'Entraînement', desc: '+30% dégâts.', cost: 150, mods: { dmg: 1.3 } },
        { name: 'Aura dorée', desc: '+25% dégâts, +15 portée.', cost: 250, mods: { dmg: 1.25, range: 15 } },
        { name: 'Masenko', desc: 'Masenko : laser jaune en ligne qui remplace les kikohas, +90 portée.', cost: 550, mods: { dmg: 1.2 }, unlock: 'masenko' },
        { name: 'Ki surchargé', desc: '+55% dégâts, +33% vitesse.', cost: 850, mods: { dmg: 1.55, cd: 0.75 } },
        { name: 'Kamehameha', desc: 'Compétence active : Kamehameha à une main (ligne énorme, 2200% dégâts).', cost: 1400, mods: { dmg: 1.3 }, unlock: 'kamehameha' },
        { name: 'Pleine puissance', desc: '+85% dégâts, Kamehameha recharge plus vite.', cost: 2300, mods: { dmg: 1.85 }, unlock: 'kame2' },
      ],
      [
        { name: 'Discipline', desc: '+30% dégâts.', cost: 150, mods: { dmg: 1.3 } },
        { name: 'Esprit du futur', desc: '+25% vitesse, +10 portée.', cost: 250, mods: { cd: 0.8, range: 10 } },
        { name: 'Trunks arrive !', desc: 'Trunks rejoint Gohan : kikohas à deux. Passif : un stun est retiré mais -50% dégâts pendant sa durée.', cost: 650, mods: { dmg: 1.2 }, unlock: 'trunks' },
        { name: 'Coordination', desc: '+55% dégâts.', cost: 950, mods: { dmg: 1.55 } },
        { name: 'Fusion des tirs', desc: '+30% dégâts, +25% vitesse.', cost: 1500, mods: { dmg: 1.3, cd: 0.8 } },
        { name: 'Double Masenko', desc: 'Gohan & Trunks lancent un double Masenko en ligne, plus large et plus puissant.', cost: 2500, mods: { dmg: 1.5 }, unlock: 'doubleMasenko' },
      ],
    ],
  },
  bulma: {
    id: 'bulma', name: 'Bulma', title: 'Génie de la Capsule Corp', rarity: 'SSR', cost: 150, maxPlace: 1, farm: true,
    portrait: SPRITES.bulma.portrait, idle: 'bulma',
    base: { dmg: 0, range: 0, cd: 1 }, farmBase: { wave: 15 },
    passives: [
      { n: 'Revenus par seconde', d: '+💰 toutes les 10 s, uniquement pendant une vague.', p: 0, lv: 3 },
      { n: 'Capsule Corp', d: 'Revenus à chaque fin de manche, de plus en plus gros.', p: 1, lv: 1 },
      { n: 'Chasseuse de Dragon Balls', d: 'Chaque manche : 50% de trouver une Dragon Ball. 7 réunies = Shenron (1 vœu de placement max par partie).', p: 0, lv: 6 },
    ],
    pathNames: ['Motarde (💰 toutes les 10 s)', 'Capsule Corp (💰 par manche)'],
    paths: [
      [
        { name: 'Moto Capsule', desc: 'Bulma enfourche sa moto. (Les revenus par seconde commencent au niveau 3.)', cost: 100, tick: 0, unlock: 'moto' },
        { name: 'Moteur turbo', desc: 'Moteur amélioré. (Revenus dès le niveau 3.)', cost: 170, tick: 0 },
        { name: 'Réservoir étendu', desc: 'Démarre les revenus : +13 💰 toutes les 10 s (pendant les vagues).', cost: 280, tick: 13 },
        { name: 'Radar à Dragon Balls', desc: '+18 💰 toutes les 10 s.', cost: 460, tick: 18 },
        { name: 'Moto de course', desc: '+25 💰 toutes les 10 s.', cost: 760, tick: 25 },
        { name: 'Chasseuse de Dragon Balls', desc: '+34 💰 / 10 s. Chaque manche : 50% de trouver une Dragon Ball. Les 7 réunies = Shenron !', cost: 1300, tick: 34, unlock: 'dragonballs' },
      ],
      [
        { name: 'Petit labo', desc: '+40 💰 par manche.', cost: 250, wave: 40 },
        { name: 'Brevets Capsule', desc: '+75 💰 par manche.', cost: 450, wave: 75 },
        { name: 'Capsule Corp', desc: 'La Capsule Corp apparaît : +130 💰 par manche.', cost: 800, wave: 130, unlock: 'capsule' },
        { name: 'Nouvelle usine', desc: '+200 💰 par manche.', cost: 1400, wave: 200 },
        { name: 'Marché mondial', desc: '+300 💰 par manche.', cost: 2400, wave: 300 },
        { name: 'Empire Capsule', desc: '+450 💰 par manche.', cost: 3800, wave: 450 },
      ],
    ],
  },
};
const BANNER_TEST = {
  id: 'test', name: 'Bannière Test', desc: 'Megumin & Mirai Gohan (LR) · Bulma (SSR) · Goku, Naruto & Nicole (R)',
  pools: { R: ['goku', 'naruto', 'nicole'], SR: ['pink'], SSR: ['bulma', 'freischutz'], LR: ['megumin', 'gohan'] },
};

/* Ennemis */
const ENEMY_TYPES = {
  normal:   { name: 'Normal',     color: '#6fd36f', hp: 100, speed: 55, reward: 12, size: 15 },
  powerful: { name: 'Powerful',     color: '#d08a4a', hp: 300, speed: 42, reward: 25, size: 19 },
  haste:    { name: 'Rapide',      color: '#58c9ff', hp: 80,  speed: 50, reward: 14, size: 13 },
  boss:     { name: 'Boss',   color: '#c53a5a', hp: 2600, speed: 26, reward: 400, size: 34 },
};

/* Chapitres & niveaux */
for (const k of [2, 3, 4, 5]) SPRITES.enemies['ch1b' + k] = Object.assign({}, SPRITES.enemies.ch1, { boss: SPRITES._ch1boss[k] });
const CH1_PATH = [[-40, 150], [1000, 150], [1000, 360], [260, 360], [260, 570], [1320, 570]];
/* vagues des niveaux 2 à 5 : n vagues, difficulté croissante, boss à la fin (+ mini-boss au milieu dès le niveau 4) */
function mkWaves(n, lvl, bossMul) {
  const out = [];
  for (let i = 1; i <= n; i++) {
    const w = [], k = i + lvl * 1.5, pw = Math.min(5, 1 + Math.floor(i / 3));
    if (i % 4 === 0) w.push({ t: 'powerful', n: 2 + Math.floor(k / 4), gap: 1.5, p: pw });
    else if (i % 3 === 0) w.push({ t: 'haste', n: 5 + Math.floor(k / 2), gap: 0.75 });
    else w.push({ t: 'normal', n: 6 + Math.floor(k * 0.9), gap: Math.max(0.6, 1.1 - k * 0.02) });
    if (i % 2 === 0) w.push({ t: 'haste', n: 3 + Math.floor(k / 3), gap: 0.8 });
    if (i % 5 === 0 && lvl >= 3) w.push({ t: 'powerful', n: 1 + Math.floor(lvl / 2), gap: 2, p: Math.min(5, pw + 1) });
    if (i === n) w.push({ t: 'boss', n: 1, gap: 1, hpMul: bossMul }, { t: 'normal', n: 8 + lvl * 2, gap: 1.0 });
    out.push(w);
  }
  return out;
}
const CH2_PATH = [[-40, 150], [380, 150], [380, 340], [1000, 340], [1000, 540], [250, 540], [250, 650], [1320, 650]];
const CHAPTERS = [
  {
    id: 1, name: 'Chapitre 1 – Plaines de test', levels: [
      {
        id: '1-1', name: 'Niveau test', available: true, startCash: 550, baseHp: 25, hpStep: 0.06, skin: 'ch1', theme: 'zzz',
        path: [[-40, 150], [1000, 150], [1000, 360], [260, 360], [260, 570], [1320, 570]],
        waves: [
          [{ t: 'normal', n: 5, gap: 1.3 }],
          [{ t: 'normal', n: 8, gap: 1.0 }],
          [{ t: 'haste', n: 5, gap: 1.0 }],
          [{ t: 'normal', n: 5, gap: 1.1 }, { t: 'powerful', n: 2, gap: 1.8, p: 1 }],
          [{ t: 'haste', n: 6, gap: 0.8 }, { t: 'normal', n: 6, gap: 0.9 }],
          [{ t: 'powerful', n: 4, gap: 1.5, p: 1 }],
          [{ t: 'haste', n: 7, gap: 0.7 }, { t: 'powerful', n: 3, gap: 1.3, p: 1 }],
          [{ t: 'boss', n: 1, gap: 1, hpMul: 0.5 }, { t: 'normal', n: 8, gap: 1.1 }],
        ],
      },
      { id: '1-2', name: 'Niveau 2', available: true, startCash: 600, baseHp: 22, hpStep: 0.09, skin: 'ch1b2', bossH: 105, theme: 'zzz', path: CH1_PATH, waves: mkWaves(10, 1, 0.7) },
      { id: '1-3', name: 'Niveau 3', available: true, startCash: 650, baseHp: 20, hpStep: 0.1, skin: 'ch1b3', bossH: 145, theme: 'zzz', path: CH1_PATH, waves: mkWaves(12, 2, 0.9) },
      { id: '1-4', name: 'Niveau 4', available: true, startCash: 700, baseHp: 20, hpStep: 0.11, skin: 'ch1b4', bossH: 139, theme: 'zzz', path: CH1_PATH, waves: mkWaves(14, 3, 1.1) },
      { id: '1-5', name: 'Niveau 5', available: true, startCash: 750, baseHp: 18, hpStep: 0.12, drop: { item: 'nicole_case', chance: 0.10 }, skin: 'ch1b5', bossH: 123, theme: 'zzz', path: CH1_PATH, waves: mkWaves(16, 4, 1.4) },
    ],
  },
  {
    id: 2, name: 'Chapitre 2 – Le village caché', levels: [
      { id: '2-1', name: 'Niveau 1', available: true, startCash: 600, baseHp: 22, hpStep: 0.1, skin: 'ch1', theme: 'leaf', path: CH2_PATH, waves: mkWaves(10, 1, 0.8) }, // ennemis provisoires (en attendant les sprites du chapitre 2)
      { id: '2-2', name: 'Niveau 2', available: false },
      { id: '2-3', name: 'Niveau 3', available: false },
      { id: '2-4', name: 'Niveau 4', available: false },
      { id: '2-5', name: 'Niveau 5', available: false },
    ],
  },
];
/* Objets (drops) et évolutions */
const ITEMS = { nicole_case: { name: 'Valise de Nicole', icon: 'assets/items/nicole_case.png' } };
const EVOLUTIONS = { nicole: { to: 'nicole_ssr', item: 'nicole_case', itemN: 1, gems: 5000 } };
const LEVEL_GEMS = 100, CHAPTER_GEMS = 500;

/* Mode infini : vagues générées sans fin (voir Battle.waveDef) */
const INFINITE_LEVEL = {
  id: 'infinite', chId: 1, name: 'Mode Infini – Chapitre 1', infinite: true, skin: 'ch1', theme: 'zzz', available: true, startCash: 500, baseHp: 20,
  path: CHAPTERS[0].levels[0].path, waves: [],
};

/* Un mode infini par chapitre (même décor, même chemin et mêmes ennemis que le chapitre) */
const infiniteOf = (ch) => { if (ch.id === 1) return INFINITE_LEVEL; if (!ch._inf) { const l0 = ch.levels[0]; ch._inf = Object.assign({}, INFINITE_LEVEL, { id: 'infinite-' + ch.id, chId: ch.id, name: 'Mode Infini – Chapitre ' + ch.id, skin: l0.skin, theme: l0.theme, path: l0.path, bgm: CH_BGM[ch.id] }); } return ch._inf; };
/* Musique par chapitre (ids YouTube), utilisée pour le story ET le mode infini du chapitre */
const CH_BGM = { 1: '1GH_MBfrqcs', 2: 'TyPg7dBUqPE' };
const BASE_HP = 20; // vie de la base (cœurs) : identique dans tous les niveaux, story et infini
CHAPTERS.forEach((ch) => ch.levels.forEach((l) => { l.bgm = CH_BGM[ch.id]; l.baseHp = BASE_HP; }));
INFINITE_LEVEL.bgm = CH_BGM[1]; INFINITE_LEVEL.baseHp = BASE_HP;
const SKIP_AFTER = 30; // secondes avant de pouvoir lancer la vague suivante sans attendre la fin de la vague en cours
const INFINITE_GEMS_EVERY = 15, INFINITE_GEMS = 100;

const WISH_DMG = 0.2, WISH_STUN = 20; // vœux de Shenron : +20% dégâts (permanent), stun des ennemis 20 s, +1 placement max
