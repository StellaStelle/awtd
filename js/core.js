/* ==========  SAUVEGARDE, IMAGES, AUDIO  ========== */
const Save = {
  key: 'awtd_save_v1',
  user: '',
  data: null,
  ADMIN: 'StellaLumaria',
  isAdmin() { return this.user === this.ADMIN; },
  lastUser() { try { return localStorage.getItem('awtd_last_user') || ''; } catch (e) { return ''; } },
  login(name) {
    this.user = name.trim().slice(0, 20); try { localStorage.setItem('awtd_last_user', this.user); } catch (e) {}
    this.key = 'awtd_save_v2_' + this.user.toLowerCase();
    try { if (!localStorage.getItem(this.key) && localStorage.getItem('awtd_save_v1') && !localStorage.getItem('awtd_legacy_taken')) { localStorage.setItem(this.key, localStorage.getItem('awtd_save_v1')); localStorage.setItem('awtd_legacy_taken', '1'); } } catch (e) {}
    this.load();
  },
  defaults() { return { gems: 1000, owned: {}, items: {}, team: [], pity: 0, cleared: {}, chapterClaimed: {}, bestInfinite: 0, opts: { master: 0.7, music: 0.4, sfx: 0.7, repeatRewards: false } }; },
  load() {
    try { this.data = Object.assign(this.defaults(), JSON.parse(localStorage.getItem(this.key) || '{}')); } catch (e) { this.data = this.defaults(); }
    this.data.opts = Object.assign(this.defaults().opts, this.data.opts); this.data.items = this.data.items || {};
    if (!this.data.starterNicole) { this.data.starterNicole = true; this.data.owned = this.data.owned || {}; if (!this.data.owned.nicole) this.data.owned.nicole = 1; if (this.data.team.length < 5 && !this.data.team.includes('nicole')) this.data.team.push('nicole'); }
    if (!this.data.starterNaruto) { this.data.starterNaruto = true; this.data.owned = this.data.owned || {}; if (!this.data.owned.naruto) this.data.owned.naruto = 1; if (this.data.team.length < 5 && !this.data.team.includes('naruto')) this.data.team.push('naruto'); }
    if (this.isAdmin() && typeof CHARACTERS !== 'undefined') { this.data.owned = this.data.owned || {}; for (const id of Object.keys(CHARACTERS)) if (!this.data.owned[id]) this.data.owned[id] = 1; } // admin : tous les persos, y compris les futurs
    if (!this.data.starter) { this.data.starter = true; this.data.owned = this.data.owned || {}; if (!this.data.owned.goku) this.data.owned.goku = 1; if (this.data.team.length < 5 && !this.data.team.includes('goku')) this.data.team.push('goku'); }
  },
  save() { try { localStorage.setItem(this.key, JSON.stringify(this.data)); } catch (e) {} },
  reset() { this.data = this.defaults(); this.save(); },
};

const Img = {
  cache: {},
  get(src) {
    if (!this.cache[src]) { const i = new Image(); i.src = src; this.cache[src] = i; }
    return this.cache[src];
  },
  preload() {
    const walk = (o) => { for (const k in o) { const v = o[k]; if (typeof v === 'string') this.get(v); else if (Array.isArray(v)) v.forEach((s) => this.get(s)); else if (v && typeof v === 'object') walk(v); } };
    walk(SPRITES);
  },
};

