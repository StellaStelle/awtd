/* ==========  INTERFACE & NAVIGATION  ========== */
const $ = (id) => document.getElementById(id);
let battle = null, raf = 0, paused = false, lastT = 0, panelT = 0;

function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.remove('hidden'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.add('hidden'), 2200); }
function show(name) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('active', s.id === name));
  $('gembar').classList.toggle('hidden', name === 'menu' || name === 'battle');
  Audio_.music(name === 'battle' ? 'battle' : 'menu'); $('gems').textContent = Save.data.gems;
  checkOrientation();
  if (name === 'story') renderStory(); if (name === 'team') renderTeam(); if (name === 'summon') renderSummon(); if (name === 'options') renderOptions(); if (name === 'evolve') renderEvolve();
}
const cardHTML = (id, extra = '') => { const c = CHARACTERS[id], r = RARITY[c.rarity]; return `<div class="card${c.evolved ? ' neon' : ''}" data-id="${id}" style="--rc:${r.color}" draggable="true"><div class="pic" style="background-image:url('${c.portrait}')"></div><span class="rar">${c.rarity}</span>${extra}<div class="nm">${c.name}</div></div>`; };

/* ---- ÉVOLUTION ---- */
function renderEvolve() {
  const d = Save.data, box = $('evoList'); box.innerHTML = '';
  for (const [from, ev] of Object.entries(EVOLUTIONS)) {
    const it = ITEMS[ev.item], have = (d.items && d.items[ev.item]) || 0, owns = (d.owned[from] || 0) > 0, hasItem = have >= ev.itemN, hasGems = d.gems >= ev.gems, can = owns && hasItem && hasGems;
    const to = CHARACTERS[ev.to], news = (to.passives || []).filter((p) => p.lv > 0).map((p) => `<li><b>${p.n}</b> — ${p.d}</li>`).join('');
    const el = document.createElement('div'); el.className = 'panel evo';
    el.innerHTML = `<div>${cardHTML(from)}</div><div class="arrow">➜</div><div>${cardHTML(ev.to)}</div><div><h3>${CHARACTERS[from].name} ➜ ${to.name} (${to.rarity})</h3>
      <ul class="req"><li class="${owns ? 'ok' : 'no'}">${owns ? '✔' : '✘'} Posséder ${CHARACTERS[from].name}</li>
      <li class="${hasItem ? 'ok' : 'no'}">${hasItem ? '✔' : '✘'} <img src="${it.icon}" alt=""> ${it.name} ×${ev.itemN} <span class="muted">(tu en as ${have})</span></li>
      <li class="${hasGems ? 'ok' : 'no'}">${hasGems ? '✔' : '✘'} 💎 ${ev.gems} <span class="muted">(tu as ${d.gems})</span></li></ul>
      <p class="muted" style="margin:0">Stats augmentées, rareté ${to.rarity}, nouvelles attaques et passifs :</p><ul class="news">${news}</ul>
      <button class="big gold" ${can ? '' : 'disabled'} data-from="${from}">🧬 Évoluer</button></div>`;
    box.appendChild(el);
  }
  box.querySelectorAll('button[data-from]').forEach((b) => (b.onclick = () => evolveChar(b.dataset.from)));
  const il = $('itemList'), ids = Object.keys(d.items || {}).filter((k) => d.items[k] > 0);
  il.innerHTML = ids.length ? ids.map((k) => `<div class="it"><img src="${ITEMS[k].icon}" alt="">${ITEMS[k].name} ×${d.items[k]}</div>`).join('') : '<p class="muted">Aucun objet pour le moment. La Valise de Nicole peut tomber (10%) en terminant le niveau 5 de la Story.</p>';
  $('gems').textContent = d.gems;
}
function evolveChar(from) {
  const d = Save.data, ev = EVOLUTIONS[from]; if (!ev) return;
  if (!(d.owned[from] > 0) || (d.items[ev.item] || 0) < ev.itemN || d.gems < ev.gems) return;
  d.gems -= ev.gems; d.items[ev.item] -= ev.itemN; d.owned[from]--; if (d.owned[from] <= 0) { delete d.owned[from]; d.team = d.team.map((id) => (id === from ? ev.to : id)); }
  else if (d.team.includes(from) === false && d.team.length < 5) d.team.push(ev.to);
  d.owned[ev.to] = (d.owned[ev.to] || 0) + 1; if (d.team.length > 5) d.team.length = 5; Save.save(); Audio_.sfx('win');
  toast(`🧬 ${CHARACTERS[from].name} a évolué en ${CHARACTERS[ev.to].name} !`); renderEvolve();
}

/* ---- MOBILE / ÉCRAN ---- */
const isTouch = () => window.matchMedia && matchMedia('(pointer: coarse)').matches;
function enterFullscreenIfTouch() {
  if (!isTouch() || document.fullscreenElement) return;
  try { const r = document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen; if (r) { const p = r.call(document.documentElement); if (p && p.catch) p.catch(() => {}); } } catch (e) {}
  try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {}); } catch (e) {}
}
function toggleFullscreen() {
  const d = document, el = d.documentElement;
  try { if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d); else (el.requestFullscreen || el.webkitRequestFullscreen).call(el); }
  catch (e) { toast('Plein écran indisponible sur cet appareil'); }
}
function fitStage() { // le terrain garde son ratio 16:9 ; l'interface (HUD) est mise à l'échelle séparément
  const st = $('stage'); if (!st) return; const w = window.innerWidth, h = window.innerHeight, sc = Math.min(w / W, h / H);
  st.style.width = Math.floor(W * sc) + 'px'; st.style.height = Math.floor(H * sc) + 'px';
  st.style.setProperty('--ui', Math.max(0.72, Math.min(1, sc * 1.3)).toFixed(3)); st.classList.toggle('compact', sc < 0.8);
}
function checkOrientation() {
  const inBattle = $('battle').classList.contains('active'), portrait = window.innerHeight > window.innerWidth && window.innerWidth < 800;
  const on = portrait; $('rotate').classList.toggle('hidden', !on); if (battle) paused = on && inBattle;
}

