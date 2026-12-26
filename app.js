/* Christmas Quiz: live multiplayer quiz.
   The host's browser runs the game. Phones connect to it peer-to-peer with
   PeerJS (WebRTC), using the free PeerJS cloud server only to find each other. */
(() => {
"use strict";

const $ = (s, el = document) => el.querySelector(s);
const app = $("#app");
const params = new URLSearchParams(location.search);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem(k); } catch {} }
};
const rid = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => (b % 36).toString(36)).join("");
const ord = n => n + ([, "st", "nd", "rd"][(n % 100 >> 3 ^ 1) && n % 10] || "th");

/* ---------- networking config ---------- */
const PREFIX = "xmas-quiz-2026-";
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
function peerOpts() {
  const o = { debug: 0 };
  if (params.get("peerhost")) { // used for local testing only
    o.host = params.get("peerhost"); o.port = +params.get("peerport") || 9000; o.path = "/"; o.secure = false;
  }
  return o;
}
function joinUrl(code) {
  const u = new URL(location.href);
  u.hash = ""; [...u.searchParams.keys()].forEach(k => { if (!k.startsWith("peer")) u.searchParams.delete(k); });
  u.searchParams.set("code", code);
  return u.toString();
}

/* ---------- sound ---------- */
const Sound = (() => {
  let ctx = null, muted = store.get("xq-muted", false);
  document.documentElement.classList.toggle("muted", muted);
  function unlock() {
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
      // iOS needs a sound played inside the gesture
      const b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0);
    } catch {}
    if (bgmWant && !bgmBus) bgmStart();
  }
  ["pointerdown", "touchend", "keydown"].forEach(e => addEventListener(e, unlock, { passive: true }));
  function tone(freq, start, dur, type = "sine", vol = .18, dest) {
    if (muted || !ctx) return;
    const t = ctx.currentTime + start, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(dest || ctx.destination); o.start(t); o.stop(t + dur + .05);
  }
  const bell = (f, s, v = .14) => { tone(f, s, 1.2, "sine", v); tone(f * 2.76, s, .5, "sine", v * .35); tone(f * 5.4, s, .25, "sine", v * .15); };
  const fx = {
    pop() { tone(660, 0, .12, "triangle", .15); tone(990, .06, .14, "triangle", .12); },
    tick() { tone(1200, 0, .05, "square", .05); },
    tock() { tone(800, 0, .07, "square", .07); },
    tap() { tone(520, 0, .08, "triangle", .12); },
    start() { [523, 659, 784].forEach((f, i) => bell(f, i * .12)); },
    right() { bell(784, 0); bell(1047, .12); bell(1319, .24); },
    wrong() { tone(220, 0, .25, "sawtooth", .08); tone(185, .2, .35, "sawtooth", .08); },
    reveal() { bell(659, 0, .12); bell(988, .1, .12); },
    jingle() { [659, 659, 659, 0, 659, 659, 659, 0, 659, 784, 523, 587, 659].forEach((f, i) => f && bell(f, i * .16, .1)); },
    buzz() { tone(150, 0, .45, "sawtooth", .12); tone(155, 0, .45, "square", .06); },
    crackle() {
      if (muted || !ctx) return;
      const len = ctx.sampleRate * .9, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < .03 ? 1 : .35);
      const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
      src.buffer = b; f.type = "bandpass"; f.frequency.value = 1800; f.Q.value = .6;
      g.gain.setValueAtTime(.22, t); g.gain.linearRampToValueAtTime(.18, t + .7); g.gain.exponentialRampToValueAtTime(.001, t + .9);
      src.connect(f).connect(g).connect(ctx.destination); src.start(t);
      tone(110, .85, .5, "sawtooth", .07); tone(82, .95, .6, "sawtooth", .07);
    },
    fanfare() { [[523, 0], [659, .15], [784, .3], [1047, .45], [784, .75], [1047, .9]].forEach(([f, s]) => { tone(f, s, .45, "triangle", .14); tone(f / 2, s, .45, "sine", .08); }); [0, .3, .6, .9, 1.2].forEach(s => bell(1568, s + .9, .06)); }
  };
  function setMuted(m) { muted = m; if (m) bgmStop(); else if (bgmWant) setTimeout(bgmStart, 50); store.set("xq-muted", m); document.documentElement.classList.toggle("muted", m); $("#mute").setAttribute("aria-label", m ? "Unmute sounds" : "Mute sounds"); }
  $("#mute").addEventListener("click", () => { setMuted(!muted); if (!muted) { unlock(); fx.tap(); } else window.Frostbite && Frostbite.hush(); });
  const FREQ = n => { const m = /^([A-G])(#?)(\d)$/.exec(n); if (!m) return 0; const k = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0); return 440 * 2 ** ((k - 9) / 12 + (+m[3] - 4)); };
  let tuneId = 0;
  /* soft music-box carols in the background (host lobby, standings and final). Mute stops them. */
  let bgmWant = false, bgmBus = null, bgmT = 0, bgmLast = "";
  function bgmStop() { clearTimeout(bgmT); if (bgmBus) { const b = bgmBus; bgmBus = null; try { b.gain.setTargetAtTime(0, ctx.currentTime, .3); setTimeout(() => { try { b.disconnect(); } catch {} }, 1500); } catch {} } }
  function bgmStart() {
    if (muted || !ctx || bgmBus || !window.TUNES) return;
    bgmBus = ctx.createGain(); bgmBus.gain.value = .35; bgmBus.connect(ctx.destination);
    const bus = bgmBus;
    (function loop() {
      if (bus !== bgmBus) return;
      const ids = Object.keys(TUNES).filter(k => k !== bgmLast), id = ids[Math.floor(Math.random() * ids.length)], t = TUNES[id]; bgmLast = id;
      const beat = 60 / (t.bpm * .8); let at = .1;
      for (const part of t.notes.split(/\s+/)) { const [n, b] = part.split(":"), f = FREQ(n), d = beat * +b; if (f) { tone(f, at, 1.4, "sine", .1, bus); tone(f * 2, at, .4, "sine", .025, bus); } at += d; }
      bgmT = setTimeout(loop, (at + 2.5) * 1000);
    })();
  }
  function bgm(on) { bgmWant = !!on; if (!on) bgmStop(); else if (!bgmBus) bgmStart(); }
  function tune(t) {
    if (muted || !ctx || !t) return 0;
    const id = ++tuneId, beat = 60 / t.bpm; let at = .05;
    for (const part of t.notes.split(/\s+/)) {
      const [n, b] = part.split(":"), f = FREQ(n), d = beat * +b;
      if (id !== tuneId) break;
      if (f) { bell(f, at, .16); tone(f, at, Math.min(d, .5) * .95, "triangle", .07); }
      at += d;
    }
    return at;
  }
  return { play: n => { try { fx[n] && fx[n](); } catch {} }, tune: t => { try { return tune(t); } catch { return 0; } }, bgm: on => { try { bgm(on); } catch {} }, get muted() { return muted; } };
})();

/* ---------- keep screen awake ---------- */
let wakeLock = null;
async function keepAwake() {
  try { if ("wakeLock" in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request("screen"); wakeLock.addEventListener("release", () => { wakeLock = null; }); } } catch {}
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && mode) keepAwake(); });
addEventListener("pointerdown", () => { if (mode) keepAwake(); }, { passive: true });

/* ---------- snow + confetti ---------- */
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
(function snow() {
  const cv = $("#snow"), cx = cv.getContext("2d");
  let W, H, flakes = [];
  function size() { const r = Math.min(devicePixelRatio || 1, 2); W = cv.width = innerWidth * r; H = cv.height = innerHeight * r; cx.setTransform(1, 0, 0, 1, 0, 0); cx.scale(r, r); }
  size(); addEventListener("resize", size);
  const n = Math.min(110, Math.round(innerWidth * innerHeight / 9000));
  for (let i = 0; i < n; i++) flakes.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: Math.random() * 2.6 + .8, s: Math.random() * .6 + .3, w: Math.random() * 6.28 });
  function draw() {
    cx.clearRect(0, 0, innerWidth, innerHeight); cx.fillStyle = "rgba(255,255,255,.85)"; cx.beginPath();
    for (const f of flakes) {
      if (!reduced) { f.y += f.s; f.w += .01; f.x += Math.sin(f.w) * .35; if (f.y > innerHeight + 5) { f.y = -5; f.x = Math.random() * innerWidth; } }
      cx.moveTo(f.x + f.r, f.y); cx.arc(f.x, f.y, f.r, 0, 6.283);
    }
    cx.fill(); if (!reduced) requestAnimationFrame(draw);
  }
  draw();
})();
const confetti = (() => {
  const cv = $("#confetti"), cx = cv.getContext("2d"); let bits = [], running = false;
  const cols = ["#f6c445", "#e0393e", "#1f9d55", "#2a6fdb", "#fff6e6"];
  function burst(count = 160) {
    if (reduced) return;
    cv.width = innerWidth; cv.height = innerHeight;
    for (let i = 0; i < count; i++) bits.push({ x: innerWidth / 2 + (Math.random() - .5) * innerWidth * .6, y: innerHeight * .35, vx: (Math.random() - .5) * 12, vy: -Math.random() * 14 - 4, r: Math.random() * 6.28, vr: (Math.random() - .5) * .3, c: cols[i % cols.length], w: 6 + Math.random() * 6, h: 4 + Math.random() * 6, life: 0 });
    if (!running) { running = true; requestAnimationFrame(step); }
  }
  function step() {
    cx.clearRect(0, 0, cv.width, cv.height);
    bits = bits.filter(b => b.y < cv.height + 20 && b.life < 400);
    for (const b of bits) { b.vy += .28; b.vx *= .99; b.x += b.vx; b.y += b.vy; b.r += b.vr; b.life++; cx.save(); cx.translate(b.x, b.y); cx.rotate(b.r); cx.fillStyle = b.c; cx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); cx.restore(); }
    if (bits.length) requestAnimationFrame(step); else { running = false; cx.clearRect(0, 0, cv.width, cv.height); }
  }
  return burst;
})();

/* ---------- flags for the picture round ---------- */
const FLAGS = {
  sweden: '<svg viewBox="0 0 16 10"><rect width="16" height="10" fill="#006AA7"/><rect x="5" width="2" height="10" fill="#FECC00"/><rect y="4" width="16" height="2" fill="#FECC00"/></svg>',
  japan: '<svg viewBox="0 0 3 2"><rect width="3" height="2" fill="#fff"/><circle cx="1.5" cy="1" r=".6" fill="#BC002D"/></svg>',
  germany: '<svg viewBox="0 0 5 3"><rect width="5" height="1" fill="#000"/><rect y="1" width="5" height="1" fill="#DD0000"/><rect y="2" width="5" height="1" fill="#FFCE00"/></svg>',
  italy: '<svg viewBox="0 0 3 2"><rect width="1" height="2" fill="#009246"/><rect x="1" width="1" height="2" fill="#fff"/><rect x="2" width="1" height="2" fill="#CE2B37"/></svg>',
  iceland: '<svg viewBox="0 0 25 18"><rect width="25" height="18" fill="#02529C"/><rect x="7" width="4" height="18" fill="#fff"/><rect y="7" width="25" height="4" fill="#fff"/><rect x="8" width="2" height="18" fill="#DC1E35"/><rect y="8" width="25" height="2" fill="#DC1E35"/></svg>',
  ukraine: '<svg viewBox="0 0 3 2"><rect width="3" height="1" fill="#0057B7"/><rect y="1" width="3" height="1" fill="#FFD700"/></svg>',
  poland: '<svg viewBox="0 0 8 5"><rect width="8" height="2.5" fill="#fff"/><rect y="2.5" width="8" height="2.5" fill="#DC143C"/></svg>',
  ireland: '<svg viewBox="0 0 3 1.5"><rect width="1" height="1.5" fill="#169B62"/><rect x="1" width="1" height="1.5" fill="#fff"/><rect x="2" width="1" height="1.5" fill="#FF883E"/></svg>',
  france: '<svg viewBox="0 0 3 2"><rect width="1" height="2" fill="#0055A4"/><rect x="1" width="1" height="2" fill="#fff"/><rect x="2" width="1" height="2" fill="#EF4135"/></svg>',
  netherlands: '<svg viewBox="0 0 3 2"><rect width="3" height=".67" fill="#AE1C28"/><rect y=".66" width="3" height=".68" fill="#fff"/><rect y="1.33" width="3" height=".67" fill="#21468B"/></svg>',
  austria: '<svg viewBox="0 0 3 2"><rect width="3" height=".67" fill="#C8102E"/><rect y=".66" width="3" height=".68" fill="#fff"/><rect y="1.33" width="3" height=".67" fill="#C8102E"/></svg>',
  finland: '<svg viewBox="0 0 18 11"><rect width="18" height="11" fill="#fff"/><rect x="5" width="3" height="11" fill="#002F6C"/><rect y="4" width="18" height="3" fill="#002F6C"/></svg>',
  philippines: '<svg viewBox="0 0 6 3"><rect width="6" height="1.5" fill="#0038A8"/><rect y="1.5" width="6" height="1.5" fill="#CE1126"/><path d="M0 0L2.6 1.5L0 3z" fill="#fff"/><g fill="#FCD116"><circle cx=".85" cy="1.5" r=".28"/><g stroke="#FCD116" stroke-width=".07"><path d="M.85 1v-.25M.85 2v.25M.35 1.5h-.25M1.35 1.5h.25M.5 1.15l-.17-.17M1.2 1.85l.17.17M1.2 1.15l.17-.17M.5 1.85l-.17.17"/></g><circle cx=".28" cy=".33" r=".11"/><circle cx=".28" cy="2.67" r=".11"/><circle cx="2.25" cy="1.5" r=".11"/></g></svg>'
};
const SHAPES = ["★", "●", "▲", "◆"];
const TEAMS = ["Elves", "Reindeer"];
const REACTS = ["😂", "😱", "👏", "🎄", "🔥", "🙈"];
const media = q => q.img ? `<img class="photo" src="${q.img}" alt="Photo for this question">` : q.type === "music" ? `<div class="emoji" aria-label="Music">🎵🎶</div>` : q.emoji ? `<div class="emoji" aria-label="Emoji clue">${esc(q.emoji)}</div>` : q.flag && FLAGS[q.flag] ? `<div class="flag" role="img" aria-label="A flag">${FLAGS[q.flag]}</div>` : "";