/* Audio synthétisé (WebAudio) – aucun fichier requis */
/* Musique du menu : lecteur YouTube intégré (streaming officiel, en boucle). Le synthé du menu est coupé quand elle joue. */
const MENU_YT = 'f4CBQ9nnQSY';
const YTMenu = {
  p: null, ready: false, failed: false, want: false, started: false, id: MENU_YT,
  init() {
    if (this.started) return; this.started = true;
    const box = document.createElement('div'); box.id = 'ytMenu'; box.style.cssText = 'position:fixed;left:-9999px;top:0;width:200px;height:200px;pointer-events:none'; box.innerHTML = '<div id="ytMenuP"></div>'; document.body.appendChild(box);
    const make = () => { this.cur = this.id; this.p = new YT.Player('ytMenuP', { videoId: this.id, playerVars: { autoplay: 0, controls: 0, playsinline: 1, rel: 0 }, events: { // pas de "playlist/loop" : on boucle à la main (état 0) et on charge avec loadVideoById
      onReady: () => { this.ready = true; this.vol();
        // la piste demandée a pu changer pendant le chargement du lecteur (ex. entrée rapide dans un niveau) : on charge la bonne, pas celle de départ
        if (this.cur !== this.id) { this.load(this.id); return; }
        if (this.want) this.play(); },
      onStateChange: (e) => { const s = e.data;
        if (s === 1) { this.playing = true; this.vol(); } else if (s === 2 || s === -1 || s === 5) this.playing = false; // en pause / pas démarré : ce n'est pas "en train de jouer"
        if (s === 0 && this.want) { this.p.seekTo(0); this.p.playVideo(); }
        if (s === 1 || s === 3) this.ensure(); // si une autre vidéo que celle voulue joue (ex. celle du menu), on recharge la bonne
        if (typeof Audio_ !== 'undefined') Audio_.applyVolumes(); },
      onError: (e) => { this.failed = true; this.playing = false; const c = e && e.data; console.warn('[YT] erreur du lecteur, code', c); if (typeof toast === 'function') toast('Musique YouTube indisponible (code ' + c + ') – musique de secours'); if (typeof Audio_ !== 'undefined') Audio_.applyVolumes(); } } }); };
    if (window.YT && YT.Player) make(); else { window.onYouTubeIframeAPIReady = make; const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { this.failed = true; }; document.head.appendChild(s); }
  },
  vol() { if (this.ready) { const o = Save.data.opts, v = Math.round(Math.min(1, o.master * o.music * 1.6) * 100); try { this.p.setVolume(v); if (v > 0 && this.p.isMuted && this.p.isMuted()) this.p.unMute(); } catch (e) {} } }, // unMute : YouTube peut démarrer en muet quand l'autoplay est bloqué
  muteSynth() { return this.want && !this.failed && (this.playing || Date.now() - (this.reqT || 0) < 4000); }, // le synthé ne se tait que si YouTube joue vraiment (ou vient d'être demandé)
  play(id) { if (!this.want || (id && id !== this.id)) { this.reqT = Date.now(); setTimeout(() => { if (typeof Audio_ !== 'undefined') Audio_.applyVolumes(); }, 4100); } this.want = true;
    if (id && id !== this.id) { this.id = id; this.playing = false; this.failed = false; this.tries = 0; if (this.ready) { this.load(id); return; } }
    if (this.ready && !this.failed) { this.vol(); try { this.p.playVideo(); } catch (e) {} } },
  load(id) { this.cur = id; this.loadT = Date.now(); try { this.p.loadVideoById({ videoId: id }); } catch (e) {} this.vol(); setTimeout(() => this.ensure(), 1500); setTimeout(() => this.ensure(), 3500); },
  ensure() { // vérifie que la vidéo réellement chargée est celle demandée ; sinon la recharge (4 essais max)
    if (!this.ready || this.failed || !this.want || Date.now() - (this.loadT || 0) < 700 || (this.tries || 0) >= 4) return;
    try { const d = this.p.getVideoData && this.p.getVideoData(), v = d && d.video_id; if (v && v !== this.id) { this.tries = (this.tries || 0) + 1; console.warn('[YT] mauvaise vidéo', v, '→', this.id); this.load(this.id); } } catch (e) {} },
  pause() { this.want = false; this.playing = false; if (this.ready) { try { this.p.pauseVideo(); } catch (e) {} } },
  active() { return this.want && this.playing && !this.failed; },
};
const Audio_ = {
  ctx: null, musicGain: null, sfxGain: null, master: null, musicTimer: null, step: 0, scene: null,
  init() {
    if (this.ctx) return;
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    this.ctx = new C();
    this.master = this.ctx.createGain(); this.master.connect(this.ctx.destination);
    this.musicGain = this.ctx.createGain(); this.musicGain.connect(this.master);
    this.sfxGain = this.ctx.createGain(); this.sfxGain.connect(this.master);
    this.applyVolumes(); this.loadSfx();
  },
  /* Sons en fichiers : assets/sfx/manifest.json liste { "nom": "fichier.mp3" } (ou { "nom": { "file": "...", "gain": 1.5 } }).
     Un son présent dans le manifest remplace le son synthétisé du même nom ; sans fichier (ou en cas d'erreur) le synthé joue comme avant. */
  bufs: {}, lastSfx: {},
  loadSfx() {
    if (this.sfxLoading) return; this.sfxLoading = true;
    fetch('assets/sfx/manifest.json').then((r) => (r.ok ? r.json() : {})).then((m) => Promise.all(Object.entries(m).map(([name, v]) => {
      const file = typeof v === 'string' ? v : v.file, gain = typeof v === 'object' && v.gain ? v.gain : 1;
      return fetch('assets/sfx/' + file).then((r) => r.arrayBuffer()).then((a) => new Promise((ok, no) => this.ctx.decodeAudioData(a, ok, no))).then((b) => { this.bufs[name] = { b, gain }; }).catch(() => {});
    }))).catch(() => {});
  },
  playBuf(name) {
    const e = this.bufs[name]; if (!e) return false;
    const t = this.ctx.currentTime; if (t - (this.lastSfx[name] || -1) < 0.04) return true; this.lastSfx[name] = t; // anti-mitraille
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = e.b; g.gain.value = e.gain; s.connect(g); g.connect(this.sfxGain); s.start(); return true;
  },
  applyVolumes() {
    if (!this.ctx) return; const o = Save.data.opts;
    this.master.gain.value = o.master; this.musicGain.gain.value = (this.ducked || (this.scene === this.ytScene && YTMenu.muteSynth())) ? 0 : o.music * 0.5; YTMenu.vol(); this.sfxGain.gain.value = o.sfx;
  },
  duck(on) { this.ducked = !!on; this.applyVolumes(); if (YTMenu.ready) { try { on ? YTMenu.p.pauseVideo() : (YTMenu.want && YTMenu.p.playVideo()); } catch (e) {} } }, // coupe la musique pendant les animations
  videoVol() { const o = Save.data.opts; return Math.min(1, o.master * o.music * 0.5 * 1.3); },
  tone(freq, dur, type = 'square', vol = 0.15, when = 0, dest = null, slideTo = null) {
    if (!this.ctx) return; const t = this.ctx.currentTime + when;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || this.sfxGain); o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur, vol = 0.3, when = 0, lp = 1200) {
    if (!this.ctx) return; const t = this.ctx.currentTime + when;
    const n = Math.floor(this.ctx.sampleRate * dur), b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = this.ctx.createBufferSource(); s.buffer = b; const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp;
    const g = this.ctx.createGain(); g.gain.value = vol; s.connect(f); f.connect(g); g.connect(this.sfxGain); s.start(t);
  },
  sfx(name) {
    if (!this.ctx) return;
    if (this.playBuf(name)) return; // fichier audio disponible : on le joue à la place du son synthétisé
    switch (name) {
      case 'click': this.tone(660, 0.06, 'square', 0.08); break;
      case 'place': this.tone(300, 0.1, 'triangle', 0.2); this.tone(450, 0.1, 'triangle', 0.2, 0.08); break;
      case 'upgrade': [523, 659, 784].forEach((f, i) => this.tone(f, 0.12, 'square', 0.1, i * 0.07)); break;
      case 'bless': [1047, 1319, 1568, 2093].forEach((f, i) => this.tone(f, 0.22, 'sine', 0.09, i * 0.08)); this.tone(262, 0.6, 'triangle', 0.07); break;
      case 'hit': this.tone(220, 0.06, 'sawtooth', 0.06, 0, null, 120); break;
      case 'kiki': this.tone(900, 0.08, 'sine', 0.08, 0, null, 500); break;
      case 'beam': this.tone(300, 0.5, 'sawtooth', 0.12, 0, null, 900); this.noise(0.4, 0.15); break;
      case 'masenko': this.tone(500, 0.28, 'sine', 0.14, 0, null, 1900); this.tone(1900, 0.35, 'square', 0.07, 0.28, null, 1500); this.tone(950, 0.35, 'sawtooth', 0.08, 0.28, null, 700); this.noise(0.3, 0.12, 0.28, 6000); break;
      case 'kame': this.tone(110, 0.7, 'sine', 0.2, 0, null, 420); this.tone(220, 0.7, 'triangle', 0.12, 0, null, 880); [0, 0.12, 0.24].forEach((w) => this.tone(660, 0.25, 'sine', 0.05, w)); this.tone(180, 1.0, 'sawtooth', 0.14, 0.7, null, 90); this.tone(90, 1.1, 'square', 0.1, 0.7, null, 60); this.noise(1.0, 0.22, 0.7, 2500); break;
      case 'bullet': this.noise(0.12, 0.5, 0, 6000); this.tone(1100, 0.22, 'sawtooth', 0.18, 0, null, 55); this.tone(1760, 0.6, 'sine', 0.07, 0.05, null, 1320); this.tone(2349, 0.7, 'sine', 0.05, 0.12, null, 1568); break;
      case 'coin': this.tone(988, 0.07, 'square', 0.08); this.tone(1319, 0.14, 'square', 0.08, 0.07); break;
      case 'water': this.tone(700, 0.25, 'sine', 0.12, 0, null, 1200); break;
      case 'potion': this.tone(500, 0.2, 'triangle', 0.12, 0, null, 200); break;
      case 'boom': this.noise(0.9, 0.6, 0, 700); this.tone(70, 0.8, 'sawtooth', 0.4, 0, null, 25); break;
      case 'stun': this.tone(180, 0.25, 'square', 0.15, 0, null, 90); break;
      case 'lose': [400, 330, 260, 200].forEach((f, i) => this.tone(f, 0.25, 'sawtooth', 0.15, i * 0.18)); break;
      case 'win': [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, 0.2, 'square', 0.12, i * 0.12)); break;
      case 'gacha': [392, 523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.25, 'triangle', 0.15, i * 0.09)); break;
      case 'lr': [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => { this.tone(f, 0.4, 'square', 0.12, i * 0.1); this.tone(f / 2, 0.4, 'triangle', 0.12, i * 0.1); }); break;
    }
  },
  jingle(kind) { // jingle d'ultime
    if (!this.ctx) return;
    const notes = kind === 'kame' ? [330, 392, 494, 587, 784, 988] : [294, 392, 440, 587, 698, 880, 1175];
    notes.forEach((f, i) => { this.tone(f, 0.28, 'square', 0.13, i * 0.1); this.tone(f * 1.5, 0.28, 'triangle', 0.07, i * 0.1); });
    this.noise(0.5, 0.2, notes.length * 0.1, 3000);
  },
  music(scene) {
    this.want = scene; const trk = scene === 'menu' ? MENU_YT : (scene === 'battle' ? this.bgm : null); if (trk) YTMenu.play(trk); else YTMenu.pause(); this.ytScene = trk ? scene : null; this.applyVolumes();
    if (!this.ctx || this.scene === scene) return; this.scene = scene; clearInterval(this.musicTimer); this.step = 0;
    if (!scene) return;
    const menu = [[0, 4, 7, 12, 7, 4, 0, 7], [-3, 0, 4, 9, 4, 0, -3, 4], [-5, -1, 2, 7, 2, -1, -5, 2], [-7, -3, 0, 5, 0, -3, -7, 0]];
    const battle = [[0, 0, 7, 0, 3, 0, 7, 3], [-2, -2, 5, -2, 1, -2, 5, 1], [-4, -4, 3, -4, 0, -4, 3, 0], [-5, -5, 2, -5, -1, -5, 2, -1]];
    const pat = scene === 'battle' ? battle : menu, bpm = scene === 'battle' ? 150 : 100;
    this.musicTimer = setInterval(() => {
      if (!this.ctx || this.ctx.state === 'suspended') return;
      const bar = pat[Math.floor(this.step / 8) % pat.length], n = bar[this.step % 8];
      const f = 220 * Math.pow(2, n / 12);
      this.tone(f, 0.28, scene === 'battle' ? 'sawtooth' : 'triangle', 0.18, 0, this.musicGain);
      if (this.step % 8 === 0) this.tone(f / 2, 0.9, 'sine', 0.3, 0, this.musicGain);
      this.step++;
    }, 60000 / bpm / 2);
  },
};