/* ---- STORY ---- */
function renderStory() {
  const box = $('chapters'); box.innerHTML = '';
  for (const ch of CHAPTERS) {
    const all = ch.levels.every((l) => Save.data.cleared[l.id]);
    const el = document.createElement('div'); el.className = 'chapter panel';
    el.innerHTML = `<h3>${ch.name}<span class="rew">🏆 Chapitre terminé : +${CHAPTER_GEMS} 💎 ${Save.data.chapterClaimed[ch.id] ? '(récupéré)' : ''}</span></h3><div class="levels"></div>`;
    const lv = el.querySelector('.levels');
    ch.levels.forEach((l, i) => {
      const d = document.createElement('div'); d.className = 'level' + (l.available ? '' : ' locked');
      d.innerHTML = `<b>${ch.id}-${i + 1}</b><span>${l.name}</span><span class="gem">+${LEVEL_GEMS} 💎</span>${Save.data.cleared[l.id] ? '<span class="ok">✔</span>' : ''}${l.available ? '' : '<span class="muted">Bientôt</span>'}`;
      if (l.available) d.onclick = () => showLevelInfo(l); lv.appendChild(d);
    });
    box.appendChild(el);
    const il = infiniteOf(ch), inf = document.createElement('div'); inf.className = 'chapter panel infinite';
    inf.innerHTML = `<h3>♾ Mode Infini – Chapitre ${ch.id}<span class="rew">+${INFINITE_GEMS} 💎 toutes les ${INFINITE_GEMS_EVERY} vagues – record : vague ${bestInf(il)}</span></h3><div class="levels"><div class="level inf"><b>♾</b><span>Survivre le plus longtemps</span></div></div>`;
    inf.querySelector('.level').onclick = () => showLevelInfo(il); box.appendChild(inf);
  }
}
const bestInf = (lv) => (lv.chId === 1 ? Save.data.bestInfinite : (Save.data.bestInf || {})[lv.chId]) || 0;
function setBestInf(lv, n) { if (lv.chId === 1) Save.data.bestInfinite = n; else (Save.data.bestInf = Save.data.bestInf || {})[lv.chId] = n; }
function showLevelInfo(level) {
  let m = $('passModal'); if (!m) { m = document.createElement('div'); m.id = 'passModal'; document.body.appendChild(m); }
  const types = [], seen = new Set(); let maxP = 0;
  if (level.infinite) ['normal', 'haste', 'powerful'].forEach((t) => seen.add(t));
  else for (const w of level.waves) for (const g of w) { if (g.t !== 'boss') seen.add(g.t); if (g.p) maxP = Math.max(maxP, g.p); }
  for (const t of ['normal', 'haste', 'powerful']) if (seen.has(t)) types.push(t);
  const sk = (SPRITES.enemies || {})[level.skin] || {}, T = ENEMY_TYPES;
  const desc = { normal: 'Ennemi de base.', haste: 'Rapide, fragile.', powerful: 'Résistant : n\'est touché que par les tours assez améliorées (⚡P).' };
  const en = types.map((t) => `<div class="pitem" style="display:flex;gap:10px;align-items:center">${sk[t] ? `<img src="${sk[t][0]}" alt="" style="height:54px;image-rendering:pixelated">` : ''}<div><b>${T[t].name}</b><br><small>${desc[t]} · ${T[t].hp} PV de base</small></div></div>`).join('');
  const drops = [];
  if (level.infinite) drops.push(`<div class="pitem"><b>💎 ${INFINITE_GEMS}</b> <small>toutes les ${INFINITE_GEMS_EVERY} vagues</small></div>`);
  else { drops.push(`<div class="pitem"><b>💎 ${LEVEL_GEMS}</b> <small>première victoire ${Save.data.cleared[level.id] ? '(déjà récupéré)' : ''}</small></div>`);
    if (level.drop) drops.push(`<div class="pitem"><img src="${ITEMS[level.drop.item].icon}" alt="" style="height:36px;vertical-align:middle"> <b>${ITEMS[level.drop.item].name}</b> <small>${Math.round(level.drop.chance * 100)}% de chance par victoire</small></div>`); }
  m.innerHTML = `<div class="pbox"><button class="pclose">✖</button><h3>${level.name}</h3>${level.infinite ? '' : `<p class="muted">${level.waves.length} vagues · un boss t'attend à la fin…</p>`}<div class="pchar"><b>👾 Ennemis</b>${en}</div><div class="pchar"><b>🎁 Récompenses</b>${drops.join('')}</div><button class="big" id="lvGo" style="width:100%;margin-top:12px">⚔ Combattre</button></div>`;
  m.classList.remove('hidden'); m.onclick = (e) => { if (e.target === m || e.target.classList.contains('pclose')) m.classList.add('hidden'); };
  $('lvGo').onclick = () => { m.classList.add('hidden'); startLevel(level); };
}
function startLevel(level) {
  if (!Save.data.team.length) { toast('Compose une équipe dans « Team » d\'abord !'); return; }
  Audio_.bgm = level.bgm || null; enterFullscreenIfTouch(); show('battle'); Audio_.sfx('click'); initBattle(level);
}

