/* Drawings, sound and the Count's voice. */
"use strict";
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
/* store.sand: while it is set (practice games), writes go there and never reach the device */
const store = {
  sand: null,
  get(k, d) { if (store.sand?.has(k)) return store.sand.get(k) ?? d; try { const v = localStorage.getItem("nye_" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { if (store.sand) return void store.sand.set(k, JSON.parse(JSON.stringify(v))); try { localStorage.setItem("nye_" + k, JSON.stringify(v)); } catch {} },
  del(k) { if (store.sand) return void store.sand.set(k, null); try { localStorage.removeItem("nye_" + k); } catch {} }
};

const COLORS = ["#ff6273", "#ffcf5c", "#7fe0c3", "#c9a4ff"];
const TOKENS = [
  // rocket
  `<path d="M50 8c16 14 20 32 18 52H32C30 40 34 22 50 8z" fill="#ff6273"/><path d="M50 8c16 14 20 32 18 52H52z" fill="#d43f52"/><circle cx="50" cy="38" r="9" fill="#fff0d2" stroke="#08282c" stroke-width="4"/><path d="M32 46L16 66l17-3zM68 46l16 20-17-3z" fill="#8f1f31"/><path d="M38 62h24l-5 9H43z" fill="#08282c"/><path d="M42 72h16L50 96z" fill="#ffcf5c"/>`,
  // top hat
  `<path d="M27 18q23 9 46 0l-5 54H32z" fill="#ffcf5c"/><path d="M56 21q9 0 17-3l-5 54H55z" fill="#dba432"/><path d="M30 54h40l-1 13H31z" fill="#8f1f31"/><ellipse cx="50" cy="74" rx="43" ry="12" fill="#ffcf5c"/><path d="M7 74q43 22 86 0-3 13-43 13T7 74z" fill="#b98a1e"/><path d="M62 52l12-20 5 3-9 20z" fill="#fff0d2"/>`,
  // glitter ball
  `<path d="M50 2v16" stroke="#fff0d2" stroke-width="5"/><circle cx="50" cy="55" r="38" fill="#7fe0c3"/><path d="M50 17a38 38 0 010 76c26-10 26-66 0-76z" fill="#4db699"/><g fill="none" stroke="#0b4a50" stroke-width="2.5"><path d="M14 43h72M12 56h76M16 70h68M24 30h52M50 17v76"/><ellipse cx="50" cy="55" rx="18" ry="38"/></g><path d="M30 26l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#fff"/>`,
  // party popper
  `<path d="M12 92L34 38l30 30z" fill="#c9a4ff"/><path d="M12 92l37-39 15 15z" fill="#9a6ee0"/><ellipse cx="49" cy="53" rx="21" ry="8" transform="rotate(45 49 53)" fill="#5f35a5"/><path d="M52 44q-4-18 8-32M60 50q14-2 22-18M66 58q14-6 26 4" fill="none" stroke="#ffcf5c" stroke-width="5" stroke-linecap="round"/><circle cx="40" cy="20" r="5" fill="#ff6273"/><circle cx="76" cy="14" r="5" fill="#7fe0c3"/><circle cx="90" cy="42" r="5" fill="#ff6273"/><circle cx="82" cy="78" r="4" fill="#ffcf5c"/>`
];
const token = i => `<svg viewBox="0 0 100 100" aria-hidden="true">${TOKENS[i]}</svg>`;

const TYPES = {
  mid: { name: "Midnight", c: "#fff0d2", ink: "#08282c", g: `<text x="50" y="67" text-anchor="middle" font-family="Limelight,Georgia,serif" font-size="50" fill="currentColor">XII</text>` },
  q: { name: "Question", c: "#1c8983", ink: "#fff8e8", g: `<path d="M30 34c0-28 42-28 42 0 0 18-20 18-20 34" fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round"/><circle cx="52" cy="88" r="8.5" fill="currentColor"/>` },
  dare: { name: "Dare", c: "#ff6273", ink: "#2b0309", g: `<path d="M60 6L22 56h24l-8 38 40-52H52z" fill="currentColor"/>` },
  luck: { name: "Lucky", c: "#ffcf5c", ink: "#352300", g: `<path d="M50 6l13 29 31 3-23 21 7 31-28-16-28 16 7-31L6 38l31-3z" fill="currentColor"/>` },
  all: { name: "Everyone", c: "#7fe0c3", ink: "#06343a", g: `<g fill="currentColor"><circle cx="28" cy="34" r="13"/><circle cx="72" cy="34" r="13"/><circle cx="50" cy="26" r="15"/><path d="M6 82c0-36 40-36 42-12h4c2-24 42-24 42 12z"/></g>` },
  duel: { name: "Duel", c: "#ff9d4d", ink: "#331400", g: `<g stroke="currentColor" stroke-width="9" stroke-linecap="round"><path d="M16 14l58 60M84 14L26 74"/><path d="M12 68l20 20M88 68L68 88" /></g>` },
  count: { name: "The Count", c: "#3b1a63", ink: "#f0e2ff", g: `<path d="M50 40c-6-14-26-14-30 0-3 8-10 8-16 2 0 26 34 30 46 10 12 20 46 16 46-10-6 6-13 6-16-2-4-14-24-14-30 0z" fill="currentColor"/>` },
  forfeit: { name: "Forfeit", c: "#a32150", ink: "#ffe6ee", g: `<path d="M20 14h60v34c0 24-14 38-30 40C34 86 20 72 20 48z" fill="currentColor"/><g fill="none" stroke="#a32150" stroke-width="6" stroke-linecap="round"><path d="M32 38q6-7 12 0M56 38q6-7 12 0M36 68q14-14 28 0"/></g>` }
};
const glyph = t => `<svg viewBox="0 0 100 100" aria-hidden="true">${TYPES[t].g}</svg>`;
const SQUARES = ["mid", "q", "dare", "luck", "all", "q", "count", "dare", "q", "duel", "forfeit", "q", "all", "dare", "luck", "q", "duel", "count", "dare", "q", "all", "forfeit", "q", "luck"];

const pol = (a, r) => [500 + r * Math.sin(a), 500 - r * Math.cos(a)];
const f1 = n => n.toFixed(1);
function boardSVG() {
  const step = Math.PI / 12;
  const wedge = SQUARES.map((t, i) => {
    const a = i * step - step / 2 + .006, b = i * step + step / 2 - .006, T = TYPES[t];
    const [x1, y1] = pol(a, 488), [x2, y2] = pol(b, 488), [x3, y3] = pol(b, 302), [x4, y4] = pol(a, 302);
    const [ix, iy] = pol(i * step, 426);
    return `<g class="sq" data-i="${i}" color="${T.ink}"><path d="M${f1(x1)} ${f1(y1)}A488 488 0 01${f1(x2)} ${f1(y2)}L${f1(x3)} ${f1(y3)}A302 302 0 00${f1(x4)} ${f1(y4)}z" fill="${T.c}"/><svg x="${f1(ix - 22)}" y="${f1(iy - 38)}" width="44" height="44" viewBox="0 0 100 100">${T.g}</svg><text x="${f1(ix)}" y="${f1(iy + 29)}" text-anchor="middle" font-family="Figtree,sans-serif" font-weight="800" font-size="20" fill="${T.ink}">${T.name}</text></g>`;
  }).join("");
  const nums = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"].map((n, i) => { const [x, y] = pol(i * Math.PI / 6, 246); return `<text x="${f1(x)}" y="${f1(y + 14)}" text-anchor="middle" font-size="40">${n}</text>`; }).join("");
  return `<svg id="board" viewBox="0 0 1000 1000" role="img" aria-label="Clock-shaped game board with 24 squares and the Count's face in the middle">
  <circle cx="500" cy="500" r="499" fill="#042429"/>${wedge}
  <circle cx="500" cy="500" r="292" fill="#c58f2b"/><circle cx="500" cy="500" r="278" fill="#fff0d2"/><path d="M500 222a278 278 0 010 556 320 320 0 000-556z" fill="#f0d9ab"/>
  <g font-family="Limelight,Georgia,serif" fill="#08282c">${nums}</g>
  <g><ellipse cx="420" cy="430" rx="47" ry="54" fill="#fff"/><ellipse cx="580" cy="430" rx="47" ry="54" fill="#fff"/><g id="pup" fill="#24103f"><circle cx="420" cy="430" r="19"/><circle cx="580" cy="430" r="19"/></g>
  <path id="brow" d="M355 372q58-46 116 8M645 372q-58-46-116 8" fill="none" stroke="#24103f" stroke-width="19" stroke-linecap="round"/><g id="sweat" fill="#5db7dd"><path d="M352 388q-26 36 0 44 26-8 0-44z"/><path d="M650 330q-24 34 0 42 24-8 0-42z"/></g><circle cx="580" cy="430" r="59" fill="none" stroke="#c58f2b" stroke-width="8"/>
  <path d="M500 560c-26-26-76-22-92 6-9 15-26 12-34 0 4 44 98 48 126 14 28 34 122 30 126-14-8 12-25 15-34 0-16-28-66-32-92-6z" fill="#24103f"/>
  <path d="M446 610q54 34 108 0-10 46-54 46t-54-46z" fill="#7a1230"/><path d="M462 619l9 22 11-15zM538 619l-9 22-11-15z" fill="#fff"/></g>
  <g id="hourh"><path d="M489 500L493 380 500 352 507 380 511 500z" fill="#a32150"/></g><g id="minh"><path d="M492 512L496 300 500 276 504 300 508 512z" fill="#08282c"/></g><circle cx="500" cy="500" r="21" fill="#c58f2b"/><circle cx="500" cy="500" r="9" fill="#08282c"/>
  <g id="land" pointer-events="none"></g><g id="loot" pointer-events="none"></g><g id="glow"></g><g id="toks"></g></svg>`;
}

const countSVG = () => `<svg class="count" viewBox="0 0 400 470" role="img" aria-label="Count Down, a clock-faced villain in a cape">
  <path d="M40 470C34 330 60 270 128 262h144c68 8 94 68 88 208z" fill="#24103f"/>
  <path d="M200 285L60 236l-14-86 92 116zM200 285l140-49 14-86-92 116z" fill="#a32150"/><path d="M200 285l140-49 14-86-50 110z" fill="#7a1230"/>
  <path d="M150 290l50 30 50-30 8 180H142z" fill="#fff0d2"/><path d="M200 318l-40-20v44zM200 318l40-20v44z" fill="#ff6273"/><circle cx="200" cy="320" r="10" fill="#7a1230"/><circle cx="200" cy="372" r="7" fill="#c58f2b"/><circle cx="200" cy="412" r="7" fill="#c58f2b"/>
  <path d="M128 62q72 20 144 0l-10-56q-62 14-124 0z" fill="#24103f"/><path d="M131 46q69 18 138 0l3 16q-72 20-144 0z" fill="#ff6273"/>
  <circle cx="200" cy="172" r="116" fill="#c58f2b"/><circle cx="200" cy="172" r="104" fill="#fff0d2"/><path d="M200 68a104 104 0 010 208 122 122 0 000-208z" fill="#f0d9ab"/>
  <ellipse cx="200" cy="62" rx="100" ry="15" fill="#24103f"/>
  <g stroke="#08282c" stroke-width="6" stroke-linecap="round"><path d="M296 172h-10M104 172h10M200 268v-9M283 220l-8-5M117 220l8-5M283 124l-8 5M117 124l8 5M248 255l-5-8M152 255l5-8"/></g>
  <ellipse cx="163" cy="146" rx="22" ry="25" fill="#fff"/><ellipse cx="237" cy="146" rx="22" ry="25" fill="#fff"/><circle cx="168" cy="150" r="9" fill="#24103f"/><circle cx="232" cy="150" r="9" fill="#24103f"/>
  <path d="M132 112q32-14 56 14M268 112q-32-14-56 14" fill="none" stroke="#24103f" stroke-width="10" stroke-linecap="round"/>
  <circle cx="237" cy="147" r="30" fill="none" stroke="#c58f2b" stroke-width="5"/><path d="M266 156q18 40 6 92" fill="none" stroke="#c58f2b" stroke-width="3"/>
  <g class="jaw"><path d="M170 218q30 14 60 0-4 34-30 34t-30-34z" fill="#7a1230"/><path d="M178 222l5 13 7-10zM222 222l-5 13-7-10z" fill="#fff"/></g>
  <g class="hands" fill="#24103f"><path d="M200 188L112 160l10 18 78 24zM200 188l76-46 0 18-76 42z"/></g><circle cx="200" cy="193" r="13" fill="#ff6273"/>
</svg>`;

const die = n => {
  const P = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[28, 28], [50, 50], [72, 72]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], 6: [[28, 26], [72, 26], [28, 50], [72, 50], [28, 74], [72, 74]] }[n];
  return `<svg class="die" viewBox="0 0 100 100" role="img" aria-label="Dice showing ${n}"><rect x="5" y="9" width="90" height="89" rx="20" fill="#b98a1e"/><rect x="5" y="4" width="90" height="88" rx="20" fill="#fff0d2"/>${P.map(([x, y]) => `<circle cx="${x}" cy="${y - 2}" r="9.5" fill="#a32150"/>`).join("")}</svg>`;
};

/* ---- sound ---- */
const Snd = (() => {
  let ac, out, muted = store.get("mute", false), musicT, playing = false;
  const on = () => { try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = muted ? 0 : .5; out.connect(ac.destination); } if (ac.state !== "running") ac.resume(); } catch {} };
  const tone = (f, t = 0, d = .2, type = "triangle", v = .5, to) => {
    if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d);
    g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(v, s + .012); g.gain.exponentialRampToValueAtTime(.0001, s + d);
    o.connect(g).connect(out); o.start(s); o.stop(s + d + .03);
  };
  const noise = (t = 0, d = .3, v = .4, freq = 900) => {
    if (!ac) return; const n = ac.sampleRate * d | 0, b = ac.createBuffer(1, n, ac.sampleRate), c = b.getChannelData(0);
    for (let i = 0; i < n; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = "lowpass"; f.frequency.value = freq; g.gain.value = v; s.connect(f).connect(g).connect(out); s.start(ac.currentTime + t);
  };
  const S = {
    dice() { for (let i = 0; i < 7; i++) noise(i * .09, .05, .5, 2600); }, hop(i = 0) { tone(420 + i * 45, 0, .09, "triangle", .35); },
    good() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .08, .25)); }, bad() { tone(220, 0, .3, "sawtooth", .2, 130); tone(165, .25, .5, "sawtooth", .2, 80); },
    tick() { tone(1500, 0, .035, "square", .12); }, bing() { tone(990, 0, .5, "sine", .4); },
    bong() { [98, 196, 247, 392, 523].forEach((f, i) => tone(f, 0, 2.6 - i * .35, "sine", .5 / (i + 1))); noise(0, .06, .3, 1500); },
    boom() { noise(0, .9, 1, 380); tone(90, 0, .7, "sine", .8, 32); }, crack() { noise(0, .35, .35, 1400); },
    pad(i) { tone([330, 440, 554, 659][i], 0, .35, "triangle", .5); }, tap() { tone(700, 0, .04, "square", .1); }
  };
  const play = (n, a) => { if (!ac || muted) return; try { S[n](a); } catch {} };
  const music = go => { clearInterval(musicT); playing = !!go; if (!go) return; let i = 0; const bass = [131, 131, 175, 196], tune = [523, 0, 659, 784, 0, 659, 587, 0, 698, 0, 880, 698, 784, 0, 988, 0]; const beat = () => { if (!ac || muted) return; if (i % 2 === 0) tone(bass[(i >> 3) % 4] * (i % 4 ? 1.5 : 1), 0, .2, "triangle", .5); if (i % 4 === 2) noise(0, .08, .3, 5000); const n = tune[(i * 3 + (i >> 4)) % 16]; if (n) tone(n, 0, .14, "square", .1); i++; }; beat(); musicT = setInterval(beat, 150); };
  /* Auld Lang Syne, a traditional tune: [semitones from F4, beats] */
  const syne = () => { const T = [[-5, 1], [0, 1.5], [0, .5], [0, 1], [4, 1], [2, 1.5], [0, .5], [2, 1], [4, 1], [0, 1.5], [0, .5], [4, 1], [7, 1], [9, 3], [9, 1], [7, 1.5], [4, .5], [4, 1], [0, 1], [2, 1.5], [0, .5], [2, 1], [4, 1], [0, 1.5], [-3, .5], [-3, 1], [-5, 1], [0, 3]]; let t = .2; for (const [n, b] of T) { if (ac && !muted) { tone(349 * 2 ** (n / 12), t, b * .52, "triangle", .5); tone(174.6 * 2 ** (n / 12), t, b * .52, "sine", .3); } t += b * .5; } };
  /* a soft, slightly sneaky music box between turns. It makes itself up as it goes, so it never loops */
  let bedT, bedG, bedV = 0, bar = 0;
  const bed = v => {
    if (!ac) return; if (!bedG) { bedG = ac.createGain(); bedG.gain.value = .0001; bedG.connect(out); }
    if (v !== bedV) { bedV = v; bedG.gain.setTargetAtTime(v || .0001, ac.currentTime, .5); }
    if (!v) { clearInterval(bedT); bedT = 0; return; } if (bedT) return;
    const pluck = (f, t, d, a) => { const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(a, s + .02); g.gain.exponentialRampToValueAtTime(.0001, s + d); o.connect(g).connect(bedG); o.start(s); o.stop(s + d + .05); };
    const CH = [[0, 3, 7], [-4, 0, 3], [-7, -4, 0], [-5, -1, 2], [0, 3, 7], [3, 7, 10], [-4, 0, 3], [-5, -1, 2]], hz = n => 293.7 * 2 ** (n / 12);
    const play = () => { if (muted || document.hidden) return; const c = CH[bar++ % 8]; pluck(hz(c[0] - 12), 0, 2.2, .5); pluck(hz(c[1]), .75, 1.2, .2); pluck(hz(c[2]), 1.5, 1.2, .2); for (const t of [0, .75, 1.125, 1.5]) if (Math.random() < .5) pluck(hz(pick(c) + 12), t, 1.1, .32); };
    play(); bedT = setInterval(play, 2250);
  };
  return { on, play, bed, music, syne, get muted() { return muted; }, get playing() { return playing; }, mute(m) { muted = m; store.set("mute", m); if (out) out.gain.value = m ? 0 : .5; if (m) hush(); } };
})();

