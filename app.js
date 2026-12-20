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
  }
  ["pointerdown", "touchend", "keydown"].forEach(e => addEventListener(e, unlock, { passive: true }));
  function tone(freq, start, dur, type = "sine", vol = .18) {
    if (muted || !ctx) return;
    const t = ctx.currentTime + start, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + .05);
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
  function setMuted(m) { muted = m; store.set("xq-muted", m); document.documentElement.classList.toggle("muted", m); $("#mute").setAttribute("aria-label", m ? "Unmute sounds" : "Mute sounds"); }
  $("#mute").addEventListener("click", () => { setMuted(!muted); if (!muted) { unlock(); fx.tap(); } else window.Frostbite && Frostbite.hush(); });
  return { play: n => { try { fx[n] && fx[n](); } catch {} } };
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
const media = q => q.emoji ? `<div class="emoji" aria-label="Emoji clue">${esc(q.emoji)}</div>` : q.flag && FLAGS[q.flag] ? `<div class="flag" role="img" aria-label="A flag">${FLAGS[q.flag]}</div>` : "";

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
    Player.start(c, n);
  });
  $("#hostbtn").addEventListener("click", () => Host.start());
  if (code && !store.get("xq-name", "")) $("#name").focus();
}

/* =====================================================================
   HOST
   ===================================================================== */