let mode = null; // "host" | "player"
let banner = null;
function showBanner(t) { if (!banner) { banner = document.createElement("div"); banner.className = "banner"; banner.setAttribute("role", "status"); document.body.append(banner); } banner.textContent = t; banner.hidden = !t; }

/* =====================================================================
   HOME
   ===================================================================== */
function home(err = "") {
  mode = null; document.body.className = "";
  const code = (params.get("code") || store.get("xq-lastcode", "") || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);
  app.innerHTML = `
  <section class="screen home">
    <h1 class="logo">Christmas Quiz<small>The festive family showdown</small></h1>
    <form class="card" id="joinform" autocomplete="off">
      <h2>Join a game</h2>
      <label for="code">Game code</label>
      <input type="text" id="code" class="code" maxlength="4" inputmode="text" autocapitalize="characters" spellcheck="false" placeholder="ABCD" value="${esc(code)}">
      <label for="name">Your name</label>
      <input type="text" id="name" maxlength="16" placeholder="e.g. Rudolph" value="${esc(store.get("xq-name", ""))}" spellcheck="false">
      <label class="check"><input type="checkbox" id="kid" ${store.get("xq-kid", false) ? "checked" : ""}> I'm on soft drinks (for forfeits)</label>
      <p class="err" id="err" role="alert">${esc(err)}</p>
      <button class="btn gold wide" type="submit">Join the fun</button>
    </form>
    <p class="muted-text">Running the quiz on a TV, laptop or iPad?</p>
    <button class="btn ghost" id="hostbtn" type="button">Host a game on this screen</button>
  </section>`;
  $("#joinform").addEventListener("submit", e => {
    e.preventDefault();
    const c = $("#code").value.toUpperCase().replace(/[^A-Z]/g, ""), n = $("#name").value.trim().replace(/\s+/g, " ");
    if (c.length !== 4) return $("#err").textContent = "The code has 4 letters. It's on the host's screen.";
    if (!n) return $("#err").textContent = "Pop your name in first.";
    store.set("xq-name", n); store.set("xq-lastcode", c);
    store.set("xq-kid", $("#kid").checked);
    Player.start(c, n);
  });
  $("#hostbtn").addEventListener("click", () => Host.start());
  if (code && !store.get("xq-name", "")) $("#name").focus();
}

/* =====================================================================
   HOST
   ===================================================================== */
/* ----- the host's own questions and photos (kept on the host device only) ----- */
const CUSTOM = { family: { key: "xq-family", title: "Family questions", blurb: "Questions written by your host!" }, photos: { key: "xq-photos", title: "Photo round", blurb: "Who, what or where is this?" } };
function loadCustom() {
  for (const id of Object.keys(CUSTOM)) { const i = ROUNDS.findIndex(r => r.id === id); if (i >= 0) ROUNDS.splice(i, 1); }
  for (const [id, c] of Object.entries(CUSTOM)) { const qs = store.get(c.key, []); if (qs.length) ROUNDS.push({ id, custom: true, title: c.title, blurb: c.blurb, questions: qs }); }
}
function shrinkPhoto(file) {
  return new Promise((ok, bad) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { const m = 760, k = Math.min(1, m / Math.max(img.width, img.height)); const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL("image/jpeg", .72)); };
    img.onerror = () => { URL.revokeObjectURL(url); bad(new Error("That file isn't a photo we can open.")); };
    img.src = url;
  });
}

