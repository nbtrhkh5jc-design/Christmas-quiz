/* Personal quests. Each player tells the Count a secret word, and every clue in their trail is built from it,
   so the clues are no use to anyone else. Difficulty follows the player's age group. */
"use strict";
const letters = s => String(s).normalize("NFD").toUpperCase().replace(/[^A-Z]/g, "");
const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const Q_WORDS = {
  kid: ["CLOCK", "BELLS", "PARTY", "MAGIC", "SNACK", "MUSIC", "TORCH", "LASER", "BOOTS", "FROST"],
  teen: ["GLITTER", "LANTERN", "WHISPER", "RAINBOW", "THUNDER", "PENGUIN", "KEYHOLE", "BLANKET", "VOLCANO", "MYSTERY"],
  adult: ["CARNIVAL", "FEATHERS", "SAPPHIRE", "ORCHESTRA", "TELESCOPE", "MARZIPAN", "HOURGLASS", "LABYRINTH", "CLOCKWORK", "MASQUERADE"]
};
const Q_OBJECTS = ["SPOON", "SOCK", "PENCIL", "TEABAG", "RIBBON", "NAPKIN", "ORANGE", "POTATO", "ONION", "GLOVE", "BISCUIT", "CARROT"];
const Q_KEYS = {
  kid: ["GHOST", "CROWN", "ROBOT", "TIGER", "PLANT", "CLOUD", "STORM", "BREAD", "COUNT", "TOWER"],
  teen: ["ROCKET", "CANDLE", "DRAGON", "PIRATE", "WIZARD", "SHADOW", "CASTLE", "BUTTON", "COMPASS", "CORONET"],
  adult: ["MIDNIGHT", "FIREWORK", "TREASURE", "VAMPIRE", "CATACOMB", "DUNGEON", "STARLIGHT", "MOUSTACHE", "SKELETON", "PENDULUM"]
};
const nth = n => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
const num = n => ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] || String(n);

/* one cipher per age group; spaces are kept */
function encode(role, text, secret) {
  if (role === "kid") { const s = A.indexOf(secret[0]); return text.split(" ").map(w => [...w].map(c => (A.indexOf(c) - s + 26) % 26 + 1).join("-")).join("   "); }
  if (role === "teen") return text.split(" ").map(w => [...w].reverse().map(c => A[(A.indexOf(c) + secret.length) % 26]).join("")).join(" ");
  let i = 0; return text.replace(/[A-Z]/g, c => A[(A.indexOf(c) + A.indexOf(secret[i++ % secret.length])) % 26]);
}
const strip = from => { const o = []; for (let i = 0; i < 26; i += 1) o.push(`<span><b>${A[(from + i) % 26]}</b>${i + (from >= 0 && strip.one ? 1 : 0)}</span>`); return `<div class="strip">${o.join("")}</div>`; };
function rule(role, secret) {
  if (role === "kid") { strip.one = 1; return `<p>Numbers stand for letters, but the alphabet starts at the <b>first letter of your secret word</b>. So ${secret[0]} is 1, and you carry on from there. After Z comes A.</p>` + strip(A.indexOf(secret[0])); }
  strip.one = 0;
  if (role === "teen") return `<p>Two tricks at once. Every word is <b>written backwards</b>, and every letter has been moved <b>forward</b> through the alphabet by the <b>number of letters in your secret word</b>. Undo both. Going back past A takes you to Z.</p>` + strip(0);
  return `<p>Write the coded letters in a row. Underneath, write your <b>secret word</b> over and over, one letter under each, ignoring spaces. Turn both rows into numbers, take the bottom from the top (add 26 if it goes below zero), then turn it back into letters.</p>` + strip(0);
}

/* the clock trail: hop round the real board, collecting first letters */
const sqLetter = i => ({ mid: "M", q: "Q", dare: "D", luck: "L", all: "E", duel: "D", count: "C", forfeit: "F" })[SQUARES[i]];
function trail(role, secret, leftName) {
  const L = secret.length, N = letters(leftName).length || 5, r = () => 2 + rnd(7);
  const hops = role === "kid" ? [[L, "the number of letters in your secret word"], [r()], [-r()]] : role === "teen" ? [[L, "the number of letters in your secret word"], [-N, `the number of letters in ${leftName}'s name`], [r()], [-r()]] : [[L, "the number of letters in your secret word"], [N, `the number of letters in ${leftName}'s name`], [r()], [r()], [r()]];
  let pos = 0, dir = 1, ans = ""; const text = [], path = [];
  hops.forEach(([n, why]) => {
    pos = ((pos + (role === "adult" ? dir : 1) * n) % 24 + 24) % 24; ans += sqLetter(pos); path.push(TYPES[SQUARES[pos]].name);
    if (role === "adult" && SQUARES[pos] === "q") dir = -dir;
    text.push(`${role === "adult" ? "Move" : n < 0 ? "Go back" : "Go forward"} ${why || num(Math.abs(n))}`);
  });
  return { text, ans, path };
}

