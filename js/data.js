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
  megumin: {
    idle: seq('megumin', 'idle', 4), melee: seq('megumin', 'melee', 5), throw: seq('megumin', 'throw', 3),
    charge: [A('megumin/charge')], down: [A('megumin/down')], stun: [A('megumin/stun')], portrait: A('megumin/portrait'),
  },
  bulma: {
    idle: seq('bulma', 'idle', 2), cheer: seq('bulma', 'cheer', 2), down: [A('bulma/down')],
    moto: A('bulma/moto'), lab: A('bulma/lab'), capsule: A('bulma/capsule'), portrait: A('bulma/portrait'),
  },
  aqua: { idle: seq('aqua', 'idle', 4), atk: seq('aqua', 'atk', 3), portrait: A('aqua/portrait') },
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
  megumin: {
    idle: seq('megumin', 'idle', 4), melee: seq('megumin', 'melee', 5), throw: seq('megumin', 'throw', 3),
    charge: [A('megumin/charge')], down: [A('megumin/down')], stun: [A('megumin/stun')], portrait: A('megumin/portrait'),
  },
  bulma: {
    idle: seq('bulma', 'idle', 2), cheer: seq('bulma', 'cheer', 2), down: [A('bulma/down')],
    moto: A('bulma/moto'), lab: A('bulma/lab'), capsule: A('bulma/capsule'), portrait: A('bulma/portrait'),
  },
  aqua: { idle: seq('aqua', 'idle', 4), atk: seq('aqua', 'atk', 3), portrait: A('aqua/portrait') },
  megumin: {
    idle: seq('megumin', 'idle', 4), melee: seq('megumin', 'melee', 5), throw: seq('megumin', 'throw', 3),
    charge: [A('megumin/charge')], down: [A('megumin/down')], stun: [A('megumin/stun')], portrait: A('megumin/portrait'),
  },
  bulma: {
    idle: seq('bulma', 'idle', 2), cheer: seq('bulma', 'cheer', 2), down: [A('bulma/down')],
    moto: A('bulma/moto'), lab: A('bulma/lab'), capsule: A('bulma/capsule'), portrait: A('bulma/portrait'),
  },
  aqua: { idle: seq('aqua', 'idle', 4), atk: seq('aqua', 'atk', 3), portrait: A('aqua/portrait') },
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
        { name: 'Entraînement', desc: '+25% dégâts.', cost: 80, mods: { dmg: 1.25 } },
        { name: 'Poigne ferme', desc: '+25% dégâts, +10 portée.', cost: 140, mods: { dmg: 1.25, range: 10 } },
        { name: 'Bâton magique', desc: 'Fait tourner son bâton : frappe tous les ennemis à portée (zone, long délai). Remplace le coup de poing.', cost: 260, mods: { dmg: 1.1 }, unlock: 'staff' },
        { name: 'Force du singe', desc: '+40% dégâts.', cost: 420, mods: { dmg: 1.4 } },
        { name: 'Rotation rapide', desc: 'Le bâton tourne plus souvent. +30% dégâts.', cost: 700, mods: { dmg: 1.3 }, unlock: 'staff2' },
        { name: 'Maître du bâton', desc: '+60% dégâts, rotation encore plus rapide.', cost: 1100, mods: { dmg: 1.6 }, unlock: 'staff3' },
      ],
      [
        { name: 'Concentration', desc: '+25% dégâts.', cost: 80, mods: { dmg: 1.25 } },
        { name: 'Ki croissant', desc: '+25% dégâts, +15 portée.', cost: 140, mods: { dmg: 1.25, range: 15 } },
        { name: 'Kamehameha', desc: 'Tire un Kamehameha en ligne (portée plus grande, délai plus court). Remplace le coup de poing.', cost: 260, mods: { dmg: 1.1, range: 30 }, unlock: 'gkame' },
        { name: 'Ki explosif', desc: '+40% dégâts.', cost: 420, mods: { dmg: 1.4 } },
        { name: 'Kamehameha rapide', desc: 'Le Kamehameha se recharge plus vite. +30% dégâts.', cost: 700, mods: { dmg: 1.3 }, unlock: 'gkame2' },
        { name: 'Kamehameha ultime', desc: '+60% dégâts, rayon plus large et encore plus rapide.', cost: 1100, mods: { dmg: 1.6 }, unlock: 'gkame3' },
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
  id: 'test', name: 'Bannière Test', desc: 'Megumin & Mirai Gohan (LR) · Bulma (SSR) · Goku (R)',
  pools: { R: ['goku'], SR: [], SSR: ['bulma'], LR: ['megumin', 'gohan'] },
};

/* Ennemis */
const ENEMY_TYPES = {
  normal:   { name: 'Slime',     color: '#6fd36f', hp: 100, speed: 55, reward: 12, size: 15 },
  powerful: { name: 'Golem',     color: '#d08a4a', hp: 300, speed: 42, reward: 25, size: 19 },
  haste:    { name: 'Loup',      color: '#58c9ff', hp: 80,  speed: 50, reward: 14, size: 13 },
  boss:     { name: 'Gardien',   color: '#c53a5a', hp: 2600, speed: 26, reward: 400, size: 34 },
};

/* Chapitres & niveaux */
const CHAPTERS = [
  {
    id: 1, name: 'Chapitre 1 – Plaines de test', levels: [
      {
        id: '1-1', name: 'Niveau test', available: true, startCash: 400, baseHp: 20,
        path: [[-40, 150], [1000, 150], [1000, 360], [260, 360], [260, 570], [1320, 570]],
        waves: [
          [{ t: 'normal', n: 6, gap: 1.2 }],
          [{ t: 'normal', n: 10, gap: 0.9 }],
          [{ t: 'haste', n: 6, gap: 0.9 }],
          [{ t: 'normal', n: 6, gap: 1 }, { t: 'powerful', n: 3, gap: 1.6, p: 1 }],
          [{ t: 'haste', n: 8, gap: 0.7 }, { t: 'normal', n: 8, gap: 0.8 }],
          [{ t: 'powerful', n: 5, gap: 1.4, p: 2 }],
          [{ t: 'haste', n: 10, gap: 0.6 }, { t: 'powerful', n: 4, gap: 1.2, p: 1 }],
          [{ t: 'boss', n: 1, gap: 1, hpMul: 0.8 }, { t: 'normal', n: 10, gap: 1 }],
        ],
      },
      { id: '1-2', name: 'Niveau 2', available: false },
      { id: '1-3', name: 'Niveau 3', available: false },
      { id: '1-4', name: 'Niveau 4', available: false },
      { id: '1-5', name: 'Niveau 5', available: false },
    ],
  },
];
const LEVEL_GEMS = 100, CHAPTER_GEMS = 500;

/* Mode infini : vagues générées sans fin (voir Battle.waveDef) */
const INFINITE_LEVEL = {
  id: 'infinite', name: 'Mode Infini', infinite: true, available: true, startCash: 500, baseHp: 20,
  path: CHAPTERS[0].levels[0].path, waves: [],
};

const SKIP_AFTER = 30; // secondes avant de pouvoir lancer la vague suivante sans attendre la fin de la vague en cours
const INFINITE_GEMS_EVERY = 15, INFINITE_GEMS = 100;

const WISH_DMG = 0.2, WISH_STUN = 20; // vœux de Shenron : +20% dégâts (permanent), stun des ennemis 20 s, +1 placement max