/* ---- TEAM ---- */
function renderTeam() {
  const d = Save.data, inv = $('inventory'), ids = Object.keys(d.owned);
  inv.innerHTML = ids.map((id) => cardHTML(id, `<span class="cnt">×${d.owned[id]}</span>`)).join(''); $('invEmpty').classList.toggle('hidden', ids.length > 0);
  inv.querySelectorAll('.card').forEach((c) => { if (d.team.includes(c.dataset.id)) c.classList.add('inteam'); c.onclick = () => addTeam(c.dataset.id); const pb = document.createElement('button'); pb.className = 'slotpass'; pb.textContent = '📜'; pb.title = 'Passifs'; pb.onclick = (ev) => { ev.stopPropagation(); showPassives([c.dataset.id]); }; c.appendChild(pb); c.ondragstart = (e) => e.dataTransfer.setData('text/id', c.dataset.id); });
  const sl = $('slots'); sl.innerHTML = '';
  for (let i = 0; i < 5; i++) {
    const s = document.createElement('div'); s.className = 'slot'; const id = d.team[i];
    if (id) { s.className = ''; s.innerHTML = cardHTML(id); s.firstChild.onclick = () => { d.team.splice(i, 1); Save.save(); renderTeam(); };
      const pb = document.createElement('button'); pb.className = 'slotpass'; pb.textContent = '📜'; pb.title = 'Passifs'; pb.onclick = (ev) => { ev.stopPropagation(); showPassives([id]); }; s.firstChild.appendChild(pb); }
    else s.textContent = i + 1;
    const holder = s; holder.ondragover = (e) => { e.preventDefault(); holder.classList.add('drop'); }; holder.ondragleave = () => holder.classList.remove('drop');
    holder.ondrop = (e) => { e.preventDefault(); const nid = e.dataTransfer.getData('text/id'); if (nid) addTeam(nid); };
    sl.appendChild(s);
  }
  $('teamCount').textContent = `(${d.team.length}/5)`;
}
function addTeam(id) {
  const t = Save.data.team; if (t.includes(id)) return toast('Déjà dans l\'équipe'); if (t.length >= 5) return toast('Équipe pleine (5 max)');
  t.push(id); Save.save(); Audio_.sfx('click'); renderTeam();
}

/* ---- SUMMON ---- */
const bannerAvail = () => Object.keys(RARITY).filter((k) => BANNER_TEST.pools[k].length);
function renderSummon() {
  $('pity').textContent = Save.data.pity; $('gems').textContent = Save.data.gems;
  $('bn1').src = SPRITES.megumin.portrait; $('bn2').src = SPRITES.gohan.portrait; $('bn3').src = SPRITES.bulma.portrait;
  const av = bannerAvail(), tot = av.reduce((t, k) => t + RARITY[k].rate, 0);
  $('rates').innerHTML = av.map((k) => `<span class="r-${k}">${k} ${(RARITY[k].rate / tot * 100).toFixed(1)}%</span>`).join('');
  const none = Object.keys(RARITY).filter((k) => !BANNER_TEST.pools[k].length);
  $('ratesNote').textContent = none.length ? `${none.join(' / ')} : aucun personnage sur cette bannière pour l'instant (taux répartis sur les raretés disponibles).` : '';
}
function rollOne() {
  const d = Save.data; d.pity++; let rar; const av = bannerAvail();
  if (d.pity >= PITY_LR && BANNER_TEST.pools.LR.length) rar = 'LR';
  else { const tot = av.reduce((t, k) => t + RARITY[k].rate, 0); let x = Math.random() * tot; rar = av[av.length - 1]; for (const k of av) { x -= RARITY[k].rate; if (x <= 0) { rar = k; break; } } }
  if (rar === 'LR') d.pity = 0;
  const pool = BANNER_TEST.pools[rar], id = pool[Math.floor(Math.random() * pool.length)]; const isNew = !d.owned[id]; d.owned[id] = (d.owned[id] || 0) + 1; return { id, rar, isNew };
}
function pull(n) {
  Audio_.init(); const cost = SUMMON_COST[n], d = Save.data;
  if (d.gems < cost) return toast('Pas assez de diamants ! (Options : +1000 💎 test)');
  d.gems -= cost; const res = Array.from({ length: n }, rollOne); Save.save(); $('gems').textContent = d.gems; renderSummon();
  const g = $('resultGrid'); g.className = n === 1 ? 'one' : ''; g.innerHTML = '';
  res.forEach((r, i) => {
    const c = RARITY[r.rar], el = document.createElement('div'); el.className = 'rcard' + (r.rar === 'LR' ? ' lr' : '');
    el.innerHTML = `<div class="in"><div class="face">${cardHTML(r.id)}${r.isNew ? '<span class="new">NEW</span>' : ''}</div><div class="back"></div></div>`; g.appendChild(el);
    setTimeout(() => { el.classList.add('show'); Audio_.sfx(r.rar === 'LR' ? 'lr' : 'gacha'); }, 300 + i * 260);
  });
  $('results').classList.remove('hidden');
}

/* ---- OPTIONS ---- */
function renderOptions() {
  const o = Save.data.opts; $('optMaster').value = o.master; $('optMusic').value = o.music; $('optSfx').value = o.sfx; $('optRepeat').checked = o.repeatRewards;
}