/* the padlock: clues are added until exactly one code fits */
function padlock(role) {
  const n = role === "adult" ? 4 : 3, D = role === "kid" ? "123456" : "0123456789"; let all = [""];
  for (let i = 0; i < n; i++) all = all.flatMap(c => [...D].filter(d => !c.includes(d)).map(d => c + d));
  const score = (g, c) => { let right = 0, near = 0; for (let i = 0; i < n; i++) if (g[i] === c[i]) right++; else if (c.includes(g[i])) near++; return right * 10 + near; };
  for (;;) {
    const code = pick(all), clues = []; let left = all;
    while (left.length > 1 && clues.length < 7) { const g = Array.from({ length: 14 }, () => pick(all)).filter(g => g !== code && score(g, code) < (n - 1) * 10).map(g => [g, left.filter(c => score(g, c) === score(g, code))]).sort((a, b) => a[1].length - b[1].length)[0]; if (!g) break; clues.push([g[0], score(g[0], code)]); left = g[1]; }
    if (left.length > 1) continue;
    for (let i = clues.length - 1; i >= 0; i--) { const less = clues.filter((_, j) => j !== i); if (all.filter(c => less.every(([g, s]) => score(g, c) === s)).length === 1) clues.splice(i, 1); }
    if (clues.length > (n === 4 ? 6 : 5)) continue;
    const say = s => { const a = s / 10 | 0, b = s % 10; return !s ? "Nothing here is right" : [a && `${num(a)} right and in the right place`, b && `${num(b)} right but in the wrong place`].filter(Boolean).join(", ").replace(/^./, c => c.toUpperCase()); };
    return { ans: code, digits: D, clues: clues.map(([g, s]) => [g, say(s)]) };
  }
}

/* the last key: letters lifted from everything the player has found */
function finalKey(role, secret, w1, obj) {
  const src = [["your secret word", secret], ["your first code word", w1], ["the thing you hid", obj], ["the name COUNT DOWN, ignoring the space", "COUNTDOWN"]];
  for (const key of shuffle(Q_KEYS[role])) {
    const parts = []; let last = -1;
    for (const c of key) { const from = shuffle([0, 1, 2]).concat(3).filter(k => src[k][1].includes(c)); if (!from.length) break; const k = from.find(x => x !== last && x < 3) ?? from[0]; last = k; const at = pick([...src[k][1]].map((x, i) => x === c ? i : -1).filter(i => i >= 0)); parts.push([k, at]); }
    if (parts.length < key.length || new Set(parts.map(p => p[0])).size < 2) continue;
    let text = parts.map(([k, at], i) => role === "teen" && i % 2 ? `the ${nth(src[k][1].length - at)} letter from the end of ${src[k][0]}` : `the ${nth(at + 1)} letter of ${src[k][0]}`);
    if (role === "adult") text = shuffle(text);
    return { ans: key, text };
  }
  return null;
}

function makeQuest(p, leftName, secretRaw, usedObj = [], fixedObj) {
  const secret = letters(secretRaw), role = p.role;
  for (;;) {
    const w1 = pick(Q_WORDS[role]), obj = fixedObj || pick(Q_OBJECTS.filter(o => !usedObj.includes(o))), key = finalKey(role, secret, w1, obj); if (!key) continue;
    return { secret, step: 0, hints: 0, obj, left: leftName, steps: [
      { kind: "code", code: encode(role, w1, secret), ans: w1 },
      { kind: "note", code: encode(role, "HIDE " + (/^[AEIOU]/.test(obj) ? "AN " : "A ") + obj, secret), ans: obj },
      { kind: "trail", ...trail(role, secret, leftName) },
      { kind: "lock", ...padlock(role) },
      { kind: "key", ...key }
    ] };
  }
}
const STEP_AT = [0, .16, .34, .53, .7]; // how far through the game each clue turns up
const STEP_NAME = ["The code book", "The dropped note", "The clock trail", "The padlock", "The last key"];
const DEED = q => `Now do it. Hide ${/^[AEIOU]/.test(q.obj) ? "an" : "a"} ${q.obj.toLowerCase()} close to ${q.left}'s seat without anyone noticing. You have until the vault opens at the end.`;

