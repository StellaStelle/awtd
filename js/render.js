/* ==========  RENDU  ========== */
const SC = { megumin: 1.15, gohan: 1.8, trunks: 1.8, aqua: 1.5, bulma: 1.75, goku: 1.5, naruto: 1.5, nicole: 1.15 };
function spr(ctx, src, x, y, scale, flip = 1, alpha = 1) { // pieds ancrés en (x,y)
  const im = Img.get(src); if (!im.complete || !im.naturalWidth) return;
  const w = im.naturalWidth * scale, h = im.naturalHeight * scale;
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.scale(flip, 1); ctx.drawImage(im, -w / 2, -h, w, h); ctx.restore();
}
const frame = (arr, t, d) => arr[Math.min(arr.length - 1, Math.floor((t / d) * arr.length))];

Battle.prototype.unitFrame = function (u, tm) {
  const S = SPRITES[CHARACTERS[u.id].idle], a = u.anim, idle = S.idle[Math.floor(tm * 4) % S.idle.length];
  if (u.id === 'bulma') return idle;
  if (u.id === 'nicole') { if (u.stun > 0) return S.idle[0]; if (a) return a.n === 'swing' ? frame(S.swing, a.t, a.d) : frame(S.shoot.slice(0, 2), a.t, a.d); return idle; }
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
Battle.prototype.drawUnit = function (ctx, u) {
  const tm = performance.now() / 1000, sc = SC[CHARACTERS[u.id].idle];
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(u.x, u.y + 2, 26, 8, 0, 0, 7); ctx.fill();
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
  else {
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
  if (u.lv[1] > 0) { const bob = Math.sin(tm * 3 + u.uid) * 1.5; spr(ctx, S.lab, u.x, u.y - bob - hop, sc, dir); return; }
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
  ctx.fillStyle = e.hit > 0 ? '#fff' : T.color; ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 3;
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
  const sel = this.selected; if (sel) { const r = this.stats(sel).range; ctx.fillStyle = 'rgba(255,255,255,.10)'; ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sel.x, sel.y, r, 0, 7); ctx.fill(); ctx.stroke(); }
  const all = [...this.units.map((u) => ({ y: u.y, f: () => this.drawUnit(ctx, u) })), ...this.enemies.map((e) => ({ y: e.y, f: () => this.drawEnemy(ctx, e) })), ...this.holes.map((h) => ({ y: h.y - 40, f: () => this.drawHole(ctx, h) })), ...this.pclones.map((c) => ({ y: c.y, f: () => this.drawPclone(ctx, c) }))].sort((a, b) => a.y - b.y); all.forEach((o) => o.f());
  for (const p of this.proj) this.drawProj(ctx, p);
  for (const f of this.fx) this.drawFx(ctx, f);
  if (this.cutscene) this.drawCutscene(ctx, this.cutscene);
  if (this.placing) { const id = this.placing, ok = this.canPlace(this.mouse.x, this.mouse.y), c = CHARACTERS[id]; ctx.fillStyle = ok ? 'rgba(120,255,160,.18)' : 'rgba(255,80,80,.22)'; ctx.strokeStyle = ok ? '#8dffb0' : '#ff6b6b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(this.mouse.x, this.mouse.y, c.base.range, 0, 7); ctx.fill(); ctx.stroke(); spr(ctx, SPRITES[c.idle].idle[0], this.mouse.x, this.mouse.y, SC[c.idle], 1, 0.75); }
  ctx.textAlign = 'center'; for (const t of this.texts) { ctx.globalAlpha = Math.max(0, 1 - t.t / 0.9); ctx.font = '700 18px Rajdhani'; ctx.lineWidth = 3; ctx.strokeStyle = '#000'; ctx.strokeText(t.text, t.x, t.y); ctx.fillStyle = t.color; ctx.fillText(t.text, t.x, t.y); } ctx.globalAlpha = 1;
  if (this.flash > 0) { ctx.fillStyle = `rgba(255,240,200,${this.flash})`; ctx.fillRect(-20, -20, W + 40, H + 40); }
  ctx.restore();
};
Battle.prototype.drawHole = function (ctx, h) {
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
  const h = ENEMY_H[e.type] || 58, w = im.naturalWidth * h / im.naturalHeight, fy = e.y + r * 0.6, R = h / 2, CY = fy - h / 2, bob = Math.abs(Math.sin(tm * 8 + e.id)) * 2;
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(e.x, fy, r * 1.1, r * 0.4, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(e.x, fy - bob); ctx.scale(face, 1); const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; if (e.hit > 0) ctx.filter = 'brightness(2.4)'; ctx.drawImage(im, -w / 2, -h, w, h); ctx.imageSmoothingEnabled = sm; ctx.restore();
  if (e.p > 0) { ctx.fillStyle = '#ff9d2e'; ctx.font = '700 13px Rajdhani'; ctx.textAlign = 'center'; ctx.fillText('⚡P' + e.p, e.x, CY - R - 16); }
  if (this.enemyStun > 0) { ctx.fillStyle = 'rgba(120,210,255,.38)'; ctx.beginPath(); ctx.arc(e.x, CY, R * 0.7, 0, 7); ctx.fill(); ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('💫', e.x, CY - R - 26); }
  const bw = Math.max(r * 2 + 8, w * 0.5); ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(e.x - bw / 2, CY - R - 11, bw, 5); ctx.fillStyle = e.type === 'boss' ? '#ff4d6d' : '#5de35d'; ctx.fillRect(e.x - bw / 2, CY - R - 11, bw * Math.max(0, e.hp / e.max), 5);
  if (e.burn.length) { ctx.font = '12px sans-serif'; ctx.textAlign = 'left'; ctx.fillText('🔥', e.x + R * 0.5, CY - R * 0.5); } if (e.slow > 0) { ctx.font = '12px sans-serif'; ctx.textAlign = 'left'; ctx.fillText('💧', e.x - R * 0.5 - 8, CY - R * 0.5); }
};

/* ---- Thème « Nouvelle Éridu » (inspiré de l'ambiance Zenless Zone Zero, dessin original) ---- */
Battle.prototype.drawBgZzz = function (ctx) {
  if (!this._zzz) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    // sol : béton sombre bleuté
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#1d2234'); bg.addColorStop(1, '#141827'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    // dalles
    g.strokeStyle = 'rgba(120,140,200,.09)'; g.lineWidth = 1;
    for (let x = 0; x < W; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = 0; y < H; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '0,0,0'},.03)`; g.fillRect(r() * W, r() * H, 20 + r() * 60, 8 + r() * 30); }
    const path = (w, col, extra) => { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'butt'; if (extra) g.setLineDash(extra); else g.setLineDash([]); g.beginPath(); this.pts.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.stroke(); g.setLineDash([]); };
    // décors (hors zone constructible proche de la route)
    const neon = ['#27e0ff', '#ff3fa4', '#ffd23a', '#9b6bff'];
    const words = ['VIDEO', 'NEW ERIDU', 'RAMEN', 'HOLLOW', 'BANGBOO', 'CAFE', 'ZONE', 'SHOP'];
    for (let i = 0; i < 90; i++) {
      const x = 30 + r() * (W - 60), y = 80 + r() * (H - 100); if (this.distToPath(x, y) < 78) continue;
      const k = r();
      if (k < .4) { // caisses
        g.fillStyle = '#2b2f3d'; g.fillRect(x - 16, y - 12, 32, 24); g.strokeStyle = '#ffd23a'; g.lineWidth = 2; g.strokeRect(x - 16, y - 12, 32, 24); g.beginPath(); g.moveTo(x - 16, y - 12); g.lineTo(x + 16, y + 12); g.stroke();
      } else if (k < .75) { // enseigne néon
        const c = neon[(r() * 4) | 0], t = words[(r() * words.length) | 0]; g.font = '700 15px Rajdhani'; const w = g.measureText(t).width + 16;
        g.shadowColor = c; g.shadowBlur = 14; g.strokeStyle = c; g.lineWidth = 2; g.strokeRect(x - w / 2, y - 12, w, 24); g.fillStyle = c; g.textAlign = 'center'; g.fillText(t, x, y + 5); g.shadowBlur = 0;
      } else { // écran TV Hollow glitché
        g.fillStyle = '#0a0c12'; g.fillRect(x - 22, y - 16, 44, 32); g.strokeStyle = '#3a4160'; g.lineWidth = 3; g.strokeRect(x - 22, y - 16, 44, 32);
        for (let j = 0; j < 5; j++) { g.fillStyle = ['#27e0ff', '#ff3fa4', '#ffd23a'][(r() * 3) | 0]; g.globalAlpha = .7; g.fillRect(x - 20 + r() * 20, y - 14 + j * 6, 8 + r() * 18, 3); } g.globalAlpha = 1;
      }
    }
    // câbles au sol
    for (let i = 0; i < 6; i++) { const x0 = r() * W, y0 = 80 + r() * (H - 100); g.strokeStyle = 'rgba(20,22,30,.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x0 + 80, y0 + 40, x0 + 120, y0 - 40, x0 + 220, y0 + 10); g.stroke(); }
    // route : trottoir, asphalte, bandes jaune/noir, ligne centrale
    path(112, '#242838'); path(100, '#0b0d13');
    path(98, '#2b2e38'); path(92, '#1c1f28');
    path(98, '#ffd23a', [18, 18]); path(88, '#1c1f28');
    path(2, 'rgba(39,224,255,.8)', [22, 16]);
    // liseré néon le long de la route
    g.shadowColor = '#27e0ff'; g.shadowBlur = 16; path(1.5, 'rgba(39,224,255,.35)'); g.shadowBlur = 0;
    // flèches de direction
    g.fillStyle = 'rgba(255,210,58,.5)';
    for (let d = 90; d < this.total - 60; d += 160) { const p = this.posAt(d), q = this.posAt(d + 10), a = Math.atan2(q.y - p.y, q.x - p.x); g.save(); g.translate(p.x, p.y); g.rotate(a); g.beginPath(); g.moveTo(10, 0); g.lineTo(-8, -9); g.lineTo(-4, 0); g.lineTo(-8, 9); g.fill(); g.restore(); }
    // vignette
    const vg = g.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, W * .7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,10,.55)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    this._zzz = c;
  }
  ctx.drawImage(this._zzz, 0, 0);
  // balayage « signal Hollow » léger
  const t = (performance.now() / 1000) % 6, y = (t / 6) * H; ctx.fillStyle = 'rgba(39,224,255,.035)'; ctx.fillRect(0, y, W, 26);
  ctx.fillStyle = '#ff4d6d'; ctx.font = '700 22px Rajdhani'; ctx.textAlign = 'right'; ctx.fillText('🏰 BASE', W - 20, this.pts[this.pts.length - 1].y - 54);
};