/* ---- voice ---- */
let voice = null;
const synth = window.speechSynthesis;
const findVoice = () => { try { const v = synth.getVoices(); voice = v.find(x => /en-GB/i.test(x.lang) && /daniel|arthur|oliver|male/i.test(x.name) && !/female/i.test(x.name)) || v.find(x => /en-GB/i.test(x.lang)) || v.find(x => /^en/i.test(x.lang)) || null; } catch {} };
if (synth) { findVoice(); try { synth.addEventListener("voiceschanged", findVoice); } catch {} }
/* Ways for the Count to sound. Each one needs a voice that is really on this device: "need" lists them best first, and a style without "need" just bends the usual voice. */
const STYLES = [
  { id: "classic", t: "The classic Count", d: "Low, posh and pleased with himself", pitch: .55, rate: .97, say: "Good evening. I am Count Down, and I have stolen midnight." },
  { id: "deep", t: "The ancient Count", d: "Very deep and very slow", want: ["Grandpa", "Rocko", "Ralph"], pitch: .3, rate: .78, say: "I have been wicked for three hundred years. My knees hurt." },
  { id: "squeak", t: "The squeaky Count", d: "He's been at the balloons", want: ["Junior", "Eddy"], pitch: 1.9, rate: 1.12, say: "Fear me! No, stop laughing. I said, fear me!" },
  { id: "lady", t: "The Countess", d: "His much scarier mother", need: ["Grandma", "Shelley", "Kate", "Serena", "Martha", "Tessa", "Samantha", "Flo", "Sandy"], pitch: .8, rate: .9, say: "I am his mother. Sit up straight, all of you." },
  { id: "irish", t: "The Irish Count", d: "A charming thief", need: ["Moira"], pitch: .8, rate: .97, say: "Ah now, I only borrowed midnight. I'll give it back. Probably." },
  { id: "aussie", t: "The Australian Count", d: "Stole midnight before anyone else woke up", need: ["Lee", "Gordon", "Karen", "Catherine"], pitch: .75, rate: 1, say: "It's already tomorrow where I come from. I stole that one too." },
  { id: "robot", t: "The robot Count", d: "Wound up with a key", need: ["Zarvox", "Trinoids", "Fred"], pitch: 1, rate: .95, say: "I am Count Down. Your sparks are mine. Beep." },
  { id: "whisper", t: "The whispering Count", d: "Turn the sound up for this one", need: ["Whisper"], pitch: 1, rate: .9, say: "Come closer. I have something that belongs to you." }
];
const english = () => { try { return synth.getVoices().filter(v => /^en\b/i.test(v.lang)).sort((a, b) => /GB/i.test(b.lang) - /GB/i.test(a.lang)); } catch { return []; } };
const named = list => { const all = english(); for (const n of list || []) { const v = all.find(x => new RegExp("^" + n + "\\b", "i").test(x.name)); if (v) return v; } return null; };
const styles = () => english().length ? STYLES.filter(s => !s.need || named(s.need)) : [];
/* the saved choice, or the classic Count if that voice has gone */
function sound(pick = store.get("voicepick", "classic")) {
  if (String(pick).startsWith("name:")) { const v = english().find(x => x.name === pick.slice(5)); if (v) return { v, pitch: .8, rate: .97, t: v.name, say: STYLES[0].say }; }
  const s = STYLES.find(x => x.id === pick && (!x.need || named(x.need))) || STYLES[0]; return { ...s, v: named(s.need || s.want) || voice || (findVoice(), voice) };
}
const unlockVoice = () => { try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; synth.speak(u); } catch {} };
let talkT;
function talk(on) { document.querySelectorAll(".count").forEach(c => c.classList.toggle("talk", on)); }
function hush() { try { synth.cancel(); } catch {} clearTimeout(talkT); talk(false); }
function speak(text, test) {
  hush(); talk(true); talkT = setTimeout(() => talk(false), Math.min(14000, 500 + text.length * 62));
  if (Snd.muted || !synth || !test && !store.get("voice", true)) return;
  try { const u = new SpeechSynthesisUtterance(text); const s = sound(test); if (s.v) { u.voice = s.v; u.lang = s.v.lang; } u.pitch = s.pitch; u.rate = s.rate; u.onend = () => { clearTimeout(talkT); talk(false); }; synth.speak(u); } catch {}
}