function clueHTML(p) {
  const q = p.q, s = q.steps[q.step], li = a => `<ol class="clue">${a.map(x => `<li>${esc(x)}</li>`).join("")}</ol>`;
  if (s.kind === "code") return `<p>This is your code book. You'll need it again, so copy the rule down.</p>${rule(p.role, q.secret)}<p class="cipher">${esc(s.code)}</p><p>Crack the word.</p>`;
  if (s.kind === "note") return `<p>${p.own ? "The Count dropped this note. It's written in your code." : "The Count dropped this where everyone can see it, but only you know the code."}</p><p class="cipher">${esc(s.code)}</p><details><summary>Your code book</summary>${rule(p.role, q.secret)}</details><p>What does it tell you to hide? Type that one word.</p>`;
  if (s.kind === "trail") return `<p>Use the big board, with an imaginary piece. Start on Midnight, at the top. Write down the <b>first letter</b> of every square you land on (The Count is C). Forward is clockwise.</p>${li(s.text)}${p.role === "adult" ? "<p>You set off clockwise. Each time you land on a Question, turn round, and every move after that goes the other way until you land on another Question.</p>" : ""}<p>The letters, in order, are the password.</p>`;
  if (s.kind === "lock") return `<p>Your padlock has ${num(s.ans.length)} different numbers, each from ${s.digits[0]} to ${s.digits.at(-1)}. These are the Count's wrong guesses. Work out the code.</p><div class="res">${s.clues.map(([g, t]) => `<div><span class="dig">${g}</span><span>${esc(t)}</span></div>`).join("")}</div>`;
  return `<p>Collect these letters from the answers you've already found.${p.role === "adult" ? " The Count has shuffled them, so you'll have to unscramble the word." : ""}</p>${li(s.text)}<p>They spell your key.</p>`;
}
function hintFor(p, n) {
  const q = p.q, s = q.steps[q.step];
  if (s.kind === "code" || s.kind === "note") return n ? `It has ${s.ans.length} letters and ends in ${s.ans.at(-1)}.` : p.role === "kid" ? `The first letter of the answer is ${s.ans[0]}. Count along the strip.` : p.role === "teen" ? `Go back ${q.secret.length} letters for each one, then read it from right to left.` : `The first letter under your code is ${q.secret[0]}, which is ${A.indexOf(q.secret[0])}. The answer starts with ${s.ans[0]}.`;
  if (s.kind === "trail") return n ? `The password starts ${s.ans.slice(0, -1)}.` : `Your first stop is ${s.path[0]}, and your second is ${s.path[1]}.`;
  if (s.kind === "lock") return n ? `The last number is ${s.ans.at(-1)}.` : `The first number is ${s.ans[0]}.`;
  return n ? `It starts with ${s.ans.slice(0, 3)}.` : `It has ${s.ans.length} letters and starts with ${s.ans[0]}.`;
}

/* ---- players on their own phone or iPad ----
   The QR code carries everything the player's page needs, so the two screens never have to stay connected.
   Each clue a player cracks gives them a four-digit code to type into the main game. The code also says how many hints were used. */
const proof = (seed, step, hints) => { let h = 2166136261; for (const c of `${seed}:${step}:${hints}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h ^= h >>> 13; h = Math.imul(h, 1540483477) >>> 0; return String(1000 + ((h ^ h >>> 15) >>> 0) % 9000).padStart(4, "0"); };
const allProofs = seed => [0, 1, 2, 3, 4].flatMap(s => [0, 1, 2, 3].map(h => proof(seed, s, h)));
function newSeed() { for (;;) { const s = Math.random().toString(36).slice(2, 8); if (s.length === 6 && new Set(allProofs(s)).size === 20) return s; } }
const pack = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unpack = t => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0))));
/* Secret missions. Each player gets one per half. */
const MISSIONS = [
  "Get {rand} to say the word 'pineapple'.",
  "Get someone to sing at least one line of a song without being told to by the game.",
  "Get {left} to scratch their nose. Try scratching yours.",
  "Get two people to say 'what?' within one minute.",
  "Say 'by the light of the moon' in three different conversations.",
  "Get {right} to tell you the time.",
  "Get somebody to look behind them.",
  "Get {rand} to compliment your clothes.",
  "Get three people to copy the way you're sitting.",
  "Yawn until you make somebody else yawn.",
  "Get {left} to say a colour.",
  "Swap something on the table with something on the floor without being asked why.",
  "Get {right} to say your full name.",
  "Convince someone you can hear a strange noise.",
  "Get {rand} to say the word 'banana'.",
  "Clap three times before every one of your next five rolls, and don't explain.",
  "Get someone to fetch you something without saying please.",
  "Mention a goat twice in the next half hour.",
  "Get {left} to laugh when it isn't your turn.",
  "Get everyone to raise their glass in a toast you invent.",
  "Get {rand} to do an impression.",
  "Wink at {right} five times without anyone else noticing.",
  "Get someone to explain a rule you already understand.",
  "Get somebody to say 'I knew it'.",
  "Move your seat a little closer to {left} four times without being spotted.",
  "Get {rand} to ask if you're all right.",
  "Get two people to argue about the best biscuit.",
  "Finish somebody else's sentence three times."
];
/* the link is kept short so the QR code is easy to scan off a TV */
const ROLE_IDS = ["adult", "teen", "kid"];
const packPlayer = o => pack([o.seed, o.name, ROLE_IDS.indexOf(o.role), o.left, o.right, Q_OBJECTS.indexOf(o.obj), o.start, o.mins, ...o.missions.flat()]);
function unpackPlayer(t) {
  const [g, n, r, l, right, o, start, d, m1, r1, m2, r2] = unpack(t), say = (i, rand) => MISSIONS[i].replace(/\{(\w+)\}/g, (_, k) => ({ left: l, right, rand })[k]);
  return { g, n, r: ROLE_IDS[r], l, o: Q_OBJECTS[o], t: start, d, m: [say(m1, r1), say(m2, r2)] };
}
