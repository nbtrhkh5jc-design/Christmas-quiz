/* Quiz Night: the year-round family quiz, grown from the Christmas quiz.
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

/* ---------- tonight's theme ---------- */
const TH = () => Villain.theme;
function applyTheme(id) {
  Villain.use(id); const t = TH();
  document.documentElement.dataset.theme = t.id;
  $("meta[name=theme-color]").content = t.color; document.title = t.title;
}
applyTheme(THEMES.suggest());

/* ---------- networking config ---------- */
const PREFIX = "quiz-night-2026-";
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

/* ---------- voice clips: 8-bit mu-law, so ten seconds is about 100 KB and any device can play it ---------- */
const Voice = {
  RATE: 11025,
  pack(f) {
    const u = new Uint8Array(f.length);
    for (let i = 0; i < f.length; i++) { const x = Math.max(-1, Math.min(1, f[i])); u[i] = Math.round((Math.sign(x) * Math.log1p(255 * Math.abs(x)) / Math.log(256) + 1) * 127.5); }
    let t = ""; for (let i = 0; i < u.length; i += 8192) t += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(t);
  },
  unpack(b) { return Float32Array.from(atob(b), c => { const y = c.charCodeAt(0) / 127.5 - 1; return Math.sign(y) * (Math.pow(256, Math.abs(y)) - 1) / 255; }); }
};