const Host = (() => {
  let peer = null, g = null, timerRAF = 0, qTimer = 0, lastTick = -1;
  const conns = new Map(); // pid -> DataConnection
  const seenChips = new Set();

  const save = () => { if (g) store.set("xq-host", { ...g, savedAt: Date.now() }); };
  const players = () => Object.values(g.players).filter(p => !p.gone);
  const online = () => players().filter(p => conns.has(p.pid));
  const ranked = () => players().slice().sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  const item = i => { const d = g.deck[i]; const r = ROUNDS[d.ri]; const q = r.questions[d.qi]; return { d, r, q, answers: d.perm.map(k => q.a[k]), correct: d.perm.indexOf(q.c) }; };
  const limitFor = q => g.cur && g.cur.quick ? 7000 : (g.secs + (q.d === 3 ? 5 : 0)) * 1000;
  const FB = window.Frostbite;
  const names = () => { const rk = ranked(); return { leader: rk[0]?.name || "", last: rk[rk.length - 1]?.name || "", random: rk.length ? FB.pick(rk).name : "" }; };
  function speak(text, delay = 0) { g.line = text; if (delay) setTimeout(() => FB.say(text), delay); else FB.say(text); }

  function newGame(code) {
    return { code, phase: "lobby", players: {}, rounds: ROUNDS.map(r => r.id), secs: 20, perRound: 7, frosty: true, deck: [], idx: -1, qStart: 0, answers: {}, prevRanks: {}, mod: {}, cur: {}, event: null, lastEvent: "", sinceEvent: 0, line: "" };
  }
  function makeDeck() {
    const deck = [], played = store.get("xq-played", {});
    const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    ROUNDS.forEach((r, ri) => {
      if (!g.rounds.includes(r.id)) return;
      // questions never played come first, then the ones played longest ago
      const idx = shuffle(r.questions.map((_, qi) => qi)).sort((a, b) => (played[qkey(r.questions[a])] || 0) - (played[qkey(r.questions[b])] || 0));
      idx.slice(0, Math.min(g.perRound, idx.length)).sort((a, b) => r.questions[a].d - r.questions[b].d)
        .forEach(qi => deck.push({ ri, qi, perm: shuffle([0, 1, 2, 3]) }));
    });
    return deck;
  }
  const qkey = q => (q.emoji || "") + q.q;
  function freshCount() { const played = store.get("xq-played", {}); return ROUNDS.filter(r => g.rounds.includes(r.id)).reduce((n, r) => n + r.questions.filter(q => !played[qkey(q)]).length, 0); }
  function markPlayed(q) { const p = store.get("xq-played", {}); p[qkey(q)] = Date.now(); store.set("xq-played", p); }

  function start(resume) {
    mode = "host"; document.body.className = "host";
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

  function connect(code, tries) {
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
      else if (m.t === "ans" && pid) onAnswer(pid, m);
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
      Sound.play("pop");
    } else if (p.gone) { p.gone = false; }
    const old = conns.get(pid); if (old && old !== conn) try { old.close(); } catch {}
    conns.set(pid, conn);
    save(); render(); sendState(pid);
    return pid;
  }
  function onAnswer(pid, m) {
    if (g.phase !== "question" || m.n !== g.idx || g.answers[pid]) return;
    const choice = m.choice | 0; if (choice < 0 || choice > 3) return;
    const it = item(g.idx), lim = limitFor(it.q), ms = Date.now() - g.qStart;
    if (ms > lim + 800) return;
    const ok = choice === it.correct;
    const frozen = g.cur.frozen === pid;
    const pts = ok && !frozen ? Math.round((500 + 500 * Math.max(0, 1 - ms / lim)) * (g.cur.double ? 2 : 1)) : 0;
    g.answers[pid] = { choice, ms, pts, ok, frozen };
    send(conns.get(pid), { t: "locked", n: g.idx, choice });
    renderStatus(); save(); maybeAllAnswered();
  }
  function maybeAllAnswered() {
    if (g.phase !== "question") return;
    const on = online();
    if (on.length && on.every(p => g.answers[p.pid])) { clearTimeout(qTimer); qTimer = setTimeout(reveal, 700); }
  }

  function send(conn, m) { try { if (conn && conn.open) conn.send(m); } catch {} }
  function sendState(pid) { const c = conns.get(pid); if (c) send(c, stateFor(pid)); }
  function broadcast() { for (const pid of conns.keys()) sendState(pid); }
  function stateFor(pid) {
    const p = g.players[pid], rk = ranked(), rank = rk.indexOf(p) + 1;
    const s = { t: "state", phase: g.phase, code: g.code, name: p.name, score: p.score, rank, of: rk.length };
    if (g.idx >= 0 && g.idx < g.deck.length && g.phase !== "lobby") {
      const it = item(g.idx), rNum = g.rounds.indexOf(it.r.id) + 1;
      s.round = { title: it.r.title, blurb: it.r.blurb, num: rNum, of: g.rounds.length };
      if (g.phase === "question" || g.phase === "reveal") {
        s.q = { n: g.idx, num: g.idx + 1, of: g.deck.length, text: it.q.q, emoji: it.q.emoji || "", flag: it.q.flag || "", answers: it.answers, limit: limitFor(it.q), remaining: Math.max(0, limitFor(it.q) - (Date.now() - g.qStart)) };
        const a = g.answers[pid]; if (a) s.my = { choice: a.choice };
        s.mod = { double: !!g.cur.double, quick: !!g.cur.quick, frozen: g.cur.frozen === pid };
      }
      if (g.phase === "event" && g.event) { const e = g.event; s.event = { type: e.type, title: e.title, challenge: e.challenge || "", amt: e.amt || 0, you: e.from === pid ? "robbed" : e.to === pid ? "gifted" : e.target === pid ? "frozen" : "" }; }
      if (g.phase === "reveal") { const a = g.answers[pid]; s.correct = it.correct; s.correctText = it.answers[it.correct]; s.my = a ? { choice: a.choice, ok: a.ok, pts: a.pts, frozen: a.frozen } : null; s.streak = p.streak; }
    }
    if (g.phase === "final") s.top = rk.slice(0, 3).map(x => ({ name: x.name, score: x.score }));
    return s;
  }

  /* ----- flow ----- */
  function begin() {
    if (!g.rounds.length) return;
    FB.unlock();
    g.deck = makeDeck(); g.idx = 0; g.prevRanks = {}; g.mod = {}; g.cur = {}; g.sinceEvent = 0; g.lastEvent = ""; g.event = null;
    for (const p of Object.values(g.players)) { p.score = 0; p.streak = 0; }
    g.phase = "intro"; Sound.play("jingle");
    if (g.frosty) { g.line = FB.pick(FB.L.hello); Sound.play("crackle"); const ms = FB.staticBurst(); commit(); speak(g.line, ms); }
    else { g.line = ""; commit(); }
  }
  function makeEvent() {
    const rk = ranked(), leader = rk[0], last = rk[rk.length - 1], v = names();
    const opts = [], add = (t, w) => { if (t !== g.lastEvent) for (let i = 0; i < w; i++) opts.push(t); };
    add("double", 3); add("quick", 2); add("challenge", 3); add("taunt", 1);
    if (rk.length >= 2 && leader.score > 0 && leader !== last) { add("steal", 2); add("freeze", 2); }
    const type = FB.pick(opts), ev = { type, title: FB.TITLES[type] };
    g.lastEvent = type; g.sinceEvent = 0;
    if (type === "double") g.mod.double = true;
    if (type === "quick") g.mod.quick = true;
    if (type === "freeze") { g.mod.frozen = leader.pid; ev.target = leader.pid; }
    if (type === "steal") { const amt = Math.min(leader.score, 200 + 50 * Math.floor(Math.random() * 4)); leader.score -= amt; last.score += amt; ev.from = leader.pid; ev.to = last.pid; ev.amt = v.amt = amt; }
    if (type === "challenge") { ev.challenge = v.challenge = FB.pick(FB.CHALLENGES); ev.winners = []; }
    ev.text = FB.fill(FB.pick(FB.L[type]), v);
    g.event = ev;
  }
  function askQuestion() {
    if (g.phase === "event" && g.event && g.event.winners) for (const pid of g.event.winners) if (g.players[pid]) g.players[pid].score += 250;
    FB.hush(); g.event = null; g.line = "";
    g.cur = g.mod || {}; g.mod = {}; g.sinceEvent++;
    markPlayed(item(g.idx).q);
    g.phase = "question"; g.answers = {}; g.qStart = Date.now(); lastTick = -1;
    clearTimeout(qTimer); qTimer = setTimeout(reveal, limitFor(item(g.idx).q) + 400);
    Sound.play("start"); commit();
  }
  function reveal() {
    if (g.phase !== "question") return;
    clearTimeout(qTimer);
    g.prevRanks = Object.fromEntries(ranked().map((p, i) => [p.pid, i + 1]));
    for (const p of players()) { const a = g.answers[p.pid]; if (a && a.ok) { p.score += a.pts; p.streak = (p.streak || 0) + 1; } else p.streak = 0; }
    g.phase = "reveal"; Sound.play("reveal"); commit();
  }
  function next() {
    if (g.phase === "intro" || g.phase === "event") return askQuestion();
    if (g.phase === "question") return reveal();
    if (g.phase === "reveal") {
      FB.hush();
      if (g.idx + 1 >= g.deck.length) {
        g.phase = "final"; Sound.play("fanfare"); setTimeout(() => confetti(220), 2300); setTimeout(() => confetti(160), 3300);
        if (g.frosty) { g.line = FB.fill(FB.pick(FB.L.final), { winner: ranked()[0]?.name || "" }); setTimeout(() => FB.say(g.line), 3200); } else g.line = "";
        return commit();
      }
      const newRound = g.deck[g.idx + 1].ri !== g.deck[g.idx].ri;
      g.idx++;
      if (newRound) {
        g.phase = "intro"; Sound.play("jingle");
        if (g.frosty) { const it = item(g.idx); g.line = FB.fill(FB.pick(FB.L.round), { ...names(), n: g.rounds.indexOf(it.r.id) + 1, title: it.r.title }); commit(); speak(g.line, 600); }
        else { g.line = ""; commit(); }
        return;
      }
      if (g.frosty && players().length && (g.sinceEvent >= 5 || (g.sinceEvent >= 3 && Math.random() < .45))) {
        makeEvent(); g.phase = "event"; Sound.play("crackle"); const ms = FB.staticBurst(); commit(); speak(g.event.text, ms); return;
      }
      return askQuestion();
    }
  }
  function commit() { save(); render(); broadcast(); }
  function backToLobby() { g.phase = "lobby"; g.idx = -1; g.deck = []; for (const p of Object.values(g.players)) { p.score = 0; p.streak = 0; } commit(); }

  /* ----- rendering ----- */
  function topbar(extra = "") {
    return `<div class="topbar"><span class="title">Christmas Quiz</span><span class="pill">Join code <b>${esc(g.code)}</b></span><span class="pill">${online().length} playing</span><span class="grow"></span>${extra}</div>`;
  }
  function render() {
    cancelAnimationFrame(timerRAF);
    if (!g) return;
    const f = { lobby: rLobby, intro: rIntro, question: rQuestion, reveal: rReveal, final: rFinal, event: rEvent }[g.phase];
    f();
  }
  function rLobby() {
    const url = joinUrl(g.code);
    let qr = "";
    try { const q = qrcode(0, "M"); q.addData(url); q.make(); qr = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch {}
    const total = ROUNDS.filter(r => g.rounds.includes(r.id)).reduce((s, r) => s + Math.min(g.perRound, r.questions.length), 0), fresh = freshCount();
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
          <div class="chips">${ps.map(p => `<span class="chip ${conns.has(p.pid) ? "" : "off"} ${seenChips.has(p.pid) ? "" : "new"}">${esc(p.name)}<button type="button" data-kick="${esc(p.pid)}" aria-label="Remove ${esc(p.name)}">×</button></span>`).join("")}</div>
          <div class="settings">
            <h3>Rounds (${total} questions)</h3>
            <div class="opts">${ROUNDS.map(r => `<label class="opt"><input type="checkbox" data-round="${r.id}" ${g.rounds.includes(r.id) ? "checked" : ""}>${esc(r.title)}</label>`).join("")}</div>
            <h3 style="margin-top:10px">Time per question</h3>
            <div class="opts">${[15, 20, 30].map(s => `<label class="opt"><input type="radio" name="secs" value="${s}" ${g.secs === s ? "checked" : ""}>${s} seconds</label>`).join("")}</div>
            <h3 style="margin-top:10px">Questions per round</h3>
            <div class="opts">${[[3, "3"], [5, "5"], [7, "7"], [10, "10"], [99, "All"]].map(([n, t]) => `<label class="opt"><input type="radio" name="per" value="${n}" ${g.perRound === n ? "checked" : ""}>${t}</label>`).join("")}</div>
            <div class="opts" style="margin-top:10px"><label class="opt"><input type="checkbox" id="frosty" ${g.frosty ? "checked" : ""}>Frostbite interrupts the game</label></div>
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
    $("#resetq").onclick = () => { store.del("xq-played"); render(); };
    $("#go").onclick = begin;
  }
  function rIntro() {
    const it = item(g.idx), n = g.rounds.indexOf(it.r.id) + 1;
    app.innerHTML = `<div class="stage">${topbar()}<div class="intro"><div class="kicker">Round ${n} of ${g.rounds.length}</div><h2>${esc(it.r.title)}</h2><p>${esc(it.r.blurb)} ${g.deck.filter(d => d.ri === g.deck[g.idx].ri).length} questions.</p>${g.line ? `<div class="fbline">${FB.svg("live")}<div class="bubble">${esc(g.line)}</div></div>` : ""}<button class="btn gold" id="go">Start round</button></div></div>`;
    $("#go").onclick = next; $("#go").focus();
  }
  function answersHtml(it, counts) {
    const tot = counts ? Math.max(1, counts.reduce((a, b) => a + b, 0)) : 1;
    return `<div class="answers">${it.answers.map((a, i) => `<div class="ans a${i} ${counts && i === it.correct ? "right" : ""}"><span class="sh">${SHAPES[i]}</span><span>${esc(a)}</span>${counts ? `<span class="cnt">${counts[i]}</span><span class="bar" style="width:${counts[i] / tot * 100}%"></span>` : ""}</div>`).join("")}</div>`;
  }
  function rQuestion() {
    const it = item(g.idx);
    app.innerHTML = `<div class="stage">${topbar(`${modBadges()}<span class="pill">Question ${g.idx + 1} of ${g.deck.length}</span>`)}
      <div class="qstage">
        <div class="qhead"><h2 class="qtext">${esc(it.q.q)}</h2><div class="ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="10"/><circle id="rc" cx="50" cy="50" r="44" fill="none" stroke="#f6c445" stroke-width="10" stroke-linecap="round" stroke-dasharray="276.5"/></svg><div class="n" id="rn"></div></div></div>
        <div class="qmedia">${media(it.q)}</div>
        <div>${answersHtml(it)}</div>
      </div>
      <div class="status"><span id="ansd"></span><button class="btn small ghost" id="skip">Reveal answer now</button></div></div>`;
    $("#skip").onclick = reveal;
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
  function modBadges() { const c = g.cur || {}; return (c.double ? `<span class="pill hot">Double points</span>` : "") + (c.quick ? `<span class="pill hot">Quick-fire</span>` : "") + (c.frozen && g.players[c.frozen] ? `<span class="pill ice">${esc(g.players[c.frozen].name)} is frozen</span>` : ""); }
  function rEvent() {
    const e = g.event; if (!e) return;
    const ps = ranked();
    app.innerHTML = `<div class="stage">${topbar()}
      <div class="event">
        <div class="fbbig">${FB.svg("live")}</div>
        <div class="bubble big"><div class="etitle">${esc(e.title)}</div><p>${esc(e.text)}</p>
          ${e.type === "challenge" ? `<div class="challenge">${esc(e.challenge)}</div><div class="muted-text">Tap the winner (or winners) to give them 250 points:</div><div class="chips">${ps.map(p => `<button type="button" class="chip pick ${e.winners.includes(p.pid) ? "on" : ""}" data-win="${esc(p.pid)}">${esc(p.name)}</button>`).join("")}</div>` : ""}
          ${e.type === "steal" ? `<div class="challenge">−${e.amt} ${esc(g.players[e.from]?.name)} &nbsp;→&nbsp; +${e.amt} ${esc(g.players[e.to]?.name)}</div>` : ""}
        </div>
      </div>
      <div class="controls"><button class="btn ghost small" id="again">Hear him again</button><button class="btn gold" id="go">Carry on</button></div></div>`;
    app.querySelectorAll("[data-win]").forEach(b => b.onclick = () => { const id = b.dataset.win, w = e.winners; const i = w.indexOf(id); if (i >= 0) w.splice(i, 1); else w.push(id); b.classList.toggle("on", i < 0); save(); });
    $("#again").onclick = () => FB.say(e.text);
    $("#go").onclick = next;
  }
  function renderStatus() { const el = $("#ansd"); if (el) el.textContent = `${Object.keys(g.answers).length} of ${online().length} answered`; }
  function rReveal() {
    const it = item(g.idx), counts = [0, 0, 0, 0];
    Object.values(g.answers).forEach(a => counts[a.choice]++);
    const right = players().filter(p => g.answers[p.pid]?.ok).sort((a, b) => g.answers[a.pid].ms - g.answers[b.pid].ms);
    const last = g.idx + 1 >= g.deck.length;
    app.innerHTML = `<div class="stage">${topbar(`<span class="pill">Question ${g.idx + 1} of ${g.deck.length}</span>`)}
      <div class="qhead"><h2 class="qtext" style="font-size:clamp(20px,2.6vw,32px)">${esc(it.q.q)}</h2>${it.q.emoji ? `<div class="emoji" style="font-size:56px">${esc(it.q.emoji)}</div>` : it.q.flag ? `<div class="flag" style="height:80px">${FLAGS[it.q.flag]}</div>` : ""}</div>
      <div class="reveal">${answersHtml(it, counts)}</div>
      <div class="revealgrid">
        <div class="panel">
          ${it.q.fact ? `<div class="fact">${esc(it.q.fact)}</div>` : ""}
          <h3>${right.length ? `Got it right (${right.length})` : "Nobody got that one!"}</h3>
          <div class="who">${right.map(p => `<span>${esc(p.name)}<b>${g.answers[p.pid].frozen ? "frozen!" : "+" + g.answers[p.pid].pts}</b></span>`).join("")}</div>
          ${g.frosty ? `<div class="quip">${FB.svg("mini")}<div class="bubble">${esc(quip(right))}</div></div>` : ""}
        </div>
        <div class="panel"><h3>Leaderboard</h3>${boardHtml(8)}</div>
      </div>
      <div class="controls"><button class="btn gold" id="go">${last ? "Reveal the winner" : "Next question"}</button></div></div>`;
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
  function boardHtml(max) {
    const rk = ranked();
    return `<ol class="board">${rk.slice(0, max).map((p, i) => { const prev = g.prevRanks[p.pid], mv = prev ? prev - (i + 1) : 0; return `<li style="animation-delay:${i * 60}ms"><span class="pos">${i + 1}</span><span class="nm">${esc(p.name)}${p.streak >= 3 ? " 🔥" : ""}</span><span class="mv ${mv < 0 ? "down" : ""}">${mv > 0 ? "▲" + mv : mv < 0 ? "▼" + -mv : ""}</span><span class="sc">${p.score}</span></li>`; }).join("")}</ol>${rk.length > max ? `<div class="muted-text">and ${rk.length - max} more</div>` : ""}`;
  }
  function rFinal() {
    const rk = ranked(), [a, b, c] = rk;
    const pod = (p, k) => p ? `<div class="pod p${k}"><div class="nm">${esc(p.name)}</div><div class="sc">${p.score} pts</div><div class="blk">${k}</div></div>` : `<div class="pod p${k}"></div>`;
    app.innerHTML = `<div class="stage">${topbar()}
      <p class="winner">${a ? `${esc(a.name)} wins!` : "Merry Christmas!"}</p>
      <div class="podium">${pod(b, 2)}${pod(a, 1)}${pod(c, 3)}</div>
      ${rk.length > 3 ? `<div class="panel" style="max-height:22vh;flex:1"><h3>Everyone else</h3><ol class="board" start="4">${rk.slice(3).map((p, i) => `<li><span class="pos">${i + 4}</span><span class="nm">${esc(p.name)}</span><span></span><span class="sc">${p.score}</span></li>`).join("")}</ol></div>` : ""}
      ${g.line ? `<div class="fbline small">${FB.svg("live mini")}<div class="bubble">${esc(g.line)}</div></div>` : ""}
      <div class="controls"><button class="btn ghost small" id="new">New game, new code</button><button class="btn gold" id="again">Play again with the same players</button></div></div>`;
    $("#again").onclick = backToLobby;
    $("#new").onclick = () => { for (const c of conns.values()) send(c, { t: "msg", text: "The host started a new game with a new code." }); store.del("xq-host"); try { peer.destroy(); } catch {} conns.clear(); peer = null; start(true); };
  }

  addEventListener("keydown", e => {
    if (mode !== "host" || !g || e.target.matches("input")) return;
    if ((e.key === " " || e.key === "ArrowRight") && ["intro", "reveal", "event"].includes(g.phase)) { e.preventDefault(); next(); }
  });
  addEventListener("beforeunload", save);

  return { start, get state() { return g; } };
})();

/* =====================================================================
   PLAYER
   ===================================================================== */
const Player = (() => {
  const FB = window.Frostbite;
  let peer = null, conn = null, code = "", name = "", pid = "", s = null, retry = 0, retryTimer = 0, rafId = 0, deadline = 0, joined = false, lastKey = "", stopped = false;

  function start(c, n) {
    mode = "player"; document.body.className = "player"; stopped = false;
    code = c; name = n; pid = store.get("xq-pid", "") || rid(12); store.set("xq-pid", pid);
    waiting("Finding the game", "dots");
    open();
  }
  function open() {
    if (peer && !peer.destroyed) { dial(); return; }
    peer = new Peer(undefined, peerOpts());
    peer.on("open", dial);
    peer.on("disconnected", () => { if (!stopped) setTimeout(() => { try { if (!peer.destroyed) peer.reconnect(); } catch {} }, 1000); });
    peer.on("error", e => {
      if (stopped) return;
      if (e.type === "peer-unavailable") {
        if (!joined) { stop(); home(`No game found with code ${code}. Check the code on the host's screen.`); return; }
        return again();
      }
      if (["network", "server-error", "socket-error", "socket-closed", "disconnected"].includes(e.type)) { showBanner("Connection lost. Reconnecting…"); return again(true); }
      console.warn("peer error", e.type);
    });
  }
  function dial() {
    if (stopped) return;
    try { if (conn) conn.close(); } catch {}
    conn = peer.connect(PREFIX + code, { reliable: true });
    const thisConn = conn;
    const t = setTimeout(() => { if (!thisConn.open && conn === thisConn) again(); }, 9000);
    conn.on("open", () => { clearTimeout(t); retry = 0; showBanner(""); conn.send({ t: "join", pid, name }); });
    conn.on("data", onData);
    conn.on("close", () => { if (conn === thisConn && !stopped) { showBanner("Connection lost. Reconnecting…"); again(); } });
    conn.on("error", () => {});
  }
  function again(full) {
    clearTimeout(retryTimer);
    if (stopped) return;
    retry++;
    if (!joined && retry > 3) { stop(); home("Couldn't connect to that game. Check the code and your internet, then try again."); return; }
    retryTimer = setTimeout(() => { if (full) { try { peer.destroy(); } catch {} peer = null; } open(); }, Math.min(1000 * retry, 5000));
  }
  function stop() { stopped = true; clearTimeout(retryTimer); try { conn && conn.close(); } catch {} try { peer && peer.destroy(); } catch {} peer = null; conn = null; showBanner(""); }

  function onData(m) {
    if (!m || typeof m !== "object") return;
    if (m.t === "state") { joined = true; const prev = s; s = m; name = m.name; if (m.q && m.phase === "question") deadline = performance.now() + m.remaining; render(prev); }
    else if (m.t === "locked" && s && s.q && m.n === s.q.n) { s.my = { choice: m.choice }; render(s); }
    else if (m.t === "kicked") { stop(); home("The host removed you from the game."); }
    else if (m.t === "msg") { stop(); home(m.text); }
  }

  function bar() { return `<div class="ptop"><span class="me">${esc(s ? s.name : name)}</span>${s ? `<span class="pts">${s.score} pts</span>` : ""}</div>`; }
  function waiting(text, cls = "") { app.innerHTML = `${bar()}<section class="screen"><h1 class="big ${cls}">${esc(text)}</h1></section>`; }

  function render(prev) {
    cancelAnimationFrame(rafId);
    const key = [s.phase, s.q?.n, s.my?.choice, s.score].join("|");
    if (key === lastKey && s.phase !== "lobby") return;
    const phaseChanged = !prev || prev.phase !== s.phase || prev.q?.n !== s.q?.n;
    lastKey = key;
    if (s.phase === "lobby") {
      app.innerHTML = `${bar()}<section class="screen"><div class="huge-emoji" aria-hidden="true">🎄</div><h1 class="big">You're in, ${esc(s.name)}!</h1><p class="lead">Look at the big screen. The quiz will start soon.</p><p class="muted-text">${s.of} player${s.of === 1 ? "" : "s"} in the game</p></section>`;
      if (phaseChanged) Sound.play("pop");
    } else if (s.phase === "intro") {
      app.innerHTML = `${bar()}<section class="screen"><p class="lead"><b>Round ${s.round.num} of ${s.round.of}</b></p><h1 class="big">${esc(s.round.title)}</h1><p class="lead">${esc(s.round.blurb)}</p><p class="muted-text">Get ready…</p></section>`;
    } else if (s.phase === "event") {
      const e = s.event || {};
      const msg = e.you === "robbed" ? `Frostbite stole ${e.amt} of your points!` : e.you === "gifted" ? `Frostbite gave you ${e.amt} points!` : e.you === "frozen" ? "You're frozen! The next question scores nothing for you." :
        e.type === "double" ? "The next question is worth double points!" : e.type === "quick" ? "The next question: only 7 seconds!" : e.type === "steal" ? `${e.amt} points just changed hands…` : e.type === "freeze" ? "Someone's been frozen…" : "Look at the big screen!";
      app.innerHTML = `${bar()}<section class="screen"><div class="pfb">${FB.svg("")}</div><p class="lead"><b>Frostbite has interrupted the game!</b></p><h1 class="big">${esc(e.title || "")}</h1><p class="lead">${esc(msg)}</p>${e.challenge ? `<div class="card" style="text-align:center;font-weight:800;font-size:20px">${esc(e.challenge)}</div>` : ""}</section>`;
      if (phaseChanged) { Sound.play(e.you === "robbed" || e.you === "frozen" ? "wrong" : "pop"); if (navigator.vibrate) try { navigator.vibrate([80, 40, 80]); } catch {} }
    } else if (s.phase === "question") {
      const q = s.q, picked = s.my ? s.my.choice : -1, md = s.mod || {};
      app.innerHTML = `${bar()}<section class="screen"><div class="pq">
        <div class="meta"><span>${esc(s.round.title)}</span><span>Question ${q.num} of ${q.of}</span></div>
        ${md.double || md.quick || md.frozen ? `<div class="row">${md.double ? `<span class="tag hot">Double points</span>` : ""}${md.quick ? `<span class="tag hot">Quick-fire</span>` : ""}${md.frozen ? `<span class="tag ice">You're frozen: no points this time</span>` : ""}</div>` : ""}
        <div class="tbar"><i id="tb"></i></div>
        <h1 class="text">${esc(q.text)}</h1>
        ${media(q)}
        <div class="pans">${q.answers.map((a, i) => `<button type="button" class="ans a${i} ${picked === i ? "picked" : ""}" data-i="${i}" ${picked >= 0 ? "disabled" : ""}><span class="sh">${SHAPES[i]}</span><span>${esc(a)}</span></button>`).join("")}</div>
        <p class="lead" id="pmsg" aria-live="polite">${picked >= 0 ? "Locked in! Fingers crossed…" : ""}</p>
      </div></section>`;
      app.querySelectorAll(".pans .ans").forEach(b => b.addEventListener("click", () => answer(+b.dataset.i)));
      const loop = () => { const tb = $("#tb"); if (!tb) return; const left = Math.max(0, deadline - performance.now()); tb.style.transform = `scaleX(${left / q.limit})`; if (left <= 0 && picked < 0) { const m = $("#pmsg"); if (m) m.textContent = "Time's up!"; app.querySelectorAll(".pans .ans").forEach(b => b.disabled = true); return; } if (left > 0) rafId = requestAnimationFrame(loop); };
      loop();
    } else if (s.phase === "reveal") {
      const my = s.my;
      const cls = !my ? "none" : my.ok ? "ok" : "no";
      app.innerHTML = `${bar()}<section class="screen"><div class="result ${cls}">
        <div class="h">${!my ? "Too slow!" : my.ok && my.frozen ? "Correct, but frozen!" : my.ok ? "Correct!" : "Not quite!"}</div>
        ${my && my.ok ? `<div class="p">+${my.pts}</div>${s.streak >= 2 ? `<div>${s.streak} in a row 🔥</div>` : ""}` : `<div>The answer was <b>${esc(s.correctText)}</b></div>`}
      </div>
      <p class="lead">You're <b>${ord(s.rank)}</b> of ${s.of} with ${s.score} points.</p></section>`;
      if (phaseChanged) { if (my && my.ok) { Sound.play("right"); confetti(50); } else Sound.play("wrong"); if (navigator.vibrate) try { navigator.vibrate(my && my.ok ? 60 : [40, 60, 40]); } catch {} }
    } else if (s.phase === "final") {
      const top = s.top || [];
      app.innerHTML = `${bar()}<section class="screen"><div class="huge-emoji" aria-hidden="true">${s.rank === 1 ? "🏆" : s.rank <= 3 ? "🎁" : "🎄"}</div>
        <h1 class="big">${s.rank === 1 ? "You won!" : `You came ${ord(s.rank)}!`}</h1>
        <p class="lead">${s.score} points out of ${s.of} player${s.of === 1 ? "" : "s"}.</p>
        <div class="card" style="text-align:center">${top.map((t, i) => `<div style="font-weight:800;font-size:20px">${["🥇", "🥈", "🥉"][i]} ${esc(t.name)} <span style="opacity:.7">${t.score}</span></div>`).join("")}</div>
        <p class="muted-text">Merry Christmas!</p></section>`;
      if (phaseChanged) { Sound.play(s.rank <= 3 ? "fanfare" : "right"); if (s.rank <= 3) { confetti(200); setTimeout(() => confetti(120), 900); } }
    }
  }
  function answer(i) {
    if (!s || s.phase !== "question" || (s.my && s.my.choice >= 0)) return;
    if (deadline - performance.now() < -500) return;
    Sound.play("tap");
    s.my = { choice: i }; render(s);
    try { conn.send({ t: "ans", n: s.q.n, choice: i }); } catch {}
  }
  addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && mode === "player" && !stopped && (!conn || !conn.open)) { retry = 0; again(); } });
  return { start, get state() { return s; } };
})();

window.__xq = { Host, Player };
if (typeof Peer === "undefined") { app.innerHTML = `<section class="screen"><h1 class="logo">Christmas Quiz</h1><p class="lead">Couldn't load the game. Check your internet connection and reload the page.</p></section>`; }
else if (params.get("host") === "1") Host.start();
else home();
})();
