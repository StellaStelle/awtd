const PAIR_SPREAD = 34;
/* ==========  MOTEUR DE COMBAT  ========== */
const W = 1280, H = 720;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const rnd = (a, b) => a + Math.random() * (b - a);

class Battle {
  constructor(canvas, level, teamIds, hooks) {
    this.cv = canvas; this.ctx = canvas.getContext('2d'); this.level = level; this.hooks = hooks;
    this.team = teamIds; this.cash = level.startCash; this.baseHp = level.baseHp; this.maxBaseHp = level.baseHp;
    this.units = []; this.enemies = []; this.beams = []; this.proj = []; this.pclones = []; this.holes = []; this.bombs = []; this.fbullets = []; this.fx = []; this.texts = []; this.timers = [];
    this.wave = 0; this.waveT = 0; this.awarded = 0; this.earned = 0; this.waveActive = false; this.spawnQ = []; this.t = 0; this.speed = 1; this.freeze = false; this.over = false;
    this.shake = 0; this.flash = 0; this.placing = null; this.mouse = { x: 0, y: 0 }; this.selected = null; this.auto = false;
    // chemin
    this.pts = level.path.map((p) => ({ x: p[0], y: p[1] })); this.segs = []; this.total = 0;
    for (let i = 0; i < this.pts.length - 1; i++) { const a = this.pts[i], b = this.pts[i + 1], l = Math.hypot(b.x - a.x, b.y - a.y); this.segs.push({ a, b, l, s: this.total }); this.total += l; }
    this.balls = new Set(); this.wishDmg = 0; this.enemyStun = 0; this.extraPlace = {}; this.rounds = 0; this.pendingShenron = false; this.slotWish = false;
    this.uid = 1;
  }
  posAt(d) {
    d = Math.max(0, Math.min(this.total, d));
    for (const s of this.segs) if (d <= s.s + s.l) { const f = (d - s.s) / s.l; return { x: s.a.x + (s.b.x - s.a.x) * f, y: s.a.y + (s.b.y - s.a.y) * f }; }
    const e = this.pts[this.pts.length - 1]; return { x: e.x, y: e.y };
  }
  distToPath(x, y) {
    let m = 1e9;
    for (const s of this.segs) {
      const dx = s.b.x - s.a.x, dy = s.b.y - s.a.y; let t = ((x - s.a.x) * dx + (y - s.a.y) * dy) / (s.l * s.l); t = Math.max(0, Math.min(1, t));
      m = Math.min(m, Math.hypot(x - (s.a.x + dx * t), y - (s.a.y + dy * t)));
    } return m;
  }
  canPlace(x, y) {
    if (x < 30 || x > W - 30 || y < 70 || y > H - 20) return false;
    if (this.distToPath(x, y) < 52) return false;
    return !this.units.some((u) => Math.hypot(u.x - x, u.y - y) < 46);
  }
  /* ---- unités ---- */
  stats(u, noAura) {
    const c = CHARACTERS[u.id]; const s = { dmg: c.base.dmg, range: c.base.range, cd: c.base.cd };
    for (let p = 0; p < 2; p++) for (let i = 0; i < u.lv[p]; i++) { const m = c.paths[p][i].mods || {}; if (m.dmg) s.dmg *= m.dmg; if (m.range) s.range += m.range; if (m.cd) s.cd *= m.cd; }
    if (this.has(u, 'masenko')) s.range += 90;
    if (u.id === 'goku') s.dmg *= 1 + 0.05 * Math.min(5, this.units.length - 1);
    s.dmg *= 1 + this.wishDmg;
    if (!noAura) { const c = this.concertOf(u, true); if (c) { s.dmg *= 1 + c.d; s.range += c.rg; } }
    if (u.buff > 0) s.dmg *= 1.25; if (u.weak > 0) s.dmg *= 0.6; if (u.half > 0) s.dmg *= 0.5;
    return s;
  }
  has(u, k) { const c = CHARACTERS[u.id]; for (let p = 0; p < 2; p++) for (let i = 0; i < u.lv[p]; i++) if (c.paths[p][i].unlock === k) return true; return false; }
  ups(u) { return u.lv[0] + u.lv[1]; }
  canUpgrade(u, p) {
    if (u.lv[p] >= MAX_LEVEL) return false; const o = 1 - p;
    if (u.lv[o] > 2 && u.lv[p] >= 2) return false; // l'autre chemin dépasse 2 -> ce chemin plafonné à 2
    return true;
  }
  upCost(u, p) { return CHARACTERS[u.id].paths[p][u.lv[p]].cost; }
  maxPlaceOf(id) { return CHARACTERS[id].maxPlace + (this.extraPlace[id] || 0); }
  placedOf(id) { return this.units.filter((u) => u.id === id).length; }
  canPlaceMore(id) { return this.placedOf(id) < this.maxPlaceOf(id); }
  place(id, x, y) {
    const c = CHARACTERS[id]; if (!this.canPlaceMore(id) || this.cash < c.cost || !this.canPlace(x, y)) return false;
    this.cash -= c.cost; const u = { uid: this.uid++, id, x, y, lv: [0, 0], paid: c.cost, t: { a: 0.3, b: 2, c: 3, d: 2 }, stun: 0, weak: 0, buff: 0, half: 0, exhaust: 0, abCd: 0, anim: null, face: 1, barrage: null, aq: null, tr: false, farmT: 10 };
    this.units.push(u); Audio_.sfx('place'); this.hooks.change(); return u;
  }
  upgrade(u, p) {
    if (!this.canUpgrade(u, p)) return false; const cost = this.upCost(u, p); if (this.cash < cost) return false;
    this.cash -= cost; const upg = CHARACTERS[u.id].paths[p][u.lv[p]]; u.lv[p]++; u.paid += cost; Audio_.sfx('upgrade');
    this.float(u.x, u.y - 70, 'LEVEL UP', '#ffe36e');
    if (upg.unlock === 'kclone') this.makeKclones(u);
    if (upg.unlock === 'aqua') { u.aq = { t: 2, x: u.x + 38, y: u.y + 4, anim: 0 }; }
    if (upg.unlock === 'trunks') {
      u.tr = true; this.freeze = true; u.trans = { t: 0, d: 3.2 }; Audio_.duck(true); Audio_.jingle('kame'); this.float(u.x, u.y - 120, 'TRUNKS ARRIVE !', '#ffe45e');
      this.timers.push({ t: 0.8, f: () => Audio_.sfx('beam') }, { t: 1.4, f: () => { Audio_.sfx('upgrade'); this.flash = 0.5; } }, { t: 3.2, f: () => { Audio_.duck(false); u.trans = null; this.freeze = false; this.flash = 0.4; Audio_.sfx('lr'); } });
    }
    if (upg.unlock === 'explosion' || upg.unlock === 'kamehameha') u.abCd = 5;
    this.hooks.change(); return true;
  }
  sell(u) { this.cash += Math.floor(u.paid * 0.6); this.units = this.units.filter((x) => x !== u); if (this.selected === u) this.selected = null; this.hooks.change(); }
  ability(u) {
    if (this.freeze || this.over || u.stun > 0 || u.exhaust > 0 || u.abCd > 0) return;
    if (u.id === 'megumin' && this.has(u, 'explosion')) { this.freeze = true; this.hooks.cinematic('explosion', u, () => this.runExplosion(u)); }
    else if (u.id === 'gohan' && this.has(u, 'kamehameha')) { this.freeze = true; this.hooks.cinematic('kame', u, () => this.runKame(u)); }
  }
  /* ---- vagues ---- */
  canSkip() { return this.waveActive && this.waveT >= SKIP_AFTER && this.wave < this.waveCount() && !this.over; }
  startWave() { // lance la vague suivante ; pendant une vague en cours, possible seulement après SKIP_AFTER secondes
    if (this.over || this.wave >= this.waveCount() || (this.waveActive && !this.canSkip())) return;
    if (this.waveActive) this.roundEnd(); // la manche en cours est passée : elle compte comme terminée
    const w = this.waveDef(this.wave), base = this.waveActive ? this.spawnT : 0; if (!this.waveActive) this.spawnT = 0;
    let t = base + 0.2; for (const g of w) for (let i = 0; i < g.n; i++) { this.spawnQ.push({ at: t, g }); t += g.gap; }
    this.waveT = 0; this.waveActive = true; this.wave++; this.hooks.change();
  }
  waveCount() { return this.level.infinite ? Infinity : this.level.waves.length; }
  waveDef(i) { // i = index (0-based) ; mode infini : vagues générées
    if (!this.level.infinite) return this.level.waves[i];
    const n = i + 1, w = [{ t: 'normal', n: 5 + Math.floor(n * 1.6), gap: Math.max(0.35, 1.1 - n * 0.02) }];
    if (n >= 3 && n % 2 === 1) w.push({ t: 'haste', n: 4 + Math.floor(n * 0.9), gap: Math.max(0.3, 0.8 - n * 0.015) });
    if (n >= 4) w.push({ t: 'powerful', n: 2 + Math.floor(n / 2), gap: 1.3, p: Math.min(5, 1 + Math.floor((n - 4) / 3)) });
    if (n % 10 === 0) w.push({ t: 'boss', n: 1 + Math.floor(n / 30), gap: 3, hpMul: 0.4 + n / 25 });
    return w;
  }
  spawn(g) {
    const T = ENEMY_TYPES[g.t], w1 = this.wave - 1, bd = (g.t === 'boss' && this.wave >= 50) ? Math.max(0.5, 1 - 0.012 * (this.wave - 49)) : 1, k = this.level.infinite ? (1 + 0.16 * w1) * Math.pow(1.045, w1) : 1 + w1 * (this.level.hpStep ?? 0.12);
    this.enemies.push({ id: this.uid++, type: g.t, d: 0, hp: T.hp * k * (g.hpMul || 1) * bd, max: T.hp * k * (g.hpMul || 1) * bd, p: g.p || 0, burn: [], slow: 0, slowMul: 1, bossT: 5, x: this.pts[0].x, y: this.pts[0].y, hit: 0 });
  }
  enemySpeed(e) {
    const T = ENEMY_TYPES[e.type]; let s = T.speed * (this.level.infinite ? Math.min(1.5, 1 + 0.012 * (this.wave - 1)) : 1);
    if (e.type === 'haste') s *= Math.max(0.55, 3.4 - 2.9 * (e.d / this.total));
    if (e.slow > 0) s *= e.slowMul; return s;
  }
  /* ---- dégâts ---- */
  damage(e, n, color) {
    if (e.hp <= 0) return; e.hp -= n; e.hit = 0.05; this.float(e.x + rnd(-8, 8), e.y - 22, Math.round(n), color || '#fff');
    if (e.hp <= 0) { this.cash += Math.round(ENEMY_TYPES[e.type].reward * (this.level.infinite ? 1 + 0.06 * (this.wave - 1) : 1)); this.fx.push({ k: 'puff', x: e.x, y: e.y, t: 0, d: 0.4, c: ENEMY_TYPES[e.type].color }); this.hooks.change(); }
  }
  burn(e, dps, dur) { e.burn = [{ dps, t: dur, tick: 0 }]; }
  slowE(e, m, dur) { e.slow = dur; e.slowMul = m; }
  float(x, y, text, color) { this.texts.push({ x, y, text, color, t: 0 }); }
  aoe(x, y, r, n, opts = {}) {
    r *= 1.2; // zones circulaires élargies
    for (const e of this.enemies) if (e.hp > 0 && Math.hypot(e.x - x, e.y - y) <= r) { this.damage(e, n, opts.color); if (opts.burn) this.burn(e, opts.burn, 5); if (opts.slow) this.slowE(e, 0.9, 10); }
    this.fx.push({ k: 'ring', x, y, r, t: 0, d: 0.45, c: opts.ring || '#ffb347' });
  }
  eligible(u, range) { // ennemis que l'unité peut frapper (powerful N => unité améliorée N)
    const m = u.tgt || 'first', dist = (e) => Math.hypot(e.x - u.x, e.y - u.y);
    const cmp = { first: (a, b) => b.d - a.d, last: (a, b) => a.d - b.d, close: (a, b) => dist(a) - dist(b), strong: (a, b) => b.hp - a.hp, weak: (a, b) => a.hp - b.hp,
      shield: (a, b) => ((b.p > 0 || b.type === 'boss') - (a.p > 0 || a.type === 'boss')) || b.d - a.d }[m] || ((a, b) => b.d - a.d);
    return this.enemies.filter((e) => e.hp > 0 && e.p <= this.ups(u) && Math.hypot(e.x - u.x, e.y - u.y) <= range).sort(cmp);
  }
  applyStun(u, dur) {
    if (this.has(u, 'trunks')) { u.half = Math.max(u.half, dur); this.float(u.x, u.y - 70, 'Stun annulé (-50%)', '#7ee2ff'); return; }
    u.stun = Math.max(u.stun, dur); Audio_.sfx('stun');
  }
  /* ---- mise à jour ---- */
  update(rdt) {
    if (this.over) return; const dt = rdt * this.speed;
    for (let i = this.fx.length - 1; i >= 0; i--) { const f = this.fx[i]; f.t += rdt; if (f.t >= f.d) this.fx.splice(i, 1); }
    for (let i = this.texts.length - 1; i >= 0; i--) { const t = this.texts[i]; t.t += rdt; t.y -= 24 * rdt; if (t.t > 0.9) this.texts.splice(i, 1); }
    if (this.cutscene) this.cutscene.t += rdt;
    for (const u of this.units) if (u.trans) u.trans.t += rdt;
    this.shake = Math.max(0, this.shake - rdt * 2); this.flash = Math.max(0, this.flash - rdt * 1.5);
    for (let i = this.timers.length - 1; i >= 0; i--) { const tm = this.timers[i]; tm.t -= rdt; if (tm.t <= 0) { this.timers.splice(i, 1); tm.f(); } }
    if (this.freeze) return;
    if (this.pendingShenron) { this.pendingShenron = false; this.summonShenron(); return; }
    if (this.enemyStun > 0) this.enemyStun = Math.max(0, this.enemyStun - dt);
    this.t += dt; if (this.waveActive) this.waveT += dt;
    // spawn
    if (this.spawnQ.length) { this.spawnT += dt; while (this.spawnQ.length && this.spawnQ[0].at <= this.spawnT) this.spawn(this.spawnQ.shift().g); }
    // ennemis
    for (const e of this.enemies) {
      if (e.hp <= 0) continue; e.hit = Math.max(0, e.hit - dt);
      if (e.slow > 0) e.slow -= dt;
      if (e.blue > 0) e.blue -= dt; for (const b of e.burn) { b.t -= dt; b.tick += dt; if (b.tick >= 1) { b.tick -= 1; this.damage(e, b.dps * (e.blue > 0 ? e.blueMul || 1.6 : 1), e.blue > 0 ? '#5ab0ff' : '#ff8a3d'); } } e.burn = e.burn.filter((b) => b.t > 0);
      if (e.stunT > 0) e.stunT -= dt;
      if (this.enemyStun <= 0 && !(e.stunT > 0)) { e.d += this.enemySpeed(e) * dt; const p = this.posAt(e.d); e.x = p.x; e.y = p.y; }
      if (e.type === 'boss' && this.enemyStun <= 0) { e.bossT -= dt; if (e.bossT <= 0) { e.bossT = 8; this.bossAttack(e); } }
      if (e.d >= this.total) { e.hp = 0; e.leaked = true; if (e.type === 'boss') this.baseHp = 0; else this.baseHp -= (e.type === 'powerful' ? 2 : 1); this.shake = 0.4; this.hooks.change(); }
    }
    this.enemies = this.enemies.filter((e) => e.hp > 0 && !e.leaked ? true : false);
    // unités
    for (const u of this.units) this.updateUnit(u, dt);
    this.updateBeams(dt);
    // projectiles
    this.updatePclones(dt); this.updateHoles(dt); this.updateBombs(dt); this.updateFbullets(dt);
    for (let i = this.proj.length - 1; i >= 0; i--) { const p = this.proj[i]; if (this.updateProj(p, dt)) this.proj.splice(i, 1); }
    // fin de vague
    if (this.waveActive && !this.spawnQ.length && !this.enemies.length) {
      this.waveActive = false; this.roundEnd();
      if (this.level.infinite) { const due = Math.floor(this.wave / 15) - this.awarded; if (due > 0) { this.awarded += due; this.earned += due * 100; this.hooks.reward(due * 100); this.float(W / 2, 150, `🎁 +${due * 100} 💎 (vague ${Math.floor(this.wave / 15) * 15})`, '#7fe9ff'); } }
      const bonus = 60 + this.wave * 15; this.cash += bonus; this.float(W / 2, 110, `Vague ${this.wave} terminée  +${bonus}$`, '#9dff9d');
      if (this.wave >= this.waveCount()) { this.over = true; setTimeout(() => this.hooks.end(true), 900); }
      else if (this.auto) this.timers.push({ t: 2, f: () => this.startWave() });
      this.hooks.change();
    }
    if (this.baseHp <= 0 && !this.over) { this.over = true; this.baseHp = 0; Audio_.sfx('lose'); setTimeout(() => this.hooks.end(false), 700); this.hooks.change(); }
  }
  /* ---- Bulma : économie, Dragon Balls, Shenron ---- */
  farmStats(u) {
    const c = CHARACTERS[u.id], f = { tick: 0, wave: c.farmBase ? c.farmBase.wave : 0 };
    if (u.lv[0] >= 3) f.tick = c.paths[0][u.lv[0] - 1].tick || 0;
    if (u.lv[1] > 0) f.wave = c.paths[1][u.lv[1] - 1].wave || f.wave;
    return f;
  }
  gain(u, n) {
    this.cash += n; this.float(u.x + rnd(-10, 10), u.y - 100, '+' + n + '💰', '#ffe36e'); this.fx.push({ k: 'coin', x: u.x, y: u.y - 70, t: 0, d: 0.7 });
    u.anim = { n: 'cheer', t: 0, d: 0.5 }; Audio_.sfx('coin'); this.hooks.change();
  }
  updateFarm(u, dt) {
    const f = this.farmStats(u); if (f.tick <= 0 || !this.waveActive) return;
    u.farmT -= dt; if (u.farmT <= 0) { u.farmT += 10; this.gain(u, f.tick); }
  }
  roundEnd() { // une manche vient de se terminer (fin naturelle ou passée avec le skip)
    this.rounds++;
    for (const u of this.units) {
      if (!CHARACTERS[u.id].farm || u.stun > 0) continue;
      const f = this.farmStats(u); if (f.wave > 0) this.gain(u, f.wave);
      if (this.has(u, 'dragonballs') && Math.random() < 0.5) this.findBall(u);
    }
  }
  findBall(u) {
    const missing = [1, 2, 3, 4, 5, 6, 7].filter((n) => !this.balls.has(n)); if (!missing.length) return;
    const n = missing[Math.floor(Math.random() * missing.length)]; this.balls.add(n);
    this.float(u.x, u.y - 130, `Dragon Ball ${n}★`, '#ffb347'); this.fx.push({ k: 'ball', x: u.x, y: u.y - 90, n, t: 0, d: 1.5 }); Audio_.sfx('lr');
    if (this.balls.size >= 7) this.summonShenron(); this.hooks.change();
  }
  summonShenron() {
    if (this.freeze) { this.pendingShenron = true; return; }
    this.freeze = true; Audio_.sfx('boom');
    this.hooks.shenron((kind, id) => this.applyWish(kind, id));
  }
  applyWish(kind, id) {
    if (kind === 'dmg') { this.wishDmg += WISH_DMG; this.float(W / 2, 200, `⚔️ +${Math.round(this.wishDmg * 100)}% dégâts (permanent)`, '#ffb347'); }
    else if (kind === 'stun') { this.enemyStun = WISH_STUN; this.float(W / 2, 200, `❄️ Ennemis stun ${WISH_STUN}s`, '#9be7ff'); }
    else if (kind === 'slot' && !this.slotWish) { this.slotWish = true; this.extraPlace[id] = (this.extraPlace[id] || 0) + 1; this.float(W / 2, 200, `➕ ${CHARACTERS[id].name} : ${this.maxPlaceOf(id)} placements max`, '#9dff9d'); }
    this.balls.clear(); this.freeze = false; Audio_.sfx('win'); this.hooks.change();
  }
  bossAttack(e) {
    const cand = this.units.filter((u) => u.exhaust <= 0 && u.stun <= 0); if (!cand.length) return;
    const u = cand[Math.floor(Math.random() * cand.length)];
    this.fx.push({ k: 'ring', x: e.x, y: e.y, r: 90, t: 0, d: 0.6, c: '#ff3b6b' });
    if (Math.random() < 0.6) { this.applyStun(u, 4); this.float(u.x, u.y - 80, 'STUN !', '#ff5e7e'); }
    else { u.weak = 7; this.float(u.x, u.y - 80, 'Affaibli -40%', '#ff9bd0'); Audio_.sfx('stun'); }
  }
  updateUnit(u, dt) {
    for (const k of ['stun', 'weak', 'buff', 'half', 'exhaust', 'abCd']) if (u[k] > 0) u[k] = Math.max(0, u[k] - dt);
    if (u.anim) { u.anim.t += dt; if (u.anim.t >= u.anim.d) u.anim = null; }
    // Aqua agit même si Megumin est stun/épuisée
    if (u.aq) this.updateAqua(u, dt);
    if (u.stun > 0 || u.exhaust > 0) return;
    if (CHARACTERS[u.id].farm) { this.updateFarm(u, dt); return; }
    for (const k of ['a', 'b', 'c', 'd']) u.t[k] -= dt;
    const s = this.stats(u);
    const face = (tg) => { if (tg) u.face = tg.x >= u.x ? 1 : -1; };
    if (u.id === 'megumin') {
      const tg = this.eligible(u, s.range)[0];
      if (tg && u.t.a <= 0) { face(tg); u.t.a = s.cd; u.anim = { n: 'melee', t: 0, d: 0.4 }; this.damage(tg, s.dmg * 0.45, '#ffe0a0'); Audio_.sfx('hit'); if (u.lv[0] >= 1) this.burn(tg, s.dmg * (this.has(u, 'burn2') ? 0.15 : 0.10), 5); }
      if (this.has(u, 'firePotion') && u.t.b <= 0) {
        const pr = s.range + 110, tg2 = this.eligible(u, pr)[0];
        if (tg2) { face(tg2); const ex = this.has(u, 'explosivePotion'); u.t.b = (ex ? 3.2 : 3.6) * (s.cd / 1); u.anim = { n: 'throw', t: 0, d: 0.5 }; Audio_.sfx('potion');
          this.proj.push({ k: 'potion', rot: 0, x: u.x, y: u.y - 34, sx: u.x, sy: u.y - 34, tx: tg2.x, ty: tg2.y, t: 0, d: 0.7, ex, dmg: s.dmg * (ex ? 2.6 : 1.5), burn: s.dmg * (this.has(u, 'burn2') ? 0.15 : 0.10) }); }
      }
    } else if (u.id === 'nicole' || u.id === 'nicole_ssr') {
      const ss = u.id === 'nicole_ssr'; if (ss && this.has(u, 'ally')) this.updateNicoleAllies(u, dt, s);
      if (this.has(u, 'hole')) {
        const tg = this.eligible(u, s.range)[0];
        if (tg && u.t.a <= 0) {
          const dur = this.has(u, 'hole3') ? 6.5 : 5, wait = this.has(u, 'hole2') ? 2.2 : 3; face(tg); u.t.a = dur + wait; u.anim = { n: 'shoot', t: 0, d: 0.6 };
          const pr = this.posAt(tg.d + this.enemySpeed(tg) * 0.7); this.proj.push({ k: 'hole', x: u.x + u.face * 22, y: u.y - 34, tx: pr.x, ty: pr.y, speed: 380, owner: u, dur, r: 1.2 * (ss ? (this.has(u, 'hole3') ? 145 : 110) : (this.has(u, 'hole3') ? 100 : 75)), big: ss }); Audio_.sfx('beam');
        }
      } else {
        const tg = this.eligible(u, s.range)[0];
        if (tg && u.t.a <= 0) {
          face(tg); u.t.a = s.cd; u.anim = { n: 'swing', t: 0, d: 0.35 }; this.damage(tg, s.dmg, '#ffd0ec'); Audio_.sfx('hit');
          const g = ss ? (this.has(u, 'ally3') ? 8 : this.has(u, 'ally2') ? 5 : this.has(u, 'ally') ? 3 : 0) : (this.has(u, 'cash3') ? 3 : this.has(u, 'cash2') ? 2 : this.has(u, 'cash') ? 1 : 0);
          if (g) { this.cash += g; this.float(u.x + rnd(-8, 8), u.y - 90, '+' + g + '💰', '#ffe36e'); this.hooks.change(); }
        }
      }
    } else if (u.id === 'freischutz') {
      this.updateFreischutz(u, dt, s, face);
    } else if (u.id === 'pink') {
      const tg = this.eligible(u, s.range)[0];
      if (this.has(u, 'bomb')) {
        if (this.waveActive && u.t.b <= 0 && this.bombs.filter((b) => b.owner === u).length < 8) { u.t.b = 8; face(this.enemies.find((e) => e.hp > 0) || u); u.anim = { n: 'bthrow', t: 0, d: 1.0 }; this.timers.push({ t: 0.7, f: () => { if (!this.units.includes(u) || u.stun > 0) return; this.placeBombs(u, this.has(u, 'bomb2') ? 3 : 2, this.stats(u)); Audio_.sfx('place'); } }); }
      } else if (tg && u.t.a <= 0) {
        face(tg); u.t.a = s.cd; u.anim = { n: 'throw', t: 0, d: 0.5 };
        for (let i = 0; i < 3; i++) this.timers.push({ t: i * 0.13, f: () => { if (!this.units.includes(u) || u.stun > 0) return; const t2 = tg.hp > 0 ? tg : this.eligible(u, s.range + 40)[0]; if (t2) this.throwCat(u, t2, s.dmg * 0.5); } });
      }
    } else if (u.id === 'naruto') {
      const pc = this.has(u, 'pclone'), kc = this.has(u, 'kclone');
      const tg = this.eligible(u, s.range)[0];
      if (tg && u.t.a <= 0) { face(tg); u.t.a = s.cd; u.anim = { n: 'throw', t: 0, d: 0.3 }; this.throwKunai(u.x + u.face * 14, u.y - 30, tg, s.dmg * (pc ? 0.65 : 1)); }
      if (kc) {
        if (!u.kc) this.makeKclones(u);
        const rate = this.has(u, 'kclone3') ? 0.55 : this.has(u, 'kclone2') ? 0.7 : 0.85;
        for (const c of u.kc) {
          if (c.anim) { c.anim.t += dt; if (c.anim.t >= c.anim.d) c.anim = null; }
          c.t -= dt; if (c.t > 0) continue;
          const cx = u.x + c.ox, e = this.enemies.filter((e) => e.hp > 0 && e.p <= this.ups(u) && Math.hypot(e.x - cx, e.y - u.y) <= s.range).sort((a, b) => b.d - a.d)[0];
          if (e) { c.t = s.cd * rate; c.face = e.x >= cx ? 1 : -1; c.anim = { t: 0, d: 0.3 }; this.throwKunai(cx + c.face * 14, u.y - 30, e, s.dmg * 0.5); } else c.t = 0.15;
        }
      }
      if (pc && this.waveActive) {
        const cap = this.has(u, 'pclone3') ? 4 : this.has(u, 'pclone2') ? 3 : 2, every = this.has(u, 'pclone3') ? 15 : this.has(u, 'pclone2') ? 18 : 22;
        u.pcT = (u.pcT === undefined ? 3 : u.pcT) - dt;
        if (u.pcT <= 0 && this.pclones.filter((c) => c.owner === u).length < cap) {
          u.pcT = every; const life = this.has(u, 'pclone3') ? 26 : this.has(u, 'pclone2') ? 20 : 14, p0 = this.posAt(this.total - 8);
          this.pclones.push({ owner: u, d: this.total - 8, x: p0.x, y: p0.y, life, t: 0.3, face: -1, anim: null, walk: 0 }); this.fx.push({ k: 'smoke', x: p0.x, y: p0.y, t: 0, d: 0.5 }); Audio_.sfx('place');
        }
      }
    } else if (u.id === 'goku') {
      const tg = this.eligible(u, s.range)[0];
      if (this.has(u, 'staff') && u.t.b <= 0) {
        const all = this.eligible(u, s.range * 0.95);
        if (all.length) { face(all[0]); u.t.b = this.has(u, 'staff3') ? 2.8 : this.has(u, 'staff2') ? 3.5 : 4.5; u.anim = { n: 'staff', t: 0, d: 0.8 }; Audio_.sfx('potion');
          this.timers.push({ t: 0.35, f: () => { let n = 0; for (const e of this.eligible(u, s.range * 1.15)) { this.damage(e, s.dmg * 2.2, '#ff8a8a'); this.fx.push({ k: 'puff', x: e.x, y: e.y, t: 0, d: 0.3, c: '#ffb0b0' }); n++; } this.fx.push({ k: 'ring', x: u.x, y: u.y - 20, r: s.range * 1.15, t: 0, d: 0.45, c: '#ff5a5a' }); Audio_.sfx('hit'); } }); }
      }
      if (this.has(u, 'gkame') && u.t.c <= 0) {
        const tk = this.eligible(u, s.range + 40)[0];
        if (tk) { face(tk); u.t.c = this.has(u, 'gkame3') ? 3.8 : this.has(u, 'gkame2') ? 4.6 : 5.5; u.anim = { n: 'gkame', t: 0, d: 0.9 }; this.fireBeam(u, tk, { len: s.range + 150, w: this.has(u, 'gkame3') ? 70 : 46, dmg: s.dmg * 2.4, delay: 0.45, kind: 'kame' }); }
      }
      if (tg && u.t.a <= 0 && !this.has(u, 'staff') && !this.has(u, 'gkame')) { face(tg); u.t.a = s.cd; u.anim = { n: 'punch', t: 0, d: 0.35 }; this.damage(tg, s.dmg, '#ffe0a0'); Audio_.sfx('hit'); }
    } else if (u.id === 'gohan') {
      const mas = this.has(u, 'masenko'), dbl = this.has(u, 'doubleMasenko');
      const tg = this.eligible(u, s.range)[0];
      if (!mas) { // kikohas (remplacés par le Masenko dès qu'il est débloqué)
        if (u.barrage) { u.barrage.t -= dt; if (u.barrage.t <= 0 && u.barrage.left > 0) { u.barrage.t = 0.09; u.barrage.left--; const sx = u.x + u.face * 14 + (u.tr && u.barrage.left % 2 ? u.face * -30 : 0), ty = u.barrage.tg; this.proj.push({ k: 'kiki', x: sx, y: u.y - 26, tx: ty.x + rnd(-6, 6), ty: ty.y + rnd(-6, 6), speed: 520, dmg: u.barrage.each, cyan: u.tr }); Audio_.sfx('kiki'); } }
        if (tg && u.t.a <= 0 && !u.barrage) { face(tg); u.t.a = s.cd; const balls = u.tr ? 10 : 5; u.barrage = { left: balls, t: 0, tg, each: (s.dmg * (u.tr ? 1.25 : 1)) / balls }; u.anim = { n: 'kiki', t: 0, d: 0.1 * balls + 0.2 }; }
        if (u.barrage && u.barrage.left <= 0) u.barrage = null;
      } else if (tg && u.t.a <= 0) { // Masenko : laser en ligne, plus de portée
        face(tg); u.t.a = s.cd * 1.7; u.anim = { n: 'mas', t: 0, d: 0.7 }; this.fireBeam(u, tg, { len: s.range + 120, w: 64, dmg: s.dmg * 2.4, delay: 0.3 });
      }
      if (dbl && u.t.b <= 0) { // double Masenko (chemin Trunks) : ligne plus large
        const tg2 = this.eligible(u, s.range + 60)[0];
        if (tg2) { face(tg2); u.t.b = 6.5; u.anim = { n: 'pairmas', t: 0, d: 1.2 }; this.fireBeam(u, tg2, { len: s.range + 200, w: 70, dmg: s.dmg * 4.5, delay: 0.35, dbl: true }); }
      }
    }
  }
  updateHoles(dt) {
    for (let i = this.holes.length - 1; i >= 0; i--) {
      const h = this.holes[i]; h.life -= dt; h.tick -= dt;
      if (h.life <= 0 || !this.units.includes(h.owner)) { this.holes.splice(i, 1); continue; }
      const s = this.stats(h.owner);
      for (const e of this.enemies) if (e.hp > 0 && e.p <= this.ups(h.owner) && Math.hypot(e.x - h.x, e.y - h.y) <= h.r && !(e.slow > 0 && e.slowMul < (h.big ? 0.7 : 0.9))) this.slowE(e, h.big ? 0.7 : 0.9, 0.4);
      if (h.tick <= 0) { h.tick = 0.5; for (const e of this.enemies) if (e.hp > 0 && e.p <= this.ups(h.owner) && Math.hypot(e.x - h.x, e.y - h.y) <= h.r) { this.damage(e, s.dmg * 0.7, '#c9a0ff'); this.fx.push({ k: 'puff', x: e.x, y: e.y, t: 0, d: 0.2, c: '#9b5cff' }); } }
    }
  }
  /* concert de Pink : { r: rayon, d: bonus dégâts, rg: bonus portée } si 'u' est dans la zone d'une Pink qui chante (ou si u est cette Pink avec forTarget=false) */
  concertOf(u, forTarget) {
    let best = null;
    for (const b of this.units) {
      if (b.id !== 'pink' || b.stun > 0 || b.exhaust > 0 || !this.has(b, 'conc')) continue;
      const c3 = this.has(b, 'conc3'), c2 = this.has(b, 'conc2'), d = c3 ? 0.25 : c2 ? 0.17 : 0.10, rg = c3 ? 28 : c2 ? 18 : 10, r = this.stats(b, true).range * (c3 ? 1.35 : c2 ? 1.2 : 1.05);
      if (forTarget) { if (Math.hypot(u.x - b.x, u.y - b.y) > r) continue; if (!best || d > best.d) best = { r, d, rg }; } else if (b === u) return { r, d, rg };
    }
    return best;
  }
  updateBombs(dt) {
    for (let i = this.bombs.length - 1; i >= 0; i--) {
      const b = this.bombs[i]; b.life -= dt; b.arm -= dt;
      if (b.life <= 0 || !this.units.includes(b.owner)) { this.bombs.splice(i, 1); continue; }
      if (b.arm > 0) continue;
      const up = this.ups(b.owner);
      if (!this.enemies.some((e) => e.hp > 0 && e.p <= up && Math.hypot(e.x - b.x, e.y - b.y) < 26)) continue;
      this.bombs.splice(i, 1);
      const s = this.stats(b.owner), L = (this.has(b.owner, 'bomb3') ? 190 : 105) * 1.25, ca = Math.cos(b.ang), sa = Math.sin(b.ang);
      for (const e of this.enemies) { if (e.hp <= 0 || e.p > up) continue; const dx = e.x - b.x, dy = e.y - b.y, al = dx * ca + dy * sa, pe = -dx * sa + dy * ca; if (Math.abs(al) <= L && Math.abs(pe) <= 44) { this.damage(e, s.dmg * 2.4, '#ffb0e8'); this.fx.push({ k: 'puff', x: e.x, y: e.y, t: 0, d: 0.3, c: '#ffd0f0' }); } }
      this.fx.push({ k: 'spark', x: b.x, y: b.y - 6, ang: b.ang, len: L, t: 0, d: 0.55 }); this.fx.push({ k: 'ring', x: b.x, y: b.y, r: 40, t: 0, d: 0.35, c: '#ff8fd0' }); Audio_.sfx('boom'); this.shake = Math.max(this.shake, 0.08);
    }
  }
  throwCat(u, tg, dmg) { this.proj.push({ k: 'cat', x: u.x + u.face * 12, y: u.y - 34, tx: tg.x, ty: tg.y, tg, speed: 620, dmg }); Audio_.sfx('kiki'); }
  placeBombs(u, n, s) {
    const pts = []; for (let d = 30; d < this.total - 40; d += 14) { const p = this.posAt(d); if (Math.hypot(p.x - u.x, p.y - u.y) <= s.range && !this.bombs.some((b) => Math.hypot(b.x - p.x, b.y - p.y) < 42)) pts.push({ d, p }); }
    for (let i = 0; i < n && pts.length; i++) {
      const k = Math.floor(Math.random() * pts.length), { d, p } = pts.splice(k, 1)[0], a = this.posAt(d + 8), z = this.posAt(Math.max(0, d - 8));
      this.bombs.push({ x: p.x, y: p.y, ang: Math.atan2(a.y - z.y, a.x - z.x), life: 20, arm: 0.6, owner: u });
      this.fx.push({ k: 'puff', x: p.x, y: p.y, t: 0, d: 0.3, c: '#ff8fd0' });
    }
  }
  /* Der Freischütz : flamme bleue = burn bleu qui amplifie le burn déjà présent */
  blueFlame(e, dps, dur, mul) {
    const old = e.burn.reduce((m, b) => Math.max(m, b.dps), 0), oldT = e.burn.reduce((m, b) => Math.max(m, b.t), 0);
    e.burn = [{ dps: Math.max(dps, old), t: Math.max(dur, oldT), tick: 0 }]; e.blue = Math.max(e.blue || 0, dur); e.blueMul = Math.max(e.blueMul || 1.6, mul || 1.6);
  }
  /* portée réelle d'attaque (affichée à l'écran) : le tireur vise plus loin que sa crosse */
  attackRange(u) { const r = this.stats(u).range; if (u.id === 'freischutz') return this.has(u, 'seven') ? r + 330 : this.has(u, 'bullet') ? r + 300 : r; return r; }
  /* dégâts réellement infligés par attaque (affichés dans le panneau) */
  attackDmg(u) { const d = this.stats(u).dmg; if (u.id !== 'freischutz') return d; if (this.has(u, 'seven')) { const n = (u.shots || 0) + 1; return n >= 7 ? d * 57 : d * [1.6, 2.0, 2.5, 3.1, 3.8, 4.6][n - 1]; } return this.has(u, 'bullet') ? d * 3.0 : d; }
  fzShoot(u, tg, o) { // o: { w, dmg, len, blue: {dps, dur, mul}, seven }
    o = Object.assign({}, o, { w: o.w * 1.25 });
    const lead = 0.2, pr = this.posAt(tg.d + this.enemySpeed(tg) * lead), face = u.face || 1, ox = u.x + face * 53, oy = u.y - 70;
    const dx = pr.x - ox, dy = (pr.y - 6) - oy, l = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx);
    this.fx.push({ k: 'rings', x: ox, y: oy, ang, w: o.w, t: 0, d: 0.8 });
    this.timers.push({ t: 0.35, f: () => { if (!this.units.includes(u)) return; let nx = dx / l, ny = dy / l, an = ang; if (tg.hp > 0 && !tg.leaked && !o.seven) { const q = this.posAt(tg.d + this.enemySpeed(tg) * 0.08), qx = q.x - ox, qy = (q.y - 6) - oy, ql = Math.hypot(qx, qy) || 1; nx = qx / ql; ny = qy / ql; an = Math.atan2(qy, qx); } this.fbullets.push({ owner: u, x: ox, y: oy, nx, ny, ang: an, len: o.len, w: o.w, dmg: o.dmg, blue: o.blue, travel: 0, hit: new Set() }); Audio_.sfx('bullet'); this.shake = Math.max(this.shake, 0.1 + o.w / 400); } });
  }
  updateFbullets(dt) {
    for (let i = this.fbullets.length - 1; i >= 0; i--) {
      const b = this.fbullets[i]; b.travel += 2600 * dt; const up = this.ups(b.owner);
      for (const e of this.enemies) {
        if (e.hp <= 0 || b.hit.has(e.id) || e.p > up) continue;
        const px = e.x - b.x, py = e.y - b.y, t = px * b.nx + py * b.ny, perp = Math.abs(px * b.ny - py * b.nx);
        if (t > -20 && t <= b.travel && t < b.len && perp < b.w / 2 + ENEMY_TYPES[e.type].size) { b.hit.add(e.id); this.damage(e, b.dmg, '#8fc4ff'); if (b.blue) this.blueFlame(e, b.blue.dps, b.blue.dur, b.blue.mul); this.fx.push({ k: 'puff', x: e.x, y: e.y, t: 0, d: 0.35, c: '#6aa8ff' }); }
      }
      for (const a of this.units) { // tir allié : stun 2 s
        if (a === b.owner || b.hit.has('u' + a.uid)) continue;
        const px = a.x - b.x, py = (a.y - 30) - b.y, t = px * b.nx + py * b.ny, perp = Math.abs(px * b.ny - py * b.nx);
        if (t > 20 && t <= b.travel && t < b.len && perp < b.w / 2 + 18) { b.hit.add('u' + a.uid); a.stun = Math.max(a.stun || 0, 2); this.float(a.x, a.y - 90, '💫 Touché ! 2s', '#9bb8ff'); this.fx.push({ k: 'puff', x: a.x, y: a.y - 30, t: 0, d: 0.35, c: '#6aa8ff' }); this.hooks.change(); }
      }
      if (b.travel > b.len + 60) this.fbullets.splice(i, 1);
    }
  }
  updateFreischutz(u, dt, s, face) {
    if (this.has(u, 'seven')) {
      u.shots = u.shots || 0; u.fzT = (u.fzT === undefined ? 3 : u.fzT) - dt;
      if (u.dying) { u.dying -= dt; if (u.dying <= 0) { this.units = this.units.filter((x) => x !== u); if (this.selected === u) this.selected = null; this.float(u.x, u.y - 100, '☠ Der Freischütz disparaît', '#9bb8ff'); this.fx.push({ k: 'ring', x: u.x, y: u.y - 40, r: 90, t: 0, d: 0.7, c: '#5a8dff' }); this.hooks.change(); } return; }
      if (u.fzT > 0 || !this.waveActive) return;
      const n = u.shots + 1, alive = this.enemies.filter((e) => e.hp > 0);
      if (n < 7) {
        const tg = this.eligible(u, this.attackRange(u))[0]; if (!tg) return;
        face(tg); u.shots = n; u.fzT = 8; u.anim = { n: 'shoot', t: 0, d: 1.0 };
        const mult = [1.6, 2.0, 2.5, 3.1, 3.8, 4.6][n - 1];
        this.fzShoot(u, tg, { w: 28 + 12 * (n - 1), dmg: s.dmg * mult, len: 1600 });
        this.float(u.x, u.y - 110, `Balle ${n}/7`, '#9bb8ff');
      } else {
        if (!alive.length) return;
        face(alive.sort((a, b) => b.d - a.d)[0]); u.shots = 7; u.anim = { n: 'shoot', t: 0, d: 1.4 }; u.dying = 1.6; u.fzT = 99;
        this.float(u.x, u.y - 110, 'BALLE 7/7 !', '#ffd86b'); Audio_.sfx('boom');
        this.fx.push({ k: 'rings', x: u.x + (u.face || 1) * 53, y: u.y - 70, ang: u.face >= 0 ? 0 : Math.PI, w: 120, t: 0, d: 1.2 });
        this.timers.push({ t: 0.6, f: () => { this.shake = 0.6; Audio_.sfx('boom'); for (const e of this.enemies) { if (e.hp <= 0 || e.p > this.ups(u)) continue; this.damage(e, s.dmg * 57, '#9bd0ff'); this.fx.push({ k: 'puff', x: e.x, y: e.y, t: 0, d: 0.6, c: '#6aa8ff' }); this.blueFlame(e, s.dmg * 0.15, 6, 1.6); } this.fx.push({ k: 'bigflash', t: 0, d: 0.9 }); } });
      }
      return;
    }
    if (this.has(u, 'bullet')) {
      const tg = this.eligible(u, this.attackRange(u))[0];
      if (tg && u.t.b <= 0) {
        face(tg); const c3 = this.has(u, 'bullet3'), c2 = this.has(u, 'bullet2'); u.t.b = c3 ? 3.2 : c2 ? 4.0 : 5.0; u.anim = { n: 'shoot', t: 0, d: 0.9 };
        this.fzShoot(u, tg, { w: c3 ? 44 : 30, dmg: s.dmg * 3.0, len: 1600, blue: { dps: s.dmg * (c2 ? 0.22 : 0.14), dur: c2 ? 9 : 6, mul: c2 ? 2.0 : 1.6 } });
      }
      return;
    }
    const tg = this.eligible(u, s.range)[0];
    if (tg && u.t.a <= 0) { face(tg); u.t.a = s.cd; u.anim = { n: 'bash', t: 0, d: 0.45 }; this.timers.push({ t: 0.18, f: () => { if (tg.hp > 0) { this.damage(tg, s.dmg, '#e8e0c8'); this.fx.push({ k: 'puff', x: tg.x, y: tg.y, t: 0, d: 0.25, c: '#fff' }); Audio_.sfx('hit'); } } }); }
  }
  stunEnemy(e, sec) { e.stunT = Math.max(e.stunT || 0, e.type === 'boss' ? sec * 0.34 : sec); }
  /* Nicole Demara (SSR) : Anby (épée électrique) et Billy (tir en zone) */
  updateNicoleAllies(u, dt, s) {
    if (!u.al) { u.al = { anby: { ox: -46, t: 1.0, anim: null, face: 1 }, billy: { ox: 46, t: 8, anim: null, face: 1 } }; for (const c of Object.values(u.al)) this.fx.push({ k: 'smoke', x: u.x + c.ox, y: u.y, t: 0, d: 0.5 }); }
    const up = this.ups(u), a = u.al.anby, b = u.al.billy, c3 = this.has(u, 'ally3'), c2 = this.has(u, 'ally2');
    for (const c of [a, b]) if (c.anim) { c.anim.t += dt; if (c.anim.t >= c.anim.d) c.anim = null; }
    a.t -= dt; b.t -= dt;
    const ax = u.x + a.ox, bx = u.x + b.ox;
    if (a.t <= 0) {
      const R = s.range + 45, tg = this.enemies.filter((e) => e.hp > 0 && e.p <= up && Math.hypot(e.x - ax, e.y - u.y) <= R).sort((p, q) => q.d - p.d)[0];
      if (tg) {
        a.t = c3 ? 1.7 : c2 ? 2.2 : 2.8; a.face = tg.x >= ax ? 1 : -1; a.anim = { t: 0, d: 0.55 };
        this.timers.push({ t: 0.25, f: () => {
          if (!this.units.includes(u) || tg.hp <= 0) return;
          this.damage(tg, s.dmg * 2.2, '#9fe8ff'); this.stunEnemy(tg, 3); this.fx.push({ k: 'puff', x: tg.x, y: tg.y, t: 0, d: 0.3, c: '#9fe8ff' }); Audio_.sfx('hit');
          // éclair : rebondit sur 5 ennemis (50% des dégâts, 1 s de stun)
          let prev = tg; const hit = new Set([tg.id]);
          for (let i = 0; i < 5; i++) {
            const nx = this.enemies.filter((e) => e.hp > 0 && !hit.has(e.id) && e.p <= up && Math.hypot(e.x - prev.x, e.y - prev.y) <= 190).sort((p, q) => Math.hypot(p.x - prev.x, p.y - prev.y) - Math.hypot(q.x - prev.x, q.y - prev.y))[0];
            if (!nx) break; hit.add(nx.id); this.fx.push({ k: 'bolt', x1: prev.x, y1: prev.y - 20, x2: nx.x, y2: nx.y - 20, t: 0, d: 0.35 });
            this.damage(nx, s.dmg * 2.2 * 0.5, '#bfefff'); this.stunEnemy(nx, 1); prev = nx;
          }
        } });
      } else a.t = 0.15;
    }
    if (b.t <= 0) {
      const R = (s.range + 120) * 1.25, near = this.enemies.some((e) => e.hp > 0 && e.p <= up && Math.hypot(e.x - bx, e.y - u.y) <= R);
      if (near) {
        b.t = c3 ? 14 : c2 ? 17 : 20; b.anim = { t: 0, d: 0.9 };
        this.timers.push({ t: 0.35, f: () => { if (!this.units.includes(u)) return; this.fx.push({ k: 'burst', x: bx, y: u.y - 30, r: R, t: 0, d: 0.6 }); Audio_.sfx('boom'); this.shake = Math.max(this.shake, 0.2);
          for (const e of this.enemies) if (e.hp > 0 && e.p <= this.ups(u) && Math.hypot(e.x - bx, e.y - u.y) <= R) { this.damage(e, s.dmg * 3.2, '#ffe36e'); this.fx.push({ k: 'puff', x: e.x, y: e.y, t: 0, d: 0.3, c: '#ffd45e' }); } } });
      } else b.t = 0.3;
    }
  }
  makeKclones(u) { u.kc = [{ ox: -36, t: 0.2, anim: null, face: 1 }, { ox: 36, t: 0.5, anim: null, face: 1 }]; for (const c of u.kc) this.fx.push({ k: 'smoke', x: u.x + c.ox, y: u.y, t: 0, d: 0.5 }); }
  throwKunai(x, y, tg, dmg) { this.proj.push({ k: 'kunai', x, y, tx: tg.x, ty: tg.y, tg, speed: 560, dmg }); Audio_.sfx('kiki'); }
  updatePclones(dt) {
    for (let i = this.pclones.length - 1; i >= 0; i--) {
      const c = this.pclones[i]; c.life -= dt;
      if (c.life <= 0 || c.d <= 0 || !this.units.includes(c.owner)) { this.fx.push({ k: 'smoke', x: c.x, y: c.y, t: 0, d: 0.5 }); this.pclones.splice(i, 1); continue; }
      const s = this.stats(c.owner); if (c.anim) { c.anim.t += dt; if (c.anim.t >= c.anim.d) c.anim = null; }
      c.t -= dt; const near = this.enemies.filter((e) => e.hp > 0 && e.p <= this.ups(c.owner) && Math.hypot(e.x - c.x, e.y - c.y) < 60).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0];
      if (near) { c.face = near.x >= c.x ? 1 : -1; if (c.t <= 0) { c.t = 0.7; c.anim = { t: 0, d: 0.3 }; this.damage(near, s.dmg * 1.5, '#ffd9a0'); this.fx.push({ k: 'puff', x: near.x, y: near.y, t: 0, d: 0.25, c: '#ffd9a0' }); Audio_.sfx('hit'); } }
      else { c.d -= 46 * dt; const p = this.posAt(c.d); c.face = p.x >= c.x ? 1 : -1; if (Math.abs(p.x - c.x) < 0.01) c.face = c.face; c.x = p.x; c.y = p.y; c.walk += dt; }
    }
  }
  /* Rayon (Masenko) : visée anticipée sur la cible, puis le rayon reste actif ~0.55s et touche
     chaque ennemi une seule fois dès qu'il entre dans la ligne (même les très rapides). */
  fireBeam(u, tg, o) {
    const lead = o.delay + 0.05, pr = this.posAt(tg.d + this.enemySpeed(tg) * lead), d = u.face || 1;
    const origins = o.dbl ? [{ x: u.x + (12 + PAIR_SPREAD + 18) * d, y: u.y - 28 }, { x: u.x - (22 + PAIR_SPREAD - 16) * d, y: u.y - 28 }] : [{ x: u.x + d * 18, y: u.y - 28 }];
    const hit = new Set(); Audio_.sfx(o.kind === 'kame' ? 'kame' : 'masenko');
    origins.forEach((og, i) => {
      const dx = pr.x - og.x, dy = (pr.y - 6) - og.y, l = Math.hypot(dx, dy) || 1;
      this.beams.push({ u, tg, sx: og.x, sy: og.y, nx: dx / l, ny: dy / l, len: Math.max(o.len, l + 60), w: o.w * 1.25, dmg: o.dmg, delay: o.delay, t: 0, dur: 0.55, dbl: !!o.dbl, kind: o.kind, hit, started: false });
    });
  }
  updateBeams(dt) {
    for (let i = this.beams.length - 1; i >= 0; i--) {
      const b = this.beams[i];
      if (b.delay > 0) { b.delay -= dt; if (b.delay > 0) continue; }
      if (!b.started) { b.started = true; if (b.tg && b.tg.hp > 0 && !b.tg.leaked) { const q = this.posAt(b.tg.d + this.enemySpeed(b.tg) * 0.1), ddx = q.x - b.sx, ddy = (q.y - 6) - b.sy, ll = Math.hypot(ddx, ddy) || 1; b.nx = ddx / ll; b.ny = ddy / ll; b.len = Math.max(b.len, ll + 60); } this.fx.push({ k: 'beam', x: b.sx, y: b.sy, ang: Math.atan2(b.ny, b.nx), len: b.len, w: b.w, t: 0, d: b.dur, dbl: false, kind: b.kind }); this.shake = Math.max(this.shake, b.dbl ? 0.3 : 0.12); }
      b.t += dt;
      for (const e of this.enemies) {
        if (e.hp <= 0 || b.hit.has(e.id) || e.p > this.ups(b.u)) continue;
        const px = e.x - b.sx, py = e.y - b.sy, t = px * b.nx + py * b.ny, perp = Math.abs(px * b.ny - py * b.nx);
        if (t > -20 && t < b.len && perp < b.w / 2 + ENEMY_TYPES[e.type].size) { b.hit.add(e.id); this.damage(e, b.dmg, '#fff27a'); this.fx.push({ k: 'puff', x: e.x, y: e.y, t: 0, d: 0.3, c: '#fff4a0' }); }
      }
      if (b.t >= b.dur) this.beams.splice(i, 1);
    }
  }
  updateAqua(u, dt) {
    const a = u.aq; a.t -= dt; a.anim = Math.max(0, a.anim - dt); if (a.t > 0) return;
    a.t = this.has(u, 'aqua2') ? 2.6 : 3.6; const s = this.stats(u);
    const needy = this.units.find((x) => x.stun > 0 || x.weak > 0);
    if (needy || Math.random() < 0.35) {
      const tgt = needy || this.units.filter((x) => x.exhaust <= 0)[Math.floor(Math.random() * this.units.length)] || u;
      if (tgt) { tgt.stun = 0; tgt.weak = 0; tgt.buff = 8; a.anim = 0.5; Audio_.sfx('bless'); this.fx.push({ k: 'heal', x: tgt.x, y: tgt.y - 30, t: 0, d: 0.8 }, { k: 'bless', x: tgt.x, y: tgt.y, t: 0, d: 1.2 }); this.float(tgt.x, tgt.y - 76, 'Bénédiction !', '#9be7ff'); }
    } else {
      const tg = this.eligible({ x: a.x, y: a.y, lv: u.lv }, s.range + 130)[0]; if (!tg) { a.t = 0.5; return; }
      a.anim = 0.5; Audio_.sfx('water'); a.face = tg.x >= a.x ? 1 : -1;
      this.fx.push({ k: 'laser', x: a.x, y: a.y - 30, tx: tg.x, ty: tg.y, t: 0, d: 0.35 });
      this.damage(tg, s.dmg * 1.1, '#7ad7ff'); this.slowE(tg, 0.9, 10);
    }
  }
  updateProj(p, dt) {
    if (p.k === 'potion') { p.t += dt; p.rot += dt * 11; const f = Math.min(1, p.t / p.d); p.x = p.sx + (p.tx - p.sx) * f; p.y = p.sy + (p.ty - p.sy) * f - Math.sin(f * Math.PI) * 90;
      if (f >= 1) { this.aoe(p.tx, p.ty, p.ex ? 115 : 75, p.dmg, { burn: p.burn, ring: p.ex ? '#ff6a2b' : '#ffb347' }); this.fx.push({ k: 'puff', x: p.tx, y: p.ty, t: 0, d: 0.5, c: '#ff7a2b' }); Audio_.sfx('boom'); this.shake = Math.max(this.shake, p.ex ? 0.25 : 0.1); return true; } return false; }
    if ((p.k === 'kunai' || p.k === 'cat') && p.tg && p.tg.hp > 0) { p.tx = p.tg.x; p.ty = p.tg.y - 4; }
    const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy), st = p.speed * dt; p.ang = Math.atan2(dy, dx);
    if (d <= st) { if (p.k === 'kiki') { const near = this.enemies.filter((e) => e.hp > 0 && Math.hypot(e.x - p.tx, e.y - p.ty) < 38).sort((a, b) => b.d - a.d)[0]; if (near) this.damage(near, p.dmg, '#ffe96e'); this.fx.push({ k: 'puff', x: p.tx, y: p.ty, t: 0, d: 0.25, c: '#ffe96e' }); }
      else if (p.k === 'hole') { this.holes.push({ x: p.tx, y: p.ty, r: p.r, life: p.dur, max: p.dur, owner: p.owner, tick: 0.2, big: p.big }); this.shake = Math.max(this.shake, p.big ? 0.22 : 0.08); if (p.big) { this.fx.push({ k: 'ring', x: p.tx, y: p.ty, r: p.r * 1.4, t: 0, d: 0.7, c: '#b07cff' }); this.fx.push({ k: 'ring', x: p.tx, y: p.ty, r: p.r * 0.8, t: 0, d: 0.5, c: '#ff9a3d' }); } }
      else if (p.k === 'cat') { if (p.tg && p.tg.hp > 0) { this.damage(p.tg, p.dmg, '#ffd9f0'); this.fx.push({ k: 'puff', x: p.tx, y: p.ty, t: 0, d: 0.2, c: '#ffc0e8' }); } }
      else if (p.k === 'kunai') { if (p.tg && p.tg.hp > 0) { this.damage(p.tg, p.dmg, '#cfe3ff'); this.fx.push({ k: 'puff', x: p.tx, y: p.ty, t: 0, d: 0.2, c: '#cfe3ff' }); } }
      else if (p.k === 'masenko') { this.aoe(p.tx, p.ty, p.r, p.dmg, { ring: '#ffe96e' }); this.fx.push({ k: 'puff', x: p.tx, y: p.ty, t: 0, d: 0.5, c: '#fff4a0' }); Audio_.sfx('boom'); this.shake = Math.max(this.shake, 0.25); }
      return true; }
    p.x += (dx / d) * st; p.y += (dy / d) * st; return false;
  }
  /* ---- capacités ---- */
  centroid() {
    const a = this.enemies.filter((e) => e.hp > 0); if (!a.length) return { x: W / 2, y: H / 2 };
    const f = a.sort((x, y) => y.d - x.d)[0]; // groupe devant
    let sx = 0, sy = 0, n = 0; for (const e of a) if (Math.hypot(e.x - f.x, e.y - f.y) < 420) { sx += e.x; sy += e.y; n++; } return { x: sx / n, y: sy / n };
  }
  runExplosion(u) {
    const c = this.centroid(); this.cutscene = { k: 'explosion', x: c.x, y: c.y, t: 0 }; const s = this.stats(u);
    u.anim = { n: 'charge', t: 0, d: 3.2 }; u.face = c.x >= u.x ? 1 : -1;
    this.timers.push({ t: 2.4, f: () => { // gros impact
      this.flash = 1; this.shake = 1; Audio_.sfx('boom'); this.fx.push({ k: 'bigboom', x: c.x, y: c.y, t: 0, d: 1.4 });
      this.aoe(c.x, c.y, 380, s.dmg * 35, { ring: '#ff5a1f', burn: u.lv[0] >= 1 ? s.dmg * 0.1 : 0 }); this.aoe(c.x, c.y, 220, 0, { ring: '#ffd24d' }); } });
    this.timers.push({ t: 3.6, f: () => { this.cutscene = null; this.freeze = false; u.exhaust = 30; u.abCd = this.has(u, 'explosion2') ? 50 : 70; this.hooks.change(); } });
  }
  runKame(u) {
    const tg = this.enemies.filter((e) => e.hp > 0).sort((a, b) => b.d - a.d)[0]; const dir = tg ? { x: tg.x - u.x, y: tg.y - u.y } : { x: 1, y: 0 };
    const l = Math.hypot(dir.x, dir.y) || 1, nx = dir.x / l, ny = dir.y / l, s = this.stats(u); u.face = nx >= 0 ? 1 : -1;
    this.cutscene = { k: 'kame', x: u.x, y: u.y - 30, nx, ny, t: 0 }; u.anim = { n: 'kame', t: 0, d: 2.6 };
    this.timers.push({ t: 1.3, f: () => { this.flash = 0.7; this.shake = 0.8; Audio_.sfx('beam'); Audio_.sfx('boom');
      for (const e of this.enemies) { if (e.hp <= 0) continue; const px = e.x - u.x, py = e.y - (u.y - 30), t = px * nx + py * ny; if (t > 0 && Math.abs(px * ny - py * nx) < 80) this.damage(e, s.dmg * 22, '#9fe9ff'); } } });
    this.timers.push({ t: 2.7, f: () => { this.cutscene = null; this.freeze = false; u.abCd = this.has(u, 'kame2') ? 45 : 60; this.hooks.change(); } });
  }
}