/* ---- COMBAT : init & HUD ---- */
function initBattle(level) {
  cancelAnimationFrame(raf); paused = false; $('endBox').classList.add('hidden');
  battle = new Battle($('cv'), level, Save.data.team, { change: refreshHud, cinematic: playCinematic, end: endBattle, shenron: showShenron, reward: (n) => { Save.data.gems += n; Save.save(); toast('+' + n + ' 💎'); } });
  $('hWaves').textContent = level.infinite ? '∞' : level.waves.length;
  const bar = $('hudTeam'); bar.innerHTML = '';
  battle.team.forEach((id) => { const c = CHARACTERS[id], el = document.createElement('div'); el.className = 'tm'; el.dataset.id = id; el.style.setProperty('--rc', RARITY[c.rarity].color);
    el.innerHTML = `<div class="pic" style="background-image:url('${c.portrait}')"></div><div>${c.name}</div><div class="cost">💰 ${c.cost}</div><span class="cnt">0/${c.maxPlace}</span>`;
    el.onclick = () => { Audio_.init(); if (!battle.canPlaceMore(id)) { toast(`Limite atteinte : ${battle.maxPlaceOf(id)} ${c.name} maximum`); return; } battle.placing = battle.placing === id ? null : id; battle.selected = null; refreshHud(); }; bar.appendChild(el); });
  fitStage(); refreshHud(); lastT = performance.now(); raf = requestAnimationFrame(loop); checkOrientation();
}
function loop(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
  if (!paused) battle.update(dt); battle.draw();
  panelT += dt; if (panelT > 0.25) { panelT = 0; refreshWaveBtn(); if (battle.selected) renderUnitPanel(); }
  raf = requestAnimationFrame(loop);
}
function refreshHud() {
  const b = battle; if (!b) return;
  $('hWave').textContent = b.wave; $('hCash').textContent = Math.floor(b.cash); $('hHp').textContent = b.baseHp;
  refreshWaveBtn();
  $('bAuto').textContent = 'Auto ' + (b.auto ? 'ON' : 'OFF'); $('bSpeed').textContent = '⏩ x' + b.speed;
  document.querySelectorAll('.tm').forEach((el) => { const id = el.dataset.id, c = CHARACTERS[id], n = b.placedOf(id), mx = b.maxPlaceOf(id); el.classList.toggle('sel', b.placing === id); el.classList.toggle('poor', b.cash < c.cost); el.classList.toggle('maxed', n >= mx); el.querySelector('.cnt').textContent = n + '/' + mx; });
  refreshExtras();
  if (b.selected) renderUnitPanel(); else $('unitPanel').classList.add('hidden');
}
function refreshExtras() { // Dragon Balls collectées + effets des vœux de Shenron
  const b = battle; if (!b) return; const row = $('dbRow');
  const hunter = b.units.some((u) => b.has(u, 'dragonballs')), show = hunter || b.balls.size > 0;
  row.classList.toggle('hidden', !show);
  if (!row.dataset.built) { row.innerHTML = SPRITES.fx.dballs.map((src, i) => `<img src="${src}" data-n="${i + 1}" alt="">`).join(''); row.dataset.built = '1'; }
  row.querySelectorAll('img').forEach((im) => im.classList.toggle('on', b.balls.has(+im.dataset.n)));
  const parts = []; if (b.wishDmg > 0) parts.push('⚔️ +' + Math.round(b.wishDmg * 100) + '%'); if (b.enemyStun > 0) parts.push('❄️ ' + Math.ceil(b.enemyStun) + 's');
  $('hBuff').textContent = parts.join('  '); $('hBuff').classList.toggle('hidden', !parts.length);
}
const setT = (el, t) => { if (el.textContent !== t) el.textContent = t; };
function refreshWaveBtn() {
  refreshExtras();
  const b = battle, bt = $('bWave'); if (!b) return; const last = b.wave >= b.waveCount();
  if (b.over || last) { bt.disabled = true; setT(bt, last ? 'Dernière vague' : '▶ Vague suiv.'); }
  else if (!b.waveActive) { bt.disabled = false; setT(bt, b.wave === 0 ? '▶ Vague 1' : '▶ Vague ' + (b.wave + 1)); }
  else if (b.canSkip()) { bt.disabled = false; setT(bt, '⏭ Passer'); }
  else { bt.disabled = true; setT(bt, '⏭ ' + Math.ceil(SKIP_AFTER - b.waveT) + 's'); }
}
const TGT_NAMES = { first: 'Premiers', last: 'Derniers', close: 'Plus proches', strong: 'Plus forts', weak: 'Plus faibles', shield: 'Avec shield (blindés)' };
function renderUnitPanel() {
  const b = battle, u = b.selected; if (!u || !b.units.includes(u)) { $('unitPanel').classList.add('hidden'); return; }
  const c = CHARACTERS[u.id], st = b.stats(u), p = $('unitPanel'); p.classList.remove('hidden');
  let info = `Dégâts ${Math.round(battle.attackDmg(u))} · Portée ${Math.round(battle.attackRange(u))}`;
  if (c.farm) { const f = b.farmStats(u); info = `💰 ${f.wave}/manche` + (f.tick ? ` · ${f.tick}/10 s (dans ${Math.ceil(u.farmT)} s)` : '') + (b.has(u, 'dragonballs') ? ` · 🐉 ${b.balls.size}/7` : ''); }
  const key = u.uid + '|' + u.lv.join(',') + '|' + (b.has(u, 'explosion') || b.has(u, 'kamehameha') ? 1 : 0) + '|' + (b.has(u, 'dragonballs') ? 1 : 0);
  if (p.dataset.key === key && p.querySelector('.path')) {
    const set = (el, t) => { if (el && el.textContent !== t) el.textContent = t; };
    set(p.querySelector('.muted'), `Niveau ${u.lv[0]} | ${u.lv[1]} · ${info}`);
    p.querySelectorAll('.up').forEach((bt) => { const nx = c.paths[+bt.dataset.p][u.lv[+bt.dataset.p]]; const d = !b.canUpgrade(u, +bt.dataset.p) || (nx && b.cash < nx.cost); if (bt.disabled !== d) bt.disabled = d; });
    const ab = $('abil'); if (ab) { const d = u.id === 'megumin' ? (u.abCd > 0 || u.exhaust > 0 || u.stun > 0 || b.freeze) : (u.abCd > 0 || u.stun > 0 || b.freeze); if (ab.disabled !== d) ab.disabled = d; set(ab, (u.id === 'megumin' ? '💥 EXPLOSION ' : '🌊 KAMEHAMEHA ') + (u.abCd > 0 ? '(' + Math.ceil(u.abCd) + 's)' : '')); }
    set($('sell'), `Vendre (+${Math.floor(u.paid * 0.6)} 💰)`);
    return;
  }
  p.dataset.key = key;
  let h = `<button id="pclose" style="position:absolute;top:6px;right:8px;padding:0 9px;font-size:16px">✖</button><h4>${c.name}</h4><div class="muted">Niveau ${u.lv[0]} | ${u.lv[1]} · ${info}</div><div class="paths">`;
  for (let i = 0; i < 2; i++) {
    const lv = u.lv[i], nxt = c.paths[i][lv], can = b.canUpgrade(u, i);
    h += `<div class="path"><b>${c.pathNames[i]}</b><div class="dots">${Array.from({ length: MAX_LEVEL }, (_, k) => `<i class="${k < lv ? 'on' : ''}"></i>`).join('')}</div>`;
    if (!nxt) h += '<small>✔ Chemin maximum</small>';
    else { h += `<small><b style="color:#fff;min-height:0;display:inline">${nxt.name}</b><br>${nxt.desc}</small><button class="up" data-p="${i}" ${(!can || b.cash < nxt.cost) ? 'disabled' : ''}>${can ? '⬆ ' + nxt.cost + ' 💰' : '🔒 Verrouillé'}</button>`; }
    h += '</div>';
  }
  h += '</div>';
  if (u.id === 'megumin' && b.has(u, 'explosion')) h += `<button class="abtn" id="abil" ${(u.abCd > 0 || u.exhaust > 0 || u.stun > 0 || b.freeze) ? 'disabled' : ''}>💥 EXPLOSION ${u.abCd > 0 ? '(' + Math.ceil(u.abCd) + 's)' : ''}</button>`;
  if (u.id === 'gohan' && b.has(u, 'kamehameha')) h += `<button class="abtn kame" id="abil" ${(u.abCd > 0 || u.stun > 0 || b.freeze) ? 'disabled' : ''}>🌊 KAMEHAMEHA ${u.abCd > 0 ? '(' + Math.ceil(u.abCd) + 's)' : ''}</button>`;
  if (!c.farm) h += `<button id="tgt" style="width:100%;margin-top:8px">🎯 Cible : ${TGT_NAMES[u.tgt || 'first']}</button>`;
  if ((c.passives || []).length) h += `<button id="pass" style="width:100%;margin-top:8px">📜 Passifs de ${c.name}</button>`;
  h += `<button class="danger" id="sell" style="width:100%;margin-top:8px">Vendre (+${Math.floor(u.paid * 0.6)} 💰)</button>`;
  p.innerHTML = h;
  p.querySelectorAll('.up').forEach((bt) => (bt.onclick = () => { b.upgrade(u, +bt.dataset.p); }));
  const ab = $('abil'); if (ab) ab.onclick = () => b.ability(u); $('sell').onclick = () => b.sell(u);
  if ($('pass')) $('pass').onclick = () => showPassives([u.id], [u]);
  $('pclose').onclick = () => { b.selected = null; refreshHud(); };
  if ($('tgt')) $('tgt').onclick = () => { const k = Object.keys(TGT_NAMES), i = k.indexOf(u.tgt || 'first'); u.tgt = k[(i + 1) % k.length]; $('tgt').textContent = '🎯 Cible : ' + TGT_NAMES[u.tgt]; };
}
function endBattle(win) {
  const d = Save.data, lv = battle.level, box = $('endBox'); let gems = 0, extra = '';
  if (lv.infinite) {
    const reached = Math.max(0, battle.wave - (battle.waveActive ? 1 : 0)), rec = reached > bestInf(lv); if (rec) setBestInf(lv, reached); Save.save();
    box.className = 'lose'; box.innerHTML = `<h1>FIN DU RUN</h1><p style="font-size:28px">Vagues terminées : <b>${reached}</b><br>Gemmes gagnées : <b>+${battle.earned} 💎</b><br>${rec ? ' 🏆 Nouveau record !' : ` (record : ${bestInf(lv)})`}</p><button class="big" id="endBack">Retour</button>`;
    $('endBack').onclick = () => { cancelAnimationFrame(raf); battle = null; show('story'); }; return;
  }
  if (win) {
    Audio_.sfx('win');
    if (!d.cleared[lv.id] || (d.opts.repeatRewards && Save.isAdmin())) gems += LEVEL_GEMS; d.cleared[lv.id] = true;
    const ch = CHAPTERS.find((c) => c.levels.some((l) => l.id === lv.id));
    if (ch && ch.levels.every((l) => d.cleared[l.id]) && !d.chapterClaimed[ch.id]) { d.chapterClaimed[ch.id] = true; gems += CHAPTER_GEMS; extra = `<p>🏆 Chapitre terminé ! +${CHAPTER_GEMS} 💎</p>`; }
    if (lv.drop && Math.random() < lv.drop.chance) { d.items = d.items || {}; d.items[lv.drop.item] = (d.items[lv.drop.item] || 0) + 1; extra += `<p style="font-size:24px"><img src="${ITEMS[lv.drop.item].icon}" alt="" style="height:44px;vertical-align:middle"> Objet obtenu : <b>${ITEMS[lv.drop.item].name}</b> !</p>`; }
    d.gems += gems; Save.save();
  }
  box.className = win ? 'win' : 'lose';
  box.innerHTML = `<h1>${win ? 'VICTOIRE !' : 'DÉFAITE'}</h1>${win ? `<p style="font-size:26px">+${gems} 💎${gems ? '' : ' (déjà récupéré)'}</p>${extra}` : '<p>La base est tombée…</p>'}<button class="big" id="endBack">Retour</button>`;
  $('endBack').onclick = () => { cancelAnimationFrame(raf); battle = null; show('story'); };
}