/* ---- fireworks ---- */
const Fire = (() => {
  const cv = $("#fx"), cx = cv.getContext("2d"); let P = [], run = false, until = 0, next = 0, last = 0;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const burst = (x, y, n = 60) => { const c = pick([...COLORS, "#fff0d2"]); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (60 + Math.random() * 260) * (innerWidth > 800 ? 1.3 : 1); P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, c: Math.random() < .2 ? "#fff" : c }); } };
  const frame = t => {
    const dt = Math.min(.04, (t - last) / 1000 || .016); last = t; cx.clearRect(0, 0, cv.width, cv.height);
    if (t < until && t > next) { burst(cv.width * (.1 + Math.random() * .8), cv.height * (.08 + Math.random() * .45)); Snd.play("crack"); next = t + 260 + Math.random() * 520; }
    P = P.filter(p => p.l > 0); if (P.length > 700) P.splice(0, P.length - 700);
    for (const p of P) { p.l -= dt * .62; p.vy += 120 * dt; p.vx *= .985; p.x += p.vx * dt; p.y += p.vy * dt; cx.globalAlpha = Math.max(0, p.l); cx.fillStyle = p.c; cx.fillRect(p.x, p.y, 4, 4); }
    cx.globalAlpha = 1; if (P.length || t < until) requestAnimationFrame(frame); else { run = false; cx.clearRect(0, 0, cv.width, cv.height); }
  };
  const go = () => { cv.width = innerWidth; cv.height = innerHeight; if (!run) { run = true; last = performance.now(); requestAnimationFrame(frame); } };
  return { show(sec) { if (calm) return; until = performance.now() + sec * 1000; next = 0; go(); }, pop() { if (calm) return; go(); burst(cv.width / 2, cv.height * .3, 40); }, stop() { until = 0; P = []; } };
})();
