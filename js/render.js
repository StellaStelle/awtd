/* ==========  RENDU  ========== */
const SC = { megumin: 1.15, gohan: 1.8, trunks: 1.8, aqua: 1.5, bulma: 1.75 };
function spr(ctx, src, x, y, scale, flip = 1, alpha = 1) { // pieds ancrés en (x,y)
  const im = Img.get(src); if (!im.complete || !im.naturalWidth) return;
  const w = im.naturalWidth * scale, h = im.naturalHeight * scale;
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.scale(flip, 1); ctx.drawImage(im, -w / 2, -h, w, h); ctx.restore();
}
const frame = (arr, t, d) => arr[Math.min(arr.length - 1, Math.floor((t / d) * arr.length))];

Battle.prototype.unitFrame = function (u, tm) {
  const S = SPRITES[CHARACTERS[u.id].idle], a = u.anim, idle = S.idle[Math.floor(tm * 4) % S.idle.length];
  if (u.id === 'bulma') return idle;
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
  if (u.buff > 0) { ctx.strokeStyle = 'rgba(120,230,255,.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(u.x, u.y + 2, 30, 10, 0, 0, 7); ctx.stroke(); }
  if (u.aq) { const aq = u.aq, S = SPRITES.aqua, f = aq.anim > 0 ? S.atk[Math.min(2, Math.floor((1 - aq.anim / 0.5) * 3))] : S.idle[Math.floor(tm * 3 + 1) % 4]; aq.x = u.x + 40 * (u.face || 1) * -1; aq.y = u.y + 6; spr(ctx, f, aq.x, aq.y, SC.aqua, aq.face || u.face); }
  const dir = u.face || 1;
  if (u.id === 'gohan' && u.tr) {
    const T = SPRITES.trunks, a = u.anim;
    if (u.stun > 0) { spr(ctx, SPRITES.gohan.down[0], u.x, u.y, SC.gohan, dir); return; }
    const tf = (a && a.n === 'pairmas') ? frame(T.pairmas, a.t, a.d) : (a && a.n === 'kiki') ? frame(T.kiki, a.t, a.d) : T.idle[Math.floor(tm * 4 + 2) % 4];
    spr(ctx, tf, u.x - 22 * dir, u.y, SC.trunks, dir); spr(ctx, this.unitFrame(u, tm), u.x + 12 * dir, u.y, sc, dir);
  } else if (u.id === 'bulma') this.drawBulma(ctx, u, tm, sc, dir);
  else spr(ctx, this.unitFrame(u, tm), u.x, u.y, sc, dir);
  if (u.stun > 0 || u.exhaust > 0) { ctx.fillStyle = '#ffe36e'; ctx.font = '700 16px Rajdhani, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('💫 ' + Math.ceil(u.stun || u.exhaust) + 's', u.x, u.y - 100); }
  if (u.weak > 0) { ctx.fillStyle = '#ff9bd0'; ctx.font = '700 14px Rajdhani'; ctx.textAlign = 'center'; ctx.fillText('▼ -40%', u.x, u.y - 100); }
  const t = this.ups(u); if (t > 0) { ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(u.x - 20, u.y + 8, 40, 12); ctx.fillStyle = '#ffd45e'; ctx.font = '700 11px Rajdhani'; ctx.textAlign = 'center'; ctx.fillText(u.lv[0] + ' | ' + u.lv[1], u.x, u.y + 18); }
};
Battle.prototype.drawBulma = function (ctx, u, tm, sc, dir) {
  const S = SPRITES.bulma, a = u.anim && u.anim.n === 'cheer' ? u.anim : null, hop = a ? Math.sin((a.t / a.d) * Math.PI) * 12 : 0;
  if (this.has(u, 'capsule')) spr(ctx, S.capsule, u.x + 64, u.y - 2, 0.95, 1); // la Capsule Corp à côté d'elle
  if (u.stun > 0) { spr(ctx, S.down[0], u.x, u.y, sc, dir); return; }
  if (u.lv[1] > 0 && u.lv[1] >= u.lv[0]) { const bob = Math.sin(tm * 3 + u.uid) * 1.5; spr(ctx, S.lab, u.x, u.y - bob - hop, sc, dir); return; }
  if (this.has(u, 'moto')) { const bob = Math.sin(tm * 4 + u.uid) * 2.5; spr(ctx, S.moto, u.x, u.y - 6 - bob - hop, 1.05, 1); return; }
  spr(ctx, a ? frame(S.cheer, a.t, a.d) : S.idle[Math.floor(tm * 1.6) % S.idle.length], u.x, u.y - hop, sc, dir);
};
Battle.prototype.drawEnemy = function (ctx, e) {
  const T = ENEMY_TYPES[e.type], r = T.size, bob = Math.sin(performance.now() / 120 + e.id) * 2;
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
  const all = [...this.units.map((u) => ({ y: u.y, f: () => this.drawUnit(ctx, u) })), ...this.enemies.map((e) => ({ y: e.y, f: () => this.drawEnemy(ctx, e) }))].sort((a, b) => a.y - b.y); all.forEach((o) => o.f());
  for (const p of this.proj) this.drawProj(ctx, p);
  for (const f of this.fx) this.drawFx(ctx, f);
  if (this.cutscene) this.drawCutscene(ctx, this.cutscene);
  if (this.placing) { const id = this.placing, ok = this.canPlace(this.mouse.x, this.mouse.y), c = CHARACTERS[id]; ctx.fillStyle = ok ? 'rgba(120,255,160,.18)' : 'rgba(255,80,80,.22)'; ctx.strokeStyle = ok ? '#8dffb0' : '#ff6b6b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(this.mouse.x, this.mouse.y, c.base.range, 0, 7); ctx.fill(); ctx.stroke(); spr(ctx, SPRITES[c.idle].idle[0], this.mouse.x, this.mouse.y, SC[c.idle], 1, 0.75); }
  ctx.textAlign = 'center'; for (const t of this.texts) { ctx.globalAlpha = Math.max(0, 1 - t.t / 0.9); ctx.font = '700 18px Rajdhani'; ctx.lineWidth = 3; ctx.strokeStyle = '#000'; ctx.strokeText(t.text, t.x, t.y); ctx.fillStyle = t.color; ctx.fillText(t.text, t.x, t.y); } ctx.globalAlpha = 1;
  if (this.flash > 0) { ctx.fillStyle = `rgba(255,240,200,${this.flash})`; ctx.fillRect(-20, -20, W + 40, H + 40); }
  ctx.restore();
};
Battle.prototype.drawProj = function (ctx, p) {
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
  else if (f.k === 'heal') { ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#8be8ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(f.x, f.y - 20 * k, 20 + 20 * k, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
  else if (f.k === 'laser') { ctx.globalAlpha = 1 - k * 0.6; ctx.strokeStyle = '#7ad7ff'; ctx.lineWidth = 12 * (1 - k) + 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.tx, f.ty); ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke(); ctx.globalAlpha = 1; }
  else if (f.k === 'beam') { const grow = Math.min(1, k * 6), fade = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1, im = Img.get(f.dbl ? SPRITES.fx.masenko : SPRITES.fx.masenko);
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