/* ---- CINÉMATIQUES ---- */
function playCinematic(kind, unit, done) {
  const el = $('cine'); el.classList.remove('hidden'); el.innerHTML = ''; let finished = false, timers = []; Audio_.duck(true);
  const end = () => { if (finished) return; finished = true; Audio_.duck(false); timers.forEach(clearTimeout); el.classList.add('hidden'); el.innerHTML = ''; done(); };
  const later = (f, ms) => timers.push(setTimeout(f, ms));
  const intro = (sprite, name, color, jingle) => { el.style.setProperty('--c', color); el.innerHTML = `<div class="bg" style="background:radial-gradient(circle,#2b0f4a,#050010)"></div><div class="rays"></div><img class="csprite" src="${sprite}"><div class="cname">${name}</div><div class="tip">clic : passer</div>`; Audio_.jingle(jingle); };
  el.onclick = () => { if (kind !== 'trunks') end(); };
  if (kind === 'explosion') {
    intro(SPRITES.megumin.charge[0], 'EXPLOSION', '#ff5a1f', 'boom');
    const fb = () => { if (finished) return; el.innerHTML = '<div class="kglow" style="background:radial-gradient(circle,#fff,#ff5a1f 40%,transparent 70%)"></div>'; Audio_.sfx('beam'); later(end, 1800); };
    later(() => {
      const v = document.createElement('video'); v.src = 'assets/fx/explosion.mp4'; v.autoplay = true; v.playsInline = true; v.style.cssText = 'max-width:100%;max-height:100%;margin:auto;display:block;position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000';
      v.volume = Audio_.videoVol(); let ok = false; v.onplaying = () => { ok = true; }; v.onended = end; v.onerror = fb;
      el.innerHTML = '<div class="tip" style="z-index:2">clic : passer</div>'; el.prepend(v); v.play().catch(() => { v.muted = true; v.play().catch(fb); });
      later(() => { if (!ok) fb(); }, 3000);
    }, 1500);
  } else if (kind === 'kame') {
    const fallback = () => { if (finished) return; intro(SPRITES.gohan.kame[3], 'KAMEHAMEHA', '#4fb4ff', 'kame'); later(() => { el.innerHTML = '<div class="kglow"></div>'; Audio_.sfx('beam'); later(end, 1800); }, 1500); };
    const v = document.createElement('video'); v.src = 'assets/fx/kamehameha.mp4'; v.autoplay = true; v.playsInline = true; v.volume = Audio_.videoVol();
    let ok = false; v.onplaying = () => { ok = true; }; v.onended = end; v.onerror = fallback;
    el.innerHTML = '<div class="tip">clic : passer</div>'; el.prepend(v); v.play().catch(() => { v.muted = true; v.play().catch(fallback); });
    later(() => { if (!ok) fallback(); }, 2500);
  } else if (kind === 'trunks') {
    // Transformation de Gohan & Trunks (base -> éclairs -> aura -> Super Saiyan) avec les vrais sprites du duo
    el.style.setProperty('--c', '#ffe45e'); const F = SPRITES.trunks.trans;
    const ref = Img.get(F[0]), hRef = (ref.naturalHeight || 40), S = Math.max(3, Math.min(9, (window.innerHeight * 0.42) / hRef));
    el.innerHTML = `<div class="bg" id="tbg" style="background:radial-gradient(circle,#1d1a3a,#050010)"></div><div class="rays" style="opacity:0"></div><img id="tg" style="position:absolute;left:50%;bottom:24%;transform:translateX(-50%);image-rendering:pixelated" src="${F[0]}"><div class="cname" style="font-size:clamp(34px,8vw,110px);bottom:8%;opacity:0;animation:none">TRUNKS ARRIVE !</div>`;
    const img = $('tg'), rays = el.querySelector('.rays'), name = el.querySelector('.cname'), bg = $('tbg');
    const setFrame = (k) => { const im = Img.get(F[k]); img.src = F[k]; img.style.width = Math.round((im.naturalWidth || 30) * S) + 'px'; };
    setFrame(0); Audio_.jingle('kame'); let k = 0;
    const iv = setInterval(() => {
      k++; if (k >= F.length) { clearInterval(iv); return; } setFrame(k);
      if (k === 3) { bg.style.background = 'radial-gradient(circle,#5a4c10,#050010)'; rays.style.opacity = '.35'; Audio_.sfx('beam'); }
      if (k === 5) { rays.style.opacity = '.6'; Audio_.sfx('upgrade'); }
      if (k === F.length - 1) { name.style.opacity = '1'; name.style.animation = 'pop .5s forwards cubic-bezier(.2,2,.4,1)'; Audio_.sfx('lr'); }
    }, 260); timers.push(iv);
    later(() => { clearInterval(iv); end(); }, 260 * F.length + 1100);
  }
}