const Host = (() => {
  let peer = null, g = null, timerRAF = 0, qTimer = 0, lastTick = -1;
  const conns = new Map(); // pid -> DataConnection
  const seenChips = new Set();

  const save = () => { if (g) store.set("xq-host", { ...g, savedAt: Date.now() }); };
  const players = () => Object.values(g.players).filter(p => !p.gone);
  const online = () => players().filter(p => conns.has(p.pid));
  const ranked = () => players().slice().sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  const item = i => { const d = g.deck[i]; const r = ROUNDS[d.ri]; const q = r.questions[d.qi]; const num = q.type === "num", buzz = q.type === "buzz", open = num || buzz; return { d, r, q, num, buzz, answers: open ? [] : d.perm.map(k => q.a[k]), correct: open ? -1 : d.perm.indexOf(q.c) }; };
  const limitFor = q => q.type === "buzz" ? (g.buzzLimit || 20000) : g.cur && g.cur.quick ? 7000 : (g.secs + (q.d === 3 ? 5 : 0) + (q.type === "num" ? 10 : 0) + (q.type === "music" ? 5 : 0)) * 1000;
  const st = p => p.st || (p.st = { cms: 0, cn: 0, frozen: 0, robbed: 0, taps: 0, wager: 0, reacts: 0, best: 0 });
  let liveTimer = 0;
  const reactAt = {};
  const teamScores = () => TEAMS.map((t, i) => { const m = players().filter(p => p.team === i); return { name: t, n: m.length, avg: m.length ? Math.round(m.reduce((a, p) => a + p.score, 0) / m.length) : 0 }; });
  function assignTeams() { players().sort((a, b) => a.joined - b.joined).forEach((p, i) => p.team = i % 2); }
  const FB = window.Frostbite;
  const names = () => { const rk = ranked(); return { leader: rk[0]?.name || "", last: rk[rk.length - 1]?.name || "", random: rk.length ? FB.pick(rk).name : "" }; };
  function speak(text, delay = 0) { g.line = text; if (delay) setTimeout(() => FB.say(text), delay); else FB.say(text); }

  function newGame(code) {
    loadCustom();
    return { code, phase: "lobby", players: {}, rounds: ROUNDS.map(r => r.id), secs: 20, perRound: 7, frosty: true, teams: false, drinks: false, deck: [], idx: -1, qStart: 0, answers: {}, prevRanks: {}, mod: {}, cur: {}, event: null, lastEvent: "", sinceEvent: 0, line: "" };
  }
  function makeDeck() {
    const deck = [], played = store.get("xq-played", {});
    const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    ROUNDS.forEach((r, ri) => {
      if (!g.rounds.includes(r.id)) return;
      if (r.custom) { r.questions.forEach((q, qi) => deck.push({ ri, qi, perm: shuffle(q.a.map((_, k) => k)) })); return; }
      // questions never played come first, then the ones played longest ago
      const idx = shuffle(r.questions.map((_, qi) => qi)).sort((a, b) => (played[qkey(r.questions[a])] || 0) - (played[qkey(r.questions[b])] || 0));
      idx.slice(0, Math.min(g.perRound, idx.length)).sort((a, b) => r.questions[a].d - r.questions[b].d)
        .forEach(qi => { const q = r.questions[qi]; deck.push({ ri, qi, perm: q.type === "num" || q.type === "buzz" ? [] : q.type === "tf" ? [0, 1] : shuffle([0, 1, 2, 3]) }); });
    });
    return deck;
  }
  const qkey = q => (q.emoji || "") + q.q;
  function freshCount() { const played = store.get("xq-played", {}); return ROUNDS.filter(r => g.rounds.includes(r.id)).reduce((n, r) => n + r.questions.filter(q => !played[qkey(q)]).length, 0); }
  function markPlayed(q) { const p = store.get("xq-played", {}); p[qkey(q)] = Date.now(); store.set("xq-played", p); }

  function start(resume) {
    mode = "host"; document.body.className = "host"; loadCustom();
    const saved = store.get("xq-host", null);
    if (!resume && saved && saved.phase !== "lobby" && saved.phase !== "final" && Date.now() - saved.savedAt < 6 * 3600e3) {
      app.innerHTML = `<section class="screen"><h1 class="logo">Welcome back</h1><p class="lead">You have a game in progress with code <b>${esc(saved.code)}</b> (question ${saved.idx + 1} of ${saved.deck.length}).</p>
        <div class="row"><button class="btn gold" id="res">Carry on with that game</button><button class="btn ghost" id="fresh">Start a new game</button></div></section>`;
      $("#res").onclick = () => { g = saved; if (g.phase === "question") g.phase = "reveal"; connect(g.code, 0); };
      $("#fresh").onclick = () => { store.del("xq-host"); start(true); };
      return;
    }
    g = newGame(code4());
    connect(g.code, 0);
  }
  function code4() { let s = ""; const b = crypto.getRandomValues(new Uint8Array(4)); for (const x of b) s += CODE_CHARS[x % CODE_CHARS.length]; return s; }

  let relay = null, relayCode = "";
  const relayConns = new Map();
  function startRelay(code) {
    if (relay && relayCode === code) return;
    if (relay) relay.end();
    relayConns.clear(); relayCode = code;
    try { relay = Relay.host(code, onRelayMsg, () => { if (!peer || !peer.open) { showBanner(""); render(); } }); } catch { relay = null; }
  }
  function onRelayMsg(pid, m) {
    if (!m || typeof m !== "object" || !g) return;
    let pc = relayConns.get(pid);
    if (!pc) { pc = { relay: true, open: true, last: 0, send: x => relay && relay.send(pid, x), close() { this.open = false; } }; relayConns.set(pid, pc); }
    pc.last = Date.now(); pc.open = true;
    if (m.t === "join") { onJoin(pc, { ...m, pid }); return; }
    if (!g.players[pid]) return;
    if (m.t === "ping") { if (!conns.has(pid)) { conns.set(pid, pc); render(); sendState(pid); } return; }
    if (!conns.has(pid)) conns.set(pid, pc);
    route(pid, m);
  }
  setInterval(() => { // relay phones that stop pinging have left
    if (!g) return; const now = Date.now(); let changed = false;
    for (const [pid, c] of conns) if (c.relay && now - c.last > 16000) { conns.delete(pid); changed = true; }
    if (changed) { render(); maybeAllAnswered(); }
  }, 4000);
  function route(pid, m) {
    if (m.t === "ans") onAnswer(pid, m);
    else if (m.t === "react") onReact(pid, m);
    else if (m.t === "buzz") onBuzz(pid);
    else if (g.phase === "event" && g.event) onEventMsg(pid, m);
  }
  function connect(code, tries) {
    startRelay(code);
    app.innerHTML = `<section class="screen"><h1 class="logo">Christmas Quiz</h1><p class="lead dots">Opening the North Pole hotline</p></section>`;
    if (peer) try { peer.destroy(); } catch {}
    peer = new Peer(PREFIX + code, peerOpts());
    peer.on("open", () => { showBanner(""); keepAwake(); save(); render(); });
    peer.on("connection", onConn);
    peer.on("disconnected", () => { showBanner("Reconnecting to the server…"); setTimeout(() => { try { if (!peer.destroyed) peer.reconnect(); } catch {} }, 1500); });
    peer.on("error", e => {
      if (e.type === "unavailable-id") {
        if (g.phase === "lobby" && g.idx < 0 && !Object.keys(g.players).length) { g.code = code4(); return connect(g.code, tries + 1); }
        if (tries < 15) return setTimeout(() => connect(code, tries + 1), 2000); // old session still releasing the code
      }
      if (e.type === "network" || e.type === "server-error" || e.type === "socket-error" || e.type === "socket-closed") {
        showBanner("Can't reach the server. Retrying…");
        if (!peer.open) return setTimeout(() => connect(g.code, tries + 1), 3000);
      }
      console.warn("peer error", e.type, e);
    });
  }

  function onConn(conn) {
    let pid = null;
    conn.on("data", m => {
      if (!m || typeof m !== "object") return;
      if (m.t === "join") pid = onJoin(conn, m);
      else if (pid && m.t !== "ping") route(pid, m);
    });
    conn.on("close", () => { if (pid && conns.get(pid) === conn) { conns.delete(pid); render(); maybeAllAnswered(); } });
    conn.on("error", () => {});
  }
  function onJoin(conn, m) {
    const pid = String(m.pid || "").slice(0, 24) || rid(10);
    let name = String(m.name || "").trim().replace(/\s+/g, " ").slice(0, 16) || "Elf";
    let p = g.players[pid];
    if (!p) {
      if (g.phase === "final") { send(conn, { t: "msg", text: "This game has finished. Ask the host to start a new one." }); return null; }
      const taken = new Set(players().map(x => x.name.toLowerCase()));
      let base = name, n = 2; while (taken.has(name.toLowerCase())) name = `${base} ${n++}`;
      p = g.players[pid] = { pid, name, score: 0, streak: 0, joined: Date.now() };
      if (g.teams) { const c = [0, 1].map(t => players().filter(x => x.team === t && x !== p).length); p.team = c[0] <= c[1] ? 0 : 1; }
      Sound.play("pop");
    } else if (p.gone) { p.gone = false; }
    if (m.kid) p.kid = true;
    const old = conns.get(pid); if (old && old !== conn && !old.relay) try { old.close(); } catch {}
    conns.set(pid, conn);
    save(); render(); sendState(pid);
    return pid;
  }
  function onAnswer(pid, m) {
    if (g.phase !== "question" || m.n !== g.idx || g.answers[pid]) return;
    const it = item(g.idx), lim = limitFor(it.q), ms = Date.now() - g.qStart;
    if (ms > lim + 800) return;
    if (it.buzz) return;
    if (it.num) {
      const value = Number(m.value); if (!Number.isFinite(value) || Math.abs(value) > 1e7) return;
      g.answers[pid] = { value: Math.round(value), ms, pts: 0, ok: false, frozen: g.cur.frozen === pid };
      send(conns.get(pid), { t: "locked", n: g.idx, value: Math.round(value) });
      renderStatus(); save(); maybeAllAnswered(); return;
    }
    const choice = m.choice | 0; if (choice < 0 || choice >= it.answers.length) return;
    const ok = choice === it.correct;
    const frozen = g.cur.frozen === pid;
    const pts = ok && !frozen ? Math.round((500 + 500 * Math.max(0, 1 - ms / lim)) * (g.cur.double ? 2 : 1)) : 0;
    g.answers[pid] = { choice, ms, pts, ok, frozen };
    if (ok) { const t = st(g.players[pid]); t.cms += ms; t.cn++; }
    send(conns.get(pid), { t: "locked", n: g.idx, choice });
    renderStatus(); save(); maybeAllAnswered();
  }
  function onReact(pid, m) {
    const i = m.e | 0, now = Date.now(); if (i < 0 || i >= REACTS.length || now - (reactAt[pid] || 0) < 600) return;
    reactAt[pid] = now; if (g.players[pid]) st(g.players[pid]).reacts++;
    if (document.querySelectorAll(".react").length >= 14) return; // keep floods smooth on an iPad
    const el = document.createElement("div"); el.className = "react";
    el.style.left = (8 + Math.random() * 84) + "%";
    el.innerHTML = `<span class="re">${REACTS[i]}</span><span class="rn"></span>`; el.querySelector(".rn").textContent = g.players[pid]?.name || "";
    document.body.append(el); setTimeout(() => el.remove(), 3200);
  }
  function onBuzz(pid) {
    if (g.phase !== "question" || !g.buzz || g.buzz.by || g.buzz.locked.includes(pid) || !item(g.idx).buzz) return;
    g.buzz.by = pid; clearTimeout(qTimer); Sound.play("buzz"); commit();
  }
  function judge(right) {
    const b = g.buzz, pid = b && b.by; if (!pid) return;
    if (right) { const frozen = g.cur.frozen === pid; g.answers[pid] = { ok: true, pts: frozen ? 0 : 500 * (g.cur.double ? 2 : 1), ms: Date.now() - g.qStart, frozen }; return reveal(); }
    b.locked.push(pid); b.by = null; b.revealed = false; Sound.play("wrong");
    if (online().every(p => b.locked.includes(p.pid))) return reveal();
    g.buzzLimit = 10000; g.qStart = Date.now(); clearTimeout(qTimer); qTimer = setTimeout(reveal, 10400); commit();
  }
  function onEventMsg(pid, m) {
    const e = g.event;
    if (e.type === "sabotage" && m.t === "vote" && !e.resolved) { const t = String(m.target || ""); if (g.players[t] && t !== pid) { e.votes[pid] = t; save(); live(); sendState(pid); } }
    if (e.type === "taprace" && m.t === "taps" && !e.done) { const n = Math.max(0, Math.min(m.n | 0, 250)); if (n >= (e.taps[pid] || 0)) e.taps[pid] = n; }
    if (e.type === "gamble" && m.t === "wager" && !e.resolved) { const pct = [0, 25, 50, 100].includes(m.pct) ? m.pct : 0; e.wagers[pid] = pct; save(); live(); sendState(pid); }
  }
  function maybeAllAnswered() {
    if (g.phase !== "question" || item(g.idx).buzz) return;
    const on = online();
    if (on.length && on.every(p => g.answers[p.pid])) { clearTimeout(qTimer); qTimer = setTimeout(reveal, 700); }
  }

  function send(conn, m) { try { if (conn && conn.open) conn.send(m); } catch {} }
  function sendState(pid) { const c = conns.get(pid); if (c) send(c, stateFor(pid)); }
  function broadcast() { for (const pid of conns.keys()) sendState(pid); }
  function stateFor(pid) {
    const p = g.players[pid], rk = ranked(), rank = rk.indexOf(p) + 1;
    const s = { t: "state", phase: g.phase, code: g.code, name: p.name, score: p.score, rank, of: rk.length, team: g.teams && p.team != null ? TEAMS[p.team] : "" };
    if (g.idx >= 0 && g.idx < g.deck.length && g.phase !== "lobby") {
      const it = item(g.idx), rNum = g.rounds.indexOf(it.r.id) + 1;
      s.round = { title: it.r.title, blurb: it.r.blurb, num: rNum, of: g.rounds.length };
      if (g.phase === "question" || g.phase === "reveal") {
        if (it.buzz && g.buzz) s.buzz = { by: g.buzz.by ? g.players[g.buzz.by]?.name || "" : "", you: g.buzz.by === pid ? "first" : g.buzz.locked.includes(pid) ? "locked" : "" };
        s.q = { n: g.idx, num: g.idx + 1, of: g.deck.length, type: it.q.type || "", photo: !!it.q.img, text: it.q.q, emoji: it.q.emoji || "", flag: it.q.flag || "", answers: it.answers, limit: limitFor(it.q), remaining: Math.max(0, limitFor(it.q) - (Date.now() - g.qStart)) };
        const a = g.answers[pid]; if (a) s.my = { choice: a.choice, value: a.value };
        s.mod = { double: !!g.cur.double, quick: !!g.cur.quick, frozen: g.cur.frozen === pid, wager: (g.cur.wager || {})[pid] || 0 };
      }
      if (g.phase === "event" && g.event) {
        const e = g.event;
        s.event = { type: e.type, title: e.title, challenge: e.challenge || "", amt: e.amt || 0, resolved: !!e.resolved, you: e.from === pid ? "robbed" : e.to === pid ? "gifted" : e.target === pid ? "frozen" : "" };
        if (e.type === "sabotage") { s.event.cands = ranked().filter(x => x.pid !== pid).map(x => ({ pid: x.pid, name: x.name })); s.event.myVote = e.votes[pid] || ""; s.event.targetName = e.target ? g.players[e.target]?.name || "" : ""; }
        if (e.type === "taprace") { s.event.startsIn = e.start - Date.now(); s.event.dur = e.dur; s.event.done = !!e.done; s.event.prize = (e.prizes || {})[pid] || 0; }
        if (e.type === "gamble") s.event.myWager = e.wagers[pid] ?? null;
      }
      if (g.phase === "reveal") { const a = g.answers[pid]; s.correct = it.correct; s.correctText = it.num ? String(it.q.n) : it.buzz ? it.q.answer : it.answers[it.correct]; s.my = a ? { choice: a.choice, value: a.value, ok: a.ok, pts: a.pts, frozen: a.frozen, place: a.place || 0 } : null; s.streak = p.streak; s.wagerRes = (g.wagerRes || {})[pid] || 0; }
    }
    if (g.phase === "forfeit") { const f = (g.forfeit || []).find(x => x.pid === pid); s.forfeit = f ? { sips: f.sips, give: f.give, why: f.why } : null; s.kid = !!p.kid; }
    if (g.phase === "standings" && g.stand) { const x = g.stand.rows.find(r => r.pid === pid); s.stand = { title: g.stand.title, num: g.stand.num, gain: x ? x.gain : 0, mv: x ? x.mv : 0, star: !!(x && x.star), leader: g.stand.rows[0]?.name || "" }; }
    if (g.phase === "final") s.prize = !!g.prizeShown && rank === 1;
    if (g.phase === "awards") s.awards = (g.awards || []).filter(a => a.pid === pid).map(a => a.title);
    if (g.phase === "final") { s.top = rk.slice(0, 3).map(x => ({ name: x.name, score: x.score })); if (g.teams) { const ts = teamScores(); s.teamWin = ts[0].avg === ts[1].avg ? "draw" : ts[0].avg > ts[1].avg ? TEAMS[0] : TEAMS[1]; } }
    return s;
  }

  /* ----- flow ----- */
  function begin() {
    g.rounds = ROUNDS.filter(r => g.rounds.includes(r.id)).map(r => r.id);
    if (!g.rounds.length) return;
    FB.unlock();
    g.deck = makeDeck(); g.idx = 0; g.prevRanks = {}; g.standRanks = {}; g.stand = null; g.prizeShown = false; g.mod = {}; g.cur = {}; g.sinceEvent = 0; g.lastEvent = ""; g.event = null;
    for (const p of Object.values(g.players)) { p.score = 0; p.streak = 0; p.st = null; }
    g.awards = null; g.roundStart = {}; g.lastWrong = [];
    g.phase = "intro"; Sound.play("jingle");
    if (g.frosty) { g.line = FB.pick(FB.L.hello); Sound.play("crackle"); const ms = FB.staticBurst(); commit(); speak(g.line, ms); }
    else { g.line = ""; commit(); }
  }
  function makeEvent() {
    const rk = ranked(), leader = rk[0], last = rk[rk.length - 1], v = names();
    const opts = [], add = (t, w) => { if (t !== g.lastEvent) for (let i = 0; i < w; i++) opts.push(t); };
    add("double", 3); add("quick", 2); add("challenge", 2); add("taunt", 1);
    if (online().length >= 2) add("taprace", 3);
    if (online().length >= 3) add("sabotage", 3);
    if (rk.some(p => p.score > 0)) add("gamble", 3);
    if (rk.length >= 2 && leader.score > 0 && leader !== last) { add("steal", 2); add("freeze", 2); }
    const type = (window.__xqForce && opts.includes(window.__xqForce)) ? window.__xqForce : FB.pick(opts), ev = { type, title: FB.TITLES[type] }; window.__xqForce = null;
    g.lastEvent = type; g.sinceEvent = 0;
    if (type === "double") g.mod.double = true;
    if (type === "quick") g.mod.quick = true;
    if (type === "freeze") { g.mod.frozen = leader.pid; ev.target = leader.pid; st(leader).frozen++; }
    if (type === "steal") { const amt = Math.min(leader.score, 200 + 50 * Math.floor(Math.random() * 4)); leader.score -= amt; last.score += amt; st(leader).robbed++; ev.from = leader.pid; ev.to = last.pid; ev.amt = v.amt = amt; }
    if (type === "challenge") { ev.challenge = v.challenge = FB.pick(FB.CHALLENGES); ev.winners = []; }
    if (type === "sabotage") ev.votes = {};
    if (type === "taprace") { ev.taps = {}; ev.dur = 10000; }
    if (type === "gamble") ev.wagers = {};
    ev.text = FB.fill(FB.pick(FB.L[type]), v);
    g.event = ev;
  }
  function resolveEvent() {
    const e = g.event; e.resolved = true;
    if (e.type === "sabotage") {
      const tally = {}; Object.values(e.votes).forEach(t => { if (g.players[t]) tally[t] = (tally[t] || 0) + 1; });
      const max = Math.max(0, ...Object.values(tally)), top = Object.keys(tally).filter(k => tally[k] === max);
      if (top.length) { e.target = FB.pick(top); g.mod.frozen = e.target; st(g.players[e.target]).frozen++; e.text = FB.fill(FB.pick(FB.L.sabotaged), { name: g.players[e.target].name, n: max }); }
      else e.text = "Nobody voted? Cowards, the lot of you. Fine, nobody gets frozen.";
    }
    if (e.type === "gamble") {
      g.mod.wager = {};
      for (const [pid, pct] of Object.entries(e.wagers)) { const p = g.players[pid]; if (p && pct) { g.mod.wager[pid] = Math.round(p.score * pct / 100); st(p).wager += g.mod.wager[pid]; } }
      const n = Object.keys(g.mod.wager).length;
      e.text = n ? FB.fill(FB.pick(FB.L.gambled), { n }) : "Nobody dared to gamble? Pathetic. On with the quiz.";
    }
    Sound.play("reveal"); commit(); FB.say(e.text);
  }
  function finishTapRace() {
    const e = g.event; if (!e || e.type !== "taprace" || e.done) return;
    e.done = true; e.prizes = {};
    for (const [pid, n] of Object.entries(e.taps)) if (g.players[pid]) st(g.players[pid]).taps += n;
    const order = Object.entries(e.taps).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
    [300, 200, 100].forEach((amt, i) => { const r = order[i]; if (r && g.players[r[0]]) { g.players[r[0]].score += amt; e.prizes[r[0]] = amt; } });
    e.text = order.length ? FB.fill(FB.pick(FB.L.tapwin), { name: g.players[order[0][0]]?.name || "", n: order[0][1] }) : "Not a single snowball thrown. I'm almost proud.";
    Sound.play("right"); commit(); FB.say(e.text);
  }
  function askQuestion() {
    if (g.phase === "event" && g.event && g.event.winners) for (const pid of g.event.winners) if (g.players[pid]) g.players[pid].score += 250;
    clearInterval(liveTimer); FB.hush(); g.event = null; g.line = ""; g.wagerRes = {};
    g.cur = g.mod || {}; g.mod = {}; g.sinceEvent++;
    markPlayed(item(g.idx).q);
    g.buzzLimit = 0; g.buzz = item(g.idx).buzz ? { by: null, locked: [], revealed: false } : null;
    g.phase = "question"; g.answers = {}; g.qStart = Date.now(); lastTick = -1;
    const tq = item(g.idx).q; if (tq.type === "music") setTimeout(() => { if (g.phase === "question") Sound.tune(TUNES[tq.tune]); }, 900);
    clearTimeout(qTimer); qTimer = setTimeout(reveal, limitFor(item(g.idx).q) + 400);
    Sound.play("start"); commit();
  }
  function reveal() {
    if (g.phase !== "question") return;
    clearTimeout(qTimer);
    g.prevRanks = Object.fromEntries(ranked().map((p, i) => [p.pid, i + 1]));
    const it = item(g.idx);
    if (it.num) {
      const target = it.q.n, list = Object.entries(g.answers).map(([pid, a]) => ({ pid, a, diff: Math.abs(a.value - target) }));
      const diffs = [...new Set(list.map(x => x.diff))].sort((a, b) => a - b);
      for (const x of list) {
        const place = diffs.indexOf(x.diff) + 1, base = [1000, 600, 300][place - 1] || 0;
        x.a.place = place; x.a.ok = place === 1;
        x.a.pts = x.a.frozen ? 0 : Math.round((base + (x.diff === 0 ? 200 : 0)) * (g.cur.double ? 2 : 1));
      }
    }
    for (const p of players()) { const a = g.answers[p.pid]; if (it.num && a && a.pts && !a.ok) p.score += a.pts; }
    g.wagerRes = {};
    for (const [pid, amt] of Object.entries(g.cur.wager || {})) { const p = g.players[pid]; if (!p) continue; const a = g.answers[pid]; const d = a && a.ok ? amt : -Math.min(amt, p.score); p.score += d; g.wagerRes[pid] = d; }
    for (const p of players()) { const a = g.answers[p.pid]; if (a && a.ok) { p.score += a.pts; p.streak = (p.streak || 0) + 1; st(p).best = Math.max(st(p).best, p.streak); } else p.streak = 0; }
    g.lastWrong = it.buzz ? [] : players().filter(p => conns.has(p.pid) && !(g.answers[p.pid] && g.answers[p.pid].ok)).map(p => p.pid);
    g.phase = "reveal"; Sound.play("reveal"); commit();
  }
  function next() {
    if (g.phase === "event" && g.event && !g.event.resolved && ["sabotage", "gamble"].includes(g.event.type)) return resolveEvent();
    if (g.phase === "intro" || g.phase === "event") return askQuestion();
    if (g.phase === "question") return reveal();
    if (g.phase === "forfeit") { FB.hush(); return g.afterForfeit === "intro" ? startIntro() : endGame(); }
    if (g.phase === "reveal") {
      FB.hush();
      if (g.idx + 1 < g.deck.length) return nextQuestion();
      if (g.drinks) return goForfeit("end");
      return endGame();
    }
    if (g.phase === "standings") { FB.hush(); return g.drinks ? goForfeit("intro") : startIntro(); }
    if (g.phase === "awards") return goFinal();
  }
  function endGame() {
    if (players().length) {
      g.awards = computeAwards();
      if (g.awards.length) {
        g.phase = "awards"; Sound.play("jingle");
        if (g.frosty) { g.line = FB.pick(FB.L.awards); commit(); speak(g.line, 400); } else { g.line = ""; commit(); }
        return;
      }
    }
    return goFinal();
  }
  function goFinal() {
    g.phase = "final"; g.finalAt = Date.now(); Sound.play("fanfare"); setTimeout(() => confetti(220), 2300); setTimeout(() => confetti(160), 3300);
    if (g.frosty) { g.line = FB.fill(FB.pick(FB.L.final), { winner: ranked()[0]?.name || "" }); setTimeout(() => FB.say(g.line), 3200); } else g.line = "";
    return commit();
  }
  function startIntro() {
    g.roundStart = Object.fromEntries(players().map(p => [p.pid, p.score]));
    g.phase = "intro"; Sound.play("jingle");
    if (g.frosty) { const it = item(g.idx); g.line = FB.fill(FB.pick(FB.L.round), { ...names(), n: g.rounds.indexOf(it.r.id) + 1, title: it.r.title }); commit(); speak(g.line, 600); }
    else { g.line = ""; commit(); }
  }
  // full table after every round except the last (the winner reveal shows it then)
  function goStandings(r) {
    const rs = g.roundStart || {}, prev = g.standRanks || {}, rk = ranked();
    const rows = rk.map((p, i) => ({ pid: p.pid, name: p.name, score: p.score, team: p.team, kid: !!p.kid, gain: p.score - (rs[p.pid] ?? 0), mv: prev[p.pid] ? prev[p.pid] - (i + 1) : 0, pos: i + 1 }));
    const hi = Math.max(0, ...rows.map(x => x.gain)), stars = rows.filter(x => hi > 0 && x.gain === hi);
    rows.forEach(x => x.star = stars.length === 1 && stars[0] === x);
    g.stand = { title: r.title, num: g.rounds.indexOf(r.id) + 1, of: g.rounds.length, rows };
    g.standRanks = Object.fromEntries(rows.map(x => [x.pid, x.pos]));
    g.phase = "standings"; Sound.play("jingle");
    g.line = g.frosty && rows.length ? FB.fill(FB.pick(FB.L.standings), { leader: rows[0].name, last: rows[rows.length - 1].name }) : "";
    commit(); if (g.line) speak(g.line, 500);
  }
  function goForfeit(after) {
    g.forfeit = computeForfeits(); g.afterForfeit = after; g.phase = "forfeit"; Sound.play("crackle");
    g.line = g.frosty ? FB.pick(FB.L.forfeit) : "";
    commit(); if (g.line) speak(g.line, 300);
  }
  function computeForfeits() {
    const ps = players().filter(p => conns.has(p.pid)), out = {}, rs = g.roundStart || {};
    const add = (p, sips, why) => { const o = out[p.pid] || (out[p.pid] = { pid: p.pid, name: p.name, kid: !!p.kid, sips: 0, give: 0, why: [] }); o.sips = Math.min(3, o.sips + sips); if (why) o.why.push(why); return o; };
    if (!ps.length) return [];
    const gain = p => p.score - (rs[p.pid] ?? 0);
    const lo = Math.min(...ps.map(gain)), hi = Math.max(...ps.map(gain));
    if (ps.length > 1) ps.filter(p => gain(p) === lo).forEach(p => add(p, 2, "Lowest score this round"));
    const top = ps.filter(p => gain(p) === hi);
    if (hi > 0 && top.length === 1) { const o = add(top[0], 0, "Round winner"); o.give = 2; }
    (g.lastWrong || []).forEach(pid => { const p = g.players[pid]; if (p && conns.has(pid)) add(p, 1, "Missed the last question"); });
    const safe = ps.filter(p => !out[p.pid] || !out[p.pid].sips);
    if (safe.length) add(FB.pick(safe), 1, "Frostbite just doesn't like you");
    return Object.values(out).sort((a, b) => b.sips - a.sips || b.give - a.give);
  }
  function nextQuestion() {
    const newRound = g.deck[g.idx + 1].ri !== g.deck[g.idx].ri, done = item(g.idx).r;
    g.idx++;
    if (newRound) return goStandings(done);
    if (g.frosty && players().length && (g.sinceEvent >= 5 || (g.sinceEvent >= 3 && Math.random() < .45))) {
      makeEvent(); g.phase = "event"; Sound.play("crackle"); const ms = FB.staticBurst();
      if (g.event.type === "taprace") g.event.start = Date.now() + ms + 6500;
      commit(); speak(g.event.text, ms); return;
    }
    return askQuestion();
  }
  function computeAwards() {
    const ps = players(), out = [];
    const best = (f, ok) => { let b = null, v = null; for (const p of ps) { const x = f(p); if (x == null || !ok(x)) continue; if (v == null || x > v) { v = x; b = p; } } return b ? [b, v] : null; };
    const add = (r, title, detail) => { if (r) out.push({ pid: r[0].pid, name: r[0].name, title, detail: detail(r[1]) }); };
    add(best(p => st(p).cn >= 2 ? -st(p).cms / st(p).cn : null, () => true), "Fastest Thumbs", v => `${(-v / 1000).toFixed(1)} seconds per correct answer`);
    add(best(p => st(p).best, v => v >= 3), "Hot Streak", v => `${v} right answers in a row`);
    add(best(p => st(p).frozen, v => v >= 1), "Most Sabotaged", v => `frozen ${v} time${v > 1 ? "s" : ""}`);
    add(best(p => st(p).robbed, v => v >= 1), "Frostbite's Favourite Victim", v => `robbed ${v} time${v > 1 ? "s" : ""}`);
    add(best(p => st(p).taps, v => v >= 1), "Snowball Champion", v => `${v} snowballs thrown`);
    add(best(p => st(p).wager, v => v >= 1), "Biggest Gambler", v => `${v} points bet`);
    add(best(p => st(p).reacts, v => v >= 3), "Chatterbox", v => `${v} emoji reactions`);
    add(best(p => -p.score, () => ps.length >= 3), "The Wooden Spoon", () => "there's always next year!");
    return out;
  }
  function commit() { save(); render(); broadcast(); }
  function backToLobby() { clearInterval(liveTimer); g.prizeShown = false; g.phase = "lobby"; g.idx = -1; g.deck = []; for (const p of Object.values(g.players)) { p.score = 0; p.streak = 0; } commit(); }

  /* ----- rendering ----- */
  function topbar(extra = "") {
    return `<div class="topbar"><span class="title">Christmas Quiz</span><span class="pill">Join code <b>${esc(g.code)}</b></span><span class="pill">${online().length} playing</span><span class="grow"></span>${extra}</div>`;
  }
  let shown = ""; // which screen is up, so a new one starts at the top and a redraw keeps its place
  function render() {
    cancelAnimationFrame(timerRAF);
    if (g && g.phase !== "event") clearInterval(liveTimer);
    if (!g) return;
    Sound.bgm(store.get("xq-bgm", true) && ["lobby", "standings", "final"].includes(g.phase));
    const f = { lobby: rLobby, intro: rIntro, question: rQuestion, reveal: rReveal, final: rFinal, event: rEvent, awards: rAwards, forfeit: rForfeit, standings: rStandings }[g.phase];
    f();
    const now = `${g.phase} ${g.idx}`; if (now !== shown) { shown = now; scrollTo(0, 0); }
  }
  function rLobby() {
    const url = joinUrl(g.code);
    let qr = "";
    try { const q = qrcode(0, "M"); q.addData(url); q.make(); qr = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch {}
    const total = ROUNDS.filter(r => g.rounds.includes(r.id)).reduce((s, r) => s + (r.custom ? r.questions.length : Math.min(g.perRound, r.questions.length)), 0), fresh = freshCount();
    const ps = players();
    app.innerHTML = `<div class="stage">${topbar()}
      <div class="lobby">
        <div class="joinbox">
          <div class="qr" aria-label="QR code to join">${qr}</div>
          <div>Scan the code, or go to</div>
          <div class="url">${esc(url.replace(/^https?:\/\//, "").replace(/\?.*$/, ""))}</div>
          <div>and enter</div>
          <div class="bigcode" aria-label="Join code">${esc(g.code)}</div>
        </div>
        <div class="players">
          <h2>${ps.length ? `${ps.length} player${ps.length > 1 ? "s" : ""} ready` : "Waiting for players to join…"}</h2>
          ${g.teams ? `<div class="muted-text">Tap a name to swap their team.</div>` : ""}<div class="chips ${ps.length > 12 ? "many" : ""}">${ps.map(p => `<span class="chip ${conns.has(p.pid) ? "" : "off"} ${seenChips.has(p.pid) ? "" : "new"} ${g.teams ? "t" + p.team : ""}" ${g.teams ? `data-team="${esc(p.pid)}"` : ""}>${g.teams && ps.length <= 12 ? `<small>${TEAMS[p.team]}</small> ` : ""}${esc(p.name)}${g.drinks ? `<button type="button" data-kid="${esc(p.pid)}" aria-label="Soft drinks for ${esc(p.name)}" title="Soft drinks on or off">${p.kid ? "🧃" : "🍺"}</button>` : ""}<button type="button" data-kick="${esc(p.pid)}" aria-label="Remove ${esc(p.name)}">×</button></span>`).join("")}</div>
          <div class="settings">
            <h3>Rounds (${total} questions)</h3>
            <div class="opts">${ROUNDS.map(r => `<label class="opt"><input type="checkbox" data-round="${r.id}" ${g.rounds.includes(r.id) ? "checked" : ""}>${esc(r.title)}</label>`).join("")}</div>
            <h3 style="margin-top:10px">Time per question</h3>
            <div class="opts">${[15, 20, 30].map(s => `<label class="opt"><input type="radio" name="secs" value="${s}" ${g.secs === s ? "checked" : ""}>${s} seconds</label>`).join("")}</div>
            <h3 style="margin-top:10px">Questions per round</h3>
            <div class="opts">${[[3, "3"], [5, "5"], [7, "7"], [10, "10"], [99, "All"]].map(([n, t]) => `<label class="opt"><input type="radio" name="per" value="${n}" ${g.perRound === n ? "checked" : ""}>${t}</label>`).join("")}</div>
            <div class="opts" style="margin-top:10px"><label class="opt"><input type="checkbox" id="frosty" ${g.frosty ? "checked" : ""}>Frostbite interrupts the game</label><label class="opt"><input type="checkbox" id="teams" ${g.teams ? "checked" : ""}>Teams: Elves vs Reindeer</label><label class="opt"><input type="checkbox" id="drinks" ${g.drinks ? "checked" : ""}>Drinking forfeits after each round</label><label class="opt"><input type="checkbox" id="bgm" ${store.get("xq-bgm", true) ? "checked" : ""}>Background carols</label></div>
            <h3 style="margin-top:10px">Your own rounds</h3>
            <div class="opts"><button type="button" class="btn small" id="edfam">Family questions (${store.get("xq-family", []).length})</button><button type="button" class="btn small" id="edpho">Photo round (${store.get("xq-photos", []).length})</button></div>
            <p class="muted-text" style="margin:6px 0 0">Add your own questions or photos. Rounds you leave empty are skipped.</p>
            <h3 style="margin-top:10px">Extras</h3>
            <div class="opts"><button type="button" class="btn small" id="edvox">Frostbite's voice: ${esc(FB.voice.get().off ? "off" : FB.voice.styles().find(x => x.id === FB.voice.get().style)?.t || "Grumpy snowman")}</button><button type="button" class="btn small" id="edprize">${store.get("xq-prize", "") ? "🎁 Hidden prize is set" : "🎁 Hidden prize"}</button></div>
            <p class="muted-text" style="margin:10px 0 0">${fresh} questions you haven't played yet. Each game picks new ones first. <button type="button" class="btn ghost small" id="resetq" style="margin-left:6px">Forget played questions</button></p>
          </div>
          <div class="controls"><button class="btn gold" id="go" ${ps.length && g.rounds.length ? "" : "disabled"}>Start the quiz</button></div>
        </div>
      </div></div>`;
    ps.forEach(p => seenChips.add(p.pid));
    app.querySelectorAll("[data-kick]").forEach(b => b.onclick = () => { const pid = b.dataset.kick; const c = conns.get(pid); send(c, { t: "kicked" }); conns.delete(pid); setTimeout(() => { try { c && c.close(); } catch {} }, 300); delete g.players[pid]; save(); render(); });
    app.querySelectorAll("[data-round]").forEach(b => b.onchange = () => { g.rounds = ROUNDS.filter(r => r.id === b.dataset.round ? b.checked : g.rounds.includes(r.id)).map(r => r.id); save(); render(); });
    app.querySelectorAll("[name=secs]").forEach(b => b.onchange = () => { g.secs = +b.value; save(); });
    app.querySelectorAll("[name=per]").forEach(b => b.onchange = () => { g.perRound = +b.value; save(); render(); });
    $("#frosty").onchange = e => { g.frosty = e.target.checked; save(); };
    $("#bgm").onchange = e => { store.set("xq-bgm", e.target.checked); render(); };
    $("#drinks").onchange = e => { g.drinks = e.target.checked; save(); render(); };
    app.querySelectorAll("[data-kid]").forEach(b => b.onclick = () => { const pl = g.players[b.dataset.kid]; if (pl) { pl.kid = !pl.kid; save(); render(); } });
    $("#teams").onchange = e => { g.teams = e.target.checked; if (g.teams) assignTeams(); save(); render(); broadcast(); };
    app.querySelectorAll("[data-team]").forEach(c => c.onclick = ev => { if (ev.target.closest("button")) return; const p = g.players[c.dataset.team]; if (p) { p.team = 1 - (p.team | 0); save(); render(); sendState(p.pid); } });
    $("#resetq").onclick = () => { store.del("xq-played"); render(); };
    $("#edfam").onclick = () => editor("family");
    $("#edpho").onclick = () => editor("photos");
    $("#edvox").onclick = voicePicker;
    $("#edprize").onclick = prizeEditor;
    $("#go").onclick = begin;
  }
  function sheet(title, html, bind) {
    const box = document.createElement("div"); box.className = "modal"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", title);
    box.innerHTML = `<div class="sheet"><div class="sheethead"><h2>${esc(title)}</h2><button type="button" class="btn small" id="mclose">Done</button></div><div id="mbody">${html}</div></div>`;
    document.body.append(box);
    const close = () => { box.remove(); FB.hush(); render(); };
    $("#mclose", box).onclick = close; bind(box, close);
  }
  // pick how Frostbite sounds; saved on this device only
  function voicePicker() {
    const V = FB.voice;
    sheet("Frostbite's voice", `<p id="vmsg" class="muted-text" role="status"></p><div class="vlist" id="vlist"></div>
      <details id="vmore"><summary>Choose a voice from this device</summary><div class="vlist" id="vall"></div></details>
      <div class="opts" style="margin-top:12px"><button type="button" class="btn small ghostd" id="voff"></button></div>`, box => {
      const row = (attr, id, t, d, on) => `<div class="vrow ${on ? "on" : ""}"><span><b>${esc(t)}</b>${d ? `<small>${esc(d)}</small>` : ""}</span><button type="button" class="btn small ghostd" data-h${attr}="${esc(id)}">Hear it</button><button type="button" class="btn small" data-u${attr}="${esc(id)}" ${on ? "disabled" : ""}>${on ? "Chosen" : "Choose"}</button></div>`;
      const draw = () => {
        const c = V.get(), vs = V.voices();
        $("#vmsg", box).textContent = !V.supported() ? "This device can't speak, so Frostbite's words will just appear on screen." : document.documentElement.classList.contains("muted") ? "The sound is muted, so you won't hear anything. Unmute with the speaker button first." : c.off ? "Frostbite's voice is off. His words still appear on screen." : "";
        $("#vlist", box).innerHTML = V.styles().map(x => row("s", x.id, x.t, x.d, !c.off && c.style === x.id)).join("");
        $("#vall", box).innerHTML = vs.length ? row("v", "", "Automatic", "Let the game pick", !c.voice) + vs.map(v => row("v", v.name, v.name, v.lang, c.voice === v.name)).join("") : `<p class="muted-text">No voices found on this device yet.</p>`;
        $("#voff", box).textContent = c.off ? "Let Frostbite talk" : "Stop Frostbite talking";
        box.querySelectorAll("[data-hs]").forEach(b => b.onclick = () => { FB.unlock(); V.hear({ style: b.dataset.hs }); });
        box.querySelectorAll("[data-us]").forEach(b => b.onclick = () => { V.set({ style: b.dataset.us, off: false }); draw(); V.hear({}); });
        box.querySelectorAll("[data-hv]").forEach(b => b.onclick = () => { FB.unlock(); V.hear({ voice: b.dataset.hv }); });
        box.querySelectorAll("[data-uv]").forEach(b => b.onclick = () => { V.set({ voice: b.dataset.uv, off: false }); draw(); V.hear({}); });
      };
      $("#voff", box).onclick = () => { V.set({ off: !V.get().off }); FB.hush(); draw(); };
      draw(); let n = 0; const t = setInterval(() => { if (!box.isConnected || ++n > 10) return clearInterval(t); if (V.voices().length) { clearInterval(t); draw(); } }, 400);
    });
  }
  // the hiding place stays on this device: it is never put in the game state or sent to phones
  function prizeEditor() {
    sheet("Hidden prize", `<p>Hide a prize somewhere in the house. Type where it is hidden. At the very end, you tap a button and the big screen tells the winner where to look.</p>
      <p class="muted-text">It's kept only on this device and never sent to anyone's phone. The letters are hidden as you type, so it's safe to do this with the TV on.</p>
      <div id="pstate"></div>`, box => {
      const draw = () => {
        const has = store.get("xq-prize", "");
        $("#pstate", box).innerHTML = has ? `<p class="lead"><b>✓ A hiding place is saved.</b></p><div class="opts"><button type="button" class="btn small" id="pchange">Change it</button><button type="button" class="btn small ghostd" id="pdel">Remove the prize</button></div>`
          : `<form class="mform" id="pform" autocomplete="off"><label for="pin">Where is it hidden?</label><input type="text" id="pin" class="secret" maxlength="120" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="e.g. In the airing cupboard behind the towels"><label class="check"><input type="checkbox" id="pshow"> Show what I'm typing</label><button type="submit" class="btn gold">Save the hiding place</button></form><p class="muted-text">Leave it empty and there's no hidden prize.</p>`;
        if (has) { $("#pchange", box).onclick = () => { store.del("xq-prize"); draw(); }; $("#pdel", box).onclick = () => { store.del("xq-prize"); draw(); }; }
        else {
          $("#pshow", box).onchange = e => $("#pin", box).classList.toggle("secret", !e.target.checked);
          $("#pform", box).onsubmit = e => { e.preventDefault(); const v = $("#pin", box).value.trim(); if (v) store.set("xq-prize", v); draw(); };
        }
      };
      draw();
    });
  }
  function editor(kind) {
    const c = CUSTOM[kind], photo = kind === "photos";
    const box = document.createElement("div"); box.className = "modal"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", c.title);
    document.body.append(box);
    let pending = null;
    const draw = (msg = "") => {
      const list = store.get(c.key, []);
      box.innerHTML = `<div class="sheet">
        <div class="sheethead"><h2>${c.title}</h2><button type="button" class="btn small" id="mclose">Done</button></div>
        <form id="mform" class="mform" autocomplete="off">
          ${photo ? `<label for="mphoto">Photo</label><input type="file" id="mphoto" accept="image/*"><div id="mprev" class="mprev">${pending ? `<img src="${pending}" alt="">` : ""}</div>` : ""}
          <label for="mq">Question</label><input type="text" id="mq" maxlength="140" value="${photo ? "Who is this?" : ""}" placeholder="${photo ? "Who is this?" : "e.g. Who burnt the turkey in 2019?"}">
          <label for="ma0">Right answer</label><input type="text" id="ma0" maxlength="60">
          <label>Wrong answers (at least one)</label><input type="text" id="ma1" maxlength="60" placeholder="Wrong answer 1"><input type="text" id="ma2" maxlength="60" placeholder="Wrong answer 2 (optional)"><input type="text" id="ma3" maxlength="60" placeholder="Wrong answer 3 (optional)">
          <p class="err" role="alert">${esc(msg)}</p>
          <button type="submit" class="btn gold">Add question</button>
        </form>
        <h3>${list.length ? `${list.length} question${list.length > 1 ? "s" : ""} so far` : "Nothing added yet, so this round will be skipped."}</h3>
        <ol class="mlist">${list.map((q, i) => `<li>${q.img ? `<img src="${q.img}" alt="">` : ""}<span><b>${esc(q.q)}</b><br>${esc(q.a[0])} <small>(not ${q.a.slice(1).map(esc).join(", ")})</small></span><button type="button" class="btn ghost small" data-del="${i}">Remove</button></li>`).join("")}</ol>
      </div>`;
      $("#mclose", box).onclick = () => { box.remove(); loadCustom(); render(); };
      const fi = $("#mphoto", box);
      if (fi) fi.onchange = async () => { const f = fi.files[0]; if (!f) return; try { pending = await shrinkPhoto(f); $("#mprev", box).innerHTML = `<img src="${pending}" alt="">`; } catch (e) { draw(e.message); } };
      box.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { const l = store.get(c.key, []); l.splice(+b.dataset.del, 1); store.set(c.key, l); draw(); });
      $("#mform", box).onsubmit = ev => {
        ev.preventDefault();
        const v = id => $("#" + id, box).value.trim();
        const q = v("mq") || (photo ? "Who is this?" : ""), right = v("ma0"), wrong = ["ma1", "ma2", "ma3"].map(v).filter(Boolean);
        if (photo && !pending) return draw("Choose a photo first.");
        if (!q) return draw("Type a question.");
        if (!right || !wrong.length) return draw("Add the right answer and at least one wrong answer.");
        const a = [right, ...wrong.filter(w => w.toLowerCase() !== right.toLowerCase())].slice(0, 4);
        if (a.length < 2) return draw("The wrong answer needs to be different from the right one.");
        const l = store.get(c.key, []), entry = { q, a, c: 0, d: 1 }; if (photo) entry.img = pending;
        l.push(entry);
        try { localStorage.setItem(c.key, JSON.stringify(l)); } catch { return draw("This device is out of space for photos. Remove one and try again."); }
        if (!g.rounds.includes(kind)) g.rounds.push(kind);
        pending = null; save(); draw();
      };
    };
    draw();
  }
  function rIntro() {
    const it = item(g.idx), n = g.rounds.indexOf(it.r.id) + 1;
    app.innerHTML = `<div class="stage">${topbar()}<div class="intro"><div class="kicker">Round ${n} of ${g.rounds.length}</div><h2>${esc(it.r.title)}</h2><p>${esc(it.r.blurb)} ${g.deck.filter(d => d.ri === g.deck[g.idx].ri).length} questions.</p>${g.line ? `<div class="fbline">${FB.svg("live")}<div class="bubble">${esc(g.line)}</div></div>` : ""}<button class="btn gold" id="go">Start round</button></div></div>`;
    $("#go").onclick = next; $("#go").focus();
  }
  function answersHtml(it, counts) {
    if (it.buzz) return counts ? `<div class="numbox right">The answer: <b>${esc(it.q.answer)}</b></div>` : "";
    if (it.num) {
      if (!counts) return `<div class="numbox">Type your best guess on your phone. Closest wins!</div>`;
      const list = Object.entries(g.answers).map(([pid, a]) => ({ name: g.players[pid]?.name || "?", a })).sort((x, y) => x.a.place - y.a.place || x.a.ms - y.a.ms);
      return `<div class="numbox right">The answer is <b>${esc(it.q.n)}</b></div><div class="guesses">${list.slice(0, 10).map(x => `<span class="${x.a.place === 1 ? "win" : ""}">${esc(x.name)}: <b>${esc(x.a.value)}</b>${x.a.pts ? ` <i>+${x.a.pts}</i>` : ""}</span>`).join("")}</div>`;
    }
    const tot = counts ? Math.max(1, counts.reduce((a, b) => a + b, 0)) : 1;
    return `<div class="answers">${it.answers.map((a, i) => `<div class="ans a${i} ${counts && i === it.correct ? "right" : ""}"><span class="sh">${SHAPES[i]}</span><span>${esc(a)}</span>${counts ? `<span class="cnt">${counts[i]}</span><span class="bar" style="width:${counts[i] / tot * 100}%"></span>` : ""}</div>`).join("")}</div>`;
  }
  function rQuestion() {
    const it = item(g.idx);
    app.innerHTML = `<div class="stage">${topbar(`${modBadges()}<span class="pill">Question ${g.idx + 1} of ${g.deck.length}</span>`)}
      <div class="qstage">
        <div class="qhead"><h2 class="qtext">${esc(it.q.q)}</h2><div class="ring" ${it.buzz && g.buzz.by ? "hidden" : ""}><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="10"/><circle id="rc" cx="50" cy="50" r="44" fill="none" stroke="#f6c445" stroke-width="10" stroke-linecap="round" stroke-dasharray="276.5"/></svg><div class="n" id="rn"></div></div></div>
        <div class="qmedia">${it.buzz ? buzzHtml() : media(it.q)}</div>
        <div>${answersHtml(it)}</div>
      </div>
      <div class="status"><span id="ansd"></span><span class="row">${it.q.type === "music" ? `<button class="btn small" id="replay">Play the tune again</button>` : ""}${it.buzz && g.buzz.by ? `<button class="btn small ghost" id="peek">${g.buzz.revealed ? "Hide answer" : "Show answer"}</button><button class="btn small wrongb" id="nope">Wrong</button><button class="btn gold" id="yes">Right!</button>` : `<button class="btn small ghost" id="skip">Reveal answer now</button>`}</span></div></div>`;
    if ($("#skip")) $("#skip").onclick = reveal;
    if ($("#replay")) $("#replay").onclick = () => Sound.tune(TUNES[it.q.tune]);
    if ($("#peek")) { $("#peek").onclick = () => { g.buzz.revealed = !g.buzz.revealed; render(); }; $("#yes").onclick = () => judge(true); $("#nope").onclick = () => judge(false); }
    if (it.buzz && g.buzz.by) { renderStatus(); return; }
    renderStatus();
    const lim = limitFor(it.q);
    const loop = () => {
      const left = Math.max(0, lim - (Date.now() - g.qStart)), s = Math.ceil(left / 1000);
      const rc = $("#rc"), rn = $("#rn"); if (!rc) return;
      rc.style.strokeDashoffset = 276.5 * (1 - left / lim); rn.textContent = s;
      if (s !== lastTick && s <= 5 && s > 0) { Sound.play(s <= 3 ? "tock" : "tick"); }
      lastTick = s;
      if (left > 0) timerRAF = requestAnimationFrame(loop);
    };
    loop();
  }
  function modBadges() { const c = g.cur || {}; return (c.double ? `<span class="pill hot">Double points</span>` : "") + (c.quick ? `<span class="pill hot">Quick-fire</span>` : "") + (c.frozen && g.players[c.frozen] ? `<span class="pill ice">${esc(g.players[c.frozen].name)} is frozen</span>` : "") + (c.wager && Object.keys(c.wager).length ? `<span class="pill hot">${Object.keys(c.wager).length} gambling</span>` : ""); }
  function rEvent() {
    const e = g.event; if (!e) return;
    const ps = ranked();
    app.innerHTML = `<div class="stage">${topbar()}
      <div class="event">
        <div class="fbbig">${FB.svg("live")}</div>
        <div class="bubble big"><div class="etitle">${esc(e.title)}</div><p>${esc(e.text)}</p>
          ${e.type === "challenge" ? `<div class="challenge">${esc(e.challenge)}</div><div class="muted-text">Tap the winner (or winners) to give them 250 points:</div><div class="chips">${ps.map(p => `<button type="button" class="chip pick ${e.winners.includes(p.pid) ? "on" : ""}" data-win="${esc(p.pid)}">${esc(p.name)}</button>`).join("")}</div>` : ""}
          ${e.type === "steal" ? `<div class="challenge">−${e.amt} ${esc(g.players[e.from]?.name)} &nbsp;→&nbsp; +${e.amt} ${esc(g.players[e.to]?.name)}</div>` : ""}
          ${["sabotage", "taprace", "gamble"].includes(e.type) ? `<div id="live" class="live"></div>` : ""}
        </div>
      </div>
      <div class="controls"><button class="btn ghost small" id="again">Hear him again</button><button class="btn gold" id="go">${(e.type === "sabotage" || e.type === "gamble") && !e.resolved ? (e.type === "sabotage" ? "Count the votes" : "Lock in the bets") : "Carry on"}</button></div></div>`;
    app.querySelectorAll("[data-win]").forEach(b => b.onclick = () => { const id = b.dataset.win, w = e.winners; const i = w.indexOf(id); if (i >= 0) w.splice(i, 1); else w.push(id); b.classList.toggle("on", i < 0); save(); });
    $("#again").onclick = () => FB.say(e.text);
    $("#go").onclick = next;
    clearInterval(liveTimer);
    if ($("#live")) { live(); liveTimer = setInterval(live, 250); }
  }
  function live() {
    const el = $("#live"), e = g.event; if (!el || !e) return;
    const on = online();
    if (e.type === "sabotage") {
      const tally = {}; Object.values(e.votes).forEach(t => tally[t] = (tally[t] || 0) + 1);
      el.innerHTML = e.resolved ? (e.target ? `<div class="challenge">${esc(g.players[e.target]?.name)} is frozen for the next question!</div>` : "")
        : `<div class="muted-text">Vote on your phones! ${Object.keys(e.votes).length} of ${on.length} voted.</div><div class="bars">${ranked().filter(p => tally[p.pid]).sort((a, b) => tally[b.pid] - tally[a.pid]).slice(0, 6).map(p => `<div class="lb"><span>${esc(p.name)}</span><i style="width:${tally[p.pid] / Math.max(1, on.length) * 100}%"></i><b>${tally[p.pid]}</b></div>`).join("")}</div>`;
      if (!e.resolved && on.length && Object.keys(e.votes).length >= on.length) resolveEvent();
    } else if (e.type === "taprace") {
      const now = Date.now(), toGo = e.start - now, left = e.start + e.dur - now;
      if (!e.done && left <= -600) { finishTapRace(); return; }
      const max = Math.max(10, ...Object.values(e.taps));
      const head = e.done ? `<div class="challenge">Results are in!</div>` : toGo > 0 ? `<div class="countdown">${toGo > 3000 ? "Get your phones ready!" : Math.ceil(toGo / 1000)}</div>` : `<div class="countdown go">TAP! ${Math.ceil(left / 1000)}</div>`;
      el.innerHTML = head + `<div class="bars">${on.slice().sort((a, b) => (e.taps[b.pid] || 0) - (e.taps[a.pid] || 0)).slice(0, 8).map(p => `<div class="lb"><span>${esc(p.name)}</span><i style="width:${(e.taps[p.pid] || 0) / max * 100}%"></i><b>${e.taps[p.pid] || 0}${e.prizes && e.prizes[p.pid] ? ` (+${e.prizes[p.pid]})` : ""}</b></div>`).join("")}</div>`;
    } else if (e.type === "gamble") {
      const w = Object.entries(e.wagers);
      el.innerHTML = `<div class="muted-text">${e.resolved ? "Bets are locked in:" : `Choose your bet on your phone! ${w.length} of ${on.filter(p => p.score > 0).length} have chosen.`}</div><div class="who">${w.map(([pid, pct]) => `<span>${esc(g.players[pid]?.name)}<b>${pct ? (pct === 100 ? "all in!" : pct + "%") : "no bet"}</b></span>`).join("")}</div>`;
      const can = on.filter(p => p.score > 0).length;
      if (!e.resolved && can && w.length >= can) resolveEvent();
    }
  }
  function renderStatus() { const el = $("#ansd"); if (!el) return; const it = item(g.idx); el.textContent = it.buzz ? (g.buzz.by ? (g.buzz.locked.length ? `${g.buzz.locked.length} locked out` : "") : g.buzz.locked.length ? `Buzzers open again! ${g.buzz.locked.length} locked out` : "Buzzers open!") : `${Object.keys(g.answers).length} of ${online().length} answered`; }
  function buzzHtml() {
    const b = g.buzz, it = item(g.idx);
    if (!b.by) return `<div class="buzzwait">Buzz on your phone if you know it!${b.locked.length ? `<small>Locked out: ${b.locked.map(id => esc(g.players[id]?.name)).join(", ")}</small>` : ""}</div>`;
    return `<div class="buzzed"><div class="who1">${esc(g.players[b.by]?.name)}</div><div>buzzed first! Answer out loud…</div>${b.revealed ? `<div class="numbox">${esc(it.q.answer)}</div>` : ""}</div>`;
  }
  function rForfeit() {
    const f = g.forfeit || [];
    app.innerHTML = `<div class="stage">${topbar()}
      <div class="intro" style="justify-content:flex-start"><h2 style="font-size:clamp(40px,6vw,72px)">Forfeit time!</h2>
      ${g.line ? `<div class="fbline small">${FB.svg("live mini")}<div class="bubble">${esc(g.line)}</div></div>` : ""}
      <div class="awards">${f.map((x, i) => `<div class="award" style="animation-delay:${.3 + i * .25}s"><div class="an">${x.kid ? "🧃" : "🍺"} ${esc(x.name)}</div><div class="at">${x.sips ? `${x.sips} sip${x.sips > 1 ? "s" : ""}${x.kid ? " of soft drink" : ""}` : ""}${x.give ? `${x.sips ? " · " : ""}gives out ${x.give} sips` : ""}</div><div class="ad">${x.why.map(esc).join(" · ")}</div></div>`).join("") || `<p class="lead">Everyone's safe this time!</p>`}</div>
      <p class="muted-text">Sips only. 🧃 means soft drinks. Water always counts, and anyone can pass.</p></div>
      <div class="controls"><button class="btn gold" id="go">${g.afterForfeit === "end" ? "On to the awards" : "Next round"}</button></div></div>`;
    $("#go").onclick = next; $("#go").focus();
  }
  function rStandings() {
    const st = g.stand || { rows: [], title: "", num: 0, of: 0 }, rows = st.rows;
    app.innerHTML = `<div class="stage">${topbar(`<span class="pill">Round ${st.num} of ${st.of} done</span>`)}
      <div class="standhead"><h2>Standings after round ${st.num}</h2><div class="muted-text">${esc(st.title)}</div></div>
      <div class="standtop">${g.line ? `<div class="fbline small">${FB.svg("live mini")}<div class="bubble">${esc(g.line)}</div></div>` : ""}
      ${g.teams ? `<div class="panel standteams">${teamHtml()}</div>` : ""}</div>
      <ol class="standings ${rows.length > 10 ? "two" : ""}">${rows.map((x, i) => `<li class="${x.pos === 1 ? "lead1" : ""}" style="animation-delay:${Math.min(i, 20) * 70}ms"><span class="pos">${x.pos}</span><span class="nm">${esc(x.name)}${x.star ? ` <small class="star">Round star</small>` : ""}${g.teams ? ` <small class="tt t${x.team}">${TEAMS[x.team]}</small>` : ""}</span><span class="gain">${x.gain > 0 ? "+" + x.gain : x.gain < 0 ? x.gain : "–"}</span><span class="mv ${x.mv < 0 ? "down" : ""}">${x.mv > 0 ? "▲" + x.mv : x.mv < 0 ? "▼" + -x.mv : ""}</span><span class="sc">${x.score}</span></li>`).join("")}</ol>
      <div class="muted-text standkey">Middle number: points scored this round. Arrows: places moved since the last round.</div>
      <div class="controls"><button class="btn gold" id="go">${g.drinks ? "Forfeit time" : "Next round"}</button></div></div>`;
    $("#go").onclick = next; $("#go").focus();
  }
  function rAwards() {
    const a = g.awards || [];
    app.innerHTML = `<div class="stage">${topbar()}
      <div class="intro" style="justify-content:flex-start"><h2 style="font-size:clamp(40px,6vw,72px)">Frostbite's awards</h2>
      ${g.line ? `<div class="fbline small">${FB.svg("live mini")}<div class="bubble">${esc(g.line)}</div></div>` : ""}
      <div class="awards">${a.map((x, i) => `<div class="award" style="animation-delay:${.4 + i * .5}s"><div class="at">${esc(x.title)}</div><div class="an">${esc(x.name)}</div><div class="ad">${esc(x.detail)}</div></div>`).join("")}</div></div>
      <div class="controls"><button class="btn gold" id="go">Reveal the winner</button></div></div>`;
    $("#go").onclick = next; $("#go").focus();
  }
  function rReveal() {
    const it = item(g.idx), counts = [0, 0, 0, 0];
    Object.values(g.answers).forEach(a => { if (a.choice != null) counts[a.choice]++; });
    const right = players().filter(p => g.answers[p.pid]?.ok).sort((a, b) => g.answers[a.pid].ms - g.answers[b.pid].ms);
    const last = g.idx + 1 >= g.deck.length;
    app.innerHTML = `<div class="stage">${topbar(`<span class="pill">Question ${g.idx + 1} of ${g.deck.length}</span>`)}
      <div class="qhead"><h2 class="qtext" style="font-size:clamp(20px,2.6vw,32px)">${esc(it.q.q)}</h2>${it.q.img ? `<img class="photo small" src="${it.q.img}" alt="">` : it.q.emoji ? `<div class="emoji" style="font-size:56px">${esc(it.q.emoji)}</div>` : it.q.flag ? `<div class="flag" style="height:80px">${FLAGS[it.q.flag]}</div>` : ""}</div>
      <div class="reveal">${answersHtml(it, counts)}</div>
      <div class="revealgrid">
        <div class="panel">
          ${it.q.fact ? `<div class="fact">${esc(it.q.fact)}</div>` : ""}
          <h3>${it.buzz ? (right.length ? "Buzzed in and got it" : "Nobody got it!") : it.num ? (right.length ? "Closest guess" : "No guesses!") : right.length ? `Got it right (${right.length})` : "Nobody got that one!"}</h3>
          <div class="who">${right.map(p => `<span>${esc(p.name)}<b>${g.answers[p.pid].frozen ? "frozen!" : "+" + g.answers[p.pid].pts}</b></span>`).join("")}</div>
          ${Object.keys(g.wagerRes || {}).length ? `<h3>Frostbite's gamble</h3><div class="who">${Object.entries(g.wagerRes).map(([pid, d]) => `<span class="${d < 0 ? "lost" : ""}">${esc(g.players[pid]?.name)}<b>${d >= 0 ? "+" : ""}${d}</b></span>`).join("")}</div>` : ""}
          ${g.frosty ? `<div class="quip">${FB.svg("mini")}<div class="bubble">${esc(quip(right))}</div></div>` : ""}
        </div>
        <div class="panel"><h3>Leaderboard</h3>${g.teams ? teamHtml() : ""}${boardHtml(8)}</div>
      </div>
      <div class="controls"><button class="btn gold" id="go">${last ? "Reveal the winner" : g.deck[g.idx + 1].ri !== g.deck[g.idx].ri ? "Round standings" : "Next question"}</button></div></div>`;
    $("#go").onclick = next; $("#go").focus();
  }
  function quip(right) {
    if (g.quipFor !== g.idx) {
      const n = players().length;
      g.quip = !right.length ? FB.pick(FB.QUIPS.none) : right.length === n && n > 1 ? FB.pick(FB.QUIPS.all) : FB.fill(FB.pick(FB.QUIPS.some), { fast: right[0].name, n: right.length });
      g.quipFor = g.idx;
    }
    return g.quip;
  }
  function teamHtml() {
    const ts = teamScores(), max = Math.max(1, ...ts.map(t => t.avg));
    return `<div class="teams">${ts.map((t, i) => `<div class="team t${i}"><span>Team ${t.name}</span><span class="tbar2"><i style="width:${t.avg / max * 100}%"></i></span><b>${t.avg}</b></div>`).join("")}<div class="muted-text">Team score is the average of its players.</div></div>`;
  }
  function boardHtml(max) {
    const rk = ranked();
    return `<ol class="board">${rk.slice(0, max).map((p, i) => { const prev = g.prevRanks[p.pid], mv = prev ? prev - (i + 1) : 0; return `<li style="animation-delay:${i * 60}ms"><span class="pos">${i + 1}</span><span class="nm">${esc(p.name)}${p.streak >= 3 ? " 🔥" : ""}${g.teams ? ` <small class="tt t${p.team}">${TEAMS[p.team]}</small>` : ""}</span><span class="mv ${mv < 0 ? "down" : ""}">${mv > 0 ? "▲" + mv : mv < 0 ? "▼" + -mv : ""}</span><span class="sc">${p.score}</span></li>`; }).join("")}</ol>${rk.length > max ? `<div class="muted-text">and ${rk.length - max} more</div>` : ""}`;
  }
  let prizeClosed = false;
  function rFinal() {
    const rk = ranked(), [a, b, c] = rk;
    const prize = store.get("xq-prize", ""), winners = a ? rk.filter(p => p.score === a.score).map(p => p.name).join(" and ") : "";
    const pod = (p, k) => p ? `<div class="pod p${k}"><div class="nm">${esc(p.name)}</div><div class="sc">${p.score} pts</div><div class="blk">${k}</div></div>` : `<div class="pod p${k}"></div>`;
    app.innerHTML = `<div class="stage ${Date.now() - (g.finalAt || 0) > 5000 ? "noanim" : ""}">${topbar()}
      <p class="winner">${a ? `${esc(a.name)} wins!` : "Merry Christmas!"}</p>
      ${g.teams ? (() => { const ts = teamScores(); return `<p class="teamwin">${ts[0].avg === ts[1].avg ? "The teams are tied!" : `Team ${ts[0].avg > ts[1].avg ? TEAMS[0] : TEAMS[1]} wins the team prize!`} <span>${TEAMS[0]} ${ts[0].avg} · ${TEAMS[1]} ${ts[1].avg}</span></p>`; })() : ""}
      <div class="podium">${pod(b, 2)}${pod(a, 1)}${pod(c, 3)}</div>
      ${rk.length > 3 ? `<div class="panel rest"><h3>Everyone else</h3><ol class="board" start="4">${rk.slice(3).map((p, i) => `<li><span class="pos">${i + 4}</span><span class="nm">${esc(p.name)}</span><span></span><span class="sc">${p.score}</span></li>`).join("")}</ol></div>` : ""}
      ${g.line ? `<div class="fbline small">${FB.svg("live mini")}<div class="bubble">${esc(g.line)}</div></div>` : ""}
      ${prize && a ? (g.prizeShown && !prizeClosed ? `<div class="prizeover" role="dialog" aria-label="Hidden prize"><div class="prizebox"><div class="pt">🎁 ${esc(winners)}, your prize is hidden…</div><div class="pp">${esc(prize)}</div><div class="muted-text">Go and find it!</div><button class="btn small ghostd" id="prizex">Back to the scores</button></div></div>` : "") : ""}
      <div class="controls">${prize && a ? `<button class="btn gold" id="prize">🎁 ${g.prizeShown ? "Show the prize again" : "Reveal the hidden prize"}</button>` : ""}<button class="btn ghost small" id="new">New game, new code</button><button class="btn gold" id="again">Play again with the same players</button></div></div>`;
    $("#again").onclick = backToLobby;
    if ($("#prizex")) $("#prizex").onclick = () => { prizeClosed = true; render(); };
    if ($("#prize")) $("#prize").onclick = () => { prizeClosed = false; g.prizeShown = true; Sound.play("fanfare"); confetti(200); commit(); if (g.frosty) FB.say(`Fine. ${winners}, your prize is hidden ${prize}. Now go away.`); };
    $("#new").onclick = () => { for (const c of conns.values()) send(c, { t: "msg", text: "The host started a new game with a new code." }); store.del("xq-host"); try { peer.destroy(); } catch {} conns.clear(); peer = null; start(true); };
  }

  addEventListener("keydown", e => {
    if (mode !== "host" || !g || e.target.matches("input")) return;
    if ((e.key === " " || e.key === "ArrowRight") && ["intro", "reveal", "event", "awards", "forfeit", "standings"].includes(g.phase)) { e.preventDefault(); next(); }
  });
  addEventListener("beforeunload", save);

  return { start, get state() { return g; } };
})();

/* =====================================================================
   PLAYER
   ===================================================================== */
const Player = (() => {
  const FB = window.Frostbite;
  let relay = null, pingT = 0, relayJoinT = 0;
  const tx = m => { try { if (relay) relay.send(m); else if (conn && conn.open) conn.send(m); } catch {} };
  function useRelay(nogame) {
    if (relay || stopped) return;
    showBanner(joined ? "Switching to the backup connection…" : "");
    try { if (conn) conn.close(); } catch {} try { peer && peer.destroy(); } catch {} peer = null; conn = null; clearTimeout(retryTimer);
    const fail = () => { if (joined || stopped) return; stop(); home(nogame ? `No game found with code ${code}. Check the code on the host's screen.` : "Couldn't connect to that game. Make sure the host screen is open and on show, then try again."); };
    relay = Relay.player(code, pid, onData, () => {
      showBanner(""); tx({ t: "join", pid, name, kid: !!store.get("xq-kid", false) });
      clearInterval(pingT); pingT = setInterval(() => tx({ t: "ping" }), 5000);
      relayJoinT = setTimeout(fail, 9000);
    }, fail);
  }
  let peer = null, conn = null, code = "", name = "", pid = "", s = null, retry = 0, retryTimer = 0, rafId = 0, deadline = 0, joined = false, lastKey = "", stopped = false;

  function start(c, n) {
    mode = "player"; document.body.className = "player"; stopped = false;
    code = c; name = n; pid = store.get("xq-pid", "") || rid(12); store.set("xq-pid", pid);
    waiting("Finding the game", "dots");
    open();
  }
  function open() {
    if (relay) return;
    if (params.get("nortc") === "1") return useRelay();
    if (peer && !peer.destroyed) { dial(); return; }
    peer = new Peer(undefined, peerOpts());
    peer.on("open", dial);
    peer.on("disconnected", () => { if (!stopped) setTimeout(() => { try { if (!peer.destroyed) peer.reconnect(); } catch {} }, 1000); });
    peer.on("error", e => {
      if (stopped) return;
      if (e.type === "peer-unavailable") {
        if (!joined) return useRelay(true);
        return again();
      }
      if (["network", "server-error", "socket-error", "socket-closed", "disconnected"].includes(e.type)) { if (!joined) return useRelay(); showBanner("Connection lost. Reconnecting…"); return again(true); }
      console.warn("peer error", e.type);
    });
  }
  function dial() {
    if (stopped) return;
    try { if (conn) conn.close(); } catch {}
    conn = peer.connect(PREFIX + code, { reliable: true });
    const thisConn = conn;
    const t = setTimeout(() => { if (!thisConn.open && conn === thisConn) { if (!joined) useRelay(); else again(); } }, 7000);
    conn.on("open", () => { clearTimeout(t); retry = 0; showBanner(""); conn.send({ t: "join", pid, name, kid: !!store.get("xq-kid", false) }); });
    conn.on("data", onData);
    conn.on("close", () => { if (conn === thisConn && !stopped) { showBanner("Connection lost. Reconnecting…"); again(); } });
    conn.on("error", () => {});
  }
  function again(full) {
    clearTimeout(retryTimer);
    if (stopped) return;
    retry++;
    if (retry > 2) return useRelay();
    retryTimer = setTimeout(() => { if (full) { try { peer.destroy(); } catch {} peer = null; } open(); }, Math.min(1000 * retry, 5000));
  }
  function stop() { stopped = true; clearTimeout(retryTimer); clearInterval(pingT); clearTimeout(relayJoinT); try { relay && relay.end(); } catch {} relay = null; try { conn && conn.close(); } catch {} try { peer && peer.destroy(); } catch {} peer = null; conn = null; showBanner(""); }

  function onData(m) {
    if (!m || typeof m !== "object") return;
    if (m.t === "state") { joined = true; clearTimeout(relayJoinT); const prev = s; s = m; name = m.name; if (m.q && m.phase === "question") deadline = performance.now() + m.remaining; render(prev); }
    else if (m.t === "locked" && s && s.q && m.n === s.q.n) { s.my = { choice: m.choice, value: m.value }; render(s); }
    else if (m.t === "kicked") { stop(); home("The host removed you from the game."); }
    else if (m.t === "msg") { stop(); home(m.text); }
  }

  function bar() { return `<div class="ptop"><span class="me">${esc(s ? s.name : name)}${s && s.team ? ` · ${esc(s.team)}` : ""}</span>${s ? `<span class="pts">${s.score} pts</span>` : ""}</div>`; }
  function waiting(text, cls = "") { app.innerHTML = `${bar()}<section class="screen"><h1 class="big ${cls}">${esc(text)}</h1></section>`; }
  function reacts() { return `<div class="reacts" aria-label="Send a reaction to the big screen">${REACTS.map((r, i) => `<button type="button" data-r="${i}" aria-label="React ${r}">${r}</button>`).join("")}</div>`; }
  let lastReact = 0;
  function bindReacts() { app.querySelectorAll("[data-r]").forEach(b => b.addEventListener("click", () => { const now = Date.now(); if (now - lastReact < 650) return; lastReact = now; b.classList.remove("sent"); void b.offsetWidth; b.classList.add("sent"); try { tx({ t: "react", e: +b.dataset.r }); } catch {} })); }

  let taps = 0, tapSendT = 0, tapRaf = 0, tapKey = "";
  function render(prev) {
    cancelAnimationFrame(rafId);
    const key = [s.phase, s.q?.n, s.my?.choice, s.my?.value, s.score, s.team, JSON.stringify(s.event || null), JSON.stringify(s.buzz || null), (s.awards || []).join(), JSON.stringify(s.forfeit || null), JSON.stringify(s.stand || null), s.prize, s.rank].join("|");
    if (key === lastKey && s.phase !== "lobby") return;
    const phaseChanged = !prev || prev.phase !== s.phase || prev.q?.n !== s.q?.n;
    lastKey = key;
    // the tap race keeps its own screen so taps aren't lost when updates arrive
    if (s.phase === "event" && s.event && s.event.type === "taprace" && !s.event.done) { tapRace(phaseChanged); return; }
    cancelAnimationFrame(tapRaf); tapKey = "";
    if (s.phase === "lobby") {
      app.innerHTML = `${bar()}<section class="screen"><div class="huge-emoji" aria-hidden="true">🎄</div><h1 class="big">You're in, ${esc(s.name)}!</h1>${s.team ? `<p class="lead">You're on <b>Team ${esc(s.team)}</b></p>` : ""}<p class="lead">Look at the big screen. The quiz will start soon.</p><p class="muted-text">${s.of} player${s.of === 1 ? "" : "s"} in the game. Tap an emoji to react on the big screen.</p>${reacts()}</section>`;
      if (phaseChanged) Sound.play("pop");
      bindReacts();
    } else if (s.phase === "intro") {
      app.innerHTML = `${bar()}<section class="screen"><p class="lead"><b>Round ${s.round.num} of ${s.round.of}</b></p><h1 class="big">${esc(s.round.title)}</h1><p class="lead">${esc(s.round.blurb)}</p><p class="muted-text">Get ready…</p>${reacts()}</section>`;
      bindReacts();
    } else if (s.phase === "event") {
      const e = s.event || {};
      let body = "";
      if (e.type === "sabotage") {
        body = e.resolved ? `<p class="lead">${e.targetName ? (e.you === "frozen" ? "The room froze <b>you</b>! No points on the next question." : `<b>${esc(e.targetName)}</b> has been frozen!`) : "Nobody was frozen."}</p>`
          : `<p class="lead">Vote for someone to freeze. They'll score nothing on the next question!</p><div class="votes">${(e.cands || []).map(c => `<button type="button" class="vote ${e.myVote === c.pid ? "on" : ""}" data-v="${esc(c.pid)}">${esc(c.name)}</button>`).join("")}</div>${e.myVote ? `<p class="muted-text">Vote cast. You can change it until the host counts.</p>` : ""}`;
      } else if (e.type === "taprace") {
        body = `<p class="lead">${e.prize ? `You won <b>${e.prize}</b> points! You tapped ${taps} times.` : `You tapped ${taps} times.`}</p>`;
      } else if (e.type === "gamble") {
        const opts = [[0, "No bet"], [25, "25%"], [50, "50%"], [100, "All in!"]];
        body = !s.score ? `<p class="lead">You've got no points to bet yet, so sit back and watch the others sweat!</p>` : e.resolved ? `<p class="lead">${e.myWager ? `You bet ${e.myWager === 100 ? "everything" : e.myWager + "%"}. Get the next one right to win it, or lose it!` : "You didn't bet this time."}</p>`
          : `<p class="lead">Bet some of your ${s.score} points on the next question. Right answer: win the bet. Wrong: lose it.</p><div class="votes">${opts.map(([p, t]) => `<button type="button" class="vote ${e.myWager === p ? "on" : ""}" data-w="${p}">${t}<small>${p ? Math.round(s.score * p / 100) + " pts" : "play it safe"}</small></button>`).join("")}</div>`;
      } else {
        const msg = e.you === "robbed" ? `Frostbite stole ${e.amt} of your points!` : e.you === "gifted" ? `Frostbite gave you ${e.amt} points!` : e.you === "frozen" ? "You're frozen! The next question scores nothing for you." :
          e.type === "double" ? "The next question is worth double points!" : e.type === "quick" ? "The next question: only 7 seconds!" : e.type === "steal" ? `${e.amt} points just changed hands…` : e.type === "freeze" ? "Someone's been frozen…" : "Look at the big screen!";
        body = `<p class="lead">${esc(msg)}</p>${e.challenge ? `<div class="card" style="text-align:center;font-weight:800;font-size:20px">${esc(e.challenge)}</div>` : ""}`;
      }
      app.innerHTML = `${bar()}<section class="screen"><div class="pfb small">${FB.svg("")}</div><p class="lead"><b>Frostbite has interrupted the game!</b></p><h1 class="big">${esc(e.title || "")}</h1>${body}${["sabotage", "gamble"].includes(e.type) && !e.resolved ? "" : reacts()}</section>`;
      app.querySelectorAll("[data-v]").forEach(b => b.addEventListener("click", () => { Sound.play("tap"); app.querySelectorAll("[data-v]").forEach(x => x.classList.toggle("on", x === b)); try { tx({ t: "vote", target: b.dataset.v }); } catch {} }));
      app.querySelectorAll("[data-w]").forEach(b => b.addEventListener("click", () => { Sound.play("tap"); app.querySelectorAll("[data-w]").forEach(x => x.classList.toggle("on", x === b)); try { tx({ t: "wager", pct: +b.dataset.w }); } catch {} }));
      bindReacts();
      if (phaseChanged) { Sound.play(e.you === "robbed" || e.you === "frozen" ? "wrong" : "pop"); if (navigator.vibrate) try { navigator.vibrate([80, 40, 80]); } catch {} }
    } else if (s.phase === "forfeit") {
      const f = s.forfeit, drink = s.kid ? "soft drink" : "drink";
      app.innerHTML = `${bar()}<section class="screen"><div class="huge-emoji" aria-hidden="true">${s.kid ? "🧃" : "🍺"}</div><h1 class="big">Forfeit time!</h1>
        ${f && f.sips ? `<div class="result no"><div class="h">Take ${f.sips} sip${f.sips > 1 ? "s" : ""}</div><div>of your ${drink}</div><div>${f.why.map(esc).join(" · ")}</div></div>` : `<div class="result ok"><div class="h">You're safe!</div></div>`}
        ${f && f.give ? `<p class="lead"><b>Round winner!</b> Hand out ${f.give} sips to anyone you like.</p>` : ""}
        <p class="muted-text">Sips only. Water always counts, and you can always pass.</p>${reacts()}</section>`;
      bindReacts();
      if (phaseChanged) Sound.play(f && f.sips ? "wrong" : "right");
    } else if (s.phase === "standings") {
      const x = s.stand || {};
      app.innerHTML = `${bar()}<section class="screen"><div class="huge-emoji" aria-hidden="true">${s.rank === 1 ? "👑" : x.mv > 0 ? "📈" : "📋"}</div><h1 class="big">End of round ${x.num || ""}</h1>
        <div class="card" style="text-align:center"><div style="font-weight:800;font-size:28px">You're ${ord(s.rank)} of ${s.of}</div><div style="font-size:20px;margin-top:4px">${x.gain > 0 ? `+${x.gain} points this round` : "No points this round"}${x.mv > 0 ? `, up ${x.mv} place${x.mv > 1 ? "s" : ""}` : x.mv < 0 ? `, down ${-x.mv} place${x.mv < -1 ? "s" : ""}` : ""}</div>${x.star ? `<div style="margin-top:6px;font-weight:800">⭐ Round star!</div>` : ""}</div>
        <p class="lead">${s.rank === 1 ? "You're in the lead!" : `${esc(x.leader)} is in the lead.`} Look at the big screen for the full table.</p>${reacts()}</section>`;
      bindReacts();
      if (phaseChanged) Sound.play(s.rank === 1 || x.star ? "right" : "pop");
    } else if (s.phase === "awards") {
      const aw = s.awards || [];
      app.innerHTML = `${bar()}<section class="screen"><div class="huge-emoji" aria-hidden="true">🏅</div><h1 class="big">Awards time!</h1>${aw.length ? `<p class="lead">Frostbite has given you:</p>${aw.map(t => `<div class="card" style="text-align:center;font-weight:800;font-size:22px">${esc(t)}</div>`).join("")}` : `<p class="lead">Look at the big screen to see who won what.</p>`}${reacts()}</section>`;
      bindReacts();
      if (phaseChanged) Sound.play(aw.length ? "right" : "pop");
    } else if (s.phase === "question" && s.q.type === "buzz") {
      const b = s.buzz || {}, q = s.q, md = s.mod || {};
      const can = !b.by && b.you !== "locked";
      app.innerHTML = `${bar()}<section class="screen"><div class="pq">
        <div class="meta"><span>${esc(s.round.title)}</span><span>Question ${q.num} of ${q.of}</span></div>
        ${md.double || md.frozen ? `<div class="row">${md.double ? `<span class="tag hot">Double points</span>` : ""}${md.frozen ? `<span class="tag ice">You're frozen: no points this time</span>` : ""}</div>` : ""}
        <h1 class="text">${esc(q.text)}</h1>
        <button type="button" class="buzzer" id="buzz" ${can ? "" : "disabled"}>${b.you === "first" ? "You're first!" : b.you === "locked" ? "Locked out" : b.by ? esc(b.by) : "BUZZ!"}</button>
        <p class="lead">${b.you === "first" ? "Say your answer out loud!" : b.by ? `${esc(b.by)} buzzed first.` : b.you === "locked" ? "Wait for the next question." : "Know it? Buzz!"}</p>
      </div></section>`;
      $("#buzz").addEventListener("pointerdown", ev => { ev.preventDefault(); if ($("#buzz").disabled) return; $("#buzz").disabled = true; Sound.play("buzz"); if (navigator.vibrate) try { navigator.vibrate(120); } catch {} try { tx({ t: "buzz" }); } catch {} });
      if (phaseChanged) Sound.play("start");
      if (b.you === "first" && prev && prev.buzz && prev.buzz.you !== "first" && navigator.vibrate) try { navigator.vibrate([100, 50, 100]); } catch {}
    } else if (s.phase === "question") {
      const q = s.q, md = s.mod || {}, num = q.type === "num";
      const picked = s.my ? (num ? (s.my.value ?? null) : s.my.choice) : null, done = picked !== null && picked !== undefined && picked !== -1;
      app.innerHTML = `${bar()}<section class="screen"><div class="pq">
        <div class="meta"><span>${esc(s.round.title)}</span><span>Question ${q.num} of ${q.of}</span></div>
        ${md.double || md.quick || md.frozen || md.wager ? `<div class="row">${md.double ? `<span class="tag hot">Double points</span>` : ""}${md.quick ? `<span class="tag hot">Quick-fire</span>` : ""}${md.frozen ? `<span class="tag ice">You're frozen: no points this time</span>` : ""}${md.wager ? `<span class="tag hot">${md.wager} pts at stake</span>` : ""}</div>` : ""}
        <div class="tbar"><i id="tb"></i></div>
        <h1 class="text">${esc(q.text)}</h1>
        ${q.photo ? `<p class="lead">📷 Look at the photo on the big screen!</p>` : q.type === "music" ? `<p class="lead">🎵 Listen to the big screen!</p>` : media(q)}
        ${num ? `<form class="numform" id="numform"><input type="text" inputmode="numeric" pattern="[0-9]*" id="numin" maxlength="7" placeholder="Your guess" autocomplete="off" ${done ? `disabled value="${esc(picked)}"` : ""}><button class="btn gold" type="submit" ${done ? "disabled" : ""}>Lock it in</button></form>`
          : `<div class="pans ${q.type === "tf" ? "tf" : ""}">${q.answers.map((a, i) => `<button type="button" class="ans a${i} ${picked === i ? "picked" : ""}" data-i="${i}" ${done ? "disabled" : ""}><span class="sh">${SHAPES[i]}</span><span>${esc(a)}</span></button>`).join("")}</div>`}
        <p class="lead" id="pmsg" aria-live="polite">${done ? "Locked in! Fingers crossed…" : ""}</p>
      </div></section>`;
      app.querySelectorAll(".pans .ans").forEach(b => b.addEventListener("click", () => answer(+b.dataset.i)));
      const nf = $("#numform");
      if (nf) { nf.addEventListener("submit", ev => { ev.preventDefault(); const v = parseInt($("#numin").value.replace(/[^0-9-]/g, ""), 10); if (Number.isFinite(v)) answerNum(v); }); if (!done) setTimeout(() => { try { $("#numin")?.focus(); } catch {} }, 50); }
      const loop = () => { const tb = $("#tb"); if (!tb) return; const left = Math.max(0, deadline - performance.now()); tb.style.transform = `scaleX(${left / q.limit})`; if (left <= 0 && !done) { const m = $("#pmsg"); if (m) m.textContent = "Time's up!"; app.querySelectorAll(".pans .ans, #numform button, #numin").forEach(b => b.disabled = true); return; } if (left > 0) rafId = requestAnimationFrame(loop); };
      loop();
    } else if (s.phase === "reveal") {
      const my = s.my, num = s.q && s.q.type === "num";
      const cls = !my ? "none" : my.ok || (num && my.pts) ? "ok" : "no";
      const head = !my ? "Too slow!" : my.frozen && (my.ok || my.place <= 3) ? "Frozen! No points" : num ? (my.place === 1 ? "Closest guess!" : my.place <= 3 ? `${ord(my.place)} closest!` : "Not close enough!") : my.ok ? "Correct!" : "Not quite!";
      app.innerHTML = `${bar()}<section class="screen"><div class="result ${cls}">
        <div class="h">${head}</div>
        ${my && my.pts ? `<div class="p">+${my.pts}</div>` : ""}
        ${num ? `<div>${my ? `You said <b>${esc(my.value)}</b>. ` : ""}The answer was <b>${esc(s.correctText)}</b></div>` : my && my.ok ? (s.streak >= 2 ? `<div>${s.streak} in a row 🔥</div>` : "") : `<div>The answer was <b>${esc(s.correctText)}</b></div>`}
        ${s.wagerRes ? `<div>Gamble: <b>${s.wagerRes > 0 ? "+" : ""}${s.wagerRes}</b></div>` : ""}
      </div>
      <p class="lead">You're <b>${ord(s.rank)}</b> of ${s.of} with ${s.score} points.</p>${reacts()}</section>`;
      bindReacts();
      const good = my && (my.ok || (num && my.pts));
      if (phaseChanged) { if (good) { Sound.play("right"); confetti(50); } else Sound.play("wrong"); if (navigator.vibrate) try { navigator.vibrate(good ? 60 : [40, 60, 40]); } catch {} }
    } else if (s.phase === "final") {
      const top = s.top || [];
      app.innerHTML = `${bar()}<section class="screen"><div class="huge-emoji" aria-hidden="true">${s.rank === 1 ? "🏆" : s.rank <= 3 ? "🎁" : "🎄"}</div>
        <h1 class="big">${s.rank === 1 ? "You won!" : `You came ${ord(s.rank)}!`}</h1>
        <p class="lead">${s.score} points out of ${s.of} player${s.of === 1 ? "" : "s"}.</p>
        ${s.teamWin ? `<p class="lead">${s.teamWin === "draw" ? "The teams tied!" : s.teamWin === s.team ? `Your team, the ${esc(s.team)}, won!` : `Team ${esc(s.teamWin)} won the team prize.`}</p>` : ""}
        <div class="card" style="text-align:center">${top.map((t, i) => `<div style="font-weight:800;font-size:20px">${["🥇", "🥈", "🥉"][i]} ${esc(t.name)} <span style="opacity:.7">${t.score}</span></div>`).join("")}</div>
        ${s.prize ? `<div class="result ok"><div class="h">🎁 Your prize!</div><div>Look at the big screen to find out where it's hidden.</div></div>` : ""}
        <p class="muted-text">Merry Christmas!</p>${reacts()}</section>`;
      bindReacts();
      if (phaseChanged) { Sound.play(s.rank <= 3 ? "fanfare" : "right"); if (s.rank <= 3) { confetti(200); setTimeout(() => confetti(120), 900); } }
    }
  }
  function tapRace(phaseChanged) {
    const e = s.event, k = "tap" + s.q?.n + (s.round?.num) + e.dur;
    const startAt = performance.now() + e.startsIn;
    if (tapKey !== k) {
      tapKey = k; taps = 0;
      app.innerHTML = `${bar()}<section class="screen"><p class="lead"><b>Frostbite's snowball fight!</b></p><p class="lead">Tap the snowball as fast as you can. Top 3 win points!</p>
        <button type="button" class="snowball" id="snowball" aria-label="Tap the snowball"><span id="tapn">0</span></button><p class="big" id="tapmsg">Get ready…</p></section>`;
      const btn = $("#snowball");
      btn.addEventListener("pointerdown", ev => {
        ev.preventDefault();
        const now = performance.now(); if (now < startAt || now > startAt + e.dur) return;
        taps++; $("#tapn").textContent = taps; btn.classList.remove("hit"); void btn.offsetWidth; btn.classList.add("hit");
        if (taps % 3 === 0) Sound.play("tick");
        if (now - tapSendT > 300) { tapSendT = now; try { tx({ t: "taps", n: taps }); } catch {} }
      });
      if (phaseChanged) { Sound.play("pop"); if (navigator.vibrate) try { navigator.vibrate([80, 40, 80]); } catch {} }
    }
    cancelAnimationFrame(tapRaf);
    let sentFinal = false;
    const loop = () => {
      const m = $("#tapmsg"); if (!m) return;
      const now = performance.now(), toGo = startAt - now, left = startAt + e.dur - now;
      m.textContent = toGo > 3000 ? "Get ready…" : toGo > 0 ? String(Math.ceil(toGo / 1000)) : left > 0 ? `GO! ${Math.ceil(left / 1000)}` : "Time's up!";
      $("#snowball").disabled = left <= 0;
      if (left <= 0 && !sentFinal) { sentFinal = true; try { tx({ t: "taps", n: taps }); } catch {} }
      if (left > -2000) tapRaf = requestAnimationFrame(loop);
    };
    loop();
  }
  function answer(i) {
    if (!s || s.phase !== "question" || (s.my && s.my.choice >= 0)) return;
    if (deadline - performance.now() < -500) return;
    Sound.play("tap");
    s.my = { choice: i }; render(s);
    try { tx({ t: "ans", n: s.q.n, choice: i }); } catch {}
  }
  function answerNum(v) {
    if (!s || s.phase !== "question" || (s.my && s.my.value != null)) return;
    if (deadline - performance.now() < -500) return;
    Sound.play("tap");
    s.my = { value: v }; render(s);
    try { tx({ t: "ans", n: s.q.n, value: v }); } catch {}
  }
  addEventListener("visibilitychange", () => { if (document.visibilityState !== "visible" || mode !== "player" || stopped) return; if (relay) tx({ t: "ping" }); else if (!conn || !conn.open) { retry = 0; again(); } });
  return { start, get state() { return s; } };
})();

window.__xq = { Host, Player, Sound };
if (typeof Peer === "undefined") { app.innerHTML = `<section class="screen"><h1 class="logo">Christmas Quiz</h1><p class="lead">Couldn't load the game. Check your internet connection and reload the page.</p></section>`; }
else if (params.get("host") === "1") Host.start();
else home();
})();
