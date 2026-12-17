/* ==========  RENDU  ========== */
const SC = { megumin: 1.15, gohan: 1.8, trunks: 1.8, aqua: 1.5, bulma: 1.75, goku: 1.5, naruto: 1.5, nicole: 1.15, pink: 1.7, freischutz: 0.85 };
function spr(ctx, src, x, y, scale, flip = 1, alpha = 1) { // pieds ancrés en (x,y)
  const im = Img.get(src); if (!im.complete || !im.naturalWidth) return;
  const w = im.naturalWidth * scale, h = im.naturalHeight * scale;
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.scale(flip, 1); ctx.drawImage(im, -w / 2, -h, w, h); ctx.restore();
}
const frame = (arr, t, d) => arr[Math.min(arr.length - 1, Math.floor((t / d) * arr.length))];

Battle.prototype.unitFrame = function (u, tm) {
  const S = SPRITES[CHARACTERS[u.id].idle], a = u.anim, idle = S.idle[Math.floor(tm * 4) % S.idle.length];
  if (u.id === 'bulma') return idle;
  if (u.id === 'nicole' || u.id === 'nicole_ssr') { if (u.stun > 0) return S.idle[0]; if (a) return a.n === 'swing' ? frame(S.swing, a.t, a.d) : frame(S.shoot.slice(0, 2), a.t, a.d); return idle; }
  if (u.id === 'freischutz') { if (u.stun > 0) return S.idle[0]; if (a && a.n === 'shoot') return S.aim[0]; return S.idle[Math.floor(tm * 1.5) % S.idle.length]; }
  if (u.id === 'pink') { if (u.stun > 0) return S.idle[0]; if (u.exhaust <= 0 && this.concertOf(u)) return this.pinkSing(tm).src; if (a && a.n === 'bthrow') return frame(S.bthrow, a.t, a.d); if (a) return frame(S.throw, a.t, a.d); return S.battle[Math.floor(tm * 7) % S.battle.length]; }
  if (u.id === 'naruto') { if (u.stun > 0) return S.idle[0]; return a && a.n === 'throw' ? frame(S.throw, a.t, a.d) : idle; }
  if (u.id === 'goku') { if (u.stun > 0) return S.idle[0]; if (a) return a.n === 'punch' ? frame(S.punch, a.t, a.d) : a.n === 'staff' ? frame(S.staff, a.t, a.d) : a.n === 'gkame' ? frame(S.kame, a.t, a.d) : idle; return idle; }
  if (u.id === 'megumin') {
    if (u.exhaust > 0) return S.down[0]; if (u.stun > 0) return S.stun[0];
    if (a) return a.n === 'melee' ? frame(S.melee, a.t, a.d) : a.n === 'throw' ? frame(S.throw, a.t, a.d) : S.charge[0];
    return idle;
  }
  if (u.stun > 0) return S.down[0];
  if (a) { if (a.n === 'kiki') return frame(S.kiki, a.t, a.d); if (a.n === 'mas' || a.n === 'pairmas') return frame(S.mas, a.t, a.d); if (a.n === 'kame') return frame(S.kame, a.t, a.d); }
  return idle;
};
Battle.prototype.drawUnit = function (ctx, u) { // persos évolués : lueur néon autour du sprite
  if (!CHARACTERS[u.id].evolved) return this._drawUnit(ctx, u);
  const tm = performance.now() / 1000, k = 0.5 + 0.5 * Math.sin(tm * 3 + u.uid); ctx.save(); ctx.filter = `drop-shadow(0 0 3px ${k > 0.5 ? '#ff4fc0' : '#4fd8ff'}) drop-shadow(0 0 9px ${k > 0.5 ? '#4fd8ff' : '#ff4fc0'})`; this._drawUnit(ctx, u); ctx.restore();
};
Battle.prototype._drawUnit = function (ctx, u) {
  const tm = performance.now() / 1000, sc = SC[CHARACTERS[u.id].idle];
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(u.x, u.y + 2, 26, 8, 0, 0, 7); ctx.fill();
  if (CHARACTERS[u.id].evolved) { // aura néon (comme la map) : halo cyan/magenta, anneaux au sol, étincelles montantes
    const pu = 0.65 + 0.35 * Math.sin(tm * 3 + u.uid);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(u.x, u.y - 34, 6, u.x, u.y - 34, 74); g.addColorStop(0, `rgba(255,70,190,${0.45 * pu})`); g.addColorStop(0.55, `rgba(70,200,255,${0.24 * pu})`); g.addColorStop(1, 'rgba(70,200,255,0)'); ctx.fillStyle = g; ctx.fillRect(u.x - 80, u.y - 110, 160, 130);
    ctx.lineWidth = 2.5; for (let i = 0; i < 2; i++) { const r = (tm * 0.55 + i * 0.5) % 1; ctx.globalAlpha = (1 - r) * 0.9; ctx.strokeStyle = i ? '#ff4fc0' : '#4fd8ff'; ctx.beginPath(); ctx.ellipse(u.x, u.y + 3, 22 + r * 26, 7 + r * 9, 0, 0, 7); ctx.stroke(); }
    ctx.globalAlpha = 1; ctx.strokeStyle = `rgba(90,220,255,${0.55 * pu})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(u.x, u.y + 3, 24, 7.5, 0, 0, 7); ctx.stroke();
    for (let i = 0; i < 9; i++) { const r = (tm * 0.45 + i * 0.113) % 1; ctx.globalAlpha = (1 - r) * 0.95; ctx.fillStyle = i % 2 ? '#ff7ad8' : '#8be8ff'; ctx.fillRect(Math.round(u.x - 26 + ((i * 37) % 52) + Math.sin(tm * 2 + i) * 4), Math.round(u.y - 4 - r * 95), 3, 3); }
    ctx.restore();
  }
  if (u.buff > 0) { const pu = 0.6 + 0.4 * Math.sin(tm * 6);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(0, u.y - 110, 0, u.y + 4); g.addColorStop(0, 'rgba(120,230,255,0)'); g.addColorStop(1, `rgba(120,230,255,${0.35 * pu})`); ctx.fillStyle = g; ctx.fillRect(u.x - 30, u.y - 110, 60, 114);
    ctx.strokeStyle = `rgba(160,240,255,${0.5 + 0.4 * pu})`; ctx.lineWidth = 3; for (let i = 0; i < 2; i++) { const r = ((tm * 0.9 + i * 0.5) % 1); ctx.globalAlpha = 1 - r; ctx.beginPath(); ctx.ellipse(u.x, u.y + 2 - r * 60, 30 - r * 6, 10, 0, 0, 7); ctx.stroke(); } ctx.globalAlpha = 1;
    ctx.fillStyle = '#d8fbff'; for (let i = 0; i < 5; i++) { const r = (tm * 0.7 + i * 0.2) % 1; ctx.globalAlpha = 1 - r; ctx.fillRect(u.x - 24 + i * 12 + Math.sin(tm * 3 + i) * 4, u.y - r * 90, 3, 3); } ctx.restore();
    ctx.fillStyle = '#9be7ff'; ctx.font = '700 15px Rajdhani, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('▲ BUFF +25% · ' + Math.ceil(u.buff) + 's', u.x, u.y - 112); }
  if (u.aq) { const aq = u.aq, S = SPRITES.aqua, f = aq.anim > 0 ? S.atk[Math.min(2, Math.floor((1 - aq.anim / 0.5) * 3))] : S.idle[Math.floor(tm * 3 + 1) % 4]; aq.x = u.x + 40 * (u.face || 1) * -1; aq.y = u.y + 6; spr(ctx, f, aq.x, aq.y, SC.aqua, aq.face || u.face); }
  const dir = u.face || 1;
  if (u.trans) { const F = SPRITES.trunks.trans, k = Math.min(F.length - 1, Math.floor(u.trans.t / 0.26)), p = u.trans.t / u.trans.d;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(u.x, u.y - 40, 5, u.x, u.y - 40, 110); g.addColorStop(0, `rgba(255,230,90,${0.2 + 0.5 * Math.sin(p * Math.PI)})`); g.addColorStop(1, 'rgba(255,200,0,0)'); ctx.fillStyle = g; ctx.fillRect(u.x - 120, u.y - 160, 240, 240); ctx.restore();
    spr(ctx, F[k], u.x, u.y, SC.gohan * 1.1, dir); return; }
  if (u.id === 'gohan' && u.tr) {
    const T = SPRITES.trunks, a = u.anim;
    if (u.stun > 0) { spr(ctx, SPRITES.gohan.down[0], u.x, u.y, SC.gohan, dir); return; }
    const tf = (a && a.n === 'pairmas') ? frame(T.pairmas, a.t, a.d) : (a && a.n === 'kiki') ? frame(T.kiki, a.t, a.d) : T.idle[0];
    let sp = 0; if (a && a.n === 'pairmas') { const p = a.t / a.d; sp = Math.max(0, Math.min(1, p < 0.17 ? p / 0.17 : p > 0.75 ? (1 - p) / 0.25 : 1)); } const off = PAIR_SPREAD * sp;
    const bob = (a ? 0 : Math.sin(tm * 2) * 1);
    spr(ctx, tf, u.x - (22 + off) * dir, u.y - bob, SC.trunks, dir); spr(ctx, this.unitFrame(u, tm), u.x + (12 + off) * dir, u.y, sc, dir);
  } else if (u.id === 'bulma') this.drawBulma(ctx, u, tm, sc, dir);
  else if (u.id === 'freischutz') {
    const a = u.anim, f = this.unitFrame(u, tm), d = -dir; let rot = 0, lunge = 0;
    if (a && a.n === 'bash') { const p = a.t / a.d; rot = Math.sin(Math.min(1, p * 1.2) * Math.PI) * 0.45 * dir; lunge = Math.sin(p * Math.PI) * 8 * dir; }
    if (u.dying > 0) ctx.globalAlpha = Math.max(0.15, u.dying / 1.6);
    ctx.save(); ctx.translate(u.x + lunge, u.y); ctx.rotate(rot); spr(ctx, f, 0, 0, sc, d); ctx.restore(); ctx.globalAlpha = 1;
    if (a && a.n === 'bash' && a.t / a.d > 0.2 && a.t / a.d < 0.6) { ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(u.x + dir * 30, u.y - 50, 40, dir > 0 ? -1.1 : Math.PI - 0.2, dir > 0 ? 0.6 : Math.PI + 1.1, dir < 0); ctx.stroke(); ctx.restore(); }
    if (this.has(u, 'seven')) { ctx.fillStyle = '#9bb8ff'; ctx.font = '700 14px Rajdhani, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🔫 ' + (u.shots || 0) + '/7', u.x, u.y - 112); }
  } else if (u.id === 'pink') {
    const a = u.anim, hop = a ? Math.sin((a.t / a.d) * Math.PI) * 7 : 0, c = this.concertOf(u), sing = c && u.stun <= 0 && u.exhaust <= 0, bob = 0;
    if (c) { const R = c.r, pu = 0.5 + 0.5 * Math.sin(tm * 4); ctx.save(); ctx.strokeStyle = `rgba(255,120,200,${0.25 + 0.2 * pu})`; ctx.fillStyle = `rgba(255,120,200,${0.05 + 0.04 * pu})`; ctx.lineWidth = 2; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.arc(u.x, u.y, R, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
    const ps = sing ? this.pinkSing(tm) : null; spr(ctx, this.unitFrame(u, tm), u.x, u.y, sc, ps ? ps.flip : dir);
    if (sing) { ctx.save(); ctx.font = '700 20px sans-serif'; ctx.textAlign = 'center'; for (let i = 0; i < 4; i++) { const r = (tm * 0.6 + i * 0.25) % 1; ctx.globalAlpha = 1 - r; ctx.fillStyle = ['#ff8fd0', '#8fe8ff', '#ffe36e', '#c9a0ff'][i]; ctx.fillText(i % 2 ? '♪' : '♫', u.x + Math.sin(tm * 2 + i * 1.7) * 26 + (i - 1.5) * 10, u.y - 60 - r * 50); } ctx.restore(); ctx.fillStyle = '#ffb0e0'; ctx.font = '700 14px Rajdhani, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🎤 +' + Math.round(c.d * 100) + '% · +' + c.rg, u.x, u.y - 112); }
  } else {
    if (u.id === 'nicole_ssr' && u.al) {
      const A = SPRITES.anby, B = SPRITES.billy, a = u.al.anby, b = u.al.billy, ax = u.x + a.ox, bx = u.x + b.ox;
      for (const [c, x, S, fr] of [[a, ax, A, a.anim ? frame(A.slash, a.anim.t, a.anim.d) : A.idle[Math.floor(tm * 3) % 2]], [b, bx, B, b.anim ? frame(B.shoot, b.anim.t, b.anim.d) : B.idle[Math.floor(tm * 3 + 1) % 2]]]) {
        ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x, u.y + 2, 18, 5, 0, 0, 7); ctx.fill(); spr(ctx, fr, x, u.y, c === a ? 1.0 : 0.95, (c.face || dir) * (c === a ? -1 : 1), 0.98);
        if (c === a && a.anim && a.anim.t / a.anim.d > 0.3 && a.anim.t / a.anim.d < 0.7) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = '#aef0ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x + (a.face || 1) * 22, u.y - 34, 26, (a.face || 1) > 0 ? -1.2 : Math.PI - 0.4, (a.face || 1) > 0 ? 0.5 : Math.PI + 1.2, (a.face || 1) < 0); ctx.stroke(); ctx.restore(); }
      }
    }
    if (u.id === 'naruto' && u.kc) { const N = SPRITES.naruto; for (const c of u.kc) spr(ctx, c.anim ? frame(N.throw, c.anim.t, c.anim.d) : N.idle[Math.floor(tm * 4 + c.ox) % 4], u.x + c.ox, u.y, sc, c.face || dir, 0.88); }
    spr(ctx, this.unitFrame(u, tm), u.x, u.y, sc, dir);
  }
  if (u.stun > 0 || u.exhaust > 0) { ctx.fillStyle = '#ffe36e'; ctx.font = '700 16px Rajdhani, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('💫 ' + Math.ceil(u.stun || u.exhaust) + 's', u.x, u.y - 100); }
  if (u.weak > 0) { ctx.fillStyle = '#ff9bd0'; ctx.font = '700 14px Rajdhani'; ctx.textAlign = 'center'; ctx.fillText('▼ -40%', u.x, u.y - 100); }
  const t = this.ups(u); if (t > 0) { ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(u.x - 20, u.y + 8, 40, 12); ctx.fillStyle = '#ffd45e'; ctx.font = '700 11px Rajdhani'; ctx.textAlign = 'center'; ctx.fillText(u.lv[0] + ' | ' + u.lv[1], u.x, u.y + 18); }
};
Battle.prototype.drawBulma = function (ctx, u, tm, sc, dir) {
  const S = SPRITES.bulma, a = u.anim && u.anim.n === 'cheer' ? u.anim : null, hop = a ? Math.sin((a.t / a.d) * Math.PI) * 12 : 0;
  if (this.has(u, 'capsule')) spr(ctx, S.capsule, u.x + 64, u.y - 2, 0.95, 1); // la Capsule Corp à côté d'elle
  if (u.stun > 0) { spr(ctx, S.down[0], u.x, u.y, sc, dir); return; }
  if (u.lv[1] >= 3) { const bob = Math.sin(tm * 3 + u.uid) * 1.5; spr(ctx, S.lab, u.x, u.y - bob - hop, sc, dir); return; }
  if (this.has(u, 'moto')) { const bob = Math.sin(tm * 4 + u.uid) * 2.5; spr(ctx, S.moto, u.x, u.y - 6 - bob - hop, 1.05, 1); return; }
  spr(ctx, a ? frame(S.cheer, a.t, a.d) : S.idle[Math.floor(tm * 1.6) % S.idle.length], u.x, u.y - hop, sc, dir);
};
Battle.prototype.drawEnemy = function (ctx, e) {
  const T = ENEMY_TYPES[e.type], r = T.size, bob = Math.sin(performance.now() / 120 + e.id) * 2;
  const skin = this.level.skin && SPRITES.enemies[this.level.skin], fr = skin && skin[e.type];
  if (fr) { this.drawEnemySprite(ctx, e, T, r, fr); return; }
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(e.x, e.y + r * .6, r, r * .35, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(e.x, e.y + bob);
  if (e.type === 'haste') { ctx.strokeStyle = 'rgba(160,230,255,.5)'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-r - 6, -6 + i * 6); ctx.lineTo(-r - 22, -6 + i * 6); ctx.stroke(); } }
  ctx.fillStyle = e.hit > 0 ? '#ddd' : T.color; ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 3;
  ctx.beginPath(); if (e.type === 'powerful' || e.type === 'boss') ctx.roundRect(-r, -r, r * 2, r * 2, r * .35); else ctx.ellipse(0, 0, r, r * .85, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-r * .35, -r * .15, r * .2, 0, 7); ctx.arc(r * .35, -r * .15, r * .2, 0, 7); ctx.fill();
  ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(-r * .3, -r * .12, r * .09, 0, 7); ctx.arc(r * .4, -r * .12, r * .09, 0, 7); ctx.fill();
  if (e.type === 'boss') { ctx.fillStyle = '#ffd45e'; ctx.beginPath(); ctx.moveTo(-r * .7, -r); ctx.lineTo(-r * .45, -r * 1.5); ctx.lineTo(-r * .15, -r); ctx.lineTo(0, -r * 1.6); ctx.lineTo(r * .15, -r); ctx.lineTo(r * .45, -r * 1.5); ctx.lineTo(r * .7, -r); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  if (e.p > 0) { ctx.fillStyle = '#ff9d2e'; ctx.font = '700 13px Rajdhani'; ctx.textAlign = 'center'; ctx.fillText('⚡P' + e.p, e.x, e.y - r - 16); }
  if (this.enemyStun > 0) { ctx.fillStyle = 'rgba(120,210,255,.38)'; ctx.beginPath(); ctx.arc(e.x, e.y, r + 3, 0, 7); ctx.fill(); ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('💫', e.x, e.y - r - 26); }
  const w = r * 2 + 8; ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(e.x - w / 2, e.y - r - 11, w, 5); ctx.fillStyle = e.type === 'boss' ? '#ff4d6d' : '#5de35d'; ctx.fillRect(e.x - w / 2, e.y - r - 11, w * Math.max(0, e.hp / e.max), 5);
  if (e.burn.length) { ctx.font = '12px sans-serif'; ctx.fillText('🔥', e.x + r, e.y - r); } if (e.slow > 0) { ctx.font = '12px sans-serif'; ctx.fillText('💧', e.x - r - 6, e.y - r); }
};
Battle.prototype.drawBg = function (ctx) {
  if (this.level && this.level.theme === 'zzz') return this.drawBgZzz(ctx);
  if (this.level && this.level.theme === 'leaf') return this.drawBgLeaf(ctx);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2f5d3a'); g.addColorStop(1, '#244a31'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (!this._deco) { this._deco = []; for (let i = 0; i < 90; i++) { const x = Math.random() * W, y = Math.random() * H; if (this.distToPath(x, y) > 60) this._deco.push({ x, y, s: 2 + Math.random() * 4, c: Math.random() < .5 ? '#3c7646' : '#2a5a38' }); } }
  for (const d of this._deco) { ctx.fillStyle = d.c; ctx.beginPath(); ctx.arc(d.x, d.y, d.s * 2, 0, 7); ctx.fill(); }
  const stroke = (w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath(); this.pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke(); };
  stroke(98, '#6b4a2a'); stroke(86, '#a07a4a'); stroke(60, '#b98f5a');
  const end = this.pts[this.pts.length - 2]; ctx.fillStyle = '#ff4d6d'; ctx.font = '700 22px Rajdhani'; ctx.textAlign = 'right'; ctx.fillText('🏰 BASE', W - 20, this.pts[this.pts.length - 1].y - 54);
};
Battle.prototype.draw = function () {
  const ctx = this.ctx; ctx.save(); ctx.clearRect(0, 0, W, H);
  if (this.shake > 0) ctx.translate(rnd(-1, 1) * this.shake * 14, rnd(-1, 1) * this.shake * 14);
  this.drawBg(ctx); ctx.imageSmoothingEnabled = false;
  const sel = this.selected; if (sel) { const r = this.attackRange(sel); ctx.fillStyle = 'rgba(255,255,255,.10)'; ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sel.x, sel.y, r, 0, 7); ctx.fill(); ctx.stroke(); }
  const all = [...this.units.map((u) => ({ y: u.y, f: () => this.drawUnit(ctx, u) })), ...this.enemies.map((e) => ({ y: e.y, f: () => this.drawEnemy(ctx, e) })), ...this.bombs.map((b) => ({ y: b.y - 2, f: () => this.drawBomb(ctx, b) })), ...this.holes.map((h) => ({ y: h.y - 40, f: () => this.drawHole(ctx, h) })), ...this.pclones.map((c) => ({ y: c.y, f: () => this.drawPclone(ctx, c) }))].sort((a, b) => a.y - b.y); all.forEach((o) => o.f());
  for (const p of this.proj) this.drawProj(ctx, p);
  for (const b of this.fbullets) this.drawFbullet(ctx, b);
  for (const e of this.enemies) if (e.blue > 0 && e.hp > 0) this.drawBlueFlame(ctx, e);
  for (const f of this.fx) this.drawFx(ctx, f);
  if (this.cutscene) this.drawCutscene(ctx, this.cutscene);
  if (this.placing) { const id = this.placing, ok = this.canPlace(this.mouse.x, this.mouse.y), c = CHARACTERS[id]; ctx.fillStyle = ok ? 'rgba(120,255,160,.18)' : 'rgba(255,80,80,.22)'; ctx.strokeStyle = ok ? '#8dffb0' : '#ff6b6b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(this.mouse.x, this.mouse.y, c.base.range, 0, 7); ctx.fill(); ctx.stroke(); spr(ctx, SPRITES[c.idle].idle[0], this.mouse.x, this.mouse.y, SC[c.idle], 1, 0.75); }
  ctx.textAlign = 'center'; for (const t of this.texts) { ctx.globalAlpha = Math.max(0, 1 - t.t / 0.9); ctx.font = '700 18px Rajdhani'; ctx.lineWidth = 3; ctx.strokeStyle = '#000'; ctx.strokeText(t.text, t.x, t.y); ctx.fillStyle = t.color; ctx.fillText(t.text, t.x, t.y); } ctx.globalAlpha = 1;
  if (this.flash > 0) { ctx.fillStyle = `rgba(255,240,200,${this.flash})`; ctx.fillRect(-20, -20, W + 40, H + 40); }
  ctx.restore();
};
Battle.prototype.drawHole = function (ctx, h) {
  if (h.big) { this.drawHoleBig(ctx, h); return; }
  const im = Img.get(SPRITES.nicole.hole); if (!im.complete || !im.naturalWidth) return; const tm = performance.now() / 1000, k = h.life / h.max, grow = Math.min(1, (h.max - h.life) * 4), fade = Math.min(1, h.life * 3), d = h.r * 2.3 * grow;
  ctx.save(); ctx.globalAlpha = fade; ctx.translate(h.x, h.y); ctx.scale(1, 0.62); ctx.rotate(tm * 2.2); ctx.drawImage(im, -d / 2, -d * (im.naturalHeight / im.naturalWidth) / 2, d, d * im.naturalHeight / im.naturalWidth); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.25 * fade; ctx.strokeStyle = '#b07cff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(h.x, h.y, h.r, h.r * 0.62, 0, 0, 7); ctx.stroke(); ctx.restore();
};
Battle.prototype.drawPclone = function (ctx, c) {
  const N = SPRITES.naruto, tm = performance.now() / 1000, f = c.anim ? frame(N.throw, c.anim.t, c.anim.d) : N.run[Math.floor(tm * 10) % N.run.length];
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(c.x, c.y + 2, 20, 6, 0, 0, 7); ctx.fill();
  spr(ctx, f, c.x, c.y, SC.naruto, c.face || 1, c.life < 2 ? 0.5 + 0.5 * Math.sin(tm * 20) : 0.92);
};
Battle.prototype.drawProj = function (ctx, p) {
  if (p.k === 'hole') { const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, 14); g.addColorStop(0, '#000'); g.addColorStop(0.6, '#2a0a4a'); g.addColorStop(1, 'rgba(160,90,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, 14, 0, 7); ctx.fill(); return; }
  if (p.k === 'cat') { const F = SPRITES.pink.cat, im = Img.get(F[Math.floor(performance.now() / 70) % F.length]); if (!im.complete || !im.naturalWidth) return; ctx.save(); ctx.translate(p.x, p.y); const w = im.naturalWidth * 1.3, h = im.naturalHeight * 1.3; ctx.imageSmoothingEnabled = false; ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); return; }
  if (p.k === 'kunai') { const im = Img.get(SPRITES.naruto.kunai); if (!im.complete) return; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.ang || 0); ctx.drawImage(im, -im.naturalWidth * 0.7, -im.naturalHeight * 0.7, im.naturalWidth * 1.4, im.naturalHeight * 1.4); ctx.restore(); return; }
  if (p.k === 'potion') { const im = Img.get(p.ex ? SPRITES.fx.potionBomb : SPRITES.fx.potionFire); if (!im.complete) return; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot || 0); const sc = 2.6; ctx.drawImage(im, -im.naturalWidth * sc / 2, -im.naturalHeight * sc / 2, im.naturalWidth * sc, im.naturalHeight * sc); ctx.restore(); return; }
  if (p.k === 'kiki') { const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, 12); g.addColorStop(0, '#fff'); g.addColorStop(0.4, p.cyan ? '#7be0ff' : '#ffe96e'); g.addColorStop(1, 'rgba(255,200,60,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, 12, 0, 7); ctx.fill(); return; }
  if (p.k === 'masenko') { const im = Img.get(p.dbl ? SPRITES.fx.pairA : SPRITES.fx.masenko); if (!im.complete) return; const L = p.dbl ? 190 : 130, h = L * im.naturalHeight / im.naturalWidth * (p.dbl ? 1.2 : 1); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.ang || 0); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(im, -L * 0.85, -h / 2, L, h); ctx.restore(); }
};
Battle.prototype.drawFx = function (ctx, f) {
  const k = f.t / f.d;
  if (f.k === 'ring') { ctx.strokeStyle = f.c; ctx.globalAlpha = 1 - k; ctx.lineWidth = 6 * (1 - k) + 2; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.3 + 0.7 * k), 0, 7); ctx.stroke(); ctx.fillStyle = f.c; ctx.globalAlpha = (1 - k) * 0.18; ctx.fill(); ctx.globalAlpha = 1; }
  else if (f.k === 'puff') { ctx.globalAlpha = 1 - k; ctx.fillStyle = f.c; for (let i = 0; i < 6; i++) { const a = i * 1.05, d = 6 + 22 * k; ctx.beginPath(); ctx.arc(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, 6 * (1 - k) + 1, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
  else if (f.k === 'coin') { ctx.globalAlpha = 1 - k; ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#a56a00'; ctx.lineWidth = 2; for (let i = 0; i < 5; i++) { const ax = f.x + (i - 2) * 11, ay = f.y - 14 * Math.sin(k * 3 + i) - 46 * k - (i % 2) * 8; ctx.beginPath(); ctx.arc(ax, ay, 5, 0, 7); ctx.fill(); ctx.stroke(); } ctx.globalAlpha = 1; }
  else if (f.k === 'ball') { const im = Img.get(SPRITES.fx.dballs[f.n - 1]); if (im.complete) { ctx.globalAlpha = k < 0.75 ? 1 : (1 - k) / 0.25; const sz = 44 + 4 * Math.sin(k * 20); ctx.drawImage(im, f.x - sz / 2, f.y - 50 * k - sz / 2, sz, sz); ctx.globalAlpha = 1; } }
  else if (f.k === 'spark') { const F = SPRITES.pink.spark, im = Img.get(F[Math.min(F.length - 1, Math.floor(k * F.length))]); if (im.complete && im.naturalWidth) { const L = f.len, w = im.naturalWidth * 1.8, h = im.naturalHeight * 1.8; ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.ang); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = Math.min(1, (1 - k) * 2);
    const gr = ctx.createLinearGradient(-L, 0, L, 0); gr.addColorStop(0, 'rgba(255,120,200,0)'); gr.addColorStop(.5, 'rgba(255,170,220,.45)'); gr.addColorStop(1, 'rgba(255,120,200,0)'); ctx.fillStyle = gr; ctx.fillRect(-L, -20, L * 2, 40);
    for (let x = -L; x <= L; x += w * 0.8) ctx.drawImage(im, x - w / 2, -h / 2, w, h); ctx.restore(); } }
  else if (f.k === 'rings') { const im = Img.get(SPRITES.freischutz.ring); if (im.complete && im.naturalWidth) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(f.x, f.y); ctx.rotate(f.ang); const H = f.w * 3.4 + 40;
    for (let i = 0; i < 3; i++) { const kk = Math.min(1, Math.max(0, k * 1.4 - i * 0.12)), sc = (1 - i * 0.22) * (0.7 + kk * 0.5), h = H * sc, w = h * im.naturalWidth / im.naturalHeight; ctx.globalAlpha = Math.sin(Math.min(1, kk) * Math.PI) * 0.95; ctx.drawImage(im, i * 38 - w / 2 + 16, -h / 2, w, h); } ctx.restore(); } }
  else if (f.k === 'bigflash') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(110,170,255,${0.55 * (1 - k)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  else if (f.k === 'bolt') { const t = 1 - k; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, t * 1.8);
    const n = 7, pts = []; for (let i = 0; i <= n; i++) { const q = i / n; pts.push([f.x1 + (f.x2 - f.x1) * q + (i && i < n ? Math.sin(i * 12.9 + f.x1) * 14 : 0), f.y1 + (f.y2 - f.y1) * q + (i && i < n ? Math.cos(i * 7.3 + f.y1) * 14 : 0)]); }
    for (const [w, c] of [[8, 'rgba(90,180,255,.35)'], [3, '#aef0ff'], [1.4, '#fff']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); } ctx.restore(); }
  else if (f.k === 'burst') { const t = 1 - k; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = t; ctx.translate(f.x, f.y);
    ctx.strokeStyle = '#ffe36e'; ctx.lineWidth = 5 * t + 1; ctx.beginPath(); ctx.arc(0, 0, f.r * (0.2 + 0.8 * k), 0, 7); ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + 0.2, r0 = f.r * 0.15 + f.r * 0.7 * k, r1 = r0 + 40 * t + 10; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke(); }
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 50 * t + 10); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,200,60,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 50 * t + 10, 0, 7); ctx.fill(); ctx.restore(); }
  else if (f.k === 'smoke') { const fr = SPRITES.naruto.smoke, im = Img.get(fr[Math.min(fr.length - 1, Math.floor(k * fr.length))]); if (im.complete && im.naturalWidth) { ctx.globalAlpha = 1 - k * 0.5; ctx.drawImage(im, f.x - im.naturalWidth * 0.8, f.y - im.naturalHeight * 1.6, im.naturalWidth * 1.6, im.naturalHeight * 1.6); ctx.globalAlpha = 1; } }
  else if (f.k === 'bless') { const h = 140 * Math.min(1, k * 4); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - k; const g = ctx.createLinearGradient(0, f.y - h, 0, f.y); g.addColorStop(0, 'rgba(200,250,255,0)'); g.addColorStop(1, 'rgba(160,240,255,.9)'); ctx.fillStyle = g; ctx.fillRect(f.x - 28 * (1 - k * 0.5), f.y - h, 56 * (1 - k * 0.5), h); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
  else if (f.k === 'heal') { ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#8be8ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(f.x, f.y - 20 * k, 20 + 20 * k, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
  else if (f.k === 'laser') { ctx.globalAlpha = 1 - k * 0.6; ctx.strokeStyle = '#7ad7ff'; ctx.lineWidth = 12 * (1 - k) + 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.tx, f.ty); ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke(); ctx.globalAlpha = 1; }
  else if (f.k === 'beam') { const grow = Math.min(1, k * 6), fade = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1, im = Img.get(f.kind === 'kame' ? SPRITES.fx.kame : SPRITES.fx.masenko);
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.ang); ctx.globalAlpha = fade; ctx.globalCompositeOperation = 'lighter';
    const offs = f.dbl ? [-f.w * 0.28, f.w * 0.28] : [0], h = f.w * (f.dbl ? 0.75 : 1.3) * (0.7 + 0.3 * Math.sin(f.t * 60));
    for (const o of offs) { if (im.complete && im.naturalWidth) ctx.drawImage(im, 0, o - h / 2, f.len * grow, h); }
    ctx.fillStyle = 'rgba(255,255,200,.45)'; const ch = f.dbl ? f.w * 0.1 : f.w * 0.24; for (const o of offs) ctx.fillRect(0, o - ch / 2, f.len * grow, ch); ctx.restore(); }
  else if (f.k === 'bigboom') { const r = 40 + 360 * Math.min(1, k * 1.6); ctx.globalAlpha = Math.max(0, 1 - k); const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r); g.addColorStop(0, '#fff'); g.addColorStop(0.3, '#ffd24d'); g.addColorStop(0.65, '#ff5a1f'); g.addColorStop(1, 'rgba(120,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = `rgba(255,150,60,${(1 - k) * 0.9})`; for (let i = 0; i < 18; i++) { const a = i * 0.35 + 1, d = r * (0.5 + (i % 5) * 0.12); ctx.beginPath(); ctx.arc(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d - k * 60, 10 * (1 - k) + 2, 0, 7); ctx.fill(); } }
};
Battle.prototype.drawCutscene = function (ctx, c) {
  if (c.k === 'explosion') {
    const im = Img.get(SPRITES.fx.circles), k = Math.min(1, c.t / 1.6); ctx.save(); ctx.fillStyle = `rgba(10,0,20,${0.55 * Math.min(1, c.t)})`; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    if (im.complete) for (let i = 0; i < 3; i++) { const sc = (0.28 + i * 0.16) * (0.6 + k * 0.5), w = im.naturalWidth * sc, h = im.naturalHeight * sc, yy = c.y - 90 - i * 55 * k + Math.sin(c.t * 3 + i) * 6; ctx.globalAlpha = Math.min(1, c.t * 1.3) * (c.t > 2.3 ? 0 : 0.8); ctx.drawImage(im, c.x - w / 2, yy - h / 2, w, h); }
    ctx.globalAlpha = Math.min(1, c.t / 1.5) * (c.t > 2.3 ? 0 : 1); const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, 60 + 90 * k); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,90,30,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c.x, c.y, 60 + 90 * k, 0, 7); ctx.fill(); ctx.restore();
  } else if (c.k === 'kame') {
    ctx.save(); ctx.fillStyle = `rgba(0,10,30,${0.45 * Math.min(1, c.t * 2)})`; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
    const r = 14 + 26 * Math.min(1, c.t / 1.2); const g = ctx.createRadialGradient(c.x + c.nx * 30, c.y + c.ny * 30, 0, c.x + c.nx * 30, c.y + c.ny * 30, r * 2); g.addColorStop(0, '#fff'); g.addColorStop(0.4, '#7be0ff'); g.addColorStop(1, 'rgba(60,140,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c.x + c.nx * 30, c.y + c.ny * 30, r * 2, 0, 7); ctx.fill();
    if (c.t > 1.3) { const im = Img.get(SPRITES.fx.kame), len = 2000, hh = 190 * Math.min(1, (c.t - 1.3) * 5) * (c.t > 2.4 ? Math.max(0, 1 - (c.t - 2.4) * 3) : 1); ctx.translate(c.x, c.y); ctx.rotate(Math.atan2(c.ny, c.nx)); if (im.complete) ctx.drawImage(im, 20, -hh / 2, len, hh); }
    ctx.restore();
  }
};

const ENEMY_H = { normal: 66, powerful: 90, haste: 66, boss: 140 };
Battle.prototype.drawEnemySprite = function (ctx, e, T, r, fr) {
  const tm = performance.now() / 1000, dx = e.x - (e.px === undefined ? e.x : e.px); if (Math.abs(dx) > 0.15) e.face = dx > 0 ? 1 : -1; e.px = e.x; const face = e.face || 1;
  const src = fr[Math.floor(tm * (e.type === 'haste' ? 12 : e.type === 'boss' ? 5 : 8) + e.id) % fr.length], im = Img.get(src); if (!im.complete || !im.naturalWidth) return;
  const h = (e.type === 'boss' && this.level.bossH) || ENEMY_H[e.type] || 58, w = im.naturalWidth * h / im.naturalHeight, fy = e.y + r * 0.6, R = h / 2, CY = fy - h / 2, bob = Math.abs(Math.sin(tm * 8 + e.id)) * 2;
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(e.x, fy, r * 1.1, r * 0.4, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(e.x, fy - bob); ctx.scale(face, 1); const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; if (e.hit > 0) ctx.filter = 'brightness(1.35)'; ctx.drawImage(im, -w / 2, -h, w, h); ctx.imageSmoothingEnabled = sm; ctx.restore();
  if (e.p > 0) { ctx.fillStyle = '#ff9d2e'; ctx.font = '700 13px Rajdhani'; ctx.textAlign = 'center'; ctx.fillText('⚡P' + e.p, e.x, CY - R - 16); }
  if (this.enemyStun > 0) { ctx.fillStyle = 'rgba(120,210,255,.38)'; ctx.beginPath(); ctx.arc(e.x, CY, R * 0.7, 0, 7); ctx.fill(); ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('💫', e.x, CY - R - 26); }
  const bw = Math.max(r * 2 + 8, w * 0.5); ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(e.x - bw / 2, CY - R - 11, bw, 5); ctx.fillStyle = e.type === 'boss' ? '#ff4d6d' : '#5de35d'; ctx.fillRect(e.x - bw / 2, CY - R - 11, bw * Math.max(0, e.hp / e.max), 5);
  if (e.burn.length) { ctx.font = '12px sans-serif'; ctx.textAlign = 'left'; ctx.fillText('🔥', e.x + R * 0.5, CY - R * 0.5); } if (e.slow > 0) { ctx.font = '12px sans-serif'; ctx.textAlign = 'left'; ctx.fillText('💧', e.x - R * 0.5 - 8, CY - R * 0.5); }
};

/* ---- Thème « Nouvelle Éridu » industriel pluvieux (ambiance inspirée de ZZZ, dessin original) ---- */
Battle.prototype.drawBgZzz = function (ctx) {
  if (!this._zzz) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    let seed = 11; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const NEON = ['#2fe6ff', '#ff4fb4', '#ffd23a', '#a07bff'];
    // sol : béton mouillé vert-bleu
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#26343f'); bg.addColorStop(1, '#18222c'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 220; i++) { g.fillStyle = `rgba(${r() < .5 ? '170,210,230' : '0,0,0'},.04)`; g.fillRect(r() * W, r() * H, 30 + r() * 110, 6 + r() * 40); }
    g.strokeStyle = 'rgba(160,200,225,.08)'; g.lineWidth = 2;
    for (let x = 0; x < W; x += 96) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = 0; y < H; y += 96) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    // flaques (reflets de néons)
    for (let i = 0; i < 14; i++) { const x = r() * W, y = r() * H, rx = 40 + r() * 70, c1 = NEON[(r() * 4) | 0]; const gr = g.createRadialGradient(x, y, 4, x, y, rx); gr.addColorStop(0, c1 + '40'); gr.addColorStop(1, c1 + '00'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rx, rx * .45, 0, 0, 7); g.fill(); }
    const path = (w, col, dash) => { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'butt'; g.setLineDash(dash || []); g.beginPath(); this.pts.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.stroke(); g.setLineDash([]); };
    // route : plaques d'acier / asphalte mouillé
    g.shadowColor = '#2fe6ff'; g.shadowBlur = 22; path(108, '#0a1016'); g.shadowBlur = 0;
    path(100, '#3b4954'); path(94, '#222c35'); path(94, 'rgba(255,255,255,.05)', [2, 46]);
    path(98, '#ffd23a', [16, 16]); path(88, '#222c35');
    path(2, 'rgba(47,230,255,.75)', [24, 18]);
    g.shadowColor = '#2fe6ff'; g.shadowBlur = 14; path(1.5, 'rgba(47,230,255,.4)'); g.shadowBlur = 0;
    g.fillStyle = 'rgba(255,210,58,.45)';
    for (let d = 90; d < this.total - 60; d += 160) { const p = this.posAt(d), q = this.posAt(d + 10), a = Math.atan2(q.y - p.y, q.x - p.x); g.save(); g.translate(p.x, p.y); g.rotate(a); g.beginPath(); g.moveTo(10, 0); g.lineTo(-8, -9); g.lineTo(-4, 0); g.lineTo(-8, 9); g.fill(); g.restore(); }
    // objets industriels avec ombre + liseré lumineux
    const objs = [], rim = (col, blur) => { g.shadowColor = col; g.shadowBlur = blur; g.strokeStyle = col; g.lineWidth = 2; };
    const shadow = (x, y, w, h) => { g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x + 4, y + h / 2, w / 2 + 6, h / 3, 0, 0, 7); g.fill(); };
    const kinds = ['container', 'tank', 'crate', 'pipes', 'vent', 'pylon', 'sign', 'barrel'];
    for (let i = 0; i < 70; i++) {
      const x = 40 + r() * (W - 80), y = 85 + r() * (H - 110); if (this.distToPath(x, y) < 84) continue;
      if (objs.some((o) => Math.hypot(o.x - x, o.y - y) < 62)) continue;
      const k = kinds[(r() * kinds.length) | 0], col = NEON[(r() * 4) | 0]; objs.push({ x, y, col });
      g.save();
      if (k === 'container') { shadow(x, y, 64, 30); g.fillStyle = '#34505a'; g.fillRect(x - 32, y - 20, 64, 36); g.fillStyle = '#2a4049'; for (let j = -28; j < 30; j += 8) g.fillRect(x + j, y - 20, 3, 36); rim(col, 12); g.strokeRect(x - 32, y - 20, 64, 36); g.shadowBlur = 0; g.fillStyle = col; g.fillRect(x - 32, y - 20, 64, 4); }
      else if (k === 'tank') { shadow(x, y, 44, 30); g.fillStyle = '#3d4d58'; g.beginPath(); g.ellipse(x, y, 22, 16, 0, 0, 7); g.fill(); g.fillStyle = '#4b5f6c'; g.fillRect(x - 22, y - 26, 44, 26); g.beginPath(); g.ellipse(x, y - 26, 22, 10, 0, 0, 7); g.fill(); rim(col, 14); g.beginPath(); g.ellipse(x, y - 26, 22, 10, 0, 0, 7); g.stroke(); g.shadowBlur = 0; g.fillStyle = col; g.fillRect(x - 22, y - 12, 44, 3); }
      else if (k === 'crate') { shadow(x, y, 34, 22); g.fillStyle = '#4a4636'; g.fillRect(x - 17, y - 14, 34, 28); rim('#ffd23a', 10); g.strokeRect(x - 17, y - 14, 34, 28); g.beginPath(); g.moveTo(x - 17, y - 14); g.lineTo(x + 17, y + 14); g.moveTo(x + 17, y - 14); g.lineTo(x - 17, y + 14); g.stroke(); }
      else if (k === 'pipes') { shadow(x, y, 70, 20); for (let j = 0; j < 3; j++) { g.fillStyle = '#566a77'; g.fillRect(x - 35, y - 12 + j * 9, 70, 7); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x - 35, y - 12 + j * 9, 70, 2); } rim(col, 12); g.beginPath(); g.moveTo(x - 36, y + 17); g.lineTo(x + 36, y + 17); g.stroke(); g.shadowBlur = 0; g.fillStyle = '#2a343d'; g.fillRect(x - 20, y - 14, 4, 34); g.fillRect(x + 16, y - 14, 4, 34); }
      else if (k === 'vent') { shadow(x, y, 40, 26); g.fillStyle = '#2f3b46'; g.fillRect(x - 20, y - 16, 40, 30); g.strokeStyle = '#6a8190'; g.lineWidth = 2; for (let j = 0; j < 4; j++) { g.beginPath(); g.moveTo(x - 15, y - 10 + j * 7); g.lineTo(x + 15, y - 10 + j * 7); g.stroke(); } rim(col, 12); g.strokeRect(x - 20, y - 16, 40, 30); }
      else if (k === 'pylon') { shadow(x, y, 20, 14); g.strokeStyle = '#6a8190'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 10, y + 8); g.lineTo(x, y - 30); g.lineTo(x + 10, y + 8); g.moveTo(x - 14, y - 16); g.lineTo(x + 14, y - 16); g.moveTo(x - 6, y - 4); g.lineTo(x + 6, y - 4); g.stroke(); g.shadowColor = col; g.shadowBlur = 16; g.fillStyle = col; g.beginPath(); g.arc(x, y - 32, 4, 0, 7); g.fill(); }
      else if (k === 'barrel') { shadow(x, y, 22, 16); g.fillStyle = '#6b3a2c'; g.fillRect(x - 10, y - 14, 20, 26); g.fillStyle = '#ffd23a'; g.fillRect(x - 10, y - 8, 20, 4); rim(col, 10); g.strokeRect(x - 10, y - 14, 20, 26); }
      else { const t = ['EXIT', 'ZONE 7', 'HOLLOW', 'ZOO', '工場', '危険'][(r() * 6) | 0]; g.font = '700 15px Rajdhani'; const w = g.measureText(t).width + 16; g.fillStyle = 'rgba(8,12,18,.85)'; g.fillRect(x - w / 2, y - 12, w, 24); rim(col, 16); g.strokeRect(x - w / 2, y - 12, w, 24); g.fillStyle = col; g.textAlign = 'center'; g.fillText(t, x, y + 5); }
      g.restore();
    }
    // lueur d'aurore en haut + vignette
    const au = g.createLinearGradient(0, 0, 0, 260); au.addColorStop(0, 'rgba(120,130,255,.28)'); au.addColorStop(1, 'rgba(47,230,255,0)'); g.fillStyle = au; g.fillRect(0, 0, W, 260);
    const vg = g.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, W * .72); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,6,14,.55)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    this._zzz = c; this._zobjs = objs;
    this._rain = Array.from({ length: 140 }, () => ({ x: r() * W, y: r() * H, v: 700 + r() * 500, l: 10 + r() * 16 }));
    this._deb = Array.from({ length: 34 }, () => { const o = objs.length ? objs[(r() * objs.length) | 0] : { x: r() * W, y: r() * H, col: '#2fe6ff' }; return { cx: o.x, cy: o.y, a: r() * 6.28, rr: 18 + r() * 34, sp: .4 + r() * .9, s: 1.5 + r() * 2.5, col: o.col }; });
  }
  ctx.drawImage(this._zzz, 0, 0);
  const T = performance.now() / 1000, dt = Math.min(0.05, this._zl ? T - this._zl : 0.016); this._zl = T;
  // débris flottants autour des objets
  for (const d of this._deb) { d.a += d.sp * dt; const x = d.cx + Math.cos(d.a) * d.rr, y = d.cy + Math.sin(d.a * 1.3) * d.rr * .6 - 12 + Math.sin(T * 2 + d.a) * 3; ctx.globalAlpha = .75; ctx.shadowColor = d.col; ctx.shadowBlur = 8; ctx.fillStyle = '#cfe9f5'; ctx.save(); ctx.translate(x, y); ctx.rotate(d.a * 2); ctx.fillRect(-d.s, -d.s * .7, d.s * 2, d.s * 1.4); ctx.restore(); }
  ctx.shadowBlur = 0; ctx.globalAlpha = 1;
  // pulsation des lueurs
  for (const o of this._zobjs) { const p = .5 + .5 * Math.sin(T * 2 + o.x); const gr = ctx.createRadialGradient(o.x, o.y, 2, o.x, o.y, 54); gr.addColorStop(0, o.col + (p > .5 ? '30' : '1c')); gr.addColorStop(1, o.col + '00'); ctx.fillStyle = gr; ctx.fillRect(o.x - 54, o.y - 54, 108, 108); }
  // pluie
  ctx.strokeStyle = 'rgba(190,230,255,.28)'; ctx.lineWidth = 1; ctx.beginPath();
  for (const q of this._rain) { q.y += q.v * dt; q.x -= q.v * dt * .12; if (q.y > H) { q.y = -20; q.x = Math.random() * (W + 120); } ctx.moveTo(q.x, q.y); ctx.lineTo(q.x + q.l * .12, q.y - q.l); }
  ctx.stroke();
  ctx.fillStyle = '#ff4d6d'; ctx.font = '700 22px Rajdhani'; ctx.textAlign = 'right'; ctx.fillText('🏰 BASE', W - 20, this.pts[this.pts.length - 1].y - 54);
};

Battle.prototype.drawBomb = function (ctx, b) {
  const tm = performance.now() / 1000, blink = b.life < 4 ? (Math.sin(tm * 14) > 0 ? 0.35 : 1) : 1, im = Img.get(SPRITES.pink.bomb); if (!im.complete || !im.naturalWidth) return;
  ctx.save(); ctx.globalAlpha = (b.arm > 0 ? 0.6 : 1) * blink; ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(b.x, b.y + 8, 13, 4, 0, 0, 7); ctx.fill();
  ctx.imageSmoothingEnabled = false; const w = im.naturalWidth * 0.8, h = im.naturalHeight * 0.8, bob = Math.sin(tm * 4 + b.x) * 1.2; ctx.shadowColor = '#ff7ac8'; ctx.shadowBlur = 8; ctx.drawImage(im, b.x - w / 2, b.y + 9 - h + bob, w, h); ctx.restore();
};

/* Concert de Pink : chante d'un côté, se retourne complètement, chante de l'autre côté, se retourne, et boucle */
Battle.prototype.pinkSing = function (tm) {
  const S = SPRITES.pink.sing, N = 17, cyc = N + 2 + N + 2, i = Math.floor(tm * 9) % cyc;
  if (i < N) return { src: S[i], flip: 1 };
  if (i < N + 2) return { src: S[N + (i - N)], flip: 1 };
  if (i < 2 * N + 2) return { src: S[i - N - 2], flip: -1 };
  return { src: S[N + 1 - (i - 2 * N - 2)], flip: -1 };
};

Battle.prototype.drawFbullet = function (ctx, b) {
  const im = Img.get(SPRITES.freischutz.bullet); if (!im.complete || !im.naturalWidth) return;
  const d = Math.min(b.travel, b.len), x = b.x + b.nx * d, y = b.y + b.ny * d, sh = Math.max(22, b.w * 0.95), sw = sh * im.naturalWidth / im.naturalHeight, tl = Math.min(d, 420);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(x - b.nx * tl, y - b.ny * tl, x, y); g.addColorStop(0, 'rgba(80,140,255,0)'); g.addColorStop(1, 'rgba(120,180,255,.7)'); ctx.strokeStyle = g; ctx.lineWidth = b.w * 0.7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - b.nx * tl, y - b.ny * tl); ctx.lineTo(x, y); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(x, y); ctx.rotate(b.ang); ctx.imageSmoothingEnabled = true; ctx.drawImage(im, -sw / 2, -sh / 2, sw, sh); ctx.restore();
};
Battle.prototype.drawBlueFlame = function (ctx, e) {
  const tm = performance.now() / 1000; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) { const ph = (tm * 1.6 + i * 0.25 + e.id * 0.13) % 1, x = e.x + (i - 1.5) * 8 + Math.sin(tm * 6 + i) * 2, y = e.y - 4 - ph * 34, r = 7 * (1 - ph) + 2; ctx.globalAlpha = 0.85 * (1 - ph); const g = ctx.createRadialGradient(x, y, 0, x, y, r * 1.8); g.addColorStop(0, '#e6f4ff'); g.addColorStop(0.4, '#4a9bff'); g.addColorStop(1, 'rgba(40,80,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 1.8, 0, 7); ctx.fill(); }
  ctx.restore();
};

/* Trou noir de Nicole Demara (SSR) : disque d'accrétion, spirale de particules aspirées, noyau noir et lentille */
Battle.prototype.drawHoleBig = function (ctx, h) {
  const tm = performance.now() / 1000, grow = Math.min(1, (h.max - h.life) * 3), fade = Math.min(1, h.life * 2.5), R = h.r * grow, sy = 0.62, im = Img.get(SPRITES.nicole.hole);
  ctx.save(); ctx.translate(h.x, h.y); ctx.globalAlpha = fade;
  ctx.save(); ctx.scale(1, sy); const gl = ctx.createRadialGradient(0, 0, R * 0.2, 0, 0, R * 1.35); gl.addColorStop(0, 'rgba(10,0,25,.9)'); gl.addColorStop(0.55, 'rgba(110,40,200,.35)'); gl.addColorStop(1, 'rgba(110,40,200,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, 0, R * 1.35, 0, 7); ctx.fill();
  if (im.complete && im.naturalWidth) { ctx.globalAlpha = fade * 0.55; ctx.save(); ctx.rotate(tm * 2.6); const d = R * 2.2; ctx.drawImage(im, -d / 2, -d * im.naturalHeight / im.naturalWidth / 2, d, d * im.naturalHeight / im.naturalWidth); ctx.restore(); ctx.globalAlpha = fade; }
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) { const r = R * (0.5 + i * 0.17), a = tm * (1.6 - i * 0.3) * (i % 2 ? -1 : 1); ctx.save(); ctx.rotate(a); const g = ctx.createLinearGradient(-r, 0, r, 0); g.addColorStop(0, 'rgba(255,150,40,.0)'); g.addColorStop(0.3, 'rgba(255,170,60,.85)'); g.addColorStop(0.6, 'rgba(190,110,255,.85)'); g.addColorStop(1, 'rgba(120,60,255,0)'); ctx.strokeStyle = g; ctx.lineWidth = 7 - i * 1.3; ctx.beginPath(); ctx.arc(0, 0, r, 0.2, 4.6); ctx.stroke(); ctx.restore(); }
  for (let i = 0; i < 46; i++) { const p = (tm * 0.55 + i / 46) % 1, rr = R * (1.25 - p * 1.1), an = i * 2.4 + p * 10 + tm * 0.5, x = Math.cos(an) * rr, y = Math.sin(an) * rr; ctx.globalAlpha = fade * Math.sin(p * Math.PI); ctx.fillStyle = i % 3 ? '#e8d4ff' : '#ffb35a'; const sz = 1.5 + (1 - p) * 2.5; ctx.fillRect(x - sz / 2, y - sz / 2, sz, sz); }
  ctx.globalAlpha = fade; ctx.globalCompositeOperation = 'source-over';
  const core = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.38); core.addColorStop(0, '#000'); core.addColorStop(0.85, '#06000f'); core.addColorStop(1, 'rgba(6,0,15,0)'); ctx.fillStyle = core; ctx.beginPath(); ctx.arc(0, 0, R * 0.38, 0, 7); ctx.fill();
  ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(0, 0, Math.max(0.5, R * 0.4 + Math.sin(tm * 5) * 1.5), 0, 7); ctx.stroke();
  ctx.restore();
  if (Math.sin(tm * 9 + h.x) > 0.9) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = '#d9b8ff'; ctx.lineWidth = 2; const a0 = tm * 13, a1 = a0 + 0.6; ctx.beginPath(); ctx.moveTo(Math.cos(a0) * R * 0.5, Math.sin(a0) * R * 0.3); ctx.lineTo(Math.cos(a1) * R * 1.1 + 6, Math.sin(a1) * R * 0.7 - 6); ctx.stroke(); }
  ctx.restore();
};

/* ---- Thème « Village caché détruit » (chapitre 2) : village ravagé, cratères, ruines, incendies, fumée, cendres (dessin original) ---- */
Battle.prototype.drawBgLeaf = function (ctx) {
  if (!this._leaf) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    // sol : herbe brûlée, terre
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#6a7a45'); bg.addColorStop(1, '#4d5f35'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 420; i++) { g.fillStyle = r() < 0.5 ? 'rgba(150,160,90,.12)' : 'rgba(30,40,20,.14)'; g.beginPath(); g.ellipse(r() * W, r() * H, 10 + r() * 40, 5 + r() * 16, 0, 0, 7); g.fill(); }
    for (let i = 0; i < 26; i++) { const x = r() * W, y = 80 + r() * (H - 80), rr = 30 + r() * 70, gr = g.createRadialGradient(x, y, 3, x, y, rr); gr.addColorStop(0, 'rgba(15,12,10,.6)'); gr.addColorStop(1, 'rgba(15,12,10,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); } // traces de brûlé
    // falaise du fond (monument de pierre) + tour au premier plan
    const cl = g.createLinearGradient(0, 0, 0, 90); cl.addColorStop(0, '#7b858a'); cl.addColorStop(1, '#55655c'); g.fillStyle = cl; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); for (let x = W; x >= 0; x -= 40) g.lineTo(x, 62 + Math.sin(x * 0.03) * 12 + r() * 12); g.closePath(); g.fill();
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '30,40,40'},.1)`; g.fillRect(r() * W, r() * 60, 20 + r() * 50, 4 + r() * 8); }
    for (let k = 0; k < 4; k++) { // quatre bustes sculptés dans la roche, érodés, sans traits précis
      const hx = 770 + k * 112, hy = 40, rk = k === 2 ? 0.8 : 1; g.fillStyle = '#9aa3a2'; g.beginPath(); g.ellipse(hx, hy + 6, 30 * rk, 38 * rk, 0, 0, 7); g.fill(); g.fillStyle = '#7e8786'; g.beginPath(); g.ellipse(hx + 8, hy + 8, 22 * rk, 34 * rk, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(30,40,40,.55)'; g.fillRect(hx - 16, hy - 2, 12, 4); g.fillRect(hx + 4, hy - 2, 12, 4); g.fillRect(hx - 3, hy + 6, 6, 12); g.fillRect(hx - 12, hy + 24, 24, 4);
      g.fillStyle = '#8f9998'; g.beginPath(); g.moveTo(hx - 34 * rk, hy - 22 * rk); for (let j = 0; j < 5; j++) g.lineTo(hx - 30 * rk + j * 15 * rk, hy - 50 * rk + (j % 2) * 10); g.lineTo(hx + 34 * rk, hy - 20 * rk); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(20,28,28,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(hx + (k % 2 ? -14 : 12), hy - 30); g.lineTo(hx + (k % 2 ? -8 : 6), hy + 8); g.lineTo(hx + (k % 2 ? -18 : 14), hy + 30); g.stroke(); // fissures
    }
    // chemin fissuré
    const path = (w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); this.pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.stroke(); };
    path(106, 'rgba(10,10,8,.45)'); path(96, '#6e5a3e'); path(86, '#a58d65'); path(60, '#b9a077');
    for (let i = 0; i < 520; i++) { const t = r() * this.total, p = this.posAt(t); g.fillStyle = r() < 0.5 ? 'rgba(70,55,40,.55)' : 'rgba(200,185,150,.4)'; g.beginPath(); g.ellipse(p.x + (r() - 0.5) * 72, p.y + (r() - 0.5) * 72, 2 + r() * 3.5, 1.5 + r() * 2.5, r() * 3, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(30,22,14,.7)'; g.lineWidth = 2; for (let i = 0; i < 46; i++) { const p = this.posAt(r() * this.total); let x = p.x + (r() - 0.5) * 60, y = p.y + (r() - 0.5) * 60; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 26; y += (r() - 0.5) * 26; g.lineTo(x, y); } g.stroke(); }
    // cratères (sur le sol, en dessous des objets)
    const craters = [], objs = [], taken = [], far = (x, y, d) => this.distToPath(x, y) > d && taken.every((t) => Math.hypot(t.x - x, t.y - y) > t.r + d * 0.3);
    for (let k = 0, tries = 0; k < 7 && tries < 400; tries++) { const x = 60 + r() * (W - 120), y = 100 + r() * (H - 140), rr = 34 + r() * 40; if (this.distToPath(x, y) > rr * 0.7 + 58 && craters.every((q) => Math.hypot(q.x - x, q.y - y) > q.r + rr)) { craters.push({ x, y, r: rr }); taken.push({ x, y, r: rr * 0.8 }); k++; } }
    for (const q of craters) { g.fillStyle = 'rgba(20,14,10,.5)'; g.beginPath(); g.ellipse(q.x, q.y, q.r * 1.15, q.r * 0.62, 0, 0, 7); g.fill(); g.fillStyle = '#5a4a36'; g.beginPath(); g.ellipse(q.x, q.y, q.r, q.r * 0.52, 0, 0, 7); g.fill(); const gr = g.createRadialGradient(q.x, q.y, 2, q.x, q.y, q.r); gr.addColorStop(0, '#1b130d'); gr.addColorStop(1, 'rgba(60,45,30,.0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(q.x, q.y + 2, q.r * 0.92, q.r * 0.46, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(190,170,130,.45)'; g.lineWidth = 3; g.beginPath(); g.ellipse(q.x, q.y - 2, q.r * 1.05, q.r * 0.55, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); for (let k = 0; k < 7; k++) { const a = r() * 6.28; g.strokeStyle = 'rgba(25,18,12,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(q.x + Math.cos(a) * q.r, q.y + Math.sin(a) * q.r * 0.5); g.lineTo(q.x + Math.cos(a) * q.r * (1.4 + r() * 0.5), q.y + Math.sin(a) * q.r * (0.8 + r() * 0.3)); g.stroke(); } }
    // objets triés par profondeur
    const add = (kind, d, rad, n) => { for (let k = 0, tries = 0; k < n && tries < 700; tries++) { const x = 30 + r() * (W - 60), y = 90 + r() * (H - 110); if (far(x, y, d)) { objs.push({ kind, x, y, s: 0.8 + r() * 0.5, v: r() }); taken.push({ x, y, r: rad }); k++; } } };
    add('house', 98, 58, 6); add('ruin', 80, 40, 6); add('tree', 60, 28, 14); add('rubble', 56, 22, 9); add('rock', 60, 22, 4);
    objs.push({ kind: 'tower', x: 880, y: 245, s: 1, v: 0 }); taken.push({ x: 880, y: 245, r: 130 });
    const tp = this.posAt(this.total * 0.18); objs.push({ kind: 'torii', x: tp.x, y: tp.y + 8, s: 1, v: 0 });
    objs.sort((a, b) => a.y - b.y); this._fires = [];
    const shadow = (x, y, rx, ry) => { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
    const chunk = (x, y, w, h, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * 0.2, y - h); g.lineTo(x + w * 0.7, y - h * 0.8); g.lineTo(x + w, y); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.15)'; g.beginPath(); g.moveTo(x + w * 0.2, y - h); g.lineTo(x + w * 0.7, y - h * 0.8); g.lineTo(x + w * 0.45, y - h * 0.4); g.closePath(); g.fill(); };
    const plank = (x, y, len, ang) => { g.save(); g.translate(x, y); g.rotate(ang); g.fillStyle = '#4a3220'; g.fillRect(0, -2, len, 4); g.fillStyle = '#2b1c12'; g.fillRect(len - 6, -2, 6, 4); g.restore(); };
    for (const o of objs) {
      const { x, y, s } = o;
      if (o.kind === 'tree') { shadow(x, y + 2, 20 * s, 6 * s); g.strokeStyle = o.v < 0.6 ? '#2a1d14' : '#4a3a24'; g.lineCap = 'round'; g.lineWidth = 7 * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2 * s, y - 38 * s); g.stroke(); g.lineWidth = 3.5 * s; for (const [bx, by, ex, ey] of [[0, -26, -22, -50], [1, -32, 20, -56], [0, -38, -8, -66], [1, -22, 18, -34]]) { g.beginPath(); g.moveTo(x + bx * s, y + by * s); g.lineTo(x + ex * s, y + ey * s); g.stroke(); }
        if (o.v > 0.6) { g.fillStyle = '#3a5a2a'; for (const [dx, dy] of [[-18, -52], [18, -56], [-6, -64]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s, 7 * s, 0, 7); g.fill(); } }
        if (o.v < 0.15) this._fires.push({ x: x + 2, y: y - 40 * s, s: 0.6 }); }
      else if (o.kind === 'rubble') { shadow(x, y + 2, 26 * s, 7 * s); chunk(x - 22 * s, y, 22 * s, 14 * s, '#7c7770'); chunk(x - 4 * s, y + 2, 26 * s, 18 * s, '#8c867d'); chunk(x + 14 * s, y, 18 * s, 10 * s, '#6c675f'); plank(x - 16 * s, y - 6, 34 * s, -0.3); plank(x, y - 9, 26 * s, 0.4); }
      else if (o.kind === 'rock') { shadow(x, y + 3, 26 * s, 7 * s); chunk(x - 26 * s, y, 52 * s, 32 * s, '#6f7a79'); }
      else if (o.kind === 'ruin') { shadow(x, y + 4, 44 * s, 10 * s); chunk(x - 42 * s, y, 34 * s, 16 * s, '#8c8579'); chunk(x - 12 * s, y + 2, 30 * s, 26 * s, '#a79e8e'); chunk(x + 12 * s, y, 32 * s, 12 * s, '#7c766b');
        g.fillStyle = '#e7dbbd'; g.fillRect(x - 38 * s, y - 36 * s, 14 * s, 26 * s); g.fillStyle = '#c8bb96'; g.fillRect(x - 38 * s, y - 36 * s, 4 * s, 26 * s); g.fillStyle = '#d4503a'; g.beginPath(); g.moveTo(x - 30 * s, y - 32 * s); g.lineTo(x + 6 * s, y - 14 * s); g.lineTo(x + 14 * s, y - 6 * s); g.lineTo(x - 8 * s, y - 4 * s); g.closePath(); g.fill(); g.strokeStyle = '#8a2a1e'; g.lineWidth = 2; g.stroke(); plank(x + 4 * s, y - 14 * s, 36 * s, -0.7); plank(x - 24 * s, y - 4, 30 * s, 0.2); if (o.v > 0.5) this._fires.push({ x: x - 4 * s, y: y - 12 * s, s: 0.9 }); }
      else if (o.kind === 'house') { // maison éventrée : toit effondré d'un côté, trou, suie
        const w = 78 * s, h = 42 * s, roof = [['#b4483a', '#7e2a20'], ['#2a7888', '#1c5460'], ['#b07a32', '#7a521a']][(o.v * 3) | 0]; shadow(x, y + 4, w * 0.65, 11 * s);
        g.fillStyle = '#d9ccaa'; g.fillRect(x - w / 2, y - h, w, h); g.fillStyle = '#b4a782'; g.fillRect(x - w / 2, y - h, 6 * s, h);
        g.fillStyle = '#1b1410'; g.beginPath(); g.moveTo(x + 4 * s, y - h); g.lineTo(x + w / 2, y - h + 6 * s); g.lineTo(x + w / 2, y - 6 * s); g.lineTo(x + 14 * s, y - 14 * s); g.lineTo(x + 2 * s, y - 22 * s); g.closePath(); g.fill(); // trou
        g.fillStyle = '#6fb0c8'; g.fillRect(x - w / 2 + 12 * s, y - h + 10 * s, 12 * s, 12 * s); g.fillStyle = '#1b1410'; g.fillRect(x - w / 2 + 12 * s, y - h + 10 * s, 6 * s, 12 * s);
        g.fillStyle = roof[0]; g.beginPath(); g.moveTo(x - w / 2 - 10 * s, y - h + 4 * s); g.lineTo(x - w / 2 + 6 * s, y - h - 28 * s); g.lineTo(x + 2 * s, y - h - 30 * s); g.lineTo(x + 8 * s, y - h - 14 * s); g.lineTo(x + 22 * s, y - h - 6 * s); g.lineTo(x + 16 * s, y - h + 4 * s); g.closePath(); g.fill();
        g.strokeStyle = roof[1]; g.lineWidth = 2; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(x - w / 2 + 6 * s - k * 3 * s, y - h - 30 * s + k * 8.5 * s); g.lineTo(x + 2 * s + k * 2 * s, y - h - 30 * s + k * 8.5 * s); g.stroke(); }
        g.fillStyle = roof[1]; g.beginPath(); g.moveTo(x + 22 * s, y - h - 6 * s); g.lineTo(x + w / 2 + 10 * s, y - h + 22 * s); g.lineTo(x + w / 2 + 10 * s, y - h + 4 * s); g.closePath(); g.fill(); // pan de toit tombé
        plank(x + 6 * s, y - h - 10 * s, 30 * s, 0.9); plank(x + w / 2 - 6 * s, y - h + 2, 20 * s, 1.3); chunk(x + w / 2 - 6 * s, y + 2, 28 * s, 12 * s, '#8c867d');
        const sg = g.createLinearGradient(0, y - h, 0, y); sg.addColorStop(0, 'rgba(0,0,0,.5)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sg; g.fillRect(x - w / 2, y - h, w, h);
        if (o.v > 0.3) this._fires.push({ x: x + 12 * s, y: y - h - 4 * s, s: 1 }); }
      else if (o.kind === 'tower') { // grande tour ronde à toits étagés, éventrée (inspirée de l'image)
        shadow(x, y + 6, 150, 16); g.fillStyle = '#b1573f'; g.fillRect(x - 96, y - 78, 192, 78); g.fillStyle = '#92432f'; g.fillRect(x - 96, y - 78, 20, 78); g.fillRect(x + 76, y - 78, 20, 78);
        g.fillStyle = '#d6a54a'; for (const [yy, ww] of [[-78, 112], [-52, 130], [-24, 150]]) { g.beginPath(); g.moveTo(x - ww, y + yy + 16); g.lineTo(x - ww + 18, y + yy); g.lineTo(x + ww - 18, y + yy); g.lineTo(x + ww, y + yy + 16); g.closePath(); g.fill(); g.fillStyle = '#9a7020'; g.fillRect(x - ww, y + yy + 12, ww * 2, 4); g.fillStyle = '#d6a54a'; }
        g.fillStyle = '#e8d6a0'; g.beginPath(); g.arc(x, y - 56, 22, 0, 7); g.fill(); g.fillStyle = '#9d3a2a'; g.font = '700 28px serif'; g.textAlign = 'center'; g.fillText('火', x, y - 46);
        g.fillStyle = '#1b1410'; g.beginPath(); g.moveTo(x + 30, y - 100); g.lineTo(x + 92, y - 86); g.lineTo(x + 100, y - 20); g.lineTo(x + 60, y - 30); g.lineTo(x + 44, y - 60); g.closePath(); g.fill(); // brèche
        g.fillStyle = '#b1573f'; g.fillRect(x - 70, y - 118, 140, 40); g.fillStyle = '#d6a54a'; g.beginPath(); g.moveTo(x - 80, y - 110); g.lineTo(x - 56, y - 128); g.lineTo(x + 6, y - 124); g.lineTo(x + 20, y - 108); g.closePath(); g.fill();
        chunk(x + 40, y + 4, 60, 22, '#8c867d'); chunk(x - 110, y + 4, 48, 16, '#7c766b'); plank(x + 66, y - 30, 40, -0.4); this._fires.push({ x: x + 70, y: y - 50, s: 1.5 }, { x: x - 40, y: y - 122, s: 1.1 }); }
      else if (o.kind === 'torii') { shadow(x, y + 2, 60, 9); g.fillStyle = '#9d3a2a'; g.fillRect(x - 50, y - 70, 9, 72); g.fillStyle = '#7a2a20'; g.fillRect(x - 50, y - 70, 3, 72); g.fillStyle = '#2a1d1d'; g.fillRect(x - 66, y - 86, 60, 6); g.fillStyle = '#9d3a2a'; g.fillRect(x - 62, y - 80, 56, 10);
        g.save(); g.translate(x + 30, y + 2); g.rotate(-1.2); g.fillStyle = '#9d3a2a'; g.fillRect(0, -4, 78, 9); g.fillStyle = '#2a1d14'; g.fillRect(72, -4, 6, 9); g.restore(); chunk(x + 36, y + 2, 40, 10, '#7c766b'); g.fillStyle = '#9d3a2a'; g.fillRect(x + 4, y - 8, 36, 7); }
    }
    // lumière / ambiance : ciel rougeâtre, vignette sombre
    const L = g.createLinearGradient(0, 0, 0, H); L.addColorStop(0, 'rgba(255,120,50,.22)'); L.addColorStop(0.5, 'rgba(120,70,50,.06)'); L.addColorStop(1, 'rgba(10,10,20,.3)'); g.fillStyle = L; g.fillRect(0, 0, W, H);
    const V = g.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, W * 0.7); V.addColorStop(0, 'rgba(0,0,0,0)'); V.addColorStop(1, 'rgba(10,6,6,.5)'); g.fillStyle = V; g.fillRect(0, 0, W, H);
    this._leaf = c;
  }
  ctx.drawImage(this._leaf, 0, 0);
  const tm = performance.now() / 1000;
  ctx.save(); // incendies : lueur, flammes, fumée
  for (const [i, f] of this._fires.entries()) {
    ctx.globalCompositeOperation = 'source-over'; for (let k = 0; k < 5; k++) { const t = (tm * 0.22 + k / 5 + i * 0.13) % 1; ctx.fillStyle = `rgba(40,36,34,${0.32 * (1 - t)})`; ctx.beginPath(); ctx.arc(f.x + Math.sin(tm + k + i) * 10 * t + t * 14, f.y - 12 - t * 130 * f.s, (8 + t * 26) * f.s, 0, 7); ctx.fill(); }
    ctx.globalCompositeOperation = 'lighter'; const gl = ctx.createRadialGradient(f.x, f.y, 2, f.x, f.y, 60 * f.s), fl = 0.8 + 0.2 * Math.sin(tm * 11 + i * 3); gl.addColorStop(0, `rgba(255,150,40,${0.5 * fl})`); gl.addColorStop(1, 'rgba(255,90,20,0)'); ctx.fillStyle = gl; ctx.fillRect(f.x - 70 * f.s, f.y - 70 * f.s, 140 * f.s, 140 * f.s);
    for (let k = 0; k < 4; k++) { const ph = tm * 7 + k * 1.7 + i * 2, hh = (18 + 8 * Math.sin(ph)) * f.s, ww = (8 - k * 1.2) * f.s, ox = (k - 1.5) * 6 * f.s; ctx.fillStyle = k < 2 ? 'rgba(255,110,20,.75)' : 'rgba(255,215,90,.8)'; ctx.beginPath(); ctx.moveTo(f.x + ox - ww, f.y); ctx.quadraticCurveTo(f.x + ox - ww * 0.4, f.y - hh * 0.6, f.x + ox + Math.sin(ph * 0.8) * 3, f.y - hh); ctx.quadraticCurveTo(f.x + ox + ww * 0.4, f.y - hh * 0.5, f.x + ox + ww, f.y); ctx.closePath(); ctx.fill(); }
  }
  ctx.restore();
  for (let i = 0; i < 36; i++) { const k = (tm * 0.045 + i * 0.0278) % 1, x = ((i * 191 + tm * 18) % (W + 60)) - 30 + Math.sin(tm * 1.1 + i) * 20, y = k * (H + 30) - 15; ctx.fillStyle = i % 5 ? 'rgba(210,205,195,.55)' : 'rgba(40,36,34,.6)'; ctx.fillRect(x, y, 2 + (i % 3), 2 + (i % 2)); } // cendres
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 12; i++) { const k = (tm * 0.12 + i * 0.083) % 1, x = ((i * 317) % W) + Math.sin(tm * 2 + i) * 16, y = H - k * H * 0.9; ctx.globalAlpha = (1 - k) * 0.9; ctx.fillStyle = '#ff9a3a'; ctx.fillRect(x, y, 2, 2); } ctx.restore();
  const end = this.pts[this.pts.length - 1]; ctx.fillStyle = '#ff4d6d'; ctx.font = '700 22px Rajdhani'; ctx.textAlign = 'right'; ctx.fillText('🏯 BASE', W - 20, end.y - 54);
};