/* ---------- sound ---------- */
const Sound = (() => {
  let ctx = null, muted = store.get("qn-muted", false);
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
    jingle() { [523, 659, 784, 1047, 0, 784, 1047, 1319].forEach((f, i) => f && bell(f, i * .13, .1)); },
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
  function setMuted(m) { muted = m; if (m) { bgmStop(); stopClip(); } else if (bgmWant) setTimeout(bgmStart, 50); store.set("qn-muted", m); document.documentElement.classList.toggle("muted", m); $("#mute").setAttribute("aria-label", m ? "Unmute sounds" : "Mute sounds"); }
  $("#mute").addEventListener("click", () => { setMuted(!muted); if (!muted) { unlock(); fx.tap(); } else window.Villain && Villain.hush(); });
  const FREQ = n => { const m = /^([A-G])(#?)(\d)$/.exec(n); if (!m) return 0; const k = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0); return 440 * 2 ** ((k - 9) / 12 + (+m[3] - 4)); };
  let tuneId = 0;
  /* soft music-box tunes in the background (host lobby, standings and final). Mute stops them. */
  let bgmWant = false, bgmBus = null, bgmT = 0, bgmLast = "";
  function bgmStop() { clearTimeout(bgmT); if (bgmBus) { const b = bgmBus; bgmBus = null; try { b.gain.setTargetAtTime(0, ctx.currentTime, .3); setTimeout(() => { try { b.disconnect(); } catch {} }, 1500); } catch {} } }
  function bgmStart() {
    if (muted || !ctx || bgmBus || !window.TUNES) return;
    bgmBus = ctx.createGain(); bgmBus.gain.value = .35; bgmBus.connect(ctx.destination);
    const bus = bgmBus;
    (function loop() {
      if (bus !== bgmBus) return;
      const ids = (BGM[TH().id] || BGM.everyday).filter(k => k !== bgmLast), id = ids[Math.floor(Math.random() * ids.length)], t = TUNES[id]; bgmLast = id;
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
  let clip = null;
  function stopClip() { try { clip && clip.stop(); } catch {} clip = null; }
  async function playClip(b64) { // resolves to its length in seconds, or 0 if it can't be heard
    stopClip(); if (muted || !ctx) return 0;
    try {
      const pcm = Voice.unpack(b64), buf = ctx.createBuffer(1, pcm.length, Voice.RATE); buf.getChannelData(0).set(pcm);
      const src = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = 1.6; src.buffer = buf; src.connect(g).connect(ctx.destination); src.start(); clip = src; return buf.duration;
    } catch { return 0; }
  }
  const api = { echo: null, unlock };
  return Object.assign(api, { playClip, stopClip, stopTune() { tuneId++; }, play: n => { api.echo && api.echo("fx", n); try { fx[n] && fx[n](); } catch {} }, tune: t => { api.echo && api.echo("tune", Object.keys(TUNES).find(k => TUNES[k] === t)); try { return tune(t); } catch { return 0; } }, bgm: on => { try { bgm(on); } catch {} }, isMuted: () => muted });
})();

/* ---------- keep screen awake ---------- */
let wakeLock = null;
async function keepAwake() {
  try { if ("wakeLock" in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request("screen"); wakeLock.addEventListener("release", () => { wakeLock = null; }); } } catch {}
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && mode) keepAwake(); });
addEventListener("pointerdown", () => { if (mode) keepAwake(); }, { passive: true });

/* ---------- floating bits + confetti ---------- */
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
(function drift() { // each theme has its own bits floating by
  const cv = $("#bits"), cx = cv.getContext("2d");
  let W = innerWidth, H = innerHeight;
  function size() { const r = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * r; cv.height = H * r; cx.setTransform(r, 0, 0, r, 0, 0); }
  size(); addEventListener("resize", size);
  const n = Math.min(70, Math.round(innerWidth * innerHeight / 14000)), bits = [];
  for (let i = 0; i < n; i++) bits.push({ x: Math.random(), y: Math.random(), r: Math.random(), s: Math.random() * .6 + .3, w: Math.random() * 6.28, k: i });
  const dot = (x, y, r) => { cx.beginPath(); cx.arc(x, y, r, 0, 6.283); cx.fill(); };
  const KINDS = {
    everyday: { v: -.25, d(b, x, y) { cx.fillStyle = ["#ffb627", "#fff6e6", "#ff5d3b"][b.k % 3]; cx.globalAlpha = .25 + .35 * Math.abs(Math.sin(b.w * 2)); dot(x, y, 1 + b.r * 2.4); } },
    birthday: { v: -.7, every: 3, d(b, x, y) { const r = 9 + b.r * 13; cx.globalAlpha = .26; cx.strokeStyle = "#fff"; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(x, y + r * 1.2); cx.quadraticCurveTo(x + Math.sin(b.w) * 8, y + r * 2, x, y + r * 3); cx.stroke(); cx.fillStyle = ["#ffd23f", "#3bb5c9", "#ff8fb8", "#8e5cf7"][b.k % 4]; cx.beginPath(); cx.ellipse(x, y, r, r * 1.2, 0, 0, 6.283); cx.fill(); } },
    easter: { v: .55, d(b, x, y) { cx.globalAlpha = .7; cx.fillStyle = ["#ffd9e8", "#fff", "#fff3a6"][b.k % 3]; cx.beginPath(); cx.ellipse(x, y, 3 + b.r * 4, 2 + b.r * 2, b.w, 0, 6.283); cx.fill(); } },
    summer: { v: -.6, d(b, x, y) { cx.globalAlpha = .45; cx.strokeStyle = "#e6fbff"; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(x, y, 3 + b.r * 9, 0, 6.283); cx.stroke(); } },
    halloween: { v: -.4, every: 1, d(b, x, y) {
      if (b.k % 6) { cx.globalAlpha = .3 + .4 * Math.abs(Math.sin(b.w * 2)); cx.fillStyle = "#ff8a1f"; return dot(x, y, 1 + b.r * 1.6); }
      const s = 9 + b.r * 9, f = Math.sin(b.w * 9) * s * .5; cx.globalAlpha = .75; cx.fillStyle = "#08030c"; cx.beginPath(); cx.moveTo(x, y); cx.quadraticCurveTo(x + s, y - s + f, x + s * 2, y + f); cx.quadraticCurveTo(x + s, y, x, y + s * .6); cx.quadraticCurveTo(x - s, y, x - s * 2, y + f); cx.quadraticCurveTo(x - s, y - s + f, x, y); cx.fill(); } }
  };
  function draw() {
    const k = KINDS[TH().id]; cx.clearRect(0, 0, W, H);
    for (const b of bits) {
      if (k.every && b.k % k.every) continue;
      if (!reduced) { b.y += k.v * b.s / H * 1.6; b.w += .01; b.x += Math.sin(b.w) * .3 / W; if (b.y > 1.08) b.y = -.08; if (b.y < -.12) b.y = 1.06; }
      k.d(b, b.x * W, b.y * H);
    }
    cx.globalAlpha = 1; if (!reduced) requestAnimationFrame(draw); else setTimeout(draw, 1000);
  }
  draw();
})();
const confetti = (() => {
  const cv = $("#confetti"), cx = cv.getContext("2d"); let bits = [], running = false;
  function burst(count = 160) {
    if (reduced) return;
    cv.width = innerWidth; cv.height = innerHeight;
    for (let i = 0; i < count; i++) bits.push({ x: innerWidth / 2 + (Math.random() - .5) * innerWidth * .6, y: innerHeight * .35, vx: (Math.random() - .5) * 12, vy: -Math.random() * 14 - 4, r: Math.random() * 6.28, vr: (Math.random() - .5) * .3, c: TH().confetti[i % TH().confetti.length], w: 6 + Math.random() * 6, h: 4 + Math.random() * 6, life: 0 });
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
  switzerland: '<svg viewBox="0 0 32 32"><rect width="32" height="32" fill="#DA291C"/><path d="M13 6h6v7h7v6h-7v7h-6v-7H6v-6h7z" fill="#fff"/></svg>',
  belgium: '<svg viewBox="0 0 15 13"><rect width="5" height="13" fill="#000"/><rect x="5" width="5" height="13" fill="#FDDA24"/><rect x="10" width="5" height="13" fill="#EF3340"/></svg>',
  denmark: '<svg viewBox="0 0 37 28"><rect width="37" height="28" fill="#C8102E"/><rect x="12" width="4" height="28" fill="#fff"/><rect y="12" width="37" height="4" fill="#fff"/></svg>',
  norway: '<svg viewBox="0 0 22 16"><rect width="22" height="16" fill="#BA0C2F"/><rect x="6" width="4" height="16" fill="#fff"/><rect y="6" width="22" height="4" fill="#fff"/><rect x="7" width="2" height="16" fill="#00205B"/><rect y="7" width="22" height="2" fill="#00205B"/></svg>',
  jamaica: '<svg viewBox="0 0 12 6"><rect width="12" height="6" fill="#009B3A"/><path d="M0 0v6l6-3zM12 0v6l-6-3z" fill="#000"/><path d="M0 0l12 6M12 0L0 6" stroke="#FED100" stroke-width="1.1"/></svg>',
  greece: '<svg viewBox="0 0 27 18"><rect width="27" height="18" fill="#0D5EAF"/><path d="M0 3h27M0 7h27M0 11h27M0 15h27" stroke="#fff" stroke-width="2"/><rect width="10" height="10" fill="#0D5EAF"/><path d="M5 0v10M0 5h10" stroke="#fff" stroke-width="2"/></svg>',
  nigeria: '<svg viewBox="0 0 6 3"><rect width="6" height="3" fill="#008751"/><rect x="2" width="2" height="3" fill="#fff"/></svg>',
  estonia: '<svg viewBox="0 0 33 21"><rect width="33" height="7" fill="#0072CE"/><rect y="7" width="33" height="7" fill="#000"/><rect y="14" width="33" height="7" fill="#fff"/></svg>',
  thailand: '<svg viewBox="0 0 9 6"><rect width="9" height="6" fill="#A51931"/><rect y="1" width="9" height="4" fill="#F4F5F8"/><rect y="2" width="9" height="2" fill="#2D2A4A"/></svg>',
  colombia: '<svg viewBox="0 0 6 4"><rect width="6" height="2" fill="#FCD116"/><rect y="2" width="6" height="1" fill="#003893"/><rect y="3" width="6" height="1" fill="#CE1126"/></svg>'
};
const SHAPES = ["★", "●", "▲", "◆"];
const REACTS = () => ["😂", "😱", "👏", TH().react, "🔥", "🙈"];
const dateOf = at => new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const count = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const media = (q, id) => q.img ? `<img class="photo" ${id ? `data-mid="${id}"` : ""} src="${q.img}" alt="Photo for this question">` : q.type === "music" ? `<div class="emoji" aria-label="Music">🎵🎶</div>` : q.emoji ? `<div class="emoji" aria-label="Emoji clue">${esc(q.emoji)}</div>` : q.flag && FLAGS[q.flag] ? `<div class="flag" role="img" aria-label="A flag">${FLAGS[q.flag]}</div>` : "";

const paintInk = (cv, lines) => {
  if (!cv) return; const cx = cv.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, 640, 640); cx.lineCap = cx.lineJoin = "round"; cx.lineWidth = 11;
  for (const l of lines) { cx.strokeStyle = l.c; cx.beginPath(); cx.moveTo(l.p[0], l.p[1]); if (l.p.length < 4) cx.lineTo(l.p[0], l.p[1]); for (let i = 2; i + 1 < l.p.length; i += 2) cx.lineTo(l.p[i], l.p[i + 1]); cx.stroke(); }
};
const inkIn = (lines, m) => { if (m.undo) lines.pop(); else if (m.go) lines.push({ c: String(m.c), p: m.p }); else if (lines.length) lines.at(-1).p.push(...m.p); };
const feedHtml = f => f.slice(-9).reverse().map(([n, v]) => `<div class="${v ? "" : "hit"}"><b>${esc(n)}</b> ${v ? esc(v) : "got it!"}</div>`).join("");
const okSrc = x => typeof x === "string" && /^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(x) ? x : "";
// a store of photos and clips, asked for by id and kept only in memory
function mediaBox(ask) {
  const have = new Map(), tries = new Map();
  const want = id => { if (have.has(id) || (tries.get(id) || 0) > 5) return; tries.set(id, (tries.get(id) || 0) + 1); ask(id); setTimeout(() => want(id), 5000); };
  const fill = () => document.querySelectorAll("[data-mid]").forEach(x => { const m = have.get(x.dataset.mid); if (m) { if (x.tagName === "IMG" && !x.getAttribute("src") && m.src) x.src = m.src; } else if (!tries.has(x.dataset.mid)) want(x.dataset.mid); });
  return { fill, want, get: id => have.get(id), put(m) { have.set(m.id, { src: okSrc(m.src), audio: typeof m.audio === "string" ? m.audio : "" }); if (have.size > 70) have.delete(have.keys().next().value); fill(); }, clear() { have.clear(); tries.clear(); } };
}

/* ---------- the wheel game: six colours, two pieces to fill each ---------- */
const WEDGES = [["film", "Film and TV", "🎬", "#e0453a", ["film", "film2"]], ["music", "Music", "🎵", "#a04bd6", ["music", "tunes"]], ["food", "Food and drink", "🍕", "#ef8f1f", ["food"]], ["sport", "Sport and games", "⚽", "#1f9d58", ["sport"]], ["geo", "Around the world", "🌍", "#2f7de0", ["geo"]], ["general", "General knowledge", "💡", "#e2b400", ["general", "truefalse", "emoji", "emoji2"]]];
const piecesOf = w => WEDGES.reduce((n, x) => n + ((w || {})[x[0]] || 0), 0);
function wheelSvg(w, big, spin) {
  const pt = (r, d) => { const a = (d - 90) * Math.PI / 180; return `${(50 + r * Math.cos(a)).toFixed(2)} ${(50 + r * Math.sin(a)).toFixed(2)}`; };
  const sect = (r, i) => `M50 50L${pt(r, i * 60 - 30)}A${r} ${r} 0 0 1 ${pt(r, i * 60 + 30)}Z`;
  const full = piecesOf(w), label = w ? `${full} of 12 pieces: ` + WEDGES.map(x => `${x[1]} ${w[x[0]] || 0} of 2`).join(", ") : "The category wheel";
  return `<svg class="wheel ${big ? "big" : ""}" viewBox="0 0 100 100" role="img" aria-label="${label}"><circle cx="50" cy="50" r="49" fill="#fff6e6"/><g ${spin ? `class="spin" style="--to:${spin}deg"` : ""}>${WEDGES.map((x, i) => { const n = w ? w[x[0]] || 0 : 2; return `<path d="${sect(45, i)}" fill="${x[3]}" opacity="${n === 2 ? 1 : .16}"/>${n === 1 ? `<path d="${sect(31, i)}" fill="${x[3]}"/>` : ""}`; }).join("")}${WEDGES.map((x, i) => `<path d="M50 50L${pt(46, i * 60 + 30)}" stroke="#fff6e6" stroke-width="2.4"/>`).join("")}${big ? WEDGES.map((x, i) => { const p = pt(33, i * 60).split(" "); return `<text x="${p[0]}" y="${+p[1] + 4.5}" font-size="13" text-anchor="middle">${x[2]}</text>`; }).join("") : ""}</g><circle cx="50" cy="50" r="6" fill="#fff6e6"/></svg>`;
}
const clockText = ms => { const n = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`; };

/* ---------- questions the family write themselves ----------
   Written on someone's own phone and kept there until that phone joins a game, then handed to the
   host over the game's encrypted link. They can also travel in a link. They never go in the public files. */
const Fam = {
  clean(x) {
    if (!x || typeof x !== "object") return null; const t = (v, n) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, n);
    const q = t(x.q, 140), a = [...new Set((Array.isArray(x.a) ? x.a : []).map(v => t(v, 60)).filter(Boolean))].slice(0, 4);
    if (!q || a.length < 2) return null;
    const out = { id: t(x.id, 16) || rid(8), q, a, c: 0, d: 1, by: t(x.by, 16) }, img = okSrc(x.img); if (img && img.length < 260000) out.img = img; return out;
  },
  // new questions wait in an inbox, so adding one can't disturb a game that's already running
  take(list) {
    const seen = store.get("qn-qids", []), inbox = store.get("qn-inbox", []); let n = 0;
    for (const x of list.slice(0, 40).map(Fam.clean)) { if (!x || seen.includes(x.id) || inbox.length > 150) continue; inbox.push(x); seen.push(x.id); n++; }
    if (n) { try { localStorage.setItem("qn-inbox", JSON.stringify(inbox)); } catch { return -1; } store.set("qn-qids", seen.slice(-400)); } return n;
  },
  merge() { // true if anything new arrived
    const inbox = store.get("qn-inbox", []); if (!inbox.length) return false;
    const add = (key, l) => { if (l.length) localStorage.setItem(key, JSON.stringify([...store.get(key, []), ...l])); };
    store.del("qn-inbox");
    try { add("qn-family", inbox.filter(x => !x.img)); add("qn-photos", inbox.filter(x => x.img)); } catch { store.set("qn-inbox", inbox.filter(x => !store.get("qn-family", []).some(y => y.id === x.id))); return false; } return true;
  },
  mine: () => store.get("qn-myqs", []),
  pack(l) { const b = new TextEncoder().encode(JSON.stringify(l.map(x => [x.id, x.q, x.a, x.by]))); let t = ""; b.forEach(c => { t += String.fromCharCode(c); }); return btoa(t).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); },
  // finds every question link in whatever was pasted, such as several copied messages
  read(text) { const out = []; for (const m of String(text).matchAll(/#qs=([\w-]+)/g)) try { const b = Uint8Array.from(atob(m[1].replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)); for (const [id, q, a, by] of JSON.parse(new TextDecoder().decode(b))) out.push({ id, q, a, by }); } catch {} return out; },
  url: () => location.origin + location.pathname
};
async function shareText(btn, title, text, url) {
  const done = t => { const o = btn.dataset.t || (btn.dataset.t = btn.textContent); btn.textContent = t; setTimeout(() => { btn.textContent = o; }, 2500); };
  try { if (navigator.share) { await navigator.share({ title, text, url }); return done("Sent ✓"); } } catch (e) { if (e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(`${text} ${url}`); done("Copied ✓"); } catch { prompt("Copy this link:", url); }
}
// the form for writing a question; onSaved lets a phone that's already in a game hand it over at once
let writer = null;
function writeQuestion(name, onSaved) {
  if (writer) writer.remove(); let img = "";
  const box = writer = document.createElement("div"); box.className = "modal"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Send in a question");
  box.innerHTML = `<div class="sheet"><div class="sheethead"><h2>Send in a question</h2><button type="button" class="btn small" id="wqx">Done</button></div>
    <p>Write a question about the family, such as "Who fell in the pond?" You'll sit yours out on the night and get points for writing it.</p>
    <form id="wqf" class="mform" autocomplete="off"><label for="wqn">Your name (the one you play with)</label><input type="text" id="wqn" maxlength="16" value="${esc(name || store.get("qn-name", ""))}">
      <label for="wqq">Question</label><input type="text" id="wqq" maxlength="140" placeholder="e.g. Who got us lost on holiday?">
      <label for="wq0">Right answer</label><input type="text" id="wq0" maxlength="60">
      <label>Wrong answers (at least one)</label><input type="text" id="wq1" maxlength="60" placeholder="Wrong answer 1" aria-label="Wrong answer 1"><input type="text" id="wq2" maxlength="60" placeholder="Wrong answer 2 (optional)" aria-label="Wrong answer 2"><input type="text" id="wq3" maxlength="60" placeholder="Wrong answer 3 (optional)" aria-label="Wrong answer 3">
      <label for="wqp">Add a photo (optional)</label><input type="file" id="wqp" accept="image/*"><div id="wqi" class="mprev"></div>
      <p class="err" role="alert" id="wqe"></p><button type="submit" class="btn gold">Save my question</button></form><div id="wql"></div></div>`;
  document.body.append(box);
  const el = id => $("#" + id, box), err = t => { el("wqe").textContent = t; };
  const list = () => {
    const l = Fam.mine(), left = l.filter(x => !x.sent);
    el("wql").innerHTML = l.length ? `<h3>Your questions</h3><ol class="mlist">${l.map((x, i) => `<li>${x.img ? `<img src="${x.img}" alt="">` : ""}<span><b>${esc(x.q)}</b><br><small>${x.sent ? "The host has it ✓" : "Saved on this phone"}</small></span>${x.sent ? "" : `<button type="button" class="btn ghost small" data-wd="${i}">Remove</button>`}</li>`).join("")}</ol>
      ${left.length ? `<p><b>Nothing else to do.</b> When you join the quiz on this phone, ${left.length > 1 ? "they go" : "it goes"} to the host by ${left.length > 1 ? "themselves" : "itself"}, with the answer${left.length > 1 ? "s" : ""} hidden.</p>${left.some(x => !x.img) ? `<p class="muted-text">Quiz more than a week away, or not playing? Send ${left.length > 1 ? "them" : "it"} to the host now instead. Send it privately, not to the group.${left.some(x => x.img) ? " Photo questions can't go this way." : ""}</p><button type="button" class="btn small" id="wqs">Send to the host now</button>` : ""}` : ""}` : "";
    box.querySelectorAll("[data-wd]").forEach(b => b.onclick = () => { const m = Fam.mine(); m.splice(+b.dataset.wd, 1); store.set("qn-myqs", m); list(); });
    if (el("wqs")) el("wqs").onclick = e => shareText(e.currentTarget, "Quiz questions", "My questions for quiz night. Host only, no peeking!", `${Fam.url()}#qs=${Fam.pack(left.filter(x => !x.img))}`);
  };
  box.redraw = list; el("wqx").onclick = () => { box.remove(); writer = null; };
  el("wqp").onchange = async e => { const f = e.target.files[0]; if (!f) return; try { img = await shrinkPhoto(f, 640); el("wqi").innerHTML = `<img src="${img}" alt="">`; } catch (x) { err(x.message); } };
  el("wqf").onsubmit = e => {
    e.preventDefault(); const v = id => el(id).value.trim(), by = v("wqn");
    if (!by) return err("Pop your name in first."); if (!v("wqq")) return err("Type a question."); if (!v("wq0") || !(v("wq1") || v("wq2") || v("wq3"))) return err("Add the right answer and at least one wrong answer.");
    const x = Fam.clean({ id: rid(8), q: v("wqq"), a: [v("wq0"), v("wq1"), v("wq2"), v("wq3")], by, img }); if (!x) return err("The wrong answer needs to be different from the right one.");
    try { localStorage.setItem("qn-myqs", JSON.stringify([...Fam.mine(), x])); } catch { return err("This phone is out of space. Try it without the photo."); }
    if (!store.get("qn-name", "")) store.set("qn-name", by);
    for (const id of ["wqq", "wq0", "wq1", "wq2", "wq3", "wqp"]) el(id).value = ""; img = ""; el("wqi").innerHTML = ""; err(""); Sound.play("right"); list(); if (onSaved) onSaved(); el("wql").scrollIntoView({ block: "nearest" });
  };
  list();
}
// opened from a question link: add them to this device, if it's the one that hosts
function questionsPage() {
  const l = Fam.read(location.hash).map(Fam.clean).filter(Boolean); mode = null; document.body.className = ""; if (!l.length) return home("That question link doesn't look right. Ask for it to be sent again.");
  const by = [...new Set(l.map(x => x.by).filter(Boolean))].join(" and "), leave = () => { history.replaceState(null, "", location.pathname); home(); };
  app.innerHTML = `<section class="screen lgpage"><h1 class="logo">${count(l.length, "question")}${by ? ` from ${esc(by)}` : ""}</h1><div class="card"><h2>For the host only</h2><p>Is this the browser you host the quiz in? Tap to add ${l.length > 1 ? "them" : "it"}. The answer stays hidden, so you can still play.</p><button class="btn gold wide" id="qadd">Add to my quiz</button><p id="qmsg" role="status"></p><p class="muted-text">If you host from a Home Screen icon, copy the link instead. Then open the quiz from the icon, tap Family questions and paste it there.</p><button class="btn small" id="qcopy">Copy the link</button></div><button class="btn ghost" id="lghome">Go to the quiz</button></section>`;
  $("#qadd").onclick = () => { const n = Fam.take(l); if (n > 0) Fam.merge(); $("#qmsg").textContent = n > 0 ? `Added ${count(n, "question")} ✓` : n < 0 ? "This device is out of space." : "You've already added these."; $("#qadd").disabled = true; };
  $("#qcopy").onclick = async e => { const u = location.href; try { await navigator.clipboard.writeText(u); e.target.textContent = "Copied ✓"; } catch { prompt("Copy this link:", u); } }; $("#lghome").onclick = leave;
}

let mode = null; // "host" | "player" | "watch"
let banner = null;
function showBanner(t) { if (!banner) { banner = document.createElement("div"); banner.className = "banner"; banner.setAttribute("role", "status"); document.body.append(banner); } banner.textContent = t; banner.hidden = !t; }

/* =====================================================================
   HOME
   ===================================================================== */
function home(err = "") {
  mode = null; document.body.className = ""; applyTheme(THEMES.suggest());
  const code = (params.get("code") || store.get("qn-lastcode", "") || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);
  app.innerHTML = `
  <section class="screen home">
    <h1 class="logo">${esc(TH().title)}<small>${esc(TH().sub)}</small></h1>
    <form class="card" id="joinform" autocomplete="off">
      <h2>Join a game</h2>
      <label for="code">Game code</label>
      <input type="text" id="code" class="code" maxlength="4" inputmode="text" autocapitalize="characters" spellcheck="false" placeholder="ABCD" value="${esc(code)}">
      <label for="name">Your name</label>
      <input type="text" id="name" maxlength="16" placeholder="The same name every time" value="${esc(store.get("qn-name", ""))}" spellcheck="false">
      <label class="check"><input type="checkbox" id="room" ${store.get("qn-room", false) ? "checked" : ""}> I can see a quiz screen (a TV, laptop or tablet)</label>
      <label class="check"><input type="checkbox" id="young" ${store.get("qn-young", false) ? "checked" : ""}> Younger player: extra time and easier choices</label>
      <label class="check"><input type="checkbox" id="kid" ${store.get("qn-kid", false) ? "checked" : ""}> I'm on soft drinks (for forfeits)</label>
      <p class="err" id="err" role="alert">${esc(err)}</p>
      <button class="btn gold wide" type="submit">Join the fun</button>
      <button class="linkbtn" type="submit" id="watchbtn">Or use this TV, laptop or tablet as a watch-only screen</button>
    </form>
    <p class="muted-text">Running the quiz on a TV, laptop or iPad?</p>
    <div class="row"><button class="btn ghost" id="hostbtn" type="button">Host a game on this screen</button>${hasLeague() ? `<button class="btn ghost" id="lgbtn" type="button">🏆 Family league</button>` : ""}<button class="btn ghost" id="askbtn" type="button">✍️ Send in a question</button></div>
  </section>`;
  $("#askbtn").onclick = () => writeQuestion();
  $("#joinform").addEventListener("submit", e => {
    e.preventDefault();
    const c = $("#code").value.toUpperCase().replace(/[^A-Z]/g, ""), n = $("#name").value.trim().replace(/\s+/g, " ");
    if (e.submitter && e.submitter.id === "watchbtn") { if (c.length !== 4) return $("#err").textContent = "Type the game code first, then tap that again."; store.set("qn-lastcode", c); return Watch.start(c); }
    if (c.length !== 4) return $("#err").textContent = "The code has 4 letters. It's on the host's screen.";
    if (!n) return $("#err").textContent = "Pop your name in first.";
    store.set("qn-name", n); store.set("qn-lastcode", c);
    store.set("qn-kid", $("#kid").checked); store.set("qn-room", $("#room").checked); store.set("qn-young", $("#young").checked);
    Player.start(c, n);
  });
  $("#hostbtn").addEventListener("click", () => Host.start());
  if ($("#lgbtn")) $("#lgbtn").onclick = () => { const own = League.load(); leaguePage(own.rev ? League.decode(League.encode(own)) : League.decode(League.copy())); };
  if (code && !store.get("qn-name", "")) $("#name").focus();
}

/* ---------- the league table, as seen from a shared link or the home page ---------- */
const hasLeague = () => !!(League.load().rev || League.copy());
function leagueRows(rows, moves) {
  return `<ol class="standings league">${rows.map((x, i) => `<li class="${x.pos === 1 ? "lead1" : ""}" style="animation-delay:${Math.min(i, 20) * 70}ms"><span class="pos">${x.pos}</span><span class="nm">${esc(x.name)}</span><span class="lgm">${count(x.games, "game")}${x.wins ? `, ${count(x.wins, "win")}` : ""}</span>${moves ? `<span class="gain">${x.gain ? "+" + x.gain : ""}</span><span class="mv ${x.mv < 0 ? "down" : ""}">${x.mv > 0 ? "▲" + x.mv : x.mv < 0 ? "▼" + -x.mv : ""}</span>` : ""}<span class="sc">${x.pts}</span></li>`).join("")}</ol>`;
}
const champLine = l => l.champs.length ? `<p class="champs">👑 Past champions: ${l.champs.map(c => `<b>${esc(c.name)}</b> (${dateOf(c.at)})`).join(", ")}</p>` : "";
function leaguePage(d) {
  mode = null; document.body.className = "";
  if (!d) return home("That league link doesn't look right. Ask for it to be sent again.");
  const own = League.load(), same = own.rev && own.id === d.league.id && own.rev >= d.league.rev, clash = own.rev && !same;
  app.innerHTML = `<section class="screen lgpage"><h1 class="logo">Family league</h1><p class="lead">${d.league.games.length ? `${count(d.league.games.length, "game")} played this season. Last game: ${dateOf(d.league.games.at(-1).at)}.` : "A new season, with no games played yet."}</p>
    ${leagueRows(League.table(d.league))}${champLine(d.league)}
    ${same ? "" : `<div class="card"><h2>Is this the hosting device?</h2><p>Bring the league back here to carry on adding games to it.${clash ? ` <b>This device already has a league with ${count(own.games.length, "game")}, which would be replaced.</b>` : ""}</p><button class="btn gold wide" id="lguse">${clash ? "Replace it with this one" : "Use this league here"}</button></div>`}
    <button class="btn ghost" id="lghome">Go to the quiz</button></section>`;
  $("#lghome").onclick = () => { history.replaceState(null, "", location.pathname + location.search); home(); };
  if ($("#lguse")) $("#lguse").onclick = () => { League.restore(d); leaguePage(d); };
}

/* =====================================================================
   HOST
   ===================================================================== */
/* ----- the host's own questions and photos (kept on the host device only) ----- */
const CUSTOM = { family: { key: "qn-family", title: "Family questions", blurb: "Questions written by your own family!" }, photos: { key: "qn-photos", title: "Photo round", blurb: "Who, what or where is this?" } };
function loadCustom() {
  for (const id of Object.keys(CUSTOM)) { const i = ROUNDS.findIndex(r => r.id === id); if (i >= 0) ROUNDS.splice(i, 1); }
  for (const [id, c] of Object.entries(CUSTOM)) { const qs = store.get(c.key, []); if (qs.length) ROUNDS.push({ id, custom: true, title: c.title, blurb: c.blurb, questions: qs }); }
}
function shrinkPhoto(file, m = 760) {
  return new Promise((ok, bad) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { const k = Math.min(1, m / Math.max(img.width, img.height)); const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL("image/jpeg", .72)); };
    img.onerror = () => { URL.revokeObjectURL(url); bad(new Error("That file isn't a photo we can open.")); };
    img.src = url;
  });
}

// rounds on offer tonight, and which start ticked. Themed nights swap a few everyday rounds for one big themed one.
const onOffer = th => ROUNDS.filter(r => !r.theme || r.theme === th);
const THEMED_OFF = ["sport", "geo", "tunes"];
const ticked = th => onOffer(th).filter(r => th === "everyday" || !THEMED_OFF.includes(r.id)).map(r => r.id);

const Host = (() => {
  let peer = null, g = null, timerRAF = 0, qTimer = 0, lastTick = -1;
  const conns = new Map(); // pid -> DataConnection
  const seenChips = new Set();

  const wheel = () => g.mode === "wheel", fmt = p => wheel() ? `${piecesOf(p.w)}/12` : p.score;
  const save = () => { if (g) store.set("qn-host", { ...g, savedAt: Date.now() }); };
  const players = () => Object.values(g.players).filter(p => !p.gone);
  const online = () => players().filter(p => conns.has(p.pid));
  const ranked = () => players().slice().sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  const item = i => { const d = g.deck[i]; const r = ROUNDS[d.ri]; const q = r.questions[d.qi]; const num = q.type === "num", buzz = q.type === "buzz", open = num || buzz; return { d, r, q, num, buzz, answers: open ? [] : d.perm.map(k => q.a[k]), correct: open ? -1 : d.perm.indexOf(q.c) }; };
  const limitFor = q => q.type === "buzz" ? (g.buzzLimit || 20000) : g.cur && g.cur.quick ? 7000 : (g.secs + (q.d === 3 ? 5 : 0) + (q.type === "num" ? 10 : 0) + (q.type === "music" ? 5 : 0)) * 1000;
  const EXTRA = 10000, late = pid => g.players[pid]?.young ? EXTRA : 0; // younger players get ten more seconds
  const st = p => p.st || (p.st = { cms: 0, cn: 0, frozen: 0, robbed: 0, taps: 0, wager: 0, reacts: 0, best: 0 });
  let liveTimer = 0;
  const reactAt = {};
  let offer = null; // a league copy found on someone's phone
  const teamScores = () => TH().teams.map((t, i) => { const m = players().filter(p => p.team === i); return { name: t, n: m.length, avg: m.length ? Math.round(m.reduce((a, p) => a + p.score, 0) / m.length) : 0 }; });
  function assignTeams() { players().sort((a, b) => a.joined - b.joined).forEach((p, i) => p.team = i % 2); }
  const FB = window.Villain;
  const names = () => { const rk = ranked(); return { leader: rk[0]?.name || "", last: rk[rk.length - 1]?.name || "", random: rk.length ? FB.pick(rk).name : "" }; };
  function speak(text, delay = 0) { g.line = text; if (delay) setTimeout(() => FB.say(text), delay); else FB.say(text); }

  function newGame(code) {
    Fam.merge(); loadCustom();
    return { code, phase: "lobby", players: {}, theme: TH().id, star: "", mode: "quiz", clock: 45, league: true, rounds: ticked(TH().id), secs: 20, perRound: 5, frosty: true, teams: false, drinks: false, photos: true, party: { vote: true, guess: true, who: true }, deck: [], idx: -1, qStart: 0, answers: {}, prevRanks: {}, mod: {}, cur: {}, event: null, lastEvent: "", sinceEvent: 0, line: "" };
  }
  function makeDeck() {
    const deck = [], played = store.get("qn-played", {});
    const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    ROUNDS.forEach((r, ri) => {
      if (!g.rounds.includes(r.id)) return;
      // Fresh questions come first, then the ones played longest ago. Each pick comes from the
      // difficulty with the biggest share still unplayed, so every game gets a similar mix.
      const at = qi => played[qkey(r.questions[qi])] || 0, chosen = [];
      if (r.custom) { shuffle(r.questions.map((_, qi) => qi)).sort((a, b) => at(a) - at(b)).slice(0, sizeOf(r)).forEach(qi => deck.push({ ri, qi, perm: shuffle(r.questions[qi].a.map((_, k) => k)) })); return; }
      const pools = [1, 2, 3].map(d => { const all = shuffle(r.questions.map((_, qi) => qi)).filter(qi => r.questions[qi].d === d).sort((a, b) => at(a) - at(b)); return { all, size: all.length }; });
      while (chosen.length < sizeOf(r)) {
        const live = shuffle(pools.filter(p => p.all.length)), share = p => p.all.filter(qi => !at(qi)).length / p.size;
        const best = live.sort((a, b) => share(b) - share(a) || at(a.all[0]) - at(b.all[0]))[0];
        chosen.push(best.all.shift());
      }
      chosen.sort((a, b) => r.questions[a].d - r.questions[b].d)
        .forEach(qi => { const q = r.questions[qi]; deck.push({ ri, qi, perm: q.type === "num" || q.type === "buzz" ? [] : q.type === "tf" ? [0, 1] : shuffle([0, 1, 2, 3]) }); });
    });
    return deck;
  }
  const qkey = League.qkey;
  const sizeOf = r => { const n = r.questions.length; if (r.custom) { const p = store.get("qn-played", {}), fresh = r.questions.filter(q => !p[qkey(q)]).length; return Math.min(fresh || n, Math.max(12, g.perRound === 99 ? n : g.perRound * 2)); } return g.perRound === 99 ? n : Math.min(n, r.cap || n, g.perRound * (r.big ? 2 : 1)); };
  function freshCount() { const played = store.get("qn-played", {}); return ROUNDS.filter(r => g.rounds.includes(r.id)).reduce((n, r) => n + r.questions.filter(q => !played[qkey(q)]).length, 0); }
  function markPlayed(q) { const p = store.get("qn-played", {}); p[qkey(q)] = Date.now(); store.set("qn-played", p); }

  function start(resume) {
    mode = "host"; document.body.className = "host"; loadCustom(); Sound.echo = echo; FB.echo = echo;
    const saved = store.get("qn-host", null);
    if (!resume && saved && !["lobby", "final", "league"].includes(saved.phase) && Date.now() - saved.savedAt < 6 * 3600e3) {
      app.innerHTML = `<section class="screen"><h1 class="logo">Welcome back</h1><p class="lead">You have a game in progress with code <b>${esc(saved.code)}</b> (${saved.mode === "wheel" ? `turn ${saved.idx + 1}` : `question ${saved.idx + 1} of ${saved.deck.length}`}).</p>
        <div class="row"><button class="btn gold" id="res">Carry on with that game</button><button class="btn ghost" id="fresh">Start a new game</button></div></section>`;
      $("#res").onclick = () => { g = saved; if (g.endAt && !g.pausedAt) g.endAt += Date.now() - g.savedAt; applyTheme(g.theme); if (g.phase === "question") g.phase = "reveal"; connect(g.code, 0); };
      $("#fresh").onclick = () => { store.del("qn-host"); start(true); };
      return;
    }
    // the same code every time, so one join link works for every game night
    let code = store.get("qn-code", ""); if (!/^[A-Z]{4}$/.test(code)) store.set("qn-code", code = code4());
    g = newGame(code);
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
    if (m.t === "watch") { onWatch(pc, { ...m, pid }); return; }
    if (watchers.has(pid)) { if (m.t === "need") onNeed(pc, m); return; }
    if (!g.players[pid]) return;
    if (m.t === "need") return onNeed(pc, m);
    if (m.t === "ping") { if (!conns.has(pid)) { conns.set(pid, pc); render(); sendState(pid); } return; }
    if (!conns.has(pid)) conns.set(pid, pc);
    route(pid, m);
  }
  setInterval(() => { // phones and screens that go quiet have left. They count as back the moment they speak again
    if (!g) return; const now = Date.now(); let changed = false;
    for (const [pid, c] of conns) if (now - c.last > 16000) { conns.delete(pid); changed = true; }
    for (const [id, c] of watchers) if (now - c.last > 16000) { watchers.delete(id); changed = true; }
    if (changed) { render(); maybeAllAnswered(); }
  }, 4000);
  function route(pid, m) {
    if (m.t === "ans") onAnswer(pid, m);
    else if (m.t === "react") onReact(pid, m);
    else if (m.t === "pic") onPic(pid, m);
    else if (m.t === "say") onSay(pid, m);
    else if (m.t === "fam") onFam(pid, m);
    else if (m.t === "buzz") onBuzz(pid);
    else if (g.phase === "event" && g.event) onEventMsg(pid, m);
  }
  function connect(code, tries) {
    startRelay(code);
    app.innerHTML = `<section class="screen"><h1 class="logo">${esc(TH().title)}</h1><p class="lead dots">${esc(TH().loading)}</p></section>`;
    if (peer) try { peer.destroy(); } catch {}
    peer = new Peer(PREFIX + code, peerOpts());
    peer.on("open", () => { showBanner(""); keepAwake(); save(); render(); });
    peer.on("connection", onConn);
    peer.on("disconnected", () => { showBanner("Reconnecting to the server…"); setTimeout(() => { try { if (!peer.destroyed) peer.reconnect(); } catch {} }, 1500); });
    peer.on("error", e => {
      if (e.type === "unavailable-id") {
        if (tries >= 6 && g.phase === "lobby" && g.idx < 0 && !Object.keys(g.players).length) { g.code = code4(); store.set("qn-code", g.code); return connect(g.code, tries + 1); }
        if (tries < 15) return setTimeout(() => connect(code, tries + 1), 2000); // old session still releasing the code
      }
      if (e.type === "network" || e.type === "server-error" || e.type === "socket-error" || e.type === "socket-closed") {
        showBanner("Can't reach the server. Retrying…");
        if (!peer.open) return setTimeout(() => connect(g.code, tries + 1), 3000);
      }
      console.warn("peer error", e.type, e);
    });
  }

  /* ----- watch-only copies of this screen, for other houses ----- */
  const watchers = new Map(); // id -> connection
  let secret = false, lastView = "", viewT = 0;
  function onWatch(conn, m) {
    const id = String(m.pid || "").slice(0, 24); if (!id) return null;
    conn.last = Date.now(); if (m.quiet && watchers.get(id) === conn) return id;
    if (!watchers.has(id) && g.phase !== "lobby" && !(g.ok || []).includes(id)) { ask(id, "A new watch-only screen", () => onWatch(conn, m), conn); return id; }
    letIn(id); watchers.set(id, conn); lastView = ""; view(); if (g.event && g.event.type === "guess") send(conn, { t: "inkall", ink }); if (g.phase === "lobby") render(); return id;
  }
  // people who turn up after the start have to be let in
  const asking = new Map(), letIn = id => { g.ok = [...new Set([...(g.ok || []), id])].slice(-60); save(); }; // saved, so a reload of this page doesn't ask again
  function ask(id, who, yes, conn) {
    if (asking.has(id)) { asking.get(id).yes = yes; return; }
    const el = document.createElement("div"); el.className = "askin"; el.innerHTML = `<span><b>${esc(who)}</b> wants to join</span><button type="button" class="btn gold small">Let in</button><button type="button" class="btn small ghostd">No</button>`;
    const a = { yes }; asking.set(id, a); document.body.append(el); Sound.play("pop"); send(conn, { t: "wait" });
    const [y, n] = el.querySelectorAll("button"), shut = () => { asking.delete(id); el.remove(); };
    y.onclick = () => { shut(); letIn(id); a.yes(); }; n.onclick = () => { shut(); send(conn, { t: "msg", text: "The host didn't let you in this time." }); };
  }
  // send what's on this screen, without the buttons, settings, hidden prize or the photos themselves (screens ask for those by id)
  function view() {
    clearTimeout(viewT); viewT = 0; if (!g || !watchers.size) return;
    const box = document.createElement("div"); box.innerHTML = app.innerHTML;
    box.querySelectorAll(".controls,.settings,.offer,.prizeover,.status .row,.chip button,.invite").forEach(x => x.remove());
    if (g.prizeShown && g.phase === "final" && !prizeClosed) box.insertAdjacentHTML("beforeend", `<div class="prizeover"><div class="prizebox"><div class="pt">🎁 There's a hidden prize! The host has the secret.</div></div></div>`);
    const pop = popping ? popping.cloneNode(true) : null; if (pop) { pop.querySelectorAll("button").forEach(x => x.remove()); box.append(pop); }
    box.querySelectorAll("[data-mid]").forEach(x => x.removeAttribute("src"));
    const html = box.innerHTML, k = g.phase + g.idx + html.replace(/stroke-dashoffset:[^;"]*/g, "").replace(/(id="rn">)\d*/, "$1").replace(/(id="wclock"[^>]*>)[^<]*/, "$1");
    if (k === lastView) return; lastView = k;
    const q = g.phase === "question" && item(g.idx), m = { t: "view", th: g.theme, phase: g.phase, html, limit: q ? limitFor(q.q) : 0, left: q ? limitFor(q.q) - (Date.now() - g.qStart) : 0 };
    if (wheel() && g.endAt) m.clock = { left: clockLeft(), off: !!g.pausedAt };
    for (const c of watchers.values()) send(c, m);
  }
  const viewSoon = () => { if (!viewT && watchers.size) viewT = setTimeout(view, 300); };
  new MutationObserver(viewSoon).observe(document.body, { childList: true, subtree: true, characterData: true });
  function echo(kind, v) { if (!g || !v || secret) return; for (const c of watchers.values()) send(c, { t: "do", kind, v }); }
  // photos, drawings and clips are sent only to a phone or screen that asks for one it's meant to show
  // with a big crowd, sending every full photo to every phone would swamp the host's internet, so ids ending in ~ get a small copy
  const tag = (id, n) => n > 6 ? id + "~" : id;
  const small = p => p.tiny || (p.tiny = !p.src ? Promise.resolve("") : new Promise(ok => { const im = new Image(); im.onerror = () => ok(p.src); im.onload = () => { const k = Math.min(1, 300 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = im.width * k; c.height = im.height * k; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); const t = c.toDataURL("image/jpeg", .6); ok(t.length < p.src.length ? t : p.src); }; im.src = p.src; }));
  function onNeed(conn, m) {
    const id = String(m.id || ""), it = id[0] === "q" && g.idx >= 0 && id === "q" + g.idx ? item(g.idx) : null, p = pics.get(id.replace("~", ""));
    if (it && it.q.img) send(conn, { t: "media", id, src: it.q.img }); else if (p) small(p).then(src => send(conn, { t: "media", id, src: id.endsWith("~") ? src : p.src, audio: p.audio }));
  }

  function onConn(conn) {
    let pid = null, wid = null;
    conn.on("data", m => {
      if (!m || typeof m !== "object") return;
      conn.last = Date.now();
      if (pid && g.players[pid] && !conns.has(pid) && m.t !== "join") { conns.set(pid, conn); render(); sendState(pid); }
      if (m.t === "join") { conn.joined = x => { pid = x; }; pid = onJoin(conn, m); }
      else if (m.t === "watch") wid = onWatch(conn, m);
      else if (m.t === "need") { if (pid && g.players[pid] || wid && watchers.has(wid)) onNeed(conn, m); }
      else if (pid && m.t !== "ping") route(pid, m);
    });
    conn.on("close", () => { if (wid && watchers.get(wid) === conn) { watchers.delete(wid); if (g.phase === "lobby") render(); } if (pid && conns.get(pid) === conn) { conns.delete(pid); render(); maybeAllAnswered(); } });
    conn.on("error", () => {});
  }
  function onJoin(conn, m) {
    const pid = String(m.pid || "").slice(0, 24) || rid(10);
    let name = String(m.name || "").trim().replace(/\s+/g, " ").slice(0, 16) || "Mystery guest";
    let p = g.players[pid];
    if (!p && g.phase !== "lobby" && g.phase !== "final" && g.phase !== "league" && !(g.ok || []).includes(pid)) { ask(pid, name, () => { if (onJoin(conn, m) && conn.joined) conn.joined(pid); }, conn); return null; }
    if (!p) {
      if (g.phase === "final" || g.phase === "league") { send(conn, { t: "msg", text: "This game has finished. Ask the host to start a new one." }); return null; }
      const taken = new Set(players().map(x => x.name.toLowerCase()));
      let base = name, n = 2; while (taken.has(name.toLowerCase())) name = `${base} ${n++}`;
      p = g.players[pid] = { pid, name, score: 0, streak: 0, joined: Date.now() };
      if (g.teams) { const c = [0, 1].map(t => players().filter(x => x.team === t && x !== p).length); p.team = c[0] <= c[1] ? 0 : 1; }
      Sound.play("pop");
    } else if (p.gone) { p.gone = false; }
    if (m.kid || m.young) p.kid = true; if (m.young && !p.met) p.young = true; p.met = true; p.far = !!m.far;
    if (g.phase === "lobby" && m.lg) { const d = League.decode(m.lg); if (League.newer(d) && (!offer || d.league.rev > offer.d.league.rev)) offer = { name: p.name, d }; }
    const old = conns.get(pid); if (old && old !== conn && !old.relay) try { old.close(); } catch {}
    conns.set(pid, conn);
    save(); render(); sendState(pid); if (g.event && g.event.type === "guess") send(conn, { t: "inkall", ink });
    return pid;
  }
  function onAnswer(pid, m) {
    if (g.phase !== "question" || m.n !== g.idx || g.answers[pid]) return;
    const it = item(g.idx), lim = limitFor(it.q) + late(pid), ms = Date.now() - g.qStart;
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
    const i = m.e | 0, now = Date.now(); if (i < 0 || i >= 6 || now - (reactAt[pid] || 0) < 600) return;
    reactAt[pid] = now; if (g.players[pid]) st(g.players[pid]).reacts++;
    if (document.querySelectorAll(".react").length >= 14) return; // keep floods smooth on an iPad
    const el = document.createElement("div"); el.className = "react";
    el.style.left = (8 + Math.random() * 84) + "%";
    el.innerHTML = `<span class="re">${REACTS()[i]}</span><span class="rn"></span>`; el.querySelector(".rn").textContent = g.players[pid]?.name || "";
    document.body.append(el); setTimeout(() => el.remove(), 3200); echo("react", [REACTS()[i], g.players[pid]?.name || ""]);
  }
  function onBuzz(pid) {
    if (g.phase !== "question" || !g.buzz || g.buzz.by || g.buzz.locked.includes(pid) || !item(g.idx).buzz) return;
    g.buzz.by = pid; clearTimeout(qTimer); Sound.play("buzz"); commit();
  }
  const famN = {};
  function onFam(pid, m) {
    const x = Fam.clean({ ...m.q, by: g.players[pid].name }); if (!x) return; if ((famN[pid] = (famN[pid] || 0) + 1) > 20) return;
    const n = Fam.take([x]); if (n < 0) return; send(conns.get(pid), { t: "famok", id: x.id });
    if (n) { Sound.play("pop"); if (g.phase === "lobby") { gather(); render(); } const t = `${x.by} sent in a question`; showBanner(t); setTimeout(() => { if (banner && banner.textContent === t) showBanner(""); }, 3500); }
  }
  // bring waiting questions into the lobby's rounds
  function gather() {
    if (!Fam.merge()) return; const had = id => ROUNDS.some(r => r.id === id), a = had("family"), b = had("photos"); loadCustom();
    if (!a && had("family")) g.rounds.push("family"); if (!b && had("photos")) g.rounds.push("photos"); save();
  }
  function onSay(pid, m) { if (g.phase === "question" && g.buzz && g.buzz.by === pid) { g.buzz.said = String(m.v || "").slice(0, 60); commit(); } }
  function judge(right) {
    const b = g.buzz, pid = b && b.by; if (!pid) return;
    if (right) { const frozen = g.cur.frozen === pid; g.answers[pid] = { ok: true, pts: frozen ? 0 : 500 * (g.cur.double ? 2 : 1), ms: Date.now() - g.qStart, frozen }; return reveal(); }
    b.locked.push(pid); b.by = null; b.said = ""; b.revealed = false; Sound.play("wrong");
    if (online().every(p => b.locked.includes(p.pid))) return reveal();
    g.buzzLimit = 10000; g.qStart = Date.now(); clearTimeout(qTimer); qTimer = setTimeout(reveal, 10400); commit();
  }
  /* ----- photos, drawings, voice clips and messages from phones -----
     They are encrypted on the way, passed on only to phones and screens in this game, and held
     only in memory: gone when the page closes. Never put them in g, which is saved. */
  const pics = new Map(); // id -> { id, pid, name, kind, src, audio, text, task }
  const popQueue = [], picAt = {};
  let popping = null, popT = 0;
  function onPic(pid, m) {
    const no = why => send(conns.get(pid), { t: "picno", why });
    if (!g.photos) return no("The host has turned this off.");
    const now = Date.now(); if (now - (picAt[pid] || 0) < 2500) return no("Slow down a moment, then try again.");
    const src = typeof m.src === "string" && m.src.length < 700000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(m.src) ? m.src : "", text = String(m.text || "").replace(/\s+/g, " ").trim().slice(0, 80);
    const audio = typeof m.audio === "string" && m.audio.length < 200000 && /^[A-Za-z0-9+/=]+$/.test(m.audio) ? m.audio : "", kind = m.kind === "drawing" ? "drawing" : "photo";
    if (!src && !text && !audio) return no("That didn't come through. Try again.");
    const e = g.event, task = !!m.task;
    if (task && !(g.phase === "event" && e && e.type === "photo" && e.stage === "snap" && (e.kind === "voice" ? audio : src))) return no("Too late, the challenge has closed.");
    picAt[pid] = now;
    const pic = { id: rid(8), pid, name: g.players[pid].name, kind, src, audio, text, task: task ? e.challenge : "" };
    if (task && e.subs[pid]) pics.delete(e.subs[pid]); // a retake replaces the first try
    pics.set(pic.id, pic); if (pics.size > 60) pics.delete(pics.keys().next().value);
    send(conns.get(pid), { t: "picok" }); Sound.play("pop");
    if (task) { e.subs[pid] = pic.id; save(); live(); sendState(pid); } else { popQueue.push(pic.id); nextPop(); }
  }
  // one at a time, and never over a question
  function nextPop() {
    if (popping || !g || g.phase === "question") return;
    let p; while (popQueue.length && !(p = pics.get(popQueue.shift())));
    if (!p) return;
    popping = document.createElement("div"); popping.className = `picpop ${p.src ? "" : "words"}`; const mine = popping;
    popping.innerHTML = `${p.src ? `<img data-mid="${p.id}" src="${p.src}" alt="${p.kind} from ${esc(p.name)}">` : ""}${p.audio ? `<button type="button" class="btn gold" data-play>🔊 Play again</button>` : ""}${p.text ? `<div class="pt">${esc(p.text)}</div>` : ""}<div class="pn">${p.audio ? "Voice clip " : p.src && p.kind === "drawing" ? "Drawn by " : "from "}${p.audio ? "from " : ""}${esc(p.name)}${p.audio && Sound.isMuted() ? ". The sound is muted." : ""}</div><button type="button" class="btn small" data-hide>Hide</button><button type="button" class="btn small ghostd" data-bin>Delete</button>`;
    popping.querySelector("[data-hide]").onclick = endPop;
    popping.querySelector("[data-bin]").onclick = () => { pics.delete(p.id); for (const x of online()) send(conns.get(x.pid), { t: "unpop", id: p.id }); endPop(); };
    document.body.append(popping); popT = setTimeout(endPop, p.src ? 9000 : 6000);
    for (const x of online()) if (x.far && x.pid !== p.pid) send(conns.get(x.pid), { t: "pop", id: p.id, name: p.name, text: p.text, kind: p.audio ? "voice" : p.src ? p.kind : "message" });
    if (p.audio) echo("clip", p.id);
    if (p.audio) {
      const play = async () => { FB.hush(); const len = await Sound.playClip(p.audio); if (popping === mine) { clearTimeout(popT); popT = setTimeout(endPop, (len + 5) * 1000); } else if (len) Sound.stopClip(); };
      popping.querySelector("[data-play]").onclick = play; play();
    }
  }
  function endPop() { clearTimeout(popT); Sound.stopClip(); if (popping) popping.remove(); popping = null; nextPop(); }
  function clearPics() { pics.clear(); popQueue.length = 0; endPop(); }
  function picSheet() {
    sheet("Tonight's photos and drawings", `<p class="muted-text">These aren't saved anywhere. They disappear when you start a new game or close the page. To keep one, press and hold it and choose Save.</p><div class="picgrid"></div>`, box => {
      const draw = () => {
        const list = [...pics.values()].filter(p => p.src), el = $(".picgrid", box);
        el.innerHTML = list.map(p => `<figure><img src="${p.src}" alt="Photo from ${esc(p.name)}"><figcaption><b>${esc(p.name)}</b> ${esc(p.text || p.task)}</figcaption><button type="button" class="btn small ghostd" data-bin="${p.id}">Delete</button></figure>`).join("") || "<p>Nothing left.</p>";
        el.querySelectorAll("[data-bin]").forEach(b => b.onclick = () => { pics.delete(b.dataset.bin); draw(); });
      };
      draw();
    });
  }
  /* ----- party games, spread between the rounds ----- */
  const PARTY_GAMES = { vote: "Everyone votes (photos, drawings and voices)", guess: "Draw and guess", who: "Who said that?" };
  function planParty() {
    const kinds = Object.keys(PARTY_GAMES).filter(k => g.party[k]).sort(() => Math.random() - .5), R = g.rounds.length; g.slots = {}; g.vk = Math.floor(Math.random() * 3);
    kinds.forEach((k, i) => { let at = Math.max(1, Math.round((i + 1) * R / (kinds.length + 1))); while (g.slots[at] && at < R) at++; if (at < R) g.slots[at] = k; });
  }
  const unused = (key, list) => { let u = store.get(key, []).filter(x => list.includes(x)); if (u.length >= list.length) u = []; const w = FB.pick(list.filter(x => !u.includes(x))); store.set(key, [...u, w]); return w; };
  function goParty(kind) {
    const on = online(); if (on.length < (kind === "who" ? 3 : 2)) return false;
    let ev;
    if (kind === "vote") {
      const type = FB.pick(["photo", "draw", "voice"]), key = type === "voice" ? "voicegame" : type;
      ev = { type: "photo", kind: type, title: FB.TITLES[key], challenge: FB.pick({ photo: FB.PHOTOS, draw: FB.DRAWINGS, voice: PARTY.voices }[type]), stage: "snap", subs: {}, votes: {} };
      ev.text = FB.fill(FB.pick(FB.L[key]), { challenge: ev.challenge });
    } else if (kind === "guess") {
      ev = { type: "guess", title: "Draw and guess!", turn: 0, turns: Math.min(wheel() ? 1 : 3, on.length), done: {}, text: FB.pick(FB.L.guess) }; newTurn(ev);
    } else ev = { type: "who", title: "Who said that?", stage: "write", prompt: unused("qn-prompts", PARTY.prompts), ans: {}, votes: {}, k: 0, text: FB.pick(FB.L.who) };
    ev.party = true; g.event = ev; g.phase = "event"; Sound.play("crackle"); const ms = g.frosty ? FB.staticBurst() : 0; echo("static", 1); commit(); if (g.frosty) speak(ev.text, ms); g.line = ""; return true;
  }
  function partyNext() {
    const e = g.event;
    if (e.type === "photo" && !e.resolved) return photoStep();
    if (e.type === "guess") { if (e.stage === "draw") return endTurn(); if (e.turn + 1 < e.turns) { e.turn++; newTurn(e); Sound.play("start"); return commit(); } }
    if (e.type === "who") {
      if (e.stage === "write") {
        e.order = Object.keys(e.ans).filter(p => g.players[p]).sort(() => Math.random() - .5).slice(0, wheel() ? 3 : 6);
        if (e.order.length > 1) { e.stage = "guess"; e.votes = {}; Sound.play("reveal"); return commit(); }
      } else if (e.stage === "guess") return showAuthor();
      else if (e.k + 1 < e.order.length) { e.k++; e.votes = {}; e.stage = "guess"; Sound.play("start"); return commit(); }
    }
    clearInterval(liveTimer); FB.hush(); g.event = null; return startIntro();
  }
  /* draw and guess */
  let ink = [];
  const INKS = ["#1d1d24", "#d9362b", "#f28c28", "#17824a", "#2463c9", "#8e3fc0"];
  function newTurn(e) {
    const on = online(), fresh = on.filter(p => !e.done[p.pid]), who = FB.pick(fresh.length ? fresh : on); ink = [];
    e.stage = "draw"; e.drawer = who.pid; e.done[who.pid] = 1; e.word = unused("qn-words", PARTY.words); e.swapped = false; e.got = {}; e.feed = []; e.start = Date.now(); e.dur = 90000;
    toAll({ t: "inkall", ink });
  }
  function toAll(m, but) { for (const [pid, c] of conns) if (pid !== but && g.players[pid]) send(c, m); for (const c of watchers.values()) send(c, m); }
  const plain = t => String(t).toLowerCase().normalize("NFD").replace(/[^a-z0-9 ]/g, "").replace(/^(a|an|the) /, "").replace(/ /g, "").replace(/s$/, "");
  function near(a, b) { // one slip of the finger is fine in a longer word
    if (a === b) return true; if (b.length < 5 || Math.abs(a.length - b.length) > 1) return false;
    let i = 0, j = 0, off = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++off > 1) return false; if (a.length > b.length) i++; else if (a.length < b.length) j++; else { i++; j++; } }
    return off + (a.length - i) + (b.length - j) <= 1;
  }
  function onInk(pid, m) {
    const e = g.event; if (e.stage !== "draw" || pid !== e.drawer) return;
    if (m.t === "swap") { if (!e.swapped && !ink.length) { e.swapped = true; e.word = unused("qn-words", PARTY.words); e.start = Date.now(); commit(); } return; }
    if (m.undo) ink.pop();
    else {
      const p = Array.isArray(m.p) ? m.p.slice(0, 800).map(x => Math.max(0, Math.min(640, x | 0))) : []; if (p.length < 2 || ink.length > 400) return;
      if (m.go) ink.push({ c: INKS.includes(m.c) ? m.c : INKS[0], p }); else if (ink.length && ink.at(-1).p.length < 6000) ink.at(-1).p.push(...p); else return;
    }
    paintInk($("#ink"), ink); toAll(m.undo ? { t: "ink", undo: 1 } : { t: "ink", go: !!m.go, c: m.go ? ink.at(-1).c : "", p: m.p.slice(0, 800).map(x => x | 0) }, pid);
  }
  function onGuess(pid, m) {
    const e = g.event; if (e.stage !== "draw" || pid === e.drawer || e.got[pid]) return;
    const v = String(m.v || "").trim().slice(0, 30), a = plain(v), b = plain(e.word), name = g.players[pid].name; if (!a) return;
    if (near(a, b)) {
      const pts = Math.round(500 + 500 * Math.max(0, 1 - (Date.now() - e.start) / e.dur)); e.got[pid] = pts; g.players[pid].score += pts; if (g.players[e.drawer]) g.players[e.drawer].score += 200;
      e.feed.push([name, ""]); toAll({ t: "feed", name, v: "" }); Sound.play("right"); save(); live(); sendState(pid); sendState(e.drawer);
      if (online().every(p => p.pid === e.drawer || e.got[p.pid])) endTurn();
    } else { e.feed.push([name, v]); toAll({ t: "feed", name, v }); live(); }
  }
  function endTurn() { const e = g.event; if (e.stage !== "draw") return; e.stage = "done"; const n = Object.keys(e.got).length; e.text = n ? FB.fill(FB.pick(FB.L.guessed), { word: e.word, name: g.players[e.drawer]?.name || "", n }).replace(/^./, c => c.toUpperCase()) : `It was "${e.word}". Nobody got it. I blame the artist.`; Sound.play("reveal"); commit(); if (g.frosty) FB.say(e.text); }
  /* who said that */
  function showAuthor() {
    const e = g.event, a = e.order[e.k]; e.stage = "show"; e.right = Object.keys(e.votes).filter(p => e.votes[p] === a && g.players[p]); const fooled = Object.keys(e.votes).filter(p => p !== a && e.votes[p] !== a).length;
    e.right.forEach(p => { g.players[p].score += 300; }); if (g.players[a]) g.players[a].score += fooled * 100; e.fooled = fooled; Sound.play("reveal"); commit();
  }
  const entries = e => Object.entries(e.subs).filter(([pid, id]) => g.players[pid] && pics.has(id));
  function photoStep() { // sending, then voting, then the result
    const e = g.event, subs = entries(e);
    if (e.stage === "snap" && subs.length > 1) { e.stage = "vote"; e.text = FB.pick(FB.L.photovote); Sound.play("reveal"); commit(); FB.say(e.text); return; }
    e.resolved = true; e.stage = "done"; e.winners2 = [];
    const tally = {}; Object.values(e.votes).forEach(t => { tally[t] = (tally[t] || 0) + 1; });
    if (subs.length === 1) e.winners2 = [subs[0][0]];
    else if (subs.length) { const max = Math.max(...subs.map(([pid]) => tally[pid] || 0)); if (max) e.winners2 = subs.filter(([pid]) => tally[pid] === max).map(([pid]) => pid); }
    e.winners2.forEach(pid => { g.players[pid].score += 300; });
    e.text = e.winners2.length ? FB.fill(FB.pick(FB.L.photowin), { name: e.winners2.map(pid => g.players[pid].name).join(" and ") }) : subs.length ? "Nobody voted? Then nobody wins. Simple." : "Not one of you joined in? I did my hair for this.";
    Sound.play("right"); commit(); FB.say(e.text);
  }
  function onEventMsg(pid, m) {
    const e = g.event;
    if (e.type === "guess") { if (m.t === "ink" || m.t === "swap") onInk(pid, m); else if (m.t === "guess") onGuess(pid, m); return; }
    if (e.type === "who") {
      if (m.t === "wrote" && e.stage === "write") { const v = String(m.v || "").replace(/\s+/g, " ").trim().slice(0, 100); if (!v) return; e.ans[pid] = v; save(); live(); sendState(pid); if (online().every(p => e.ans[p.pid])) setTimeout(() => { if (g.event === e && e.stage === "write") partyNext(); }, 800); }
      if (m.t === "vote" && e.stage === "guess" && pid !== e.order[e.k] && m.target !== pid && g.players[m.target]) { e.votes[pid] = m.target; save(); live(); sendState(pid); if (online().every(p => p.pid === e.order[e.k] || e.votes[p.pid])) setTimeout(() => { if (g.event === e && e.stage === "guess") showAuthor(); }, 600); }
      return;
    }
    if (e.type === "photo" && m.t === "vote" && e.stage === "vote") { const t = String(m.target || ""); if (t !== pid && entries(e).some(x => x[0] === t)) { e.votes[pid] = t; save(); live(); sendState(pid); } return; }
    if (e.type === "sabotage" && m.t === "vote" && !e.resolved) { const t = String(m.target || ""); if (g.players[t] && t !== pid) { e.votes[pid] = t; save(); live(); sendState(pid); } }
    if (e.type === "taprace" && m.t === "taps" && !e.done) { const n = Math.max(0, Math.min(m.n | 0, 250)); if (n >= (e.taps[pid] || 0)) e.taps[pid] = n; }
    if (e.type === "gamble" && m.t === "wager" && !e.resolved) { const pct = [0, 25, 50, 100].includes(m.pct) ? m.pct : 0; e.wagers[pid] = pct; save(); live(); sendState(pid); }
  }
  function maybeAllAnswered() {
    if (g.phase !== "question" || item(g.idx).buzz) return;
    const on = online();
    const over = Date.now() - g.qStart > limitFor(item(g.idx).q);
    if (on.length && on.every(p => g.answers[p.pid] || over && !p.young)) { clearTimeout(qTimer); qTimer = setTimeout(reveal, 700); }
  }

  function send(conn, m) { try { if (conn && conn.open) conn.send(m); } catch {} }
  function sendState(pid) { const c = conns.get(pid); if (c) send(c, stateFor(pid)); }
  function broadcast() { for (const pid of conns.keys()) sendState(pid); }
  function farFor(pid) {
    const f = {}, rows = () => ranked().slice(0, 20).map(p => [p.name, fmt(p)]);
    if (g.phase === "spin") f.board = rows();
    f.line = g.frosty && g.phase === "event" && g.event ? g.event.text : g.line || "";
    if (g.phase === "lobby") f.names = players().map(p => p.name);
    if (g.phase === "reveal") {
      const it = item(g.idx); f.fact = it.q.fact || ""; f.board = rows(); f.line = g.frosty ? g.quip || "" : "";
      f.right = players().filter(p => g.answers[p.pid]?.ok).sort((a, b) => g.answers[a.pid].ms - g.answers[b.pid].ms).map(p => [p.name, g.answers[p.pid].frozen ? "frozen" : wheel() ? (g.answers[p.pid].pts >= 1000 ? "+1 piece" : "✓") : "+" + g.answers[p.pid].pts]);
      if (it.num) f.right = Object.entries(g.answers).sort((a, b) => a[1].place - b[1].place).slice(0, 8).map(([x, a]) => [g.players[x]?.name, `said ${a.value}`]);
    }
    if (g.phase === "standings" && g.stand) f.board = g.stand.rows.map(x => [x.name, x.score, x.gain > 0 ? "+" + x.gain : ""]);
    if (g.phase === "awards") f.awards = (g.awards || []).map(a => [a.title, a.name, a.detail]);
    if (g.phase === "forfeit") f.forfeits = (g.forfeit || []).map(x => [x.name, x.sips, x.give]);
    if (g.phase === "final") f.board = rows();
    if (g.phase === "league") f.board = League.tableWithMoves(League.load()).map(x => [x.name, x.pts, x.gain ? "+" + x.gain : ""]);
    if (g.phase === "event" && g.event) { const e = g.event, n = id => g.players[id]?.name || ""; if (e.type === "steal") f.news = `−${e.amt} ${n(e.from)}, +${e.amt} ${n(e.to)}`; if (e.type === "freeze") f.news = `${n(e.target)} is frozen`; if (e.type === "taprace" && e.done) f.board = Object.entries(e.taps).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([x, t]) => [n(x), t, e.prizes[x] ? "+" + e.prizes[x] : ""]); }
    return f;
  }
  function stateFor(pid) {
    const p = g.players[pid], rk = ranked(), rank = rk.indexOf(p) + 1;
    const s = { t: "state", pics: g.photos, th: g.theme, phase: g.phase, code: g.code, name: p.name, score: p.score, rank, of: rk.length, team: g.teams && p.team != null ? TH().teams[p.team] : "" };
    if (g.idx >= 0 && g.idx < g.deck.length && g.phase !== "lobby") {
      const it = item(g.idx), rNum = g.rounds.indexOf(it.r.id) + 1;
      s.round = { title: it.r.title, blurb: it.r.blurb, num: rNum, of: g.rounds.length };
      if (g.phase === "question" || g.phase === "reveal") {
        if (it.buzz && g.buzz) s.buzz = { said: g.buzz.said || "", by: g.buzz.by ? g.players[g.buzz.by]?.name || "" : "", you: g.buzz.by === pid ? "first" : g.buzz.locked.includes(pid) ? "locked" : "" };
        s.q = { n: g.idx, num: g.idx + 1, of: g.deck.length, type: it.q.type || "", photo: !!it.q.img, text: it.q.q, emoji: it.q.emoji || "", flag: it.q.flag || "", answers: it.answers, limit: limitFor(it.q) + late(pid), remaining: Math.max(0, limitFor(it.q) + late(pid) - (Date.now() - g.qStart)) };
        if (it.buzz) { s.q.limit = limitFor(it.q); s.q.remaining = Math.max(0, s.q.limit - (Date.now() - g.qStart)); }
        if (p.young && it.answers.length === 4) { const w = [0, 1, 2, 3].filter(i => i !== it.correct); s.q.cut = w[(g.idx + p.joined) % 3]; }
        if (p.far) { if (it.q.img) s.q.mid = "q" + g.idx; if (it.q.type === "music") s.q.tune = it.q.tune; }
        const a = g.answers[pid]; if (a) s.my = { choice: a.choice, value: a.value }; if (a && a.author) s.q.mine = true; if (it.q.by) s.q.by = it.q.by;
        s.mod = { double: !!g.cur.double, quick: !!g.cur.quick, frozen: g.cur.frozen === pid, wager: (g.cur.wager || {})[pid] || 0 };
      }
      if (g.phase === "event" && g.event) {
        const e = g.event;
        s.event = { type: e.type, title: e.title, challenge: e.challenge || "", amt: e.amt || 0, resolved: !!e.resolved, you: e.from === pid ? "robbed" : e.to === pid ? "gifted" : e.target === pid ? "frozen" : "" };
        if (e.type === "sabotage") { s.event.cands = ranked().filter(x => x.pid !== pid).map(x => ({ pid: x.pid, name: x.name })); s.event.myVote = e.votes[pid] || ""; s.event.targetName = e.target ? g.players[e.target]?.name || "" : ""; }
        s.event.party = !!e.party;
        if (e.type === "guess") {
          const me = pid === e.drawer; s.event.stage = e.stage; s.event.turn = e.turn; s.event.turns = e.turns; s.event.me = me; s.event.drawer = g.players[e.drawer]?.name || ""; s.event.got = e.got[pid] || 0; if (me) s.event.earned = Object.keys(e.got).length * 200;
          if (me || e.stage === "done") s.event.word = e.word; if (me) s.event.canSwap = !e.swapped; s.event.hint = e.word.split(" ").map(w => w.length).join(", ");
          s.left = Math.max(0, e.start + e.dur - Date.now());
        }
        if (e.type === "who") {
          s.event.stage = e.stage; s.event.prompt = e.prompt; s.event.mine = e.ans[pid] || ""; s.event.myVote = e.votes[pid] || "";
          if (e.stage !== "write") { const a = e.order[e.k]; s.event.k = e.k; s.event.n = e.order.length; s.event.says = e.ans[a]; s.event.own = a === pid; s.event.cands = ranked().filter(x => x.pid !== pid && e.ans[x.pid]).map(x => ({ pid: x.pid, name: x.name })).sort((x, y) => x.name.localeCompare(y.name)); if (e.stage === "show") { s.event.author = g.players[a]?.name || ""; s.event.right = e.right.includes(pid); s.event.fooled = e.fooled; } }
        }
        if (e.type === "photo") { s.event.stage = e.stage; s.event.kind = e.kind; s.event.sent = !!e.subs[pid]; s.event.won = !!e.resolved && e.winners2.includes(pid); s.event.myVote = e.votes[pid] || ""; s.event.targetName = e.resolved ? e.winners2.map(x => g.players[x]?.name).join(" and ") : ""; if (e.stage === "vote") s.event.cands = entries(e).filter(x => x[0] !== pid).map(x => ({ pid: x[0], name: g.players[x[0]].name, mid: tag(x[1], Object.keys(e.subs).length) })); if (e.resolved && p.far) s.event.wins = entries(e).filter(x => e.winners2.includes(x[0])).map(x => ({ name: g.players[x[0]].name, mid: x[1] })); }
        if (e.type === "taprace") { s.event.startsIn = e.start - Date.now(); s.event.dur = e.dur; s.event.done = !!e.done; s.event.prize = (e.prizes || {})[pid] || 0; }
        if (e.type === "gamble") s.event.myWager = e.wagers[pid] ?? null;
      }
      if (g.phase === "reveal") { const a = g.answers[pid]; s.correct = it.correct; s.correctText = it.num ? String(it.q.n) : it.buzz ? it.q.answer : it.answers[it.correct]; s.my = a ? { choice: a.choice, value: a.value, ok: a.ok, pts: a.pts, frozen: a.frozen, place: a.place || 0, author: !!a.author } : null; s.streak = p.streak; s.wagerRes = (g.wagerRes || {})[pid] || 0; }
    }
    if (g.phase === "forfeit") { const f = (g.forfeit || []).find(x => x.pid === pid); s.forfeit = f ? { sips: f.sips, give: f.give, why: f.why } : null; s.kid = !!p.kid; }
    if (g.phase === "standings" && g.stand) { const x = g.stand.rows.find(r => r.pid === pid); s.stand = { title: g.stand.title, num: g.stand.num, gain: x ? x.gain : 0, mv: x ? x.mv : 0, star: !!(x && x.star), leader: g.stand.rows[0]?.name || "" }; }
    if (g.phase === "final") s.prize = !!g.prizeShown && rank === 1;
    if (g.phase === "final" || g.phase === "intro") s.star = g.theme === "birthday" ? g.star : "";
    if (g.phase === "league") { const rows = League.tableWithMoves(League.load()), x = rows.find(r => r.name.toLowerCase() === p.name.toLowerCase()); s.lg = { pos: x ? x.pos : 0, of: rows.length, pts: x ? x.pts : 0, gain: x ? x.gain : 0, leader: rows[0]?.name || "" }; }
    if (wheel() && g.phase !== "lobby") { const c = catOf(g.cat); s.wheel = { w: p.w || {}, turn: g.idx + 1, cat: [c[1], c[2], c[3]], news: g.news || "", finals: g.finalists.map(x => g.players[x]?.name).filter(Boolean), me: g.finalists.includes(pid), won: g.won === pid, winner: g.players[g.won]?.name || "", mins: g.clock, host: FB.me.short, baron: !!g.baron }; s.clock = { left: clockLeft(), off: !!g.pausedAt || !g.endAt }; if (s.q) s.q.of = 0; if (s.round) s.round.title = c[1]; }
    if (p.far) s.far = farFor(pid);
    s.young = !!p.young;
    if (g.phase === "awards") s.awards = (g.awards || []).filter(a => a.pid === pid).map(a => a.title);
    if (g.phase === "final") { s.top = rk.slice(0, 3).map(x => ({ name: x.name, score: fmt(x) })); if (g.teams) { const ts = teamScores(); s.teamWin = ts[0].avg === ts[1].avg ? "draw" : ts[0].avg > ts[1].avg ? TH().teams[0] : TH().teams[1]; } }
    return s;
  }

  /* ----- the wheel game: fill six colours before the host's clock runs out ----- */
  const tally = p => { p.score = piecesOf(p.w) * 1000 + Math.min(p.sp || 0, 900); };
  const clockLeft = () => g.endAt ? g.endAt - (g.pausedAt || Date.now()) : g.clock * 60000;
  const catOf = id => WEDGES.find(x => x[0] === id) || ["wild", g.wildTitle || "Family special", "⭐", "#fff6e6", []];
  function addPiece(p) { const open = WEDGES.filter(x => (p.w[x[0]] || 0) < 2); if (!open.length) return false; const k = FB.pick(open)[0]; p.w[k] = (p.w[k] || 0) + 1; return true; }
  function losePiece(p) { const has = WEDGES.filter(x => p.w[x[0]]); if (!has.length) return false; p.w[FB.pick(has)[0]]--; return true; }
  // events and party games score points as usual; here that turns into pieces won and lost
  function settle() {
    const up = [], down = [], ch = players().map(p => { p.w = p.w || {}; const was = p.score; tally(p); return [p, was - p.score]; }), top = Math.max(0, ...ch.map(x => x[1]));
    for (const [p, d] of ch) { if (top >= 100 && d === top && addPiece(p)) up.push(p.name); if (d < 0 && losePiece(p)) down.push(p.name); tally(p); }
    const list = l => l.length > 3 ? `${l.length} players` : l.join(" and ");
    g.news = [up.length ? `${list(up)} won a piece!` : "", down.length ? `${list(down)} lost a piece!` : ""].filter(Boolean).join(" ");
  }
  function pickTurn() {
    const played = store.get("qn-played", {}), used = new Set(g.deck.map(d => d.ri + ":" + d.qi)), turn = g.deck.length;
    const from = ids => ROUNDS.flatMap((r, ri) => ids.includes(r.id) ? r.questions.map((q, qi) => ({ ri, qi, q, at: played[qkey(q)] || 0 })).filter(x => !used.has(ri + ":" + x.qi)) : []);
    let cat = "", pool = [];
    if (turn % 4 === 3 && !g.finalists.length) { pool = from(["family", "photos"]).filter(x => !x.at); g.wildTitle = "Family special"; if (!pool.length) { const t = ROUNDS.find(r => r.theme && r.theme === g.theme); if (t) { pool = from([t.id]); g.wildTitle = t.title; } } if (pool.length) cat = "wild"; }
    if (!cat) { const c = FB.pick(WEDGES.filter(x => x[0] !== g.cat)); cat = c[0]; pool = from(c[4]); if (!pool.length) { g.deck = g.deck.slice(-1); return pickTurn(); } }
    const want = g.finalists.length ? 3 : turn < 6 ? 1 : turn < 16 ? 2 : FB.pick([1, 2, 3]), old = Math.min(...pool.map(x => x.at)); pool = pool.filter(x => x.at === old || !x.at);
    const x = FB.pick(pool.some(y => y.q.d === want) ? pool.filter(y => y.q.d === want) : pool), n = x.q.type === "tf" ? 2 : x.q.a.length;
    const perm = [...Array(n).keys()]; if (x.q.type !== "tf") perm.sort(() => Math.random() - .5);
    g.cat = cat; g.deck.push({ ri: x.ri, qi: x.qi, perm }); g.idx = g.deck.length - 1;
  }
  function goSpin() {
    if (g.phase === "event" && g.event && g.event.winners) for (const pid of g.event.winners) if (g.players[pid]) g.players[pid].score += 250;
    clearInterval(liveTimer); FB.hush(); g.event = null; settle();
    if (!g.endAt) g.endAt = Date.now() + g.clock * 60000;
    if (clockLeft() <= 0) { g.baron = true; return endGame(); }
    g.finalists = players().filter(p => piecesOf(p.w) === 12).map(p => p.pid);
    pickTurn(); g.phase = "spin"; g.spinAt = Date.now(); Sound.play("jingle");
    const f = g.finalists.map(x => g.players[x].name), who = f.length > 2 ? `${f.length} of you` : f.join(" and ");
    g.line = f.length ? FB.fill(FB.pick(PARTY.wheel.final), { name: who }) : g.idx && g.frosty && Math.random() < .5 ? FB.fill(FB.pick(PARTY.wheel.spin), names()) : "";
    commit(); if (g.frosty && g.line) speak(g.line, 700);
  }
  function wheelNext() {
    if (g.won) return endGame(); if (clockLeft() <= 0 || players().some(p => piecesOf(p.w) === 12)) return goSpin();
    const n = g.deck.length;
    if (n % 7 === 0 && g.todo.length && goParty(g.todo[0])) { g.todo.shift(); return; }
    if (g.frosty && g.sinceEvent >= 3 && Math.random() < .55) {
      makeEvent(); g.phase = "event"; Sound.play("crackle"); const ms = FB.staticBurst(); echo("static", 1);
      if (g.event.type === "taprace") g.event.start = Date.now() + ms + 6500; commit(); speak(g.event.text, ms); return;
    }
    return goSpin();
  }
  function wheelReveal(before) {
    const best = [];
    for (const p of players()) {
      const a = g.answers[p.pid]; p.w = p.w || {};
      if (a && a.ok && !a.frozen) { p.sp = (p.sp || 0) + Math.round(a.pts / (g.cur.double ? 100 : 50)); if (g.cat === "wild") addPiece(p); else p.w[g.cat] = Math.min(2, (p.w[g.cat] || 0) + (g.cur.double ? 2 : 1)); if (g.finalists.includes(p.pid)) best.push([a.ms, p]); }
      tally(p); if (a) a.pts = a.ok && !a.frozen ? p.score - before[p.pid] : 0;
    }
    if (best.length) { const p = best.sort((a, b) => a[0] - b[0])[0][1]; g.won = p.pid; p.score = Math.max(...players().map(x => x.score)) + 1000; }
  }
  function pauseClock() { if (g.pausedAt) { g.endAt += Date.now() - g.pausedAt; g.pausedAt = 0; } else g.pausedAt = Date.now(); commit(); }
  setInterval(() => {
    if (!g || !wheel() || !g.endAt || ["lobby", "awards", "final", "league"].includes(g.phase)) return;
    const left = clockLeft(), el = $("#wclock"), t = clockText(left); if (el && el.textContent !== t) { el.textContent = t; el.classList.toggle("hot", left < 300000); }
    if (g.pausedAt) return; if (left <= 0 && g.phase === "spin") { g.baron = true; return endGame(); }
    for (const m of [30, 15, 5, 1]) if (left < m * 60000 && left > m * 60000 - 20000 && m < g.clock && !g.marks[m] && ["spin", "reveal"].includes(g.phase)) { g.marks[m] = 1; Sound.play("crackle"); if (g.frosty) FB.say(FB.fill(FB.pick(PARTY.wheel.clock), { n: m === 1 ? "One minute" : `${m} minutes` })); }
  }, 1000);
  function rSpin() {
    const c = catOf(g.cat), i = WEDGES.indexOf(c), fresh = Date.now() - g.spinAt < 2600, rk = ranked(), f = g.finalists.map(x => g.players[x]?.name).filter(Boolean);
    app.innerHTML = `<div class="stage">${topbar(`<span class="pill">Turn ${g.idx + 1}</span>`)}
      <div class="spinrow"><div class="spinbox"><div class="pin" aria-hidden="true">▼</div>${wheelSvg(null, true, i < 0 ? 720 : 1080 - i * 60).replace('class="spin"', fresh ? 'class="spin"' : 'class="spin done"')}</div>
        <div class="spintext"><div class="${fresh ? "late" : ""}">${f.length ? `<div class="kicker">Final question for ${esc(f.length > 3 ? f.length + " players" : f.join(" and "))}</div>` : ""}<h2><span aria-hidden="true">${c[2]}</span> ${esc(c[1])}</h2><p>${f.length ? "Get this right with a full wheel and you win the game." : g.cat === "wild" ? "Get it right for a piece of any colour." : "Get it right for a piece of this colour. Two pieces fill it."}</p></div>${g.news ? `<div class="fact">${esc(g.news)}</div>` : ""}${g.line ? `<div class="fbline small">${FB.svg("live mini")}<div class="bubble">${esc(g.line)}</div></div>` : ""}</div></div>
      <ol class="wheels ${rk.length > 10 ? "many" : ""}">${rk.map(p => `<li class="${g.finalists.includes(p.pid) ? "full" : ""}">${wheelSvg(p.w || {})}<span>${esc(p.name)}</span></li>`).join("")}</ol>
      <div class="controls"><button class="btn ghost small" id="pause">${g.pausedAt ? "Start the clock again" : "Pause the clock"}</button><button class="btn gold" id="go">Ask the question</button></div></div>`;
    $("#go").onclick = next; $("#go").focus(); $("#pause").onclick = pauseClock;
  }
  function rWheelIntro() {
    app.innerHTML = `<div class="stage">${topbar()}<div class="intro"><h2>Beat the clock</h2><div class="rules">${wheelSvg({ film: 2, music: 1, food: 2, geo: 1 }, true)}<ol><li>The wheel picks a category and everybody answers.</li><li>Get it right to win a piece. Two pieces fill a colour.</li><li>Fill all six, then get one final question right to win.</li><li>If the ${g.clock} minutes run out first, <b>${esc(FB.me.short)} wins</b>.</li></ol></div>${g.line ? `<div class="fbline">${FB.svg("live")}<div class="bubble">${esc(g.line)}</div></div>` : ""}<button class="btn gold" id="go">Start the clock</button></div></div>`;
    $("#go").onclick = next; $("#go").focus();
  }

  /* ----- flow ----- */
  function begin() {
    g.rounds = ROUNDS.filter(r => g.rounds.includes(r.id)).map(r => r.id);
    if (!g.rounds.length) return;
    FB.unlock(); g.won = ""; g.baron = false; g.endAt = 0; g.pausedAt = 0; g.marks = {}; g.finalists = []; g.cat = ""; g.news = ""; g.todo = Object.keys(g.party).filter(k => g.party[k]).sort(() => Math.random() - .5);
    if (wheel()) g.rounds = [...WEDGES.flatMap(x => x[4]), "family", "photos"];
    g.deck = wheel() ? [] : makeDeck(); g.idx = wheel() ? -1 : 0; g.prevRanks = {}; g.standRanks = {}; g.stand = null; g.prizeShown = false; g.mod = {}; g.cur = {}; g.sinceEvent = 0; g.lastEvent = ""; g.event = null;
    for (const p of Object.values(g.players)) { p.score = 0; p.streak = 0; p.st = null; p.w = {}; p.sp = 0; }
    g.awards = null; g.roundStart = {}; g.lastWrong = [];
    g.recorded = false; planParty(); clearPics(); g.phase = "intro"; Sound.play("jingle");
    if (g.theme === "birthday" && g.star) setTimeout(() => { if (g.phase === "intro" && g.idx === 0) Sound.tune(TUNES.birthday); }, g.frosty ? 11000 : 800);
    if (g.frosty) { g.line = FB.fill(FB.pick(FB.L.hello), { starline: g.star ? `Tonight is all about ${g.star}, who is getting older by the minute.` : "Somebody here is getting older, and it shows." }); Sound.play("crackle"); const ms = FB.staticBurst(); echo("static", 1); commit(); speak(g.line, ms); }
    else { g.line = ""; commit(); }
  }
  function makeEvent() {
    const rk = ranked(), leader = rk[0], last = rk[rk.length - 1], v = names();
    const opts = [], add = (t, w) => { if (t !== g.lastEvent) for (let i = 0; i < w; i++) opts.push(t); };
    add("double", 3); add("quick", 2); if (wheel() && clockLeft() > 480000) add("clock", 3); add("challenge", 2); add("taunt", 1);
    if (online().length >= 2) add("taprace", 3);
    if (online().length >= 3) add("sabotage", 3);
    if (!wheel() && rk.some(p => p.score > 0)) add("gamble", 3);
    if (rk.length >= 2 && leader.score > 0 && leader !== last) { add("steal", 2); add("freeze", 2); }
    const type = (window.__qnForce && opts.includes(window.__qnForce)) ? window.__qnForce : FB.pick(opts), ev = { type, title: FB.TITLES[type] }; v.tapTitle = TH().tap.title; window.__qnForce = null;
    g.lastEvent = type; g.sinceEvent = 0;
    if (type === "clock") { g.endAt -= 120000; ev.title = "Time thief!"; ev.text = FB.pick(PARTY.wheel.thief); g.event = ev; return; }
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
    e.text = order.length ? FB.fill(FB.pick(FB.L.tapwin), { tapDid: `${TH().tap.many} ${TH().tap.did}`, name: g.players[order[0][0]]?.name || "", n: order[0][1] }) : "Not a single tap. I'm almost proud.";
    Sound.play("right"); commit(); FB.say(e.text);
  }
  function askQuestion() {
    if (g.phase === "event" && g.event && g.event.winners) for (const pid of g.event.winners) if (g.players[pid]) g.players[pid].score += 250;
    clearInterval(liveTimer); FB.hush(); g.event = null; g.line = ""; g.wagerRes = {};
    g.cur = g.mod || {}; g.mod = {}; g.sinceEvent++;
    markPlayed(item(g.idx).q);
    g.buzzLimit = 0; g.buzz = item(g.idx).buzz ? { by: null, locked: [], revealed: false } : null;
    if (popping) { clearTimeout(popT); Sound.stopClip(); popping.remove(); popping = null; }
    g.phase = "question"; g.answers = {}; g.qStart = Date.now(); lastTick = -1;
    const by = (item(g.idx).q.by || "").toLowerCase(); if (by) for (const p of players()) if (p.name.toLowerCase() === by) g.answers[p.pid] = { choice: null, ok: true, pts: 500, ms: limitFor(item(g.idx).q), author: true };
    const tq = item(g.idx).q; if (tq.type === "music") setTimeout(() => { if (g.phase === "question") Sound.tune(TUNES[tq.tune]); }, 900);
    clearTimeout(qTimer); qTimer = setTimeout(timeUp, limitFor(item(g.idx).q) + 400);
    Sound.play("start"); commit();
  }
  function timeUp() { // hold on a little if a younger player is still thinking
    if (g.phase !== "question") return;
    if (!item(g.idx).buzz && online().some(p => p.young && !g.answers[p.pid])) { qTimer = setTimeout(reveal, EXTRA); renderStatus(); } else reveal();
  }
  function reveal() {
    if (g.phase !== "question") return;
    clearTimeout(qTimer);
    g.prevRanks = Object.fromEntries(ranked().map((p, i) => [p.pid, i + 1]));
    const it = item(g.idx), before = Object.fromEntries(players().map(p => [p.pid, p.score]));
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
    if (wheel()) wheelReveal(before);
    g.phase = "reveal"; quip(players().filter(p => g.answers[p.pid]?.ok).sort((a, b) => g.answers[a.pid].ms - g.answers[b.pid].ms)); Sound.play("reveal"); commit();
  }
  function next() {
    if (g.phase === "event" && g.event && g.event.party) return partyNext();
    if (g.phase === "event" && g.event && !g.event.resolved && ["sabotage", "gamble"].includes(g.event.type)) return resolveEvent();
    if (wheel()) { if (g.phase === "intro" || g.phase === "event") return goSpin(); if (g.phase === "spin") return Date.now() - g.spinAt < 400 ? undefined : askQuestion(); if (g.phase === "reveal") { FB.hush(); return wheelNext(); } }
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
    if (g.phase === "final" && g.recorded) return goLeague();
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
  function shareCopies() { const c = League.encode(); for (const conn of conns.values()) send(conn, { t: "lg", c }); }
  function goLeague() {
    g.phase = "league"; Sound.play("jingle"); confetti(80);
    const rows = League.table(League.load());
    g.line = g.frosty && rows.length ? FB.fill(FB.pick(FB.L.league), { leader: rows[0].name }) : "";
    commit(); if (g.line) speak(g.line, 500);
  }
  function goFinal() {
    if (g.league && !g.recorded && players().length > 1) { League.record(g.theme, players().map(p => [p.name, p.score])); g.recorded = true; shareCopies(); try { navigator.storage?.persist?.(); } catch {} }
    g.phase = "final"; g.finalAt = Date.now(); Sound.play("fanfare"); setTimeout(() => confetti(220), 2300); setTimeout(() => confetti(160), 3300);
    if (g.frosty) { g.line = FB.fill(FB.pick(g.baron ? PARTY.wheel.lost : wheel() ? PARTY.wheel.won : FB.L.final), { winner: ranked()[0]?.name || "" }); setTimeout(() => FB.say(g.line), 3200); } else g.line = "";
    return commit();
  }
  function startIntro() {
    if (wheel()) return goSpin();
    const rn = g.rounds.indexOf(item(g.idx).r.id), slot = g.slots && g.slots[rn];
    if (slot) { delete g.slots[rn]; if (goParty(slot)) return; }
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
    if (safe.length) add(FB.pick(safe), 1, `${FB.me.short} just doesn't like you`);
    return Object.values(out).sort((a, b) => b.sips - a.sips || b.give - a.give);
  }
  function nextQuestion() {
    const newRound = g.deck[g.idx + 1].ri !== g.deck[g.idx].ri, done = item(g.idx).r;
    g.idx++;
    if (newRound) return goStandings(done);
    if (g.frosty && players().length && (g.sinceEvent >= 5 || (g.sinceEvent >= 3 && Math.random() < .45))) {
      makeEvent(); g.phase = "event"; Sound.play("crackle"); const ms = FB.staticBurst(); echo("static", 1);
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
    add(best(p => st(p).robbed, v => v >= 1), `${FB.me.short}'s Favourite Victim`, v => `robbed ${v} time${v > 1 ? "s" : ""}`);
    add(best(p => st(p).taps, v => v >= 1), TH().tap.champ, v => `${v} ${TH().tap.many} ${TH().tap.did}`);
    add(best(p => st(p).wager, v => v >= 1), "Biggest Gambler", v => `${v} points bet`);
    add(best(p => st(p).reacts, v => v >= 3), "Chatterbox", v => `${v} emoji reactions`);
    add(best(p => -p.score, () => ps.length >= 3), "The Wooden Spoon", () => "there's always next time!");
    return out;
  }
  function commit() { save(); render(); broadcast(); }
  function backToLobby() { clearInterval(liveTimer); g.prizeShown = false; g.phase = "lobby"; g.idx = -1; g.deck = []; g.won = ""; g.baron = false; gather(); for (const p of Object.values(g.players)) { p.score = 0; p.streak = 0; } commit(); }

  /* ----- rendering ----- */
  function topbar(extra = "") {
    return `<div class="topbar"><span class="title">${esc(TH().title)}</span><span class="pill">Join code <b>${esc(g.code)}</b></span><span class="pill">${online().length} playing</span><span class="grow"></span>${wheel() && !["lobby", "final", "league"].includes(g.phase) ? `<span class="pill clock ${g.pausedAt ? "paused" : ""}">⏳ <b id="wclock" class="${clockLeft() < 300000 ? "hot" : ""}">${clockText(clockLeft())}</b></span>` : ""}${extra}</div>`;
  }
  let shown = ""; // which screen is up, so a new one starts at the top and a redraw keeps its place
  function render() {
    cancelAnimationFrame(timerRAF);
    if (g && g.phase !== "event") clearInterval(liveTimer);
    if (!g) return;
    nextPop();
    Sound.bgm(store.get("qn-bgm", true) && ["lobby", "standings", "final", "league"].includes(g.phase));
    const f = { lobby: rLobby, spin: rSpin, intro: wheel() ? rWheelIntro : rIntro, question: rQuestion, reveal: rReveal, final: rFinal, event: rEvent, awards: rAwards, forfeit: rForfeit, standings: rStandings, league: rLeague }[g.phase];
    f();
    const now = `${g.phase} ${g.idx}`; if (now !== shown) { shown = now; scrollTo(0, 0); }
  }
  function rLobby() {
    // redraws happen when someone joins: keep the host's place in the settings
    const top = $(".settings")?.scrollTop || 0, typing = document.activeElement?.id === "star" ? $("#star").selectionStart : -1;
    const url = joinUrl(g.code);
    let qr = "";
    try { const q = qrcode(0, "M"); q.addData(url); q.make(); qr = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch {}
    const total = ROUNDS.filter(r => g.rounds.includes(r.id)).reduce((s, r) => s + sizeOf(r), 0), fresh = freshCount();
    const ps = players(), lg = League.load(), sug = THEMES.suggest();
    app.innerHTML = `<div class="stage">${topbar()}
      <div class="lobby">
        <div class="joinbox">
          <div class="qr" aria-label="QR code to join">${qr}</div>
          <div>Scan the code, or go to</div>
          <div class="url">${esc(url.replace(/^https?:\/\//, "").replace(/\?.*$/, ""))}</div>
          <div>and enter</div>
          <div class="bigcode" aria-label="Join code">${esc(g.code)}</div>
          <button type="button" class="btn small invite" id="invite">Send the join link to family</button>${watchers.size ? `<div class="muted-text">${count(watchers.size, "watch-only screen")} connected</div>` : ""}
        </div>
        <div class="players">
          <h2>${ps.length ? `${ps.length} player${ps.length > 1 ? "s" : ""} ready` : "Waiting for players to join…"}</h2>
          ${ps.length ? `<div class="muted-text invite">Tap 🌱 to give a younger player extra time and easier choices.${g.teams ? " Tap a name to swap teams." : ""}</div>` : ""}<div class="chips ${ps.length > 12 ? "many" : ""}">${ps.map(p => `<span class="chip ${conns.has(p.pid) ? "" : "off"} ${seenChips.has(p.pid) ? "" : "new"} ${g.teams ? "t" + p.team : ""}" ${g.teams ? `data-team="${esc(p.pid)}"` : ""}>${g.teams && ps.length <= 12 ? `<small>${TH().teams[p.team]}</small> ` : ""}${esc(p.name)}${g.drinks ? `<button type="button" data-kid="${esc(p.pid)}" aria-label="Soft drinks for ${esc(p.name)}" title="Soft drinks on or off">${p.kid ? "🧃" : "🍺"}</button>` : ""}<button type="button" class="yb ${p.young ? "on" : ""}" data-young="${esc(p.pid)}" aria-pressed="${!!p.young}" aria-label="Younger player help for ${esc(p.name)}" title="Younger player: extra time and easier choices">🌱</button><button type="button" data-kick="${esc(p.pid)}" aria-label="Remove ${esc(p.name)}">×</button></span>`).join("")}</div>
          ${offer ? `<div class="offer"><span><b>Found your league!</b> ${esc(offer.name)}'s phone remembers ${count(offer.d.league.games.length, "game")} that this device has lost.</span><button type="button" class="btn gold small" id="lgback">Bring it back</button></div>` : ""}
          <div class="settings">
            <h3 style="margin-top:0">Tonight's quiz</h3>
            <div class="opts themes">${THEMES.ids.map(id => { const t = THEMES.get(id); return `<button type="button" class="theme ${id === g.theme ? "on" : ""}" data-theme-pick="${id}" aria-pressed="${id === g.theme}"><span aria-hidden="true">${t.emoji}</span>${esc(t.pick)}${id === sug && id !== "everyday" ? `<small>in season</small>` : ""}</button>`; }).join("")}</div>
            ${g.theme === "birthday" ? `<form id="starform" class="starform" autocomplete="off"><label for="star">Whose birthday is it?</label><input type="text" id="star" maxlength="24" value="${esc(g.star)}" placeholder="Leave empty for a mystery"></form>` : ""}
            <div class="opts" style="margin-top:8px"><label class="opt"><input type="checkbox" id="lgon" ${g.league ? "checked" : ""}>Count this game in the family league</label><button type="button" class="btn small" id="edlg">🏆 Family league (${count(lg.games.length, "game")})</button></div>
            <h3>How to play</h3>
            <div class="opts themes"><button type="button" class="theme ${wheel() ? "" : "on"}" data-mode="quiz" aria-pressed="${!wheel()}"><span aria-hidden="true">🎤</span>Quiz rounds</button><button type="button" class="theme ${wheel() ? "on" : ""}" data-mode="wheel" aria-pressed="${wheel()}"><span aria-hidden="true">⏳</span>Beat the clock</button></div>
            ${wheel() ? `<p class="muted-text" style="margin:8px 0">Fill a wheel of six colours and win the final question before time runs out, or ${esc(FB.me.short)} wins.</p><div class="opts">${[30, 45, 60].map(n => `<label class="opt"><input type="radio" name="clock" value="${n}" ${g.clock === n ? "checked" : ""}>${n} minutes</label>`).join("")}</div>` : ""}
            <div class="${wheel() ? "gone" : ""}"><h3>Rounds (${total} questions)</h3>
            <div class="opts">${onOffer(g.theme).map(r => `<label class="opt"><input type="checkbox" data-round="${r.id}" ${g.rounds.includes(r.id) ? "checked" : ""}>${esc(r.title)}</label>`).join("")}</div></div>
            <h3 style="margin-top:10px">Time per question</h3>
            <div class="opts">${[15, 20, 30].map(s => `<label class="opt"><input type="radio" name="secs" value="${s}" ${g.secs === s ? "checked" : ""}>${s} seconds</label>`).join("")}</div>
            <h3 class="${wheel() ? "gone" : ""}" style="margin-top:10px">Questions per round</h3>
            <div class="opts ${wheel() ? "gone" : ""}">${[[3, "3"], [5, "5"], [7, "7"], [10, "10"], [99, "All"]].map(([n, t]) => `<label class="opt"><input type="radio" name="per" value="${n}" ${g.perRound === n ? "checked" : ""}>${t}</label>`).join("")}</div>
            <div class="opts" style="margin-top:10px"><label class="opt"><input type="checkbox" id="frosty" ${g.frosty ? "checked" : ""}>${esc(FB.me.short)} interrupts the game</label><label class="opt ${wheel() ? "gone" : ""}"><input type="checkbox" id="teams" ${g.teams ? "checked" : ""}>Teams: ${TH().teams.join(" vs ")}</label><label class="opt ${wheel() ? "gone" : ""}"><input type="checkbox" id="drinks" ${g.drinks ? "checked" : ""}>Drinking forfeits after each round</label><label class="opt"><input type="checkbox" id="photos" ${g.photos ? "checked" : ""}>Photos, drawings, voice and messages from phones</label><label class="opt"><input type="checkbox" id="bgm" ${store.get("qn-bgm", true) ? "checked" : ""}>Background music</label></div>
            <h3 style="margin-top:10px">Party games between rounds</h3>
            <div class="opts">${Object.entries(PARTY_GAMES).map(([k, t]) => `<label class="opt"><input type="checkbox" data-party="${k}" ${g.party[k] ? "checked" : ""}>${t}</label>`).join("")}</div>
            <h3 style="margin-top:10px">Your own rounds</h3>
            <div class="opts"><button type="button" class="btn small" id="edfam">Family questions (${store.get("qn-family", []).length})</button><button type="button" class="btn small" id="edpho">Photo round (${store.get("qn-photos", []).length})</button></div>
            <p class="muted-text" style="margin:6px 0 0">Let the family send in questions, or write your own. Rounds you leave empty are skipped.</p>
            <h3 style="margin-top:10px">Extras</h3>
            <div class="opts"><button type="button" class="btn small" id="edvox">Host's voice: ${esc(FB.voice.get().off ? "off" : FB.voice.styles().find(x => x.id === FB.voice.get().style)?.t || "Their own voice")}</button><button type="button" class="btn small" id="edprize">${store.get("qn-prize", "") ? "🎁 Hidden prize is set" : "🎁 Hidden prize"}</button></div>
            <p class="muted-text" style="margin:10px 0 0">${fresh} questions you haven't played yet. Each game picks new ones first. <button type="button" class="btn ghost small" id="resetq" style="margin-left:6px">Forget played questions</button></p>
          </div>
          <div class="controls"><button class="btn gold" id="go" ${ps.length && g.rounds.length ? "" : "disabled"}>Start the quiz</button></div>
        </div>
      </div></div>`;
    $(".settings").scrollTop = top; if (typing >= 0 && $("#star")) { $("#star").focus(); $("#star").setSelectionRange(typing, typing); }
    ps.forEach(p => seenChips.add(p.pid));
    app.querySelectorAll("[data-kick]").forEach(b => b.onclick = () => { const pid = b.dataset.kick; const c = conns.get(pid); send(c, { t: "kicked" }); conns.delete(pid); setTimeout(() => { try { c && c.close(); } catch {} }, 300); delete g.players[pid]; save(); render(); });
    app.querySelectorAll("[data-round]").forEach(b => b.onchange = () => { g.rounds = ROUNDS.filter(r => r.id === b.dataset.round ? b.checked : g.rounds.includes(r.id)).map(r => r.id); save(); render(); });
    app.querySelectorAll("[name=secs]").forEach(b => b.onchange = () => { g.secs = +b.value; save(); });
    app.querySelectorAll("[name=per]").forEach(b => b.onchange = () => { g.perRound = +b.value; save(); render(); });
    $("#frosty").onchange = e => { g.frosty = e.target.checked; save(); };
    $("#bgm").onchange = e => { store.set("qn-bgm", e.target.checked); render(); };
    $("#photos").onchange = e => { g.photos = e.target.checked; save(); broadcast(); };
    $("#drinks").onchange = e => { g.drinks = e.target.checked; save(); render(); };
    app.querySelectorAll("[data-kid]").forEach(b => b.onclick = () => { const pl = g.players[b.dataset.kid]; if (pl) { pl.kid = !pl.kid; save(); render(); } });
    $("#teams").onchange = e => { g.teams = e.target.checked; if (g.teams) assignTeams(); save(); render(); broadcast(); };
    app.querySelectorAll("[data-team]").forEach(c => c.onclick = ev => { if (ev.target.closest("button")) return; const p = g.players[c.dataset.team]; if (p) { p.team = 1 - (p.team | 0); save(); render(); sendState(p.pid); } });
    $("#resetq").onclick = () => { store.del("qn-played"); render(); };
    $("#edfam").onclick = () => editor("family");
    $("#edpho").onclick = () => editor("photos");
    $("#edvox").onclick = voicePicker;
    $("#edlg").onclick = leagueSheet;
    $("#lgon").onchange = e => { g.league = e.target.checked; save(); };
    if ($("#lgback")) $("#lgback").onclick = () => { League.restore(offer.d); offer = null; save(); render(); };
    app.querySelectorAll("[data-theme-pick]").forEach(b => b.onclick = () => { const id = b.dataset.themePick; if (id === g.theme) return; g.theme = id; g.rounds = ticked(id); applyTheme(id); Sound.play("pop"); commit(); });
    if ($("#star")) { $("#star").oninput = e => { g.star = e.target.value.trim(); save(); }; $("#starform").onsubmit = e => { e.preventDefault(); $("#star").blur(); }; }
    $("#edprize").onclick = prizeEditor;
    $("#go").onclick = begin;
    app.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => { g.mode = b.dataset.mode; if (wheel()) { g.teams = false; g.drinks = false; } else if (!g.rounds.length) g.rounds = ticked(g.theme); store.set("qn-mode", g.mode); save(); render(); broadcast(); });
    app.querySelectorAll("[name=clock]").forEach(b => b.onchange = () => { g.clock = +b.value; save(); });
    $("#invite").onclick = async e => { const b = e.currentTarget, u = joinUrl(g.code), done = t => { b.textContent = t; }; try { if (navigator.share) { await navigator.share({ title: "Quiz night", text: "Join our quiz:", url: u }); return done("Sent ✓"); } } catch (x) { if (x.name === "AbortError") return; } try { await navigator.clipboard.writeText(u); done("Link copied ✓"); } catch { prompt("Copy this link:", u); } };
    app.querySelectorAll("[data-young]").forEach(b => b.onclick = () => { const p = g.players[b.dataset.young]; if (p) { p.young = !p.young; save(); render(); sendState(p.pid); } });
    app.querySelectorAll("[data-party]").forEach(b => b.onchange = () => { g.party[b.dataset.party] = b.checked; save(); });
  }
  function sheet(title, html, bind) {
    const box = document.createElement("div"); box.className = "modal"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", title);
    box.innerHTML = `<div class="sheet"><div class="sheethead"><h2>${esc(title)}</h2><button type="button" class="btn small" id="mclose">Done</button></div><div id="mbody">${html}</div></div>`;
    document.body.append(box);
    const close = () => { box.remove(); FB.hush(); render(); };
    $("#mclose", box).onclick = close; bind(box, close);
  }
  // pick how the host character sounds; saved on this device only
  function voicePicker() {
    const V = FB.voice;
    sheet("The host's voice", `<p id="vmsg" class="muted-text" role="status"></p><div class="vlist" id="vlist"></div>
      <details id="vmore"><summary>Choose a voice from this device</summary><div class="vlist" id="vall"></div></details>
      <div class="opts" style="margin-top:12px"><button type="button" class="btn small ghostd" id="voff"></button></div>`, box => {
      const row = (attr, id, t, d, on) => `<div class="vrow ${on ? "on" : ""}"><span><b>${esc(t)}</b>${d ? `<small>${esc(d)}</small>` : ""}</span><button type="button" class="btn small ghostd" data-h${attr}="${esc(id)}">Hear it</button><button type="button" class="btn small" data-u${attr}="${esc(id)}" ${on ? "disabled" : ""}>${on ? "Chosen" : "Choose"}</button></div>`;
      const draw = () => {
        const c = V.get(), vs = V.voices();
        $("#vmsg", box).textContent = !V.supported() ? "This device can't speak, so the host's words will just appear on screen." : document.documentElement.classList.contains("muted") ? "The sound is muted, so you won't hear anything. Unmute with the speaker button first." : c.off ? "The host's voice is off. The words still appear on screen." : "";
        $("#vlist", box).innerHTML = V.styles().map(x => row("s", x.id, x.t, x.d, !c.off && c.style === x.id)).join("");
        $("#vall", box).innerHTML = vs.length ? row("v", "", "Automatic", "Let the game pick", !c.voice) + vs.map(v => row("v", v.name, v.name, v.lang, c.voice === v.name)).join("") : `<p class="muted-text">No voices found on this device yet.</p>`;
        $("#voff", box).textContent = c.off ? "Let the host talk" : "Stop the host talking";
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
        const has = store.get("qn-prize", "");
        $("#pstate", box).innerHTML = has ? `<p class="lead"><b>✓ A hiding place is saved.</b></p><div class="opts"><button type="button" class="btn small" id="pchange">Change it</button><button type="button" class="btn small ghostd" id="pdel">Remove the prize</button></div>`
          : `<form class="mform" id="pform" autocomplete="off"><label for="pin">Where is it hidden?</label><input type="text" id="pin" class="secret" maxlength="120" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="e.g. In the airing cupboard behind the towels"><label class="check"><input type="checkbox" id="pshow"> Show what I'm typing</label><button type="submit" class="btn gold">Save the hiding place</button></form><p class="muted-text">Leave it empty and there's no hidden prize.</p>`;
        if (has) { $("#pchange", box).onclick = () => { store.del("qn-prize"); draw(); }; $("#pdel", box).onclick = () => { store.del("qn-prize"); draw(); }; }
        else {
          $("#pshow", box).onchange = e => $("#pin", box).classList.toggle("secret", !e.target.checked);
          $("#pform", box).onsubmit = e => { e.preventDefault(); const v = $("#pin", box).value.trim(); if (v) store.set("qn-prize", v); draw(); };
        }
      };
      draw();
    });
  }
  async function shareLeague(btn) {
    const url = League.link(), done = t => { const o = btn.dataset.t || (btn.dataset.t = btn.textContent); btn.textContent = t; setTimeout(() => { btn.textContent = o; }, 2500); };
    try { if (navigator.share) { await navigator.share({ title: "Our quiz league", text: "Our quiz night league table:", url }); return done("Shared ✓"); } } catch (e) { if (e.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(url); done("Link copied ✓"); } catch { prompt("Copy this link:", url); }
  }
  // the league: table, past games, fixing names, and backup
  function leagueSheet() {
    sheet("Family league", `<div id="lgbody"></div>`, box => {
      let sure = "";
      const draw = (msg = "") => {
        const l = League.load(), rows = League.table(l), b = $("#lgbody", box);
        b.innerHTML = `<p class="muted-text">Points each game: ${League.POINTS.map((p, i) => `${ord(i + 1)} ${p}`).join(", ")}, and 1 for everyone else who plays. People are matched by name, so use the same name each time.</p>
          <p class="err" role="alert">${esc(msg)}</p>
          ${rows.length ? leagueRows(rows) : `<p><b>No games yet.</b> The first one you finish with two or more players goes in.</p>`}${champLine(l)}
          ${rows.length ? `<h3>Keep it safe</h3><p>An iPad can clear a website's memory if it isn't used for a week. After each game, share the league to the family chat. Opening that link shows the table and can bring the league back.</p><div class="opts"><button type="button" class="btn small" id="lgshare">Share the league</button></div>
          <h3>Fix a name</h3><form id="lgren" class="lgren" autocomplete="off"><select id="lgfrom" aria-label="Player to rename">${rows.map(r => `<option>${esc(r.name)}</option>`).join("")}</select><span>is really</span><input type="text" id="lgto" maxlength="16" aria-label="New name"><button type="submit" class="btn small">Save</button></form><p class="muted-text">If that name is already in the table, the two are joined together.</p>
          <h3>Games this season</h3><ol class="mlist">${l.games.map((x, i) => { const w = League.placed(x.r).filter(p => p.place === 1).map(p => p.name).join(" and "); return `<li><span><b>${dateOf(x.at)}</b> ${THEMES.get(x.th).emoji} won by ${esc(w)} <small>(${count(x.r.length, "player")})</small></span><button type="button" class="btn ghost small" data-delg="${i}">${sure === "g" + i ? "Really remove?" : "Remove"}</button></li>`; }).join("")}</ol>
          <h3>End the season</h3><p>Crowns whoever is top as champion and starts the points from zero.</p><div class="opts"><button type="button" class="btn small" id="lgcrown">${sure === "crown" ? `Yes, crown ${esc(rows.filter(r => r.pos === 1).map(r => r.name).join(" and "))}` : "👑 Crown the champion"}</button></div>` : ""}
          <h3>Bring back a saved league</h3><form id="lgpaste" class="lgren" autocomplete="off"><input type="text" id="lgtext" placeholder="Paste the league link here" aria-label="League link"><button type="submit" class="btn small">${sure === "paste" ? "Replace what's here" : "Bring it back"}</button></form>`;
        if (rows.length) {
          $("#lgshare", box).onclick = e => shareLeague(e.currentTarget);
          $("#lgren", box).onsubmit = e => { e.preventDefault(); draw(League.rename($("#lgfrom", box).value, $("#lgto", box).value)); };
          box.querySelectorAll("[data-delg]").forEach(x => x.onclick = () => { const k = "g" + x.dataset.delg; if (sure === k) { sure = ""; League.removeGame(+x.dataset.delg); } else sure = k; draw(); });
          $("#lgcrown", box).onclick = () => { if (sure !== "crown") { sure = "crown"; return draw(); } sure = ""; League.crown(); Sound.play("fanfare"); confetti(200); shareCopies(); draw(); };
        }
        $("#lgpaste", box).onsubmit = e => {
          e.preventDefault(); const text = $("#lgtext", box).value, d = League.fromText(text);
          if (!d) return draw("That doesn't look like a league link. Copy the whole link and try again.");
          if (l.games.length && sure !== "paste") { sure = "paste"; draw(`This device already has ${count(l.games.length, "game")}. Bringing back the saved league (${count(d.league.games.length, "game")}) replaces them.`); $("#lgtext", box).value = text; return; }
          sure = ""; League.restore(d); offer = null; draw();
        };
      };
      draw();
    });
  }
  function rLeague() {
    const l = League.load(), rows = League.tableWithMoves(l);
    app.innerHTML = `<div class="stage">${topbar()}
      <div class="standhead"><h2>The family league</h2><div class="muted-text">After ${count(l.games.length, "game")}. Points: ${League.POINTS.join(", ")}, then 1 for playing.</div></div>
      ${g.line ? `<div class="standtop"><div class="fbline small">${FB.svg("live mini")}<div class="bubble">${esc(g.line)}</div></div></div>` : ""}
      ${leagueRows(rows, true).replace("standings league", `standings league moves ${rows.length > 8 ? "two" : ""}`)}${champLine(l)}
      <div class="controls"><button class="btn ghost small" id="more">Manage the league</button><button class="btn ghost small" id="new">New game, new code</button><button class="btn ghost small" id="again">Play again</button><button class="btn gold" id="share">Share and save the league</button></div></div>`;
    $("#share").onclick = e => shareLeague(e.currentTarget);
    $("#more").onclick = leagueSheet; $("#again").onclick = backToLobby; $("#new").onclick = newCode;
  }
  function editor(kind) {
    const c = CUSTOM[kind], photo = kind === "photos";
    const box = document.createElement("div"); box.className = "modal"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", c.title);
    document.body.append(box);
    let pending = null; const shown = new Set();
    const draw = (msg = "") => {
      const list = store.get(c.key, []);
      box.innerHTML = `<div class="sheet">
        <div class="sheethead"><h2>${c.title}</h2><button type="button" class="btn small" id="mclose">Done</button></div>
        <div class="askfam"><p><b>Ask the family to write them.</b> Send the link to the group. Each person writes questions on their phone, and they arrive here when that phone joins the game. You won't see the answers, so you can still play.</p><button type="button" class="btn gold small" id="maskf">Ask the family for questions</button></div>
        <h3>Or write one yourself</h3>
        <form id="mform" class="mform" autocomplete="off">
          ${photo ? `<label for="mphoto">Photo</label><input type="file" id="mphoto" accept="image/*"><div id="mprev" class="mprev">${pending ? `<img src="${pending}" alt="">` : ""}</div>` : ""}
          <label for="mq">Question</label><input type="text" id="mq" maxlength="140" value="${photo ? "Who is this?" : ""}" placeholder="${photo ? "Who is this?" : "e.g. Who got us lost on holiday?"}">
          <label for="ma0">Right answer</label><input type="text" id="ma0" maxlength="60">
          <label>Wrong answers (at least one)</label><input type="text" id="ma1" maxlength="60" placeholder="Wrong answer 1"><input type="text" id="ma2" maxlength="60" placeholder="Wrong answer 2 (optional)"><input type="text" id="ma3" maxlength="60" placeholder="Wrong answer 3 (optional)">
          <p class="err" role="alert">${esc(msg)}</p>
          <button type="submit" class="btn gold">Add question</button>
        </form>
        ${photo ? "" : `<h3>Got question links from the family?</h3><form id="mpaste" class="lgren" autocomplete="off"><input type="text" id="mpt" placeholder="Paste one or more links here" aria-label="Question links"><button type="submit" class="btn small">Add them</button></form>`}
        <h3>${list.length ? `${list.length} question${list.length > 1 ? "s" : ""} so far` : "Nothing added yet, so this round will be skipped."}</h3>
        <ol class="mlist">${list.map((q, i) => `<li>${q.img ? `<img src="${q.img}" alt="">` : ""}<span><b>${esc(q.q)}</b><br>${q.by && !shown.has(i) ? `<small>From ${esc(q.by)}. Answer hidden.</small> <button type="button" class="linkbtn tiny" data-show="${i}">Show</button>` : `${esc(q.a[0])} <small>(not ${q.a.slice(1).map(esc).join(", ")})</small>`}</span><button type="button" class="btn ghost small" data-del="${i}">Remove</button></li>`).join("")}</ol>
      </div>`;
      $("#mclose", box).onclick = () => { box.remove(); loadCustom(); render(); };
      $("#maskf", box).onclick = e => shareText(e.currentTarget, "Quiz night questions", "Write a question about the family for our next quiz night:", `${Fam.url()}?ask=1`);
      box.querySelectorAll("[data-show]").forEach(b => b.onclick = () => { shown.add(+b.dataset.show); draw(); });
      if ($("#mpaste", box)) $("#mpaste", box).onsubmit = ev => { ev.preventDefault(); const l = Fam.read($("#mpt", box).value), n = Fam.take(l); if (n > 0) gather(); draw(!l.length ? "There's no question link in that. Copy the whole message and try again." : n < 0 ? "This device is out of space." : n ? "" : "You've already added those."); };
      const fi = $("#mphoto", box);
      if (fi) fi.onchange = async () => { const f = fi.files[0]; if (!f) return; try { pending = await shrinkPhoto(f); $("#mprev", box).innerHTML = `<img src="${pending}" alt="">`; } catch (e) { draw(e.message); } };
      box.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { const l = store.get(c.key, []); l.splice(+b.dataset.del, 1); store.set(c.key, l); shown.clear(); draw(); });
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
    app.innerHTML = `<div class="stage">${topbar()}<div class="intro"><div class="kicker">Round ${n} of ${g.rounds.length}</div><h2>${esc(it.r.title)}</h2><p>${esc(it.r.blurb)} ${count(g.deck.filter(d => d.ri === g.deck[g.idx].ri).length, "question")}.</p>${g.theme === "birthday" && g.star && g.idx === 0 ? `<div class="starb">Happy birthday, ${esc(g.star)}!</div>` : ""}${g.line ? `<div class="fbline">${FB.svg("live")}<div class="bubble">${esc(g.line)}</div></div>` : ""}<button class="btn gold" id="go">Start round</button></div></div>`;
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
    app.innerHTML = `<div class="stage">${topbar(`${modBadges()}<span class="pill">${wheel() ? `${catOf(g.cat)[2]} ${esc(catOf(g.cat)[1])}` : `Question ${g.idx + 1} of ${g.deck.length}`}</span>`)}
      <div class="qstage">
        <div class="qhead"><h2 class="qtext">${esc(it.q.q)}</h2><div class="ring" ${it.buzz && g.buzz.by ? "hidden" : ""}><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="10"/><circle id="rc" cx="50" cy="50" r="44" fill="none" stroke="#f6c445" stroke-width="10" stroke-linecap="round" stroke-dasharray="276.5"/></svg><div class="n" id="rn"></div></div></div>
        <div class="qmedia">${it.buzz ? buzzHtml() : media(it.q, "q" + g.idx)}</div>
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
          ${e.type === "photo" ? `<div class="challenge">${esc(e.challenge)}</div>` : ""}
          ${e.type === "steal" ? `<div class="challenge">−${e.amt} ${esc(g.players[e.from]?.name)} &nbsp;→&nbsp; +${e.amt} ${esc(g.players[e.to]?.name)}</div>` : ""}
          ${["sabotage", "taprace", "gamble", "photo", "guess", "who"].includes(e.type) ? `<div id="live" class="live"></div>` : ""}
        </div>
      </div>
      <div class="controls"><button class="btn ghost small" id="again">Hear that again</button><button class="btn gold" id="go">${e.party ? partyBtn(e) : (e.type === "sabotage" || e.type === "gamble") && !e.resolved ? (e.type === "sabotage" ? "Count the votes" : "Lock in the bets") : "Carry on"}</button></div></div>`;
    app.querySelectorAll("[data-win]").forEach(b => b.onclick = () => { const id = b.dataset.win, w = e.winners; const i = w.indexOf(id); if (i >= 0) w.splice(i, 1); else w.push(id); b.classList.toggle("on", i < 0); save(); });
    $("#again").onclick = () => FB.say(e.text);
    $("#go").onclick = next;
    clearInterval(liveTimer);
    if ($("#live")) { live(); liveTimer = setInterval(live, 250); }
  }
  const partyBtn = e => e.type === "photo" ? (e.resolved ? "Carry on" : e.stage === "snap" ? "Start the vote" : "Count the votes") : e.type === "guess" ? (e.stage === "draw" ? "End this drawing" : e.turn + 1 < e.turns ? "Next artist" : "Carry on") : e.stage === "write" ? "Start guessing" : e.stage === "guess" ? "Show who said it" : e.k + 1 < e.order.length ? "Next answer" : "Carry on";
  function live() {
    const el = $("#live"), e = g.event; if (!el || !e) return;
    const on = online();
    if (e.type === "guess") {
      if (!$("#ink")) { el.innerHTML = `<div class="guessrow"><canvas id="ink" class="inkpad" width="640" height="640" aria-label="The drawing"></canvas><div><div class="countdown" id="gleft"></div><div class="gwho"></div><div class="feed" id="feed"></div></div></div>`; paintInk($("#ink"), ink); }
      const left = e.start + e.dur - Date.now(), t = e.stage === "draw" ? String(Math.max(0, Math.ceil(left / 1000))) : `It was: ${e.word}`; if ($("#gleft").textContent !== t) $("#gleft").textContent = t;
      const w = e.stage === "draw" ? `${g.players[e.drawer]?.name || "Nobody"} is drawing (${e.turn + 1} of ${e.turns}). Letters: ${e.word.split(" ").map(x => x.length).join(", ")}` : `${Object.keys(e.got).length} got it`; if ($(".gwho").textContent !== w) $(".gwho").textContent = w;
      const f = feedHtml(e.feed); if ($("#feed").dataset.n !== String(e.feed.length)) { $("#feed").dataset.n = e.feed.length; $("#feed").innerHTML = f; }
      if (e.stage === "draw" && (left <= 0 || !g.players[e.drawer])) endTurn();
      return;
    }
    if (e.type === "who") {
      const a = e.order && e.order[e.k], others = on.filter(p => p.pid !== a), h = e.stage === "write" ? `<div class="challenge">${esc(e.prompt)}</div><div class="muted-text">Type your answer on your phone. ${on.filter(p => e.ans[p.pid]).length} of ${on.length} have answered.</div>`
        : `<div class="muted-text">${esc(e.prompt)} (${e.k + 1} of ${e.order.length})</div><div class="says">“${esc(e.ans[a])}”</div>` + (e.stage === "guess" ? `<div class="muted-text">Who said that? ${others.filter(p => e.votes[p.pid]).length} of ${others.length} have guessed.</div>` : `<div class="challenge">It was ${esc(g.players[a]?.name || "someone who left")}!</div><div class="who">${e.right.map(p => `<span>${esc(g.players[p]?.name)}<b>+300</b></span>`).join("") || "<p>Nobody guessed it.</p>"}</div>`);
      if (el.dataset.k !== h) { el.dataset.k = h; el.innerHTML = h; } return;
    }
    if (e.type === "photo") {
      const subs = entries(e), snap = online(), tally = {}; Object.values(e.votes).forEach(t => { tally[t] = (tally[t] || 0) + 1; });
      const voters = on.filter(p => subs.some(x => x[0] !== p.pid)), voted = voters.filter(p => e.votes[p.pid]).length;
      const key = [e.stage, snap.length, voters.length, voted, ...subs.flat(), JSON.stringify(tally)].join("|");
      if (el.dataset.k !== key) { // only redraw on a change, so the photos don't flicker
        el.dataset.k = key;
        el.innerHTML = `<div class="muted-text">${e.stage === "snap" ? `${subs.length} of ${snap.length} sent. Tap ${{ photo: "Take a photo", draw: "Start drawing", voice: "Record it" }[e.kind]} on your phone.` : e.stage === "vote" ? `Vote on your phones! ${voted} of ${voters.length} voted.` : ""}</div><div class="picwall n${Math.min(subs.length, 9)} ${subs.length > 9 ? "many" : ""}" style="--c:${Math.ceil(subs.length / (subs.length > 14 ? 3 : 2))}">${subs.map(([pid, id]) => `<figure class="${e.resolved && e.winners2.includes(pid) ? "won" : ""}">${e.kind === "voice" ? `<button type="button" class="btn gold playv" data-pv="${id}">🔊 Play</button>` : `<img data-mid="${tag(id, subs.length)}" src="${pics.get(id).src}" alt="${e.kind === "draw" ? "Drawing" : "Photo"} from ${esc(g.players[pid].name)}">`}<figcaption>${esc(g.players[pid].name)}${e.resolved ? ` <b>${count(tally[pid] || 0, "vote")}${e.winners2.includes(pid) ? " +300" : ""}</b>` : ""}</figcaption></figure>`).join("")}</div>`;
        el.querySelectorAll("[data-pv]").forEach(b => b.onclick = () => { FB.hush(); Sound.playClip(pics.get(b.dataset.pv)?.audio || ""); echo("clip", b.dataset.pv); });
      }
      if (e.stage === "vote" && voters.length && voted === voters.length) photoStep();
    } else if (e.type === "sabotage") {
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
  function renderStatus() { const el = $("#ansd"); if (!el) return; const it = item(g.idx); el.textContent = it.buzz ? (g.buzz.by ? (g.buzz.locked.length ? `${g.buzz.locked.length} locked out` : "") : g.buzz.locked.length ? `Buzzers open again! ${g.buzz.locked.length} locked out` : "Buzzers open!") : `${Object.keys(g.answers).length} of ${online().length} answered${Date.now() - g.qStart > limitFor(it.q) ? `. Extra time for ${online().filter(p => p.young && !g.answers[p.pid]).map(p => p.name).join(" and ")}` : ""}`; }
  function buzzHtml() {
    const b = g.buzz, it = item(g.idx);
    if (!b.by) return `<div class="buzzwait">Buzz on your phone if you know it!${b.locked.length ? `<small>Locked out: ${b.locked.map(id => esc(g.players[id]?.name)).join(", ")}</small>` : ""}</div>`;
    return `<div class="buzzed"><div class="who1">${esc(g.players[b.by]?.name)}</div><div>buzzed first! ${b.said ? "Their answer:" : "Say it out loud or type it…"}</div>${b.said ? `<div class="numbox">${esc(b.said)}</div>` : ""}${b.revealed ? `<div class="numbox">${esc(it.q.answer)}</div>` : ""}</div>`;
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
      <ol class="standings ${rows.length > 8 ? "two" : ""}">${rows.map((x, i) => `<li class="${x.pos === 1 ? "lead1" : ""}" style="animation-delay:${Math.min(i, 20) * 70}ms"><span class="pos">${x.pos}</span><span class="nm">${esc(x.name)}${x.star ? ` <small class="star">Round star</small>` : ""}${g.teams ? ` <small class="tt t${x.team}">${TH().teams[x.team]}</small>` : ""}</span><span class="gain">${x.gain > 0 ? "+" + x.gain : x.gain < 0 ? x.gain : "–"}</span><span class="mv ${x.mv < 0 ? "down" : ""}">${x.mv > 0 ? "▲" + x.mv : x.mv < 0 ? "▼" + -x.mv : ""}</span><span class="sc">${x.score}</span></li>`).join("")}</ol>
      <div class="muted-text standkey">Middle number: points scored this round. Arrows: places moved since the last round.</div>
      <div class="controls"><button class="btn gold" id="go">${g.drinks ? "Forfeit time" : "Next round"}</button></div></div>`;
    $("#go").onclick = next; $("#go").focus();
  }
  function rAwards() {
    const a = g.awards || [];
    app.innerHTML = `<div class="stage">${topbar()}
      <div class="intro" style="justify-content:flex-start"><h2 style="font-size:clamp(40px,6vw,72px)">${esc(FB.me.short)}'s awards</h2>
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
    app.innerHTML = `<div class="stage">${topbar(`<span class="pill">${wheel() ? `Turn ${g.idx + 1}` : `Question ${g.idx + 1} of ${g.deck.length}`}</span>`)}
      <div class="qhead"><h2 class="qtext" style="font-size:clamp(20px,2.6vw,32px)">${esc(it.q.q)}</h2>${it.q.img ? `<img class="photo small" data-mid="q${g.idx}" src="${it.q.img}" alt="">` : it.q.emoji ? `<div class="emoji" style="font-size:56px">${esc(it.q.emoji)}</div>` : it.q.flag ? `<div class="flag" style="height:80px">${FLAGS[it.q.flag]}</div>` : ""}</div>
      <div class="reveal">${answersHtml(it, counts)}</div>
      <div class="revealgrid">
        <div class="panel">
          ${it.q.fact ? `<div class="fact">${esc(it.q.fact)}</div>` : ""}
          <h3>${it.buzz ? (right.length ? "Buzzed in and got it" : "Nobody got it!") : it.num ? (right.length ? "Closest guess" : "No guesses!") : right.length ? `Got it right (${right.length})` : "Nobody got that one!"}</h3>
          <div class="who">${right.map(p => `<span>${esc(p.name)}<b>${g.answers[p.pid].frozen ? "frozen!" : (wheel() ? (g.answers[p.pid].pts >= 1000 ? "+1 piece" : "✓") : "+" + g.answers[p.pid].pts)}</b></span>`).join("")}</div>
          ${Object.keys(g.wagerRes || {}).length ? `<h3>${esc(FB.me.short)}'s gamble</h3><div class="who">${Object.entries(g.wagerRes).map(([pid, d]) => `<span class="${d < 0 ? "lost" : ""}">${esc(g.players[pid]?.name)}<b>${d >= 0 ? "+" : ""}${d}</b></span>`).join("")}</div>` : ""}
          ${g.frosty ? `<div class="quip">${FB.svg("mini")}<div class="bubble">${esc(quip(right))}</div></div>` : ""}
        </div>
        <div class="panel"><h3>Leaderboard</h3>${g.teams ? teamHtml() : ""}${boardHtml(8)}</div>
      </div>
      <div class="controls"><button class="btn gold" id="go">${wheel() ? (g.won ? "Crown the winner" : "Carry on") : last ? "Reveal the winner" : g.deck[g.idx + 1].ri !== g.deck[g.idx].ri ? "Round standings" : "Next question"}</button></div></div>`;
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
    return `<ol class="board">${rk.slice(0, max).map((p, i) => { const prev = g.prevRanks[p.pid], mv = prev ? prev - (i + 1) : 0; return `<li style="animation-delay:${i * 60}ms"><span class="pos">${i + 1}</span><span class="nm">${esc(p.name)}${p.streak >= 3 ? " 🔥" : ""}${g.teams ? ` <small class="tt t${p.team}">${TH().teams[p.team]}</small>` : ""}</span><span class="mv ${mv < 0 ? "down" : ""}">${mv > 0 ? "▲" + mv : mv < 0 ? "▼" + -mv : ""}</span><span class="sc">${fmt(p)}</span></li>`; }).join("")}</ol>${rk.length > max ? `<div class="muted-text">and ${rk.length - max} more</div>` : ""}`;
  }
  function newCode() { store.del("qn-code"); clearPics(); for (const c of conns.values()) send(c, { t: "msg", text: "The host started a new game with a new code." }); store.del("qn-host"); try { peer.destroy(); } catch {} conns.clear(); peer = null; start(true); }
  let prizeClosed = false;
  function rFinal() {
    const rk = ranked(), [a, b, c] = rk;
    const prize = store.get("qn-prize", ""), winners = a ? rk.filter(p => p.score === a.score).map(p => p.name).join(" and ") : "";
    const pod = (p, k) => p ? `<div class="pod p${k}"><div class="nm">${esc(p.name)}</div><div class="sc">${wheel() ? `${piecesOf(p.w)} of 12 pieces` : `${p.score} pts`}</div><div class="blk">${k}</div></div>` : `<div class="pod p${k}"></div>`;
    app.innerHTML = `<div class="stage ${Date.now() - (g.finalAt || 0) > 5000 ? "noanim" : ""}">${topbar()}
      <p class="winner">${g.baron ? `${esc(FB.me.short)} wins!` : a ? `${esc(a.name)} wins!` : esc(TH().bye)}</p>
      ${g.teams ? (() => { const ts = teamScores(); return `<p class="teamwin">${ts[0].avg === ts[1].avg ? "The teams are tied!" : `Team ${ts[0].avg > ts[1].avg ? TH().teams[0] : TH().teams[1]} wins the team prize!`} <span>${TH().teams[0]} ${ts[0].avg} · ${TH().teams[1]} ${ts[1].avg}</span></p>`; })() : ""}
      <div class="podium">${pod(b, 2)}${pod(a, 1)}${pod(c, 3)}</div>
      ${rk.length > 3 ? `<div class="panel rest"><h3>Everyone else</h3><ol class="board" start="4">${rk.slice(3).map((p, i) => `<li><span class="pos">${i + 4}</span><span class="nm">${esc(p.name)}</span><span></span><span class="sc">${fmt(p)}</span></li>`).join("")}</ol></div>` : ""}
      ${g.line ? `<div class="fbline small">${FB.svg("live mini")}<div class="bubble">${esc(g.line)}</div></div>` : ""}
      ${prize && a ? (g.prizeShown && !prizeClosed ? `<div class="prizeover" role="dialog" aria-label="Hidden prize"><div class="prizebox"><div class="pt">🎁 ${esc(winners)}, your prize is hidden…</div><div class="pp">${esc(prize)}</div><div class="muted-text">Go and find it!</div><button class="btn small ghostd" id="prizex">Back to the scores</button></div></div>` : "") : ""}
      <div class="controls">${prize && a ? `<button class="btn gold" id="prize">🎁 ${g.prizeShown ? "Show the prize again" : "Reveal the hidden prize"}</button>` : ""}${[...pics.values()].some(p => p.src) ? `<button class="btn ghost small" id="album">📷 Tonight's photos</button>` : ""}<button class="btn ghost small" id="new">New game, new code</button><button class="btn ${g.recorded ? "ghost small" : "gold"}" id="again">Play again with the same players</button>${g.recorded ? `<button class="btn gold" id="tolg">🏆 Family league</button>` : ""}</div></div>`;
    $("#again").onclick = backToLobby; if ($("#tolg")) $("#tolg").onclick = next;
    if ($("#prizex")) $("#prizex").onclick = () => { prizeClosed = true; render(); };
    if ($("#prize")) $("#prize").onclick = () => { prizeClosed = false; g.prizeShown = true; Sound.play("fanfare"); confetti(200); commit(); if (g.frosty) { secret = true; FB.say(`Fine. ${winners}, your prize is hidden ${prize}. Now go away.`); secret = false; } };
    $("#new").onclick = newCode; if ($("#album")) $("#album").onclick = picSheet;
  }

  addEventListener("keydown", e => {
    if (mode !== "host" || !g || e.target.matches("input, select")) return;
    if ((e.key === " " || e.key === "ArrowRight") && ["intro", "spin", "reveal", "event", "awards", "forfeit", "standings"].includes(g.phase)) { e.preventDefault(); next(); }
  });
  addEventListener("beforeunload", save);

  return { start, get state() { return g; } };
})();

/* =====================================================================
   PLAYER
   ===================================================================== */
const Player = (() => {
  const FB = window.Villain;
  let relay = null, pingT = 0, relayJoinT = 0;
  const tx = m => { try { if (relay) relay.send(m); else if (conn && conn.open) conn.send(m); } catch {} };
  function useRelay(nogame) {
    if (relay || stopped) return;
    showBanner(joined ? "Switching to the backup connection…" : "");
    try { if (conn) conn.close(); } catch {} try { peer && peer.destroy(); } catch {} peer = null; conn = null; clearTimeout(retryTimer);
    const fail = () => { if (joined || stopped) return; stop(); home(nogame ? `No game found with code ${code}. Check the code on the host's screen.` : "Couldn't connect to that game. Make sure the host screen is open and on show, then try again."); };
    relay = Relay.player(code, pid, onData, () => {
      showBanner(""); tx({ t: "join", pid, name, kid: !!store.get("qn-kid", false), young: !!store.get("qn-young", false), far: !store.get("qn-room", false), lg: League.copy() || undefined });
      clearInterval(pingT); pingT = setInterval(() => tx({ t: "ping" }), 5000);
      relayJoinT = setTimeout(fail, 9000);
    }, fail);
  }
  let peer = null, conn = null, code = "", name = "", pid = "", s = null, retry = 0, retryTimer = 0, rafId = 0, deadline = 0, joined = false, lastKey = "", stopped = false;

  function start(c, n) {
    mode = "player"; document.body.className = "player"; stopped = false;
    code = c; name = n; pid = store.get("qn-pid", "") || rid(12); store.set("qn-pid", pid);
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
    conn.on("open", () => { clearTimeout(t); retry = 0; clearInterval(pingT); pingT = setInterval(() => tx({ t: "ping" }), 5000); showBanner(""); conn.send({ t: "join", pid, name, kid: !!store.get("qn-kid", false), young: !!store.get("qn-young", false), far: !store.get("qn-room", false), lg: League.copy() || undefined }); });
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
  function stop() { stopped = true; closeSnap(); closePop(); Media.clear(); clearTimeout(retryTimer); clearInterval(pingT); clearTimeout(relayJoinT); try { relay && relay.end(); } catch {} relay = null; try { conn && conn.close(); } catch {} try { peer && peer.destroy(); } catch {} peer = null; conn = null; showBanner(""); }

  function onData(m) {
    if (!m || typeof m !== "object") return;
    if (m.t === "state") { joined = true; handOver(); clearTimeout(relayJoinT); const prev = s; s = m; name = m.name; if (THEMES.all[m.th] && m.th !== TH().id) { applyTheme(m.th); lastKey = ""; } if (m.clock) clockEnd = performance.now() + m.clock.left; if (m.q && m.phase === "question") deadline = performance.now() + m.remaining; render(prev); }
    else if (m.t === "locked" && s && s.q && m.n === s.q.n) { s.my = { choice: m.choice, value: m.value }; render(s); }
    else if (m.t === "lg") League.keepCopy(m.c);
    else if (m.t === "media") Media.put(m);
    else if (m.t === "wait") { showBanner(""); clearTimeout(relayJoinT); waiting("Waiting for the host to let you in", "dots"); }
    else if (m.t === "pop") showPop(m);
    else if (m.t === "unpop") { if (pop && pop.dataset.id === String(m.id)) closePop(); }
    else if (m.t === "inkall") { ink = m.ink || []; paintInk($("#ink"), ink); feed = []; if ($("#feed")) $("#feed").innerHTML = ""; }
    else if (m.t === "ink") { inkIn(ink, m); paintInk($("#ink"), ink); }
    else if (m.t === "feed") { feed.push([m.name, m.v]); if ($("#feed")) $("#feed").innerHTML = feedHtml(feed); }
    else if (m.t === "famok") { const l = Fam.mine(), x = l.find(y => y.id === m.id); if (x) { x.sent = true; delete x.img; store.set("qn-myqs", l); } if (writer) writer.redraw(); }
    else if (m.t === "picok") picDone(true);
    else if (m.t === "picno") picDone(false, String(m.why || ""));
    else if (m.t === "kicked") { stop(); home("The host removed you from the game."); }
    else if (m.t === "msg") { stop(); home(m.text); }
  }

  let handed = 0;
  function handOver(now) { // pass on any questions written on this phone, one at a time
    if (!now && Date.now() - handed < 30000) return; handed = Date.now();
    Fam.mine().filter(x => !x.sent).slice(0, 15).forEach((x, i) => setTimeout(() => tx({ t: "fam", q: { id: x.id, q: x.q, a: x.a, img: x.img } }), i * 400));
  }
  /* ----- what people send, shown on phones that have no quiz screen to look at ----- */
  const Media = mediaBox(id => tx({ t: "need", id }));
  let ink = [], feed = [], pop = null, popT = 0;
  function closePop() { clearTimeout(popT); if (pop) pop.remove(); pop = null; }
  function showPop(m) {
    closePop(); if (s && s.phase === "question") return;
    pop = document.createElement("div"); pop.className = "picpop onphone"; pop.dataset.id = m.id; const pic = m.kind === "photo" || m.kind === "drawing";
    pop.innerHTML = `${pic ? `<img data-mid="${esc(m.id)}" alt="${esc(m.kind)} from ${esc(m.name)}">` : ""}${m.kind === "voice" ? `<button type="button" class="btn gold" id="popv">🔊 Play voice clip</button>` : ""}${m.text ? `<div class="pt">${esc(m.text)}</div>` : ""}<div class="pn">from ${esc(m.name)}</div><button type="button" class="btn small ghostd" id="popx">Close</button>`;
    document.body.append(pop); $("#popx", pop).onclick = closePop; if ($("#popv", pop)) { Media.want(m.id); $("#popv", pop).onclick = () => playMid(m.id); }
    Media.fill(); Sound.play("pop"); popT = setTimeout(closePop, m.kind === "voice" ? 15000 : 9000);
  }
  async function playMid(id, tries = 0) { const a = Media.get(id); if (!a) { Media.want(id); showBanner2("Loading…"); if (tries < 20) setTimeout(() => playMid(id, tries + 1), 400); return; } if (!await Sound.playClip(a.audio)) showBanner2("Turn the sound on to hear it."); }
  function showBanner2(t) { showBanner(t); setTimeout(() => { if (banner && banner.textContent === t) showBanner(""); }, 2500); }
  // adds the host's words, tables and results to the finished phone screen
  function addFar() {
    const f = s.far, sc = $(".screen"); if (!f || !sc) return;
    const end = sc.querySelector(".reacts"), put = h => end ? end.insertAdjacentHTML("beforebegin", h) : sc.insertAdjacentHTML("beforeend", h);
    if (f.line && s.phase !== "question" && !(s.phase === "event" && ["guess", "who"].includes(s.event.type) && s.event.stage !== "write" && s.event.stage !== "done")) { const face = sc.querySelector(".pfb"); const h = `<div class="farline">${face ? "" : FB.svg("")}<div class="bubble">${esc(f.line)}</div></div>`; if (face) face.insertAdjacentHTML("afterend", h); else if (s.phase === "reveal") put(h); else sc.querySelector(".big, .result")?.insertAdjacentHTML("afterend", h); }
    if (f.news) put(`<div class="card" style="text-align:center;font-weight:800">${esc(f.news)}</div>`);
    if (f.names && f.names.length > 1) put(`<p class="muted-text">Here so far: ${f.names.map(esc).join(", ")}</p>`);
    if (f.fact) put(`<div class="fact">${esc(f.fact)}</div>`);
    if (f.right && f.right.length) put(`<div class="who">${f.right.map(([n, p]) => `<span>${esc(n)}<b>${esc(p)}</b></span>`).join("")}</div>`); else if (f.right) put(`<p class="lead">Nobody got that one!</p>`);
    if (f.awards) put(f.awards.map(a => `<div class="card slim"><b>${esc(a[0])}: ${esc(a[1])}</b><br>${esc(a[2])}</div>`).join(""));
    if (f.forfeits) put(`<div class="card slim">${f.forfeits.map(x => `<div><b>${esc(x[0])}</b> ${x[1] ? `takes ${count(x[1], "sip")}` : ""}${x[2] ? ` gives out ${x[2]}` : ""}</div>`).join("")}</div>`);
    if (f.board) put(`<ol class="farboard">${f.board.map((r, i) => `<li class="${r[0].toLowerCase() === s.name.toLowerCase() ? "you" : ""}"><span>${i + 1}</span><b>${esc(r[0])}</b><i>${esc(r[2] || "")}</i><span>${esc(r[1])}</span></li>`).join("")}</ol>`);
  }
  function bar() { return `<div class="ptop"><span class="me">${esc(s ? s.name : name)}${s && s.team ? ` · ${esc(s.team)}` : ""}</span>${s && s.clock ? `<span class="pts clk">⏳ <b id="pclock">${clockText(clockEnd - performance.now())}</b></span>` : ""}${s ? `<span class="pts">${s.wheel ? `${piecesOf(s.wheel.w)}/12` : `${s.score} pts`}</span>` : ""}</div>`; }
  let clockEnd = 0;
  setInterval(() => { const el = $("#pclock"); if (mode === "player" && el && s && s.clock && !s.clock.off) el.textContent = clockText(clockEnd - performance.now()); }, 1000);
  function waiting(text, cls = "") { app.innerHTML = `${bar()}<section class="screen"><h1 class="big ${cls}">${esc(text)}</h1></section>`; }
  function reacts() { return `<div class="reacts" aria-label="Send a reaction to the big screen">${REACTS().map((r, i) => `<button type="button" data-r="${i}" aria-label="React ${r}">${r}</button>`).join("")}</div>${s && s.pics && !(s.phase === "event" && s.event && s.event.party) ? `<button type="button" class="btn ghost small" data-snap>📷 Send something to everyone</button>` : ""}`; }
  let lastReact = 0;
  /* ----- sending a photo, drawing, voice clip or message -----
     The sheet lives outside the game screen, so updates from the host don't close the camera. */
  let box = null, draft = {}, sending = 0, sendT = 0, mic = null;
  function closeSnap() { if (mic) mic.cancel(); if (box) box.remove(); box = null; draft = {}; sending = 0; clearTimeout(sendT); }
  function snapMsg(t) { const el = box && $("#snapmsg", box); if (el) el.textContent = t; }
  const KINDS = [["photo", "📷", "Photo"], ["drawing", "✏️", "Drawing"], ["voice", "🎤", "Voice"], ["message", "💬", "Message"]];
  function openSnap(task, kind) {
    closeSnap();
    box = document.createElement("div"); box.className = "modal snap"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Send to the big screen"); box.dataset.task = task || "";
    box.innerHTML = `<div class="sheet"><div class="sheethead"><h2>${task ? { drawing: "Drawing challenge", photo: "Photo challenge", voice: "Voice challenge" }[kind] : "Send to everyone"}</h2><button type="button" class="btn small ghostd" id="snapx">Close</button></div>
      ${task ? `<p><b>${esc(task)}</b></p>` : ""}
      ${task ? "" : `<div class="kinds">${KINDS.map(([k, i, t]) => `<button type="button" data-kind="${k}"><span aria-hidden="true">${i}</span>${t}</button>`).join("")}</div>`}
      <div id="snapb"></div>
      <p class="err" id="snapmsg" role="status"></p><button type="button" class="btn wide" id="snapgo">Send</button>
      <p class="muted-text">Everyone in this game can see it. It isn't saved, and it's gone when the game closes.</p></div>`;
    document.body.append(box); $("#snapx", box).onclick = closeSnap;
    const show = k => {
      if (mic) mic.cancel(); kind = k; draft = {}; snapMsg("");
      box.querySelectorAll("[data-kind]").forEach(b => { b.classList.toggle("on", b.dataset.kind === k); b.setAttribute("aria-pressed", b.dataset.kind === k); });
      const cap = task ? "" : `<label for="snapt">Caption (optional)</label><input type="text" id="snapt" maxlength="80" autocomplete="off">`, el = $("#snapb", box);
      if (k === "photo") {
        el.innerHTML = `<label class="btn gold wide filebtn"><span id="snapl">Take or choose a photo</span><input type="file" id="snapf" accept="image/*"></label><div id="snapp" class="mprev"></div>${cap}`;
        $("#snapf", box).onchange = async e => { const f = e.target.files[0]; if (!f) return; snapMsg("Getting it ready…"); try { const d = await shrinkPhoto(f); if (!box || kind !== "photo") return; draft = { src: d }; $("#snapp", box).innerHTML = `<img src="${d}" alt="Your photo">`; $("#snapl", box).textContent = "Choose a different one"; snapMsg(""); } catch (x) { snapMsg(x.message); } };
      } else if (k === "drawing") {
        el.innerHTML = `<canvas id="pad" width="640" height="640" aria-label="Draw here with your finger"></canvas>${PENS}${cap}`;
        drawPad($("#pad", box), box);
      } else if (k === "voice") {
        el.innerHTML = `<button type="button" class="btn gold wide" id="rec">🎤 Start recording</button><button type="button" class="btn wide ghostd" id="heard" hidden>🔊 Listen to it</button><p class="muted-text">Up to 10 seconds. Your phone will ask to use the microphone.</p>`;
        $("#rec", box).onclick = () => mic ? mic.stop() : record();
      } else el.innerHTML = `<label for="snapt">Your message</label><input type="text" id="snapt" maxlength="80" placeholder="Hello from the sofa!" autocomplete="off">`;
    };
    show(kind); box.querySelectorAll("[data-kind]").forEach(b => b.onclick = () => { if (!sending) show(b.dataset.kind); });
    $("#snapgo", box).onclick = () => {
      if (sending) return; if (mic) return snapMsg("Stop the recording first.");
      const text = $("#snapt", box)?.value.trim() || "";
      if (kind === "message" ? !text : !draft.src && !draft.audio) return snapMsg({ photo: "Take a photo first.", drawing: "Draw something first.", voice: "Record something first.", message: "Type a message first." }[kind]);
      const m = { t: "pic", kind, ...draft, text, task: !!task };
      sending = 1; snapMsg("Sending…"); $("#snapgo", box).disabled = true; let tries = 0;
      const go = () => { // the camera can pause the connection, so give it a moment to come back
        if (!box || !sending) return;
        if (relay ? relay.ready : conn && conn.open) { try { tx(m); sendT = setTimeout(() => picDone(false, "That didn't get through. Try again."), 25000); return; } catch {} }
        if (++tries > 30) return picDone(false, "Lost the connection. Try again in a moment.");
        sendT = setTimeout(go, 700);
      };
      go();
    };
  }
  // a finger-drawing pad. onink, if given, hears about each bit of line as it's drawn
  function drawPad(cv, root, onink) {
    const lines = []; let pen = "#1d1d24", cur = null, sent = 0, t = 0;
    const at = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 640), Math.round((e.clientY - r.top) / r.height * 640)]; };
    const flush = () => { clearTimeout(t); t = 0; if (!cur || !onink) return; const p = cur.p.slice(sent); if (p.length) onink({ go: sent === 0, c: cur.c, p }); sent = cur.p.length; };
    const keep = () => { if (!onink) draft = lines.length ? { src: cv.toDataURL("image/jpeg", .7) } : {}; };
    cv.onpointerdown = e => { e.preventDefault(); if (cur) return; try { cv.setPointerCapture(e.pointerId); } catch {} cur = { c: pen, p: at(e) }; sent = 0; lines.push(cur); paintInk(cv, lines); flush(); };
    cv.onpointermove = e => { if (!cur) return; cur.p.push(...at(e)); paintInk(cv, lines); if (onink && !t) t = setTimeout(flush, 200); };
    cv.onpointerup = cv.onpointercancel = () => { if (cur) { flush(); cur = null; keep(); } };
    const pens = root.querySelectorAll("[data-pen]"), choose = b => { pen = b.dataset.pen; pens.forEach(x => x.classList.toggle("on", x === b)); };
    pens.forEach(b => b.onclick = () => choose(b)); choose(pens[0]);
    $("#undo", root).onclick = () => { if (!lines.length) return; lines.pop(); paintInk(cv, lines); keep(); if (onink) onink({ undo: 1 }); };
    paintInk(cv, lines);
  }
  const PENS = `<div class="pens">${["#1d1d24", "#d9362b", "#f28c28", "#17824a", "#2463c9", "#8e3fc0"].map((c, i) => `<button type="button" data-pen="${c}" aria-label="Pen colour ${i + 1}" style="background:${c}"></button>`).join("")}<button type="button" class="btn small ghostd" id="undo">Undo</button></div>`;
  async function record() {
    const here = box; let stream; draft = {}; snapMsg("");
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return snapMsg("This phone's browser can't record sound.");
    let off = false; mic = { stop() { off = true; }, cancel() { off = true; mic = null; } };
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { mic = null; return snapMsg("The microphone is blocked. Allow it for this page in your phone's settings, then try again."); }
    const done = () => stream.getTracks().forEach(t => t.stop());
    if (off || box !== here) { mic = null; return done(); }
    const mr = new MediaRecorder(stream), bits = [], btn = $("#rec", box); let keep = true, left = 10;
    const tick = setInterval(() => { left--; btn.textContent = `⏹ Stop (${left})`; if (left <= 0) mic && mic.stop(); }, 1000);
    btn.textContent = "⏹ Stop (10)";
    const end = () => { clearInterval(tick); if (mr.state !== "inactive") mr.stop(); };
    mic = { stop: end, cancel() { keep = false; mic = null; end(); } };
    mr.ondataavailable = e => bits.push(e.data);
    mr.onstop = async () => {
      done(); mic = null; if (!keep || box !== here) return;
      btn.textContent = "🎤 Record again";
      try { const clip = await packVoice(new Blob(bits, { type: mr.mimeType })); if (box !== here) return; draft = { audio: clip }; const a = $("#heard", box); a.hidden = false; a.onclick = async () => { if (!await Sound.playClip(clip)) snapMsg("Turn the sound on to hear it."); }; } catch { snapMsg("That recording didn't work. Try again."); }
    };
    mr.start();
  }
  // phones record in different formats, so turn it into one small one that any device can play
  async function packVoice(blob) {
    const ac = new (window.AudioContext || window.webkitAudioContext)(); let buf; try { buf = await ac.decodeAudioData(await blob.arrayBuffer()); } finally { ac.close(); }
    const n = Math.min(Math.ceil(buf.duration * Voice.RATE), Voice.RATE * 11), src = buf.getChannelData(0), k = buf.sampleRate / Voice.RATE, out = new Float32Array(n);
    for (let i = 0; i < n; i++) { let t = 0, c = 0; for (let j = Math.floor(i * k); j < (i + 1) * k && j < src.length; j++) { t += src[j]; c++; } out[i] = c ? t / c : 0; } // average, so high notes don't turn into noise
    const top = out.reduce((a, x) => Math.max(a, Math.abs(x)), .05); return Voice.pack(out.map(x => x / top * .9));
  }
  function picDone(ok, why) {
    clearTimeout(sendT); sending = 0; if (!box) return;
    if (!ok) { snapMsg(why); const b = $("#snapgo", box); if (b) b.disabled = false; return; }
    Sound.play("right"); closeSnap(); showBanner("Sent!"); setTimeout(() => { if (banner && banner.textContent.startsWith("Sent!")) showBanner(""); }, 2500);
  }
  function bindReacts() { app.querySelectorAll("[data-snap]").forEach(b => b.onclick = () => openSnap("", "photo")); app.querySelectorAll("[data-r]").forEach(b => b.addEventListener("click", () => { const now = Date.now(); if (now - lastReact < 650) return; lastReact = now; b.classList.remove("sent"); void b.offsetWidth; b.classList.add("sent"); try { tx({ t: "react", e: +b.dataset.r }); } catch {} })); }

  let taps = 0, tapSendT = 0, tapRaf = 0, tapKey = "";
  function render(prev) {
    draw(prev); Media.fill();
    if (s.phase === "question") closePop(); if (writer && s.phase !== "lobby") { writer.remove(); writer = null; }
  }
  function draw(prev) {
    cancelAnimationFrame(rafId);
    // tuck the photo sheet away during questions, and close it once its challenge is over
    if (box) { box.hidden = s.phase === "question"; if ((box.dataset.task && !(s.phase === "event" && s.event && s.event.stage === "snap")) || !s.pics) closeSnap(); }
    const key = [s.phase, s.q?.n, s.my?.choice, s.my?.value, s.score, s.team, JSON.stringify(s.event || null), JSON.stringify(s.buzz || null), (s.awards || []).join(), JSON.stringify(s.forfeit || null), JSON.stringify(s.stand || null), JSON.stringify(s.lg || null), JSON.stringify(s.far || null), JSON.stringify(s.wheel || null), s.clock?.off, s.star, s.pics, s.prize, s.rank].join("|");
    if (key === lastKey && s.phase !== "lobby") return;
    const phaseChanged = !prev || prev.phase !== s.phase || prev.q?.n !== s.q?.n;
    if (phaseChanged || prev.event?.stage !== s.event?.stage) scrollTo(0, 0);
    lastKey = key; if (s.far) queueMicrotask(addFar);
    // the tap race keeps its own screen so taps aren't lost when updates arrive
    if (s.phase === "event" && s.event && s.event.type === "taprace" && !s.event.done) { tapRace(phaseChanged); return; }
    cancelAnimationFrame(tapRaf); tapKey = "";
    if (s.phase === "lobby") {
      app.innerHTML = `${bar()}<section class="screen"><div class="huge-emoji" aria-hidden="true">${TH().emoji}</div><h1 class="big">You're in, ${esc(s.name)}!</h1>${s.team ? `<p class="lead">You're on <b>Team ${esc(s.team)}</b></p>` : ""}<p class="lead">The quiz will start soon.</p><p class="muted-text">${s.of} player${s.of === 1 ? "" : "s"} in the game. Tap an emoji to react.</p>${reacts()}<button type="button" class="btn ghost small" id="addq">✍️ Add a family question</button></section>`;
      if (phaseChanged) Sound.play("pop");
      bindReacts(); $("#addq").onclick = () => writeQuestion(s.name, () => handOver(true));
    } else if (s.phase === "intro" && s.wheel) {
      app.innerHTML = `${bar()}<section class="screen"><h1 class="big">Beat the clock</h1><div class="rules">${wheelSvg({ film: 2, music: 1, food: 2, geo: 1 }, true)}</div><p class="lead">Right answers win pieces. Two pieces fill a colour. Fill all six, then get one final question right.</p><p class="lead"><b>${s.wheel.mins} minutes, or ${esc(s.wheel.host)} wins.</b></p>${reacts()}</section>`; bindReacts();
    } else if (s.phase === "spin") {
      const w = s.wheel, late = phaseChanged ? "late" : "";
      app.innerHTML = `${bar()}<section class="screen"><div class="${late}">${w.finals.length ? `<p class="lead"><b>${w.me ? "Your final question!" : `Final question for ${esc(w.finals.length > 3 ? w.finals.length + " players" : w.finals.join(" and "))}`}</b></p>` : ""}<h1 class="big">${w.cat[1]} ${esc(w.cat[0])}</h1></div>${wheelSvg(w.w, true)}<p class="lead">${w.me ? "Get it right and you win the game!" : `You have <b>${piecesOf(w.w)} of 12</b> pieces.`}</p>${w.news ? `<div class="fact">${esc(w.news)}</div>` : ""}${reacts()}</section>`; bindReacts();
      if (phaseChanged) { Sound.play("jingle"); if (w.me && navigator.vibrate) try { navigator.vibrate([100, 50, 100, 50, 200]); } catch {} }
    } else if (s.phase === "intro") {
      app.innerHTML = `${bar()}<section class="screen"><p class="lead"><b>Round ${s.round.num} of ${s.round.of}</b></p><h1 class="big">${esc(s.round.title)}</h1><p class="lead">${esc(s.round.blurb)}</p><p class="muted-text">Get ready…</p>${reacts()}</section>`;
      bindReacts();
    } else if (s.phase === "event" && s.event && s.event.type === "guess") {
      const e = s.event, end = performance.now() + (s.left || 0), top = `<div class="meta"><span>Draw and guess</span><span id="gl"></span></div>`;
      if (e.stage === "done") {
        app.innerHTML = `${bar()}<section class="screen"><p class="lead"><b>It was</b></p><h1 class="big">${esc(e.word)}</h1><canvas id="ink" class="inkpad" width="640" height="640"></canvas><p class="lead">${e.me ? `You earned <b>${e.earned}</b> points for your drawing.` : e.got ? `You got it! <b>+${e.got}</b>` : `Drawn by ${esc(e.drawer)}.`}</p>${reacts()}</section>`;
        paintInk($("#ink"), ink); bindReacts(); Sound.play(e.got || e.earned ? "right" : "pop");
      } else if (e.me) {
        app.innerHTML = `${bar()}<section class="screen"><div class="pq">${top}<h1 class="text">Draw this: <span class="word">${esc(e.word)}</span></h1><canvas id="live" class="inkpad" width="640" height="640" aria-label="Draw here with your finger"></canvas>${PENS.replace("ghostd", "ghost")}<p class="muted-text">No letters or numbers! 200 points for each person who guesses it.${e.canSwap ? ` <button type="button" class="linkbtn" id="swap">Can't draw that? Swap the word</button>` : ""}</p></div></section>`;
        ink = []; drawPad($("#live"), app, m => { if ($("#swap")) $("#swap").remove(); tx({ t: "ink", ...m }); inkIn(ink, { ...m, p: m.p && m.p.slice() }); }); if ($("#swap")) $("#swap").onclick = () => tx({ t: "swap" });
        Sound.play("start"); if (navigator.vibrate) try { navigator.vibrate([80, 40, 80]); } catch {}
      } else {
        app.innerHTML = `${bar()}<section class="screen"><div class="pq">${top}<h1 class="text">${esc(e.drawer)} is drawing. What is it?</h1><canvas id="ink" class="inkpad" width="640" height="640" aria-label="The drawing"></canvas>${e.got ? `<p class="lead"><b>You got it! +${e.got}</b></p>` : `<form class="numform" id="gform"><input type="text" id="gin" maxlength="30" placeholder="${esc(e.hint)} letters" autocomplete="off" autocorrect="off" spellcheck="false"><button class="btn gold" type="submit">Guess</button></form>`}<div class="feed" id="feed">${feedHtml(feed)}</div></div></section>`;
        paintInk($("#ink"), ink); const gf = $("#gform"); if (gf) gf.onsubmit = ev => { ev.preventDefault(); const v = $("#gin").value.trim(); $("#gin").value = ""; $("#gin").focus(); if (v) { tx({ t: "guess", v }); Sound.play("tap"); } }; else Sound.play("right");
      }
      const tick = () => { const el = $("#gl"); if (!el) return; const t = `${Math.max(0, Math.ceil((end - performance.now()) / 1000))}s`; if (el.textContent !== t) el.textContent = t; rafId = requestAnimationFrame(tick); }; tick();
    } else if (s.phase === "event" && s.event && s.event.type === "who") {
      const e = s.event; let body;
      if (e.stage === "write") body = `<h1 class="big">Who said that?</h1><div class="card" style="font-weight:800;font-size:20px">${esc(e.prompt)}</div>${e.mine ? `<p class="lead">You said: <b>${esc(e.mine)}</b></p><p class="muted-text">Waiting for the others…</p>` : `<form id="wform" class="stackform"><input type="text" id="win" maxlength="100" placeholder="Your secret answer" autocomplete="off"><button class="btn gold wide" type="submit">Send in secret</button></form><p class="muted-text">Nobody sees your name yet. Afterwards, everyone guesses who wrote it.</p>`}`;
      else {
        body = `<p class="lead">${esc(e.prompt)}</p><div class="says">“${esc(e.says)}”</div>`;
        if (e.stage === "show") body += `<p class="lead">It was</p><h1 class="big">${e.own ? "You!" : esc(e.author)}</h1><p class="lead">${e.own ? (e.fooled ? `You fooled ${e.fooled}. <b>+${e.fooled * 100}</b>` : "You didn't fool anyone.") : e.right ? "You guessed it! <b>+300</b>" : e.myVote ? "Not this time." : ""}</p>${reacts()}`;
        else body += e.own ? `<p class="lead"><b>That's yours!</b> Keep a straight face. You get 100 points for everyone you fool.</p>` : `<p class="lead">Who said that?</p><div class="votes">${e.cands.map(c => `<button type="button" class="vote ${e.myVote === c.pid ? "on" : ""}" data-v="${esc(c.pid)}">${esc(c.name)}</button>`).join("")}</div>`;
      }
      app.innerHTML = `${bar()}<section class="screen">${body}</section>`; bindReacts();
      if ($("#wform")) $("#wform").onsubmit = ev => { ev.preventDefault(); const v = $("#win").value.trim(); if (v) { Sound.play("tap"); tx({ t: "wrote", v }); } };
      app.querySelectorAll("[data-v]").forEach(b => b.onclick = () => { Sound.play("tap"); app.querySelectorAll("[data-v]").forEach(x => x.classList.toggle("on", x === b)); tx({ t: "vote", target: b.dataset.v }); });
      if (e.stage === "show") Sound.play(e.right || e.fooled && e.own ? "right" : "pop"); else if (phaseChanged) Sound.play("pop");
    } else if (s.phase === "event") {
      const e = s.event || {};
      let body = "";
      if (e.type === "sabotage") {
        body = e.resolved ? `<p class="lead">${e.targetName ? (e.you === "frozen" ? "The room froze <b>you</b>! No points on the next question." : `<b>${esc(e.targetName)}</b> has been frozen!`) : "Nobody was frozen."}</p>`
          : `<p class="lead">Vote for someone to freeze. They'll score nothing on the next question!</p><div class="votes">${(e.cands || []).map(c => `<button type="button" class="vote ${e.myVote === c.pid ? "on" : ""}" data-v="${esc(c.pid)}">${esc(c.name)}</button>`).join("")}</div>${e.myVote ? `<p class="muted-text">Vote cast. You can change it until the host counts.</p>` : ""}`;
      } else if (e.type === "photo") {
        body = e.resolved ? `<p class="lead">${e.won ? "You won the challenge! <b>+300</b>" : e.targetName ? `<b>${esc(e.targetName)}</b> won the challenge!` : "Nobody won this one."}</p>${(e.wins || []).map(w => e.kind === "voice" ? `<button type="button" class="btn small" data-pm="${esc(w.mid)}">🔊 Play ${esc(w.name)}'s</button>` : `<img class="photo" data-mid="${esc(w.mid)}" alt="Winning entry by ${esc(w.name)}">`).join("")}`
          : e.stage === "vote" ? (e.cands.length ? `<p class="lead">Vote for the best one. Not your own!</p><div class="votes pick ${e.cands.length > 6 ? "many" : ""}">${e.cands.map(c => `<div>${e.kind === "voice" ? `<button type="button" class="btn small" data-pm="${esc(c.mid)}">🔊 Play</button>` : `<img data-mid="${esc(c.mid)}" alt="Entry from ${esc(c.name)}">`}<button type="button" class="vote ${e.myVote === c.pid ? "on" : ""}" data-v="${esc(c.pid)}">${esc(c.name)}</button></div>`).join("")}</div>` : `<p class="lead">The others are voting.</p>`)
          : `<div class="card" style="text-align:center;font-weight:800;font-size:20px">${esc(e.challenge)}</div>${e.sent ? `<p class="lead"><b>Sent!</b> Wait for the vote, or send a better one.</p>` : ""}<button type="button" class="btn gold" id="snapgo1">${e.kind === "voice" ? `🎤 ${e.sent ? "Record another" : "Record it"}` : e.kind === "draw" ? `✏️ ${e.sent ? "Draw another" : "Start drawing"}` : `📷 ${e.sent ? "Send a different photo" : "Take a photo"}`}</button><p class="muted-text">You don't have to join in. You can still vote.</p>`;
      } else if (e.type === "taprace") {
        body = `<p class="lead">${e.prize ? `You won <b>${e.prize}</b> points! You tapped ${taps} times.` : `You tapped ${taps} times.`}</p>`;
      } else if (e.type === "gamble") {
        const opts = [[0, "No bet"], [25, "25%"], [50, "50%"], [100, "All in!"]];
        body = !s.score ? `<p class="lead">You've got no points to bet yet, so sit back and watch the others sweat!</p>` : e.resolved ? `<p class="lead">${e.myWager ? `You bet ${e.myWager === 100 ? "everything" : e.myWager + "%"}. Get the next one right to win it, or lose it!` : "You didn't bet this time."}</p>`
          : `<p class="lead">Bet some of your ${s.score} points on the next question. Right answer: win the bet. Wrong: lose it.</p><div class="votes">${opts.map(([p, t]) => `<button type="button" class="vote ${e.myWager === p ? "on" : ""}" data-w="${p}">${t}<small>${p ? Math.round(s.score * p / 100) + " pts" : "play it safe"}</small></button>`).join("")}</div>`;
      } else {
        const msg = e.you === "robbed" ? `${FB.me.short} stole ${e.amt} of your points!` : e.you === "gifted" ? `${FB.me.short} gave you ${e.amt} points!` : e.you === "frozen" ? "You're frozen! The next question scores nothing for you." :
          e.type === "double" ? "The next question is worth double points!" : e.type === "quick" ? "The next question: only 7 seconds!" : e.type === "steal" ? `${e.amt} points just changed hands…` : e.type === "freeze" ? "Someone's been frozen…" : e.type === "challenge" ? (s.far ? "Do it on the video call! The host picks the winner." : "The host picks the winner.") : "Back to the quiz in a moment.";
        body = `<p class="lead">${esc(msg)}</p>${e.challenge ? `<div class="card" style="text-align:center;font-weight:800;font-size:20px">${esc(e.challenge)}</div>` : ""}`;
      }
      app.innerHTML = `${bar()}<section class="screen"><div class="pfb small">${FB.svg("")}</div><p class="lead"><b>${esc(FB.me.short)} has interrupted the game!</b></p><h1 class="big">${esc(e.title || "")}</h1>${body}${(["sabotage", "gamble"].includes(e.type) && !e.resolved || e.party) ? "" : reacts()}</section>`;
      if ($("#snapgo1")) $("#snapgo1").onclick = () => openSnap(e.challenge, { draw: "drawing", voice: "voice", photo: "photo" }[e.kind]);
      app.querySelectorAll("[data-pm]").forEach(b => { if (!s.event.cands || s.event.cands.length < 7) Media.want(b.dataset.pm); b.onclick = () => playMid(b.dataset.pm); });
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
        <p class="lead">${s.rank === 1 ? "You're in the lead!" : `${esc(x.leader)} is in the lead.`}${s.far ? "" : " Look at the quiz screen for the full table."}</p>${reacts()}</section>`;
      bindReacts();
      if (phaseChanged) Sound.play(s.rank === 1 || x.star ? "right" : "pop");
    } else if (s.phase === "awards") {
      const aw = s.awards || [];
      app.innerHTML = `${bar()}<section class="screen"><div class="huge-emoji" aria-hidden="true">🏅</div><h1 class="big">Awards time!</h1>${aw.length ? `<p class="lead">${esc(FB.me.short)} has given you:</p>${aw.map(t => `<div class="card" style="text-align:center;font-weight:800;font-size:22px">${esc(t)}</div>`).join("")}` : (s.far ? "" : `<p class="lead">Look at the quiz screen to see who won what.</p>`)}${reacts()}</section>`;
      bindReacts();
      if (phaseChanged) Sound.play(aw.length ? "right" : "pop");
    } else if (s.phase === "question" && s.q.type === "buzz") {
      const b = s.buzz || {}, q = s.q, md = s.mod || {};
      const can = !b.by && b.you !== "locked";
      app.innerHTML = `${bar()}<section class="screen"><div class="pq">
        <div class="meta"><span>${esc(s.round.title)}</span><span>${s.young ? "🌱 Extra time · " : ""}${q.of ? `Question ${q.num} of ${q.of}` : `Turn ${q.num}`}</span></div>
        ${md.double || md.frozen ? `<div class="row">${md.double ? `<span class="tag hot">Double points</span>` : ""}${md.frozen ? `<span class="tag ice">You're frozen: no points this time</span>` : ""}</div>` : ""}
        <h1 class="text">${esc(q.text)}</h1>
        <button type="button" class="buzzer" id="buzz" ${can ? "" : "disabled"}>${b.you === "first" ? "You're first!" : b.you === "locked" ? "Locked out" : b.by ? esc(b.by) : "BUZZ!"}</button>
        <p class="lead">${b.you === "first" ? "Say your answer out loud, or type it:" : b.by ? `${esc(b.by)} buzzed first.${b.said ? ` They said: <b>${esc(b.said)}</b>` : ""}` : b.you === "locked" ? "Wait for the next question." : "Know it? Buzz!"}</p>
        ${b.you === "first" ? (b.said ? `<p class="lead">You said: <b>${esc(b.said)}</b></p>` : `<form class="numform" id="sayf"><input type="text" id="sayin" maxlength="60" placeholder="Your answer" autocomplete="off" autocorrect="off"><button class="btn gold" type="submit">Send</button></form>`) : ""}
      </div></section>`;
      if ($("#sayf")) { $("#sayf").onsubmit = ev => { ev.preventDefault(); const v = $("#sayin").value.trim(); if (v) tx({ t: "say", v }); }; $("#sayin").focus(); }
      $("#buzz").addEventListener("pointerdown", ev => { ev.preventDefault(); if ($("#buzz").disabled) return; $("#buzz").disabled = true; Sound.play("buzz"); if (navigator.vibrate) try { navigator.vibrate(120); } catch {} try { tx({ t: "buzz" }); } catch {} });
      if (phaseChanged) Sound.play("start");
      if (b.you === "first" && prev && prev.buzz && prev.buzz.you !== "first" && navigator.vibrate) try { navigator.vibrate([100, 50, 100]); } catch {}
    } else if (s.phase === "question") {
      const q = s.q, md = s.mod || {}, num = q.type === "num";
      const picked = s.my && !q.mine ? (num ? (s.my.value ?? null) : s.my.choice) : null, done = picked !== null && picked !== undefined && picked !== -1;
      app.innerHTML = `${bar()}<section class="screen"><div class="pq">
        <div class="meta"><span>${esc(s.round.title)}</span><span>${s.young ? "🌱 Extra time · " : ""}${q.of ? `Question ${q.num} of ${q.of}` : `Turn ${q.num}`}</span></div>
        ${md.double || md.quick || md.frozen || md.wager ? `<div class="row">${md.double ? `<span class="tag hot">Double points</span>` : ""}${md.quick ? `<span class="tag hot">Quick-fire</span>` : ""}${md.frozen ? `<span class="tag ice">You're frozen: no points this time</span>` : ""}${md.wager ? `<span class="tag hot">${md.wager} pts at stake</span>` : ""}</div>` : ""}
        <div class="tbar"><i id="tb"></i></div>
        <h1 class="text">${esc(q.text)}</h1>
        ${q.mid ? `<img class="photo" data-mid="${esc(q.mid)}" alt="Photo for this question">` : q.photo ? `<p class="lead">📷 Look at the photo on the quiz screen!</p>` : q.type === "music" ? (q.tune ? `<button type="button" class="btn small" id="ptune">🎵 Play the tune again</button>` : `<p class="lead">🎵 Listen to the quiz screen!</p>`) : media(q)}
        ${num ? `<form class="numform" id="numform"><input type="text" inputmode="numeric" pattern="[0-9]*" id="numin" maxlength="7" placeholder="Your guess" autocomplete="off" ${done ? `disabled value="${esc(picked)}"` : ""}><button class="btn gold" type="submit" ${done ? "disabled" : ""}>Lock it in</button></form>`
          : `<div class="pans ${q.type === "tf" ? "tf" : ""}">${q.answers.map((a, i) => `<button type="button" class="ans a${i} ${picked === i ? "picked" : ""}" data-i="${i}" ${done || q.mine || i === q.cut ? "disabled" : ""}><span class="sh">${SHAPES[i]}</span><span>${esc(a)}</span></button>`).join("")}</div>`}
        <p class="lead" id="pmsg" aria-live="polite">${q.mine ? "You wrote this one, so sit back. You get points for it!" : done ? "Locked in! Fingers crossed…" : q.by ? `Sent in by ${esc(q.by)}` : ""}</p>
      </div></section>`;
      app.querySelectorAll(".pans .ans").forEach(b => b.addEventListener("click", () => answer(+b.dataset.i)));
      if (q.tune && TUNES[q.tune]) { $("#ptune").onclick = () => Sound.tune(TUNES[q.tune]); if (phaseChanged) setTimeout(() => { if (s && s.phase === "question" && s.q.tune === q.tune) Sound.tune(TUNES[q.tune]); }, 900); }
      const nf = $("#numform");
      if (nf) { nf.addEventListener("submit", ev => { ev.preventDefault(); const v = parseInt($("#numin").value.replace(/[^0-9-]/g, ""), 10); if (Number.isFinite(v)) answerNum(v); }); if (!done) setTimeout(() => { try { $("#numin")?.focus(); } catch {} }, 50); }
      const loop = () => { const tb = $("#tb"); if (!tb) return; const left = Math.max(0, deadline - performance.now()); tb.style.transform = `scaleX(${left / q.limit})`; if (left <= 0 && !done && !q.mine) { const m = $("#pmsg"); if (m) m.textContent = "Time's up!"; app.querySelectorAll(".pans .ans, #numform button, #numin").forEach(b => b.disabled = true); return; } if (left > 0) rafId = requestAnimationFrame(loop); };
      loop();
    } else if (s.phase === "reveal") {
      const my = s.my, num = s.q && s.q.type === "num";
      const cls = !my ? "none" : my.ok || (num && my.pts) ? "ok" : "no";
      const head = my && my.author ? "Your question!" : !my ? "Too slow!" : my.frozen && (my.ok || my.place <= 3) ? "Frozen! No points" : num ? (my.place === 1 ? "Closest guess!" : my.place <= 3 ? `${ord(my.place)} closest!` : "Not close enough!") : my.ok ? "Correct!" : "Not quite!";
      app.innerHTML = `${bar()}<section class="screen"><div class="result ${cls}">
        <div class="h">${head}</div>
        ${my && my.pts ? `<div class="p">${s.wheel ? (s.wheel.won ? "You win the game!" : my.pts >= 1000 ? "You won a piece!" : "That colour is already full") : `+${my.pts}`}</div>` : ""}
        ${num ? `<div>${my ? `You said <b>${esc(my.value)}</b>. ` : ""}The answer was <b>${esc(s.correctText)}</b></div>` : my && my.ok ? (s.streak >= 2 ? `<div>${s.streak} in a row 🔥</div>` : "") : `<div>The answer was <b>${esc(s.correctText)}</b></div>`}
        ${s.wagerRes ? `<div>Gamble: <b>${s.wagerRes > 0 ? "+" : ""}${s.wagerRes}</b></div>` : ""}
      </div>
      ${s.wheel ? wheelSvg(s.wheel.w, true) : ""}${s.wheel && s.wheel.winner && !s.wheel.won ? `<p class="lead"><b>${esc(s.wheel.winner)} got the final question and wins!</b></p>` : `<p class="lead">You're <b>${ord(s.rank)}</b> of ${s.of} with ${s.wheel ? `${piecesOf(s.wheel.w)} of 12 pieces` : `${s.score} points`}.</p>`}${reacts()}</section>`;
      bindReacts();
      const good = my && (my.ok || (num && my.pts));
      if (phaseChanged) { if (good) { Sound.play("right"); confetti(50); } else Sound.play("wrong"); if (navigator.vibrate) try { navigator.vibrate(good ? 60 : [40, 60, 40]); } catch {} }
    } else if (s.phase === "league") {
      const x = s.lg || {};
      app.innerHTML = `${bar()}<section class="screen"><div class="huge-emoji" aria-hidden="true">${x.pos === 1 ? "👑" : "🏆"}</div><h1 class="big">Family league</h1>
        <div class="card" style="text-align:center"><div style="font-weight:800;font-size:28px">${x.pos ? `You're ${ord(x.pos)} of ${x.of}` : "You're not in the table yet"}</div><div style="font-size:20px;margin-top:4px">${x.gain ? `+${x.gain} tonight, ` : ""}${count(x.pts || 0, "point")} in all</div></div>
        <p class="lead">${x.pos === 1 ? "Top of the family! See you next time." : `${esc(x.leader)} leads the league. Next time, maybe.`}</p>${reacts()}</section>`;
      bindReacts();
      if (phaseChanged) Sound.play(x.pos === 1 ? "fanfare" : "pop");
    } else if (s.phase === "final") {
      const top = s.top || [];
      app.innerHTML = `${bar()}<section class="screen"><div class="huge-emoji" aria-hidden="true">${s.rank === 1 ? "🏆" : s.rank <= 3 ? "🥳" : TH().emoji}</div>
        <h1 class="big">${s.wheel && s.wheel.baron ? `${esc(s.wheel.host)} wins!` : s.rank === 1 ? "You won!" : `You came ${ord(s.rank)}!`}</h1>
        <p class="lead">${s.wheel ? `${s.wheel.baron ? `Time ran out. ${s.rank === 1 ? "You came closest, with" : `You came ${ord(s.rank)} of ${s.of}, with`}` : "You collected"} ${piecesOf(s.wheel.w)} of 12 pieces.` : `${s.score} points out of ${s.of} player${s.of === 1 ? "" : "s"}.`}</p>
        ${s.teamWin ? `<p class="lead">${s.teamWin === "draw" ? "The teams tied!" : s.teamWin === s.team ? `Your team, the ${esc(s.team)}, won!` : `Team ${esc(s.teamWin)} won the team prize.`}</p>` : ""}
        <div class="card" style="text-align:center">${top.map((t, i) => `<div style="font-weight:800;font-size:20px">${["🥇", "🥈", "🥉"][i]} ${esc(t.name)} <span style="opacity:.7">${t.score}</span></div>`).join("")}</div>
        ${s.prize ? `<div class="result ok"><div class="h">🎁 Your prize!</div><div>The host has the secret of where it's hidden.</div></div>` : ""}
        <p class="muted-text">${s.star ? `Happy birthday, ${esc(s.star)}!` : esc(TH().bye)}</p>${reacts()}</section>`;
      bindReacts();
      if (phaseChanged) { Sound.play(s.rank <= 3 ? "fanfare" : "right"); if (s.rank <= 3) { confetti(200); setTimeout(() => confetti(120), 900); } }
    }
  }
  function tapRace(phaseChanged) {
    const e = s.event, k = "tap" + s.q?.n + (s.round?.num) + e.dur;
    const startAt = performance.now() + e.startsIn;
    if (tapKey !== k) {
      tapKey = k; taps = 0;
      app.innerHTML = `${bar()}<section class="screen"><p class="lead"><b>${esc(TH().tap.title)}</b></p><p class="lead">Tap the ${esc(TH().tap.one)} as fast as you can. Top 3 win points!</p>
        <button type="button" class="tapball" id="tapball" aria-label="Tap the ${esc(TH().tap.one)}"><i aria-hidden="true">${TH().tap.emoji}</i><span id="tapn">0</span></button><p class="big" id="tapmsg">Get ready…</p></section>`;
      const btn = $("#tapball");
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
      $("#tapball").disabled = left <= 0;
      if (left <= 0 && !sentFinal) { sentFinal = true; try { tx({ t: "taps", n: taps }); } catch {} }
      if (left > -2000) tapRaf = requestAnimationFrame(loop);
    };
    loop();
  }
  function answer(i) {
    if (!s || s.phase !== "question" || s.q.mine || (s.my && s.my.choice >= 0 && s.my.choice !== null)) return;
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

/* =====================================================================
   WATCH-ONLY SCREEN: a live copy of the host's screen for another house
   ===================================================================== */
const Watch = (() => {
  const FB = window.Villain;
  let peer = null, conn = null, relay = null, code = "", id = "", seen = false, tries = 0, ping = 0, raf = 0, ink = [], lastS = -1, end = 0, limit = 1;
  const tx = m => { try { if (relay) relay.send(m); else if (conn && conn.open) conn.send(m); } catch {} };
  const Media = mediaBox(x => tx({ t: "need", id: x }));
  const say = (h, p) => { app.innerHTML = `<section class="screen"><h1 class="logo">${esc(TH().title)}</h1><p class="lead ${p || ""}">${esc(h)}</p><button class="btn ghost" id="wback">Back</button></section>`; $("#wback").onclick = () => location.reload(); };
  function start(c) {
    mode = "watch"; document.body.className = "host watch"; code = c; id = store.get("qn-wid", "") || "w" + rid(11); store.set("qn-wid", id); FB.unlock(); Sound.unlock(); keepAwake();
    say("Connecting to the host's screen", "dots"); if (params.get("nortc") === "1") useRelay(); else open();
  }
  function open() {
    peer = new Peer(undefined, peerOpts()); peer.on("open", dial);
    peer.on("error", e => { if (relay) return; if (e.type === "peer-unavailable" && seen && ++tries < 8) return void setTimeout(dial, 2000); useRelay(); });
  }
  function dial() {
    if (relay || !peer || peer.destroyed) return; const c = conn = peer.connect(PREFIX + code, { reliable: true });
    setTimeout(() => { if (!c.open && conn === c) useRelay(); }, 8000);
    c.on("open", () => { tries = 0; showBanner(""); c.send({ t: "watch", pid: id }); clearInterval(ping); ping = setInterval(() => tx({ t: "watch", pid: id, quiet: 1 }), 6000); }); c.on("data", onData);
    c.on("close", () => { if (conn === c && !relay) { showBanner("Connection lost. Reconnecting…"); setTimeout(dial, 1500); } });
  }
  function useRelay() {
    if (relay) return; try { peer && peer.destroy(); } catch {}
    relay = Relay.player(code, id, onData, () => { showBanner(""); tx({ t: "watch", pid: id }); clearInterval(ping); ping = setInterval(() => tx({ t: "watch", pid: id, quiet: 1 }), 6000); }, () => { if (!seen) say(`No game found with code ${code}. The host needs to open the game first.`); });
  }
  // the copy is only ever used as a picture: anything that could run or load something is taken out
  function clean(html) {
    const d = new DOMParser().parseFromString(`<body>${html}`, "text/html"); d.querySelectorAll("script,iframe,object,embed,link,style,meta,base,form,a").forEach(x => x.remove());
    d.querySelectorAll("*").forEach(x => { for (const a of [...x.attributes]) if (/^on/i.test(a.name) || /^(src|href|xlink:href|srcset|action|formaction)$/i.test(a.name) && !okSrc(a.value) || a.name === "style" && /url\(/i.test(a.value)) x.removeAttribute(a.name); });
    return d.body.innerHTML;
  }
  let shown = "", clk = null;
  setInterval(() => { const el = $("#wclock"); if (mode === "watch" && el && clk && !clk.off) el.textContent = clockText(clk.end - performance.now()); }, 1000);
  function onData(m) {
    if (!m || typeof m !== "object") return;
    if (m.t === "view") {
      seen = true; if (m.th !== TH().id && THEMES.all[m.th]) applyTheme(m.th);
      const html = clean(m.html), key = m.phase; cancelAnimationFrame(raf);
      app.innerHTML = html; app.classList.toggle("still", shown === key); shown = key; // entrance animations play once, not on every update
      document.querySelectorAll("body > .picpop").forEach(x => x.remove()); const p = app.querySelector(".picpop"); if (p) document.body.append(p);
      paintInk($("#ink"), ink); Media.fill();
      clk = m.clock ? { end: performance.now() + m.clock.left, off: m.clock.off } : null;
      if (m.limit) { end = performance.now() + m.left; limit = m.limit; tick(); }
    } else if (m.t === "media") Media.put(m);
    else if (m.t === "wait") say("Waiting for the host to let this screen in", "dots");
    else if (m.t === "msg") { say(String(m.text)); }
    else if (m.t === "inkall") { ink = m.ink || []; paintInk($("#ink"), ink); }
    else if (m.t === "ink") { inkIn(ink, m); paintInk($("#ink"), ink); }
    else if (m.t === "do") act(m);
  }
  function act({ kind, v }) {
    if (kind === "fx") { Sound.play(String(v)); if (v === "fanfare") { setTimeout(() => confetti(220), 2300); setTimeout(() => confetti(160), 3300); } }
    else if (kind === "tune" && TUNES[v]) Sound.tune(TUNES[v]);
    else if (kind === "say") FB.say(String(v).slice(0, 400));
    else if (kind === "hush") FB.hush();
    else if (kind === "static") FB.staticBurst();
    else if (kind === "clip") { const go = n => { const a = Media.get(v); if (a) Sound.playClip(a.audio); else if (n) setTimeout(() => go(n - 1), 400); }; Media.want(String(v)); go(15); }
    else if (kind === "react" && Array.isArray(v) && document.querySelectorAll(".react").length < 14) { const el = document.createElement("div"); el.className = "react"; el.style.left = 8 + Math.random() * 84 + "%"; el.innerHTML = `<span class="re">${esc(v[0])}</span><span class="rn">${esc(v[1])}</span>`; document.body.append(el); setTimeout(() => el.remove(), 3200); }
  }
  function tick() {
    const rc = $("#rc"), rn = $("#rn"); if (!rc || !rn) return; const left = Math.max(0, end - performance.now()), n = Math.ceil(left / 1000);
    rc.style.strokeDashoffset = 276.5 * (1 - left / limit); if (n !== lastS) { rn.textContent = n; lastS = n; } if (left > 0) raf = requestAnimationFrame(tick);
  }
  return { start };
})();

window.__qn = { Host, Player, Sound };
if (typeof Peer === "undefined") { app.innerHTML = `<section class="screen"><h1 class="logo">Quiz Night</h1><p class="lead">Couldn't load the game. Check your internet connection and reload the page.</p></section>`; }
else if (location.hash.startsWith("#league=")) leaguePage(League.fromText(location.hash));
else if (location.hash.startsWith("#qs=")) questionsPage();
else if (params.get("host") === "1") Host.start();
else if (params.get("ask") === "1") { home(); writeQuestion(); }
else home();
addEventListener("hashchange", () => { if (!mode && location.hash.startsWith("#league=")) leaguePage(League.fromText(location.hash)); if (!mode && location.hash.startsWith("#qs=")) questionsPage(); });
})();