/* ---- SHENRON ---- */
function showShenron(done) {
  const el = $('shenron'), box = el.querySelector('.sh-box'); el.classList.remove('hidden'); Audio_.duck(true); Audio_.jingle('kame'); Audio_.sfx('boom');
  const finish = (kind, id) => { Audio_.duck(false); el.classList.add('hidden'); done(kind, id); toast('Ton vœu est exaucé !'); };
  const step1 = () => {
    box.innerHTML = `<h2>SHENRON</h2><p>« Je peux exaucer un vœu. Parle ! »</p><div class="sh-btns">
      <button data-w="dmg"><b>⚔️ +${Math.round(WISH_DMG * 100)}% de dégâts</b><small>Permanent, sur toutes les tours (même les futures)</small></button>
      <button data-w="stun"><b>❄️ Stun des ennemis</b><small>Tous les ennemis immobilisés ${WISH_STUN} s</small></button>
      <button data-w="slot" ${battle.slotWish ? 'disabled' : ''}><b>➕ +1 placement maximum</b><small>${battle.slotWish ? 'Déjà utilisé cette partie' : 'Pour la tour de ton choix (1 seule fois par partie)'}</small></button></div>`;
    box.querySelectorAll('button').forEach((bt) => (bt.onclick = () => { if (bt.dataset.w === 'slot') step2(); else finish(bt.dataset.w); }));
  };
  const step2 = () => {
    box.innerHTML = `<h2>SHENRON</h2><p>Quelle tour pourra être placée une fois de plus ?</p><div class="sh-btns">${battle.team.map((id) => `<button data-id="${id}"><b>${CHARACTERS[id].name}</b><small>${battle.placedOf(id)} placé(s) · max ${battle.maxPlaceOf(id)} → ${battle.maxPlaceOf(id) + 1}</small></button>`).join('')}</div><button class="sh-back" style="margin-top:8px">◀ Retour</button>`;
    box.querySelectorAll('.sh-btns button').forEach((bt) => (bt.onclick = () => finish('slot', bt.dataset.id))); box.querySelector('.sh-back').onclick = step1;
  };
  step1();
}

/* ---- INIT ---- */
function bind() {
  document.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => { Audio_.init(); Audio_.sfx('click'); show(b.dataset.go); }));
  $('pull1').onclick = () => pull(1); $('pull10').onclick = () => pull(10); $('resultClose').onclick = () => $('results').classList.add('hidden');
  const o = () => Save.data.opts;
  $('optMaster').oninput = (e) => { o().master = +e.target.value; Audio_.applyVolumes(); Save.save(); };
  $('optMusic').oninput = (e) => { o().music = +e.target.value; Audio_.applyVolumes(); Save.save(); };
  $('optSfx').oninput = (e) => { o().sfx = +e.target.value; Audio_.applyVolumes(); Save.save(); Audio_.sfx('click'); };
  $('optRepeat').onchange = (e) => { if (!Save.isAdmin()) return; o().repeatRewards = e.target.checked; Save.save(); };
  $('optGems').onclick = () => { if (!Save.isAdmin()) return; Save.data.gems += 1000; Save.save(); toast('+1000 💎'); };
  $('optReset').onclick = () => { if (confirm('Effacer toute la progression ?')) { Save.reset(); toast('Sauvegarde réinitialisée'); renderOptions(); } };
  $('bWave').onclick = () => { battle.startWave(); Audio_.sfx('click'); };
  $('bSpeed').onclick = () => { battle.speed = battle.speed % 3 + 1; refreshHud(); };
  $('bAuto').onclick = () => { battle.auto = !battle.auto; if (battle.auto && !battle.waveActive) battle.startWave(); refreshHud(); };
  $('bQuit').onclick = () => { if (confirm('Quitter le niveau ?')) { cancelAnimationFrame(raf); battle = null; show('story'); } };
  const cv = $('cv');
  const pos = (e) => { const r = cv.getBoundingClientRect(); const x = (e.clientX - r.left) * W / r.width; let y = (e.clientY - r.top) * H / r.height; if (e.pointerType === 'touch' && battle && battle.placing) y -= 60; return { x, y }; }; // au doigt : l'aperçu est décalé au-dessus du doigt
  cv.addEventListener('pointermove', (e) => { if (battle) battle.mouse = pos(e); });
  cv.addEventListener('pointerdown', (e) => { if (!battle) return; try { cv.setPointerCapture(e.pointerId); } catch (_) {} battle.mouse = pos(e); });
  cv.addEventListener('pointerup', (e) => {
    if (!battle) return; const p = pos(e); battle.mouse = p;
    if (battle.freeze) { battle.placing = null; battle.selected = null; refreshHud(); return; } // transformation : on peut quand même fermer les menus
    if (battle.placing) { const u = battle.place(battle.placing, p.x, p.y); if (u) { battle.placing = null; battle.selected = u; refreshHud(); } else toast(!battle.canPlaceMore(battle.placing) ? 'Limite de placements atteinte' : battle.cash < CHARACTERS[battle.placing].cost ? 'Pas assez de 💰' : 'Emplacement invalide'); return; }
    const R = e.pointerType === 'touch' ? 70 : 50;
    const hit = battle.units.filter((u) => Math.hypot(u.x - p.x, u.y - 30 - p.y) < R).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
    battle.selected = hit || null; refreshHud();
  });
  cv.oncontextmenu = (e) => { e.preventDefault(); if (battle) { battle.placing = null; battle.selected = null; refreshHud(); } };
  $('bFull').onclick = toggleFullscreen;
  window.addEventListener('resize', () => { fitStage(); checkOrientation(); }); window.addEventListener('orientationchange', () => setTimeout(() => { fitStage(); checkOrientation(); }, 200));
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && battle) { battle.placing = null; battle.selected = null; refreshHud(); } if (e.key === ' ' && battle && !battle.waveActive) { e.preventDefault(); battle.startWave(); } });
  ['pointerdown', 'touchend', 'click'].forEach((ev) => document.body.addEventListener(ev, () => { Audio_.init(); YTMenu.init(); if (Audio_.ctx && Audio_.ctx.state === 'suspended') Audio_.ctx.resume(); Audio_.music(Audio_.want || 'menu'); }, { passive: true }));
  const pool = ['megumin', 'gohan', 'bulma', 'aqua', 'trunks'], pick = SPRITES[pool[Math.floor(Math.random() * pool.length)]];
  $('mc1').src = pick.idle[0];
  $('changeUser').onclick = () => { $('loginName').value = Save.user; $('login').classList.remove('hidden'); $('loginName').focus(); };
  $('loginForm').onsubmit = (e) => { e.preventDefault(); const n = $('loginName').value.trim(); if (!n) return; Save.login(n); $('login').classList.add('hidden'); applyUser(); show('menu'); };
  $('bannerInfo').onclick = showBannerContent;
  $('bCash').onclick = () => { if (battle && Save.isAdmin()) { battle.cash += 1000; refreshHud(); toast('+1000 💰'); } };
}
function showBannerContent() {
  let m = $('passModal'); if (!m) { m = document.createElement('div'); m.id = 'passModal'; document.body.appendChild(m); }
  const av = bannerAvail(), tot = av.reduce((t, k) => t + RARITY[k].rate, 0);
  m.innerHTML = '<div class="pbox"><button class="pclose">✖</button><h3>📖 Contenu de la bannière</h3>' + Object.keys(RARITY).filter((k) => BANNER_TEST.pools[k].length).reverse().map((k) => {
    const pool = BANNER_TEST.pools[k], each = RARITY[k].rate / tot * 100 / pool.length;
    return `<div class="pchar"><b class="r-${k}">${k} · ${(RARITY[k].rate / tot * 100).toFixed(1)}%</b>` + pool.map((id) => `<div class="pitem"><div><b>${CHARACTERS[id].name}</b> <small>(${each.toFixed(2)}%)</small></div><small>${CHARACTERS[id].title || ''}</small></div>`).join('') + '</div>'; }).join('') + '<p class="muted">Pity : LR garanti au bout de ' + PITY_LR + ' invocations.</p></div>';
  m.classList.remove('hidden'); m.onclick = (e) => { if (e.target === m || e.target.classList.contains('pclose')) m.classList.add('hidden'); };
}
function showPassives(ids, units) {
  let m = $('passModal'); if (!m) { m = document.createElement('div'); m.id = 'passModal'; document.body.appendChild(m); }
  const lvOf = (id, p) => units ? Math.max(0, ...units.filter((u) => u.id === id).map((u) => u.lv[p])) : null;
  m.innerHTML = '<div class="pbox"><button class="pclose">✖</button><h3>📜 Passifs</h3>' + ids.map((id) => { const c = CHARACTERS[id];
    return `<div class="pchar"><b>${c.name}</b>` + (c.passives || []).map((ps) => { const have = units ? lvOf(id, ps.p) >= ps.lv : null;
      return `<div class="pitem ${have === true ? 'on' : have === false ? 'off' : ''}"><div><b>${have === true ? '✔ ' : have === false ? '🔒 ' : ''}${ps.n}</b> <small>(${ps.lv === 0 ? 'toujours actif' : c.pathNames[ps.p].split(' (')[0] + ' · niv. ' + ps.lv})</small></div><small>${ps.d}</small></div>`; }).join('') + '</div>'; }).join('') + '</div>';
  m.classList.remove('hidden'); m.onclick = (e) => { if (e.target === m || e.target.classList.contains('pclose')) m.classList.add('hidden'); };
}
function applyUser() {
  $('whoName').textContent = Save.user; const a = Save.isAdmin();
  document.querySelectorAll('.admin').forEach((el) => el.classList.toggle('hidden', !a));
  $('bCash').classList.toggle('hidden', !a);
  if (!a && Save.data.opts.repeatRewards) { Save.data.opts.repeatRewards = false; Save.save(); }
  renderOptions();
}
Img.preload(); bind(); fitStage();
{ const lu = Save.lastUser(); if (lu) { Save.login(lu); applyUser(); show('menu'); } else { Save.key = 'awtd_nouser'; Save.data = Save.defaults(); applyUser(); show('menu'); $('login').classList.remove('hidden'); } }
