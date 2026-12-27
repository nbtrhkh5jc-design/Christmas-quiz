/* The rules of The Ghost of Gloam Hall. No drawing and no sound in here: the iPad runs one of these and
   shows what's in S, and each phone is sent its own view(pid). S is plain data, so it can be saved and reloaded. */
"use strict";
const Engine = (() => {
  const W = typeof WORDS !== "undefined" ? WORDS : require("./words.js");
  const CS = typeof CASES !== "undefined" ? CASES : require("./cases.js");
  /* the cards for one case. "the" is how a card reads in a sentence. names are the family's own rooms and weapons */
  const CARDS = {}, article = n => /^(the|my|our|your)\b|['’]s\b/i.test(n) || n === "Reception" ? n : "the " + n; let loaded = "";
  const EMOJI = [[/kitchen/i, "🍳"], [/bath|shower/i, "🛁"], [/loo|toilet/i, "🚽"], [/garage|car\b/i, "🚗"], [/shed/i, "🧰"], [/garden|patio/i, "🌻"], [/living|lounge|sofa/i, "🛋️"], [/bed/i, "🛏️"], [/attic|loft/i, "📦"], [/stair|landing/i, "🪜"], [/office|study|desk/i, "💻"], [/utility|laundry|wash|sock/i, "🧦"], [/dining/i, "🍽️"], [/hall|porch/i, "🚪"], [/play|toy|game/i, "🎮"], [/cupboard|cellar/i, "🕸️"], [/slipper|shoe|boot|trainer/i, "👟"], [/pan\b/i, "🍳"], [/mug|tea|coffee/i, "☕"], [/remote|tv|telly/i, "📺"], [/guitar/i, "🎸"], [/ball/i, "⚽"], [/cake|pudding/i, "🍰"], [/cheese/i, "🧀"], [/spoon|ladle/i, "🥄"], [/phone|ipad/i, "📱"], [/hoover|vacuum|broom|mop/i, "🧹"], [/book/i, "📕"], [/umbrella/i, "☂️"], [/plant/i, "🪴"]];
  function load(id = "hall", names = {}) {
    const key = id + JSON.stringify(names || {}); if (key === loaded) return; loaded = key; const c = CS[id] || CS.hall, own = names || {}, em = (n, d) => (EMOJI.find(([r]) => r.test(n)) || [0, d])[1];
    c.suspects.forEach((x, i) => CARDS["s" + i] = { k: "s", n: x.s, the: x.s, full: x.n, job: x.j, i, case: CS[id] ? id : "hall" });
    c.weapons.forEach(([n, e, how], i) => { const o = own["w" + i]; CARDS["w" + i] = o ? { k: "w", n: o, the: article(o), e: em(o, "🎁"), how: article(o) + ", of all things", i } : { k: "w", n, the: "the " + n.toLowerCase(), e, how, i }; });
    c.rooms.forEach(([n, col, a, b, d], i) => { const o = own["r" + i]; CARDS["r" + i] = o ? { k: "r", n: o, the: article(o), art: [col, em(o, "🏠"), "🖼️", "🕯️"], i } : { k: "r", n, the: article(n), art: [col, a, b, d], i }; });
  }
  load();

  /* the house: nine rooms in three floors, a landing between each pair that touch, and two secret passages */
  const LINKS = {}, LAND = {}; const join = (a, b) => { (LINKS[a] ||= []).push(b); (LINKS[b] ||= []).push(a); };
  for (let r = 0; r < 9; r++) { LINKS["r" + r] ||= []; for (const o of [r % 3 < 2 ? r + 1 : -1, r < 6 ? r + 3 : -1]) if (o > 0) { const l = `l${r}${o}`; LAND[l] = [r, o]; join("r" + r, l); join(l, "r" + o); } }
  join("r0", "r8"); join("r2", "r6");

  /* length of the night, and how many of each card are in play. clear = cards the police rule out at the start */
  const LEN = { practice: { min: 10, s: 4, w: 4, clear: 5, gap: 2 }, short: { min: 30, s: 4, w: 4, clear: 4, gap: 3 }, normal: { min: 60, s: 6, w: 6, clear: 4, gap: 2.8 }, long: { min: 90, s: 7, w: 7, clear: 2, gap: 2.8 } };
  const HOURS = 600, MAXC = 6; // the night is 600 minutes long, from 8 pm to 6 am
  const COLORS = ["#ff7a59", "#4fc3f7", "#ffd54a", "#b388ff", "#7bd88f", "#ff8fc0"];
  const TIERS = [["lock", "dark", "swap", "scatter", "slow", "whisper", "law", "reverse"], ["pass", "smudge", "pocket", "possess", "puff", "revenge"], ["time"]];
  const GAMES = ["swat", "missing", "candle", "bells", "cipher", "riddle", "stare", "safe", "act", "vote", "draw"];
  /* real-life clues: when they turn up, as a fraction of the night */
  const HUNTS = { practice: [.2], short: [.25, .62], normal: [.18, .45, .72], long: [.15, .4, .65] }, HUNT_MS = 300000, MORE = 12 * 6e4; // MORE: how much of the night has to be left for another murder
  const WARD = ["slow", "smudge", "pocket", "puff", "revenge"];

  function make(S, emit = () => {}, rnd = Math.random) {
    load(S.caseId, S.names); const K = () => CS[S.caseId] || CS.hall;
    const int = n => Math.floor(rnd() * n), pick = a => a[int(a.length)], mix = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = int(i--);[a[i], a[j]] = [a[j], a[i]]; } return a; };
    const P = id => S.players.find(p => p.pid === id), cur = () => P(S.order[S.at]), name = id => P(id)?.name || "Somebody";
    const fill = (t, o = {}) => t.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? "");
    const say = (t, o) => { S.say = { id: ++S.n, t: fill(t, o) }; emit("say", S.say.t); };
    const log = (t, k = "") => { S.log.push({ id: ++S.n, t, k }); if (S.log.length > 160) S.log.shift(); };
    const step = (k, o = {}) => { S.step = { id: ++S.n, k, t: 0, ...o }; emit("step", k); };
    const minute = () => Math.min(HOURS, S.ms / S.len * HOURS), tier = () => minute() >= 420 ? 2 : minute() >= 240 ? 1 : 0; // cross from midnight, furious from 3 am
    const give = (p, n) => { const was = p.candles; p.candles = Math.max(0, Math.min(MAXC, p.candles + n)); return p.candles - was; };
    const alive = () => S.players.filter(p => !p.ghost), help = p => S.help && p.band !== "adult";
    const see = (p, c, from) => { if (!p.seen[c]) p.seen[c] = from; };
    const known = p => Object.keys(p.seen).length, unseen = p => Object.keys(S.where).filter(c => S.where[c] && !p.seen[c]);
    /* where[c] is a player's id, "ghost", "clear", or "" for the three hidden ones */
    const handOf = id => Object.keys(S.where).filter(c => S.where[c] === id);
    const usedPick = (key, all) => { let l = all.map((_, i) => i).filter(i => !(S.used[key] ||= []).includes(i)); if (!l.length) { S.used[key] = []; l = all.map((_, i) => i); } const i = pick(l); S.used[key].push(i); return all[i]; };
    const errand = p => { const others = S.players.filter(x => x !== p); p.errand = { id: ++S.n, t: fill(usedPick("e_" + p.band, W.errands[p.band]), { m: pick(others).name }) }; };
    const question = p => { const q = usedPick("q_" + p.band, W.quiz[p.band]); const o = mix(q.slice(1)); return { q: q[0], o, a: o.indexOf(q[1]) }; };
    const stat = (p, k, n = 1) => { p.st[k] = (p.st[k] || 0) + n; };

    /* ---- setting up ---- */
    function begin(o) {
      const L = LEN[o.len] || LEN.normal, ids = S.players.map(p => p.pid), fam = o.family || {}, mem = o.mem || {};
      S.caseId = CS[o.case] ? o.case : "hall"; S.names = {}; (fam.rooms || []).slice(0, 9).forEach((n, i) => S.names["r" + [0, 2, 6, 8, 1, 3, 5, 7, 4][i]] = n); (fam.things || []).slice(0, Math.ceil(L.w / 2)).forEach((n, i) => S.names["w" + i] = n); load(S.caseId, S.names);
      S.jokes = mix([...(fam.sayings || []).map(x => ["joke", x]), ...(fam.people || []).map(x => ["someone", x])]);
      Object.assign(S, { on: true, len: L.min * 6e4, lenId: o.len, ms: 0, help: o.help !== false, order: mix(ids), at: 0, dir: 1, turn: 0, round: 0, log: [], qs: [], fx: {}, moods: {}, law: null, claim: null, final: null, over: null, dropN: 0, bagH: [], bagG: [], bagK: null, gameLast: false });
      const use = k => mix(Object.keys(CARDS).filter(c => c[0] === k)).sort((a, b) => (b in S.names) - (a in S.names)).slice(0, k === "r" ? 9 : L[k]).sort();
      const deck = { s: use("s"), w: use("w"), r: use("r") }; S.deck = deck; S.sol = { s: pick(deck.s), w: pick(deck.w), r: pick(deck.r) }; S.where = {}; tell(fam);
      deal(deck, L.clear - (o.real === false || o.len === "practice" ? 0 : 1), ids); // one fewer when the real-life clues will be ruling cards out
      S.players.forEach((p, i) => { Object.assign(p, { color: COLORS[i], node: "r4", seen: {}, marks: {}, smudged: [], candles: 2, wrong: 0, ghost: false, gr: 0, grWhy: "", skip: 0, slow: 0, free: false, last: "", st: {}, ready: false, dog: !S.help ? 0 : p.band === "kid" ? 2 : p.band === "teen" ? 1 : 0 }); handOf(p.pid).forEach(c => see(p, c, "mine")); handOf("clear").forEach(c => see(p, c, "clear")); errand(p); });
      S.hunts = o.real === false ? [] : [...HUNTS[LEN[o.len] ? o.len : "normal"]]; S.next = Math.round(L.gap) + 1; S.said = null; S.act = 1; S.cases = []; S.fam = { people: fam.people, sayings: fam.sayings }; S.cross = ""; S.tellMole = false; S.lastHit = ""; S.lastTaunt = 0;
      /* he remembers the last game, whichever villain it was */
      const last = mem.last, lp = last && S.players.find(p => p.name.toLowerCase() === last.name); let extra = "";
      for (const p of S.players) { const m = mem.p?.[p.name.toLowerCase()]; if (m) p.gr = Math.min(2, (m.wins || 0) + (m.beats > 2 ? 1 : 0)); if (p.gr) p.grWhy = "last time"; }
      if (lp && last.solved) { lp.gr = Math.max(2, lp.gr); lp.grWhy = "last time"; extra = fill(last.case === S.caseId ? W.grudge.again : W.grudge.heard, { n: lp.name, v: last.case === "hall" ? "Old Mortimer Gloam" : CS[last.case]?.v || "A friend" }); } else if (last && !last.solved) extra = W.grudge.smug;
      /* in about half of games one of the adults is secretly on his side */
      const grown = S.players.filter(p => p.band === "adult"); S.mole = o.len !== "practice" && S.players.length > 2 && grown.length > 1 && rnd() < .5 ? { p: pick(grown).pid, uses: 3, lies: 2, last: -9, known: false, g: {}, done: false } : null;
      step("intro"); say(K().open + (extra ? " " + extra : "")); log(`${K().victim} has been murdered. The night begins.`, "big");
    }

    /* what the suspects say. The murderer lies about the night and everyone else tells the truth, so the statements can be worked out like a puzzle */
    function tell(fam) {
      const all = mix(S.deck.s), spots = mix(K().places), people = mix(fam.people || []), says = mix(fam.sayings || []); S.story = {};
      all.forEach((c, i) => { const x = K().suspects[CARDS[c].i], o = all[(i + 1) % all.length]; S.story[c] = { lvl: 0, place: spots[i], doing: pick(x.doing), why: pick(x.why), secret: pick(x.secret), of: o, there: c !== S.sol.s && o !== S.sol.s }; });
      mix(all).forEach((c, i) => { if (i < 2 && people[i]) S.story[c].doing = `playing cards with ${people[i]}`; else if (i > 1 && i < 4 && says[i - 2]) S.story[c].secret = `I once said "${says[i - 2]}" to ${K().victim}, and he never spoke to me again.`; });
    }
    /* share out every card but the three hidden ones */
    function deal(deck, clear, ids) {
      const rest = mix([...deck.s, ...deck.w, ...deck.r].filter(c => c !== S.sol[c[0]])); Object.values(S.sol).forEach(c => S.where[c] = "");
      rest.splice(0, clear).forEach(c => S.where[c] = "clear"); const each = Math.floor((rest.length - 2) / ids.length); // he always keeps at least two
      ids.forEach(id => rest.splice(0, each).forEach(c => S.where[c] = id)); rest.forEach((c, i) => S.where[c] = i < 3 ? "ghost" : "clear"); // and never more than three
    }
    function statement(c, l) { const x = S.story[c], o = CARDS[x.of].n, at = W.twist.at[(S.act || 1) - 1]; return l === 1 ? `${at[0].toUpperCase() + at.slice(1)} I was ${x.place}, ${x.doing}.` : l === 2 ? x.there ? `I saw ${o} ${S.story[x.of].place} ${at}.` : `${o} was not ${S.story[x.of].place} ${at}. I looked.` : `All right, here's my secret. ${x.secret}`; }
    const grudge = (p, n, why) => { if (p.ghost) return; const was = p.gr; p.gr = Math.min(p.band === "kid" ? 2 : 4, p.gr + n); p.grWhy = why; if (was < 2 && p.gr >= 2) S.cross = p.pid; };

    /* ---- turns ---- */
    function turn() {
      const p = cur(); p.node ||= "r4";
      if (p.ghost) return step("spook", { p: p.pid });
      if (p.skip > 0) { p.skip--; log(`${p.name} misses a turn.`); return nextTurn(); }
      step("roll", { p: p.pid }); emit("turn", p.pid);
    }
    function nextTurn() {
      if (S.over || S.final) return;
      if (S.ms >= S.len) return dawn(); if (!alive().length) { S.final = { first: null, g: {} }; return finish(); }
      S.turn++; S.at = (S.at + S.dir + S.order.length) % S.order.length;
      for (const [k, f] of Object.entries(S.fx)) if (S.turn >= f.until) { delete S.fx[k]; if (k === "possess") { log(`The spirit has left whoever it was in. They lied ${f.lies ? f.lies === 1 ? "once" : f.lies + " times" : "to nobody"}.`, "ghost"); } if (k === "dark") log("The lights are back on. You can use your notebooks again.", "ghost"); }
      if (S.law && S.turn >= S.law.until) { S.law = null; log("Lord Gloam's rule is over. Behave as you like.", "ghost"); }
      const m = minute(); for (const [k, at] of [["cross", 240], ["furious", 420], ["late", 540]]) if (m >= at && !S.moods[k]) { S.moods[k] = 1; say(W.mood[k]); log(W.mood[k], "ghost"); if (k === "furious" && S.mole && !P(S.mole.p).ghost) { S.mole.known = true; S.tellMole = true; } }
      if (S.hunts?.length && S.ms / S.len >= S.hunts[0]) { S.hunts.shift(); return hunt(); }
      if (S.turn >= S.next) return haunt();
      turn();
    }
    function reach(p, n) { const d = { [p.node]: 0 }, q = [p.node]; while (q.length) { const a = q.shift(); if (d[a] >= n) continue; for (const b of LINKS[a]) if (!(b in d) && "r" + S.fx.lock?.r !== b) { d[b] = d[a] + 1; q.push(b); } } delete d[p.node]; return d; }
    const askStep = p => step("ask", { p: p.pid, r: p.node });
    function arrive(p, node) { p.node = node; emit("hop"); if (node[0] === "r") { p.last = node; askStep(p); } else find(p); }

    const FIND = ["candle", "candle", "puzzle", "puzzle", "puzzle", "door", "door", "candles", "peek", "web", "draught", "letter"];
    function find(p) {
      let f = pick(FIND); const hands = S.players.filter(x => x !== p && handOf(x.pid).some(c => !p.seen[c])); if (f === "peek" && !hands.length || f === "letter" && !unseen(p).length || f === "draught" && !p.candles) f = "candle";
      const o = { p: p.pid, f, text: W.finds[f] };
      if (f === "candle") give(p, 1); if (f === "candles") give(p, 2); if (f === "draught") give(p, -1); if (f === "web") p.slow = 1;
      if (f === "puzzle") o.q = question(p); if (f === "door") o.rooms = Object.keys(LINKS).filter(n => n[0] === "r" && n !== "r" + S.fx.lock?.r); if (f === "peek") o.who = hands.map(x => x.pid);
      if (f === "letter") { o.card = pick(unseen(p)); see(p, o.card, "letter"); }
      log(`${p.name} searches the landing. ${o.text}`); step("find", o);
    }

    /* ---- questions ---- */
    function ask(p, s, w) {
      const r = p.node, i = S.order.indexOf(p.pid), others = S.order.map((_, n) => S.order[(i + n) % S.order.length]).slice(1), has = {};
      others.forEach(id => { const l = [s, w, r].filter(c => S.where[c] === id); if (l.length) has[id] = l; });
      const q = { id: ++S.n, p: p.pid, s, w, r, no: others.filter(id => !has[id]), by: [] }; S.qs.push(q); if (S.qs.length > 60) S.qs.shift(); stat(p, "asks");
      log(`${p.name} asks: was it ${CARDS[s].n}, with ${CARDS[w].the}, in ${CARDS[r].the}?`, "ask");
      const y = S.story[s]; if (y.lvl < 3) y.lvl++; S.said = { s, q: q.id, l: y.lvl, t: statement(s, y.lvl), why: y.lvl === 1 ? y.why : "" }; log(`${CARDS[s].n}: "${S.said.t}"`); emit("suspect", S.said.t);
      p.free = false; step("show", { p: p.pid, has, gave: {}, q: q.id }); if (!Object.keys(has).length) answered();
    }
    const Q = id => S.qs.find(q => q.id === id);
    /* everyone who has one of the three shows one of them */
    function show(by, c) { const st = S.step; st.gave[by.pid] = c; if (c === "lie") { if (S.fx.possess?.p === by.pid) S.fx.possess.lies++; else S.mole.lies--; stat(by, "lies"); } if (Object.keys(st.has).every(id => st.gave[id])) answered(); }
    function answered() {
      const st = S.step, q = Q(st.q), asker = P(q.p), cards = [];
      for (const id of Object.keys(st.has)) if (st.gave[id] === "lie") q.no.push(id); else { q.by.push(id); see(asker, st.gave[id], id); cards.push([id, st.gave[id]]); }
      if (cards.length) log(`${q.by.map(name).join(" and ")} ${q.by.length > 1 ? "each show" : "shows"} ${asker.name} a card.`, "ask");
      else { say(pick(W.nobody), { n: asker.name }); log(`Nobody can show ${asker.name} a card.`, "ask"); }
      step("shown", { p: q.p, cards, q: q.id });
    }

    /* ---- accusing ---- */
    const right = g => ["s", "w", "r"].filter(k => g?.[k] === S.sol[k]).length;
    function accuse(p, g) {
      log(`${p.name} makes an accusation!`, "big"); stat(p, "accused");
      if (right(g) === 3 && (S.act || 1) < W.twist.at.length && S.len - S.ms >= MORE) return solved(p);
      if (right(g) === 3) return endgame(p.pid, { [p.pid]: g });
      p.wrong++; p.candles = 0; step("wrong", { p: p.pid, g: ["s", "w", "r"].map(k => CARDS[g[k]].n), out: p.wrong > 1 });
      if (p.wrong > 1) { p.ghost = true; say(W.become, { n: p.name }); } else { p.skip = 1; say(pick(W.wrong), { n: p.name }); }
      log(`${p.name} is wrong.${p.ghost ? " They've become a ghost, and now they're helping Lord Gloam." : ""}`, "big");
    }
    /* solved with plenty of the night left: he admits there was another murder, and everyone gets new cards for the time that remains */
    function solved(p) {
      (S.cases ||= []).push({ p: p.pid, sol: { ...S.sol } }); give(p, 1); grudge(p, 2, "solving my murder"); say(W.twist.solved, { n: p.name });
      log(`${p.name} solves it! It was ${CARDS[S.sol.s].n}, with ${CARDS[S.sol.w].the}, in ${CARDS[S.sol.r].the}.`, "big"); step("solved", { p: p.pid, sol: { ...S.sol }, why: S.story[S.sol.s].why });
    }
    function again() {
      const L = LEN[S.lenId] || LEN.normal, jail = S.cases.map(c => c.sol.s), old = S.cases.map(c => c.sol), rest = (S.len - S.ms) / 6e4; S.act = (S.act || 1) + 1;
      const use = k => mix(Object.keys(CARDS).filter(c => c[0] === k && !jail.includes(c))).slice(0, k === "r" ? 9 : L[k]).sort(), deck = { s: use("s"), w: use("w"), r: use("r") }; S.deck = deck;
      const fresh = k => pick(deck[k].filter(c => !old.some(o => o[k] === c))); S.sol = { s: fresh("s"), w: fresh("w"), r: fresh("r") }; S.where = {}; tell(S.fam || {});
      deal(deck, L.clear + (rest < 20 ? 2 : 0), S.players.map(p => p.pid));
      for (const k of ["possess", "dark"]) delete S.fx[k]; S.qs = []; S.said = null; S.claim = null; S.final = null;
      for (const p of S.players) { Object.assign(p, { seen: {}, marks: {}, smudged: [], wrong: 0, ghost: false, skip: 0, slow: 0, fetched: null }); if (S.help && p.band !== "adult") p.dog = Math.max(p.dog, 1); p.node ||= "r4"; handOf(p.pid).forEach(c => see(p, c, "mine")); handOf("clear").forEach(c => see(p, c, "clear")); }
      if (S.mole) S.mole.lies = Math.max(S.mole.lies, 1);
      say(W.twist.say[S.act - 2]); log(W.twist.log[S.act - 2], "big"); step("twist", { act: S.act, ready: {} });
    }
    function endgame(first, g = {}) { S.final = { first, g }; step("final", { left: 90000 }); if (first) say(W.hush, { n: name(first) }); else say(W.dawn); if (alive().every(p => g[p.pid])) finish(); }
    function dawn() { log("Six o'clock. The sun is coming up.", "big"); endgame(null); }
    function finish() {
      const F = S.final, M = S.mole, score = p => p.ghost ? -1 : right(F.g[p.pid]), solved = S.players.some(p => score(p) === 3);
      if (M && !M.done) { M.known = true; if (S.step.k !== "unmask") return step("unmask", { left: 45000 }); M.done = true; }
      const others = S.players.filter(p => p.pid !== M?.p), hit = p => M && p.pid !== M.p && M.g[p.pid] === M.p ? 1 : 0, caught = !!M && others.filter(hit).length * 2 >= others.length, sly = p => M && p.pid === M.p && !caught && !solved ? 1 : 0, sorry = p => M && p.pid === M.p && caught && p.pid !== F.first ? 1 : 0;
      /* solving an earlier murder is worth as much as getting all three right in the last one */
      const got = p => (S.cases || []).filter(c => c.p === p.pid).length, pts = p => got(p) * 3 + Math.max(0, score(p));
      const rank = [...S.players].sort((a, b) => sly(b) - sly(a) || sorry(a) - sorry(b) || pts(b) - pts(a) || (b.pid === F.first) - (a.pid === F.first) || score(b) - score(a) || hit(b) - hit(a) || b.candles - a.candles || known(b) - known(a));
      const best = (k, t, d) => { const m = Math.max(...S.players.map(p => p.st[k] || 0)); return m > 0 ? { t, d: d(m), n: S.players.filter(p => (p.st[k] || 0) === m).map(p => p.name).join(" and ") } : null; };
      S.over = { solved, first: F.first, mole: M ? { p: M.p, caught, won: !caught && !solved, hits: others.filter(hit).map(p => p.pid) } : null, cases: S.cases || [], rank: rank.map(p => ({ pid: p.pid, got: got(p), n: Math.max(0, score(p)), ghost: p.ghost, g: F.g[p.pid] || null, candles: p.candles, beats: p.st.wins || 0 })), awards: [best("haunted", "Lord Gloam's favourite", m => `Personally haunted ${m} time${m > 1 ? "s" : ""}`), best("wins", "Side game champion", m => `Won ${m} side game${m > 1 ? "s" : ""}`), best("errands", "Sneakiest detective", m => `Pulled off ${m} secret errand${m > 1 ? "s" : ""}`), best("asks", "Nosiest detective", m => `Asked ${m} question${m > 1 ? "s" : ""}`), best("lies", "Best liar", m => `Hid a card ${m} time${m > 1 ? "s" : ""}`)].filter(Boolean) };
      step("over", { n: 0 }); emit("over");
    }

    /* ---- Lord Gloam ---- */
    function haunt(force) {
      const L = LEN[S.lenId] || LEN.normal, t = tier(); S.next = S.turn + Math.max(1, Math.floor(L.gap - (t === 2 ? .5 : 0) + rnd()));
      let kind = force; if (!kind) {
        S.gameLast = !S.gameLast; if (S.gameLast) { if (!S.bagG.length) S.bagG = mix(GAMES); kind = S.bagG.pop(); if (["act", "draw", "vote"].includes(kind) && S.players.length < 3) kind = "riddle"; }
        else { if (!S.bagH.length || S.bagK !== t) { S.bagK = t; S.bagH = mix(TIERS.slice(0, t + 1).flat()); if (t) S.bagH.sort((a, b) => TIERS[t].includes(a) - TIERS[t].includes(b)); } kind = S.bagH.pop(); if (kind === S.lastH) kind = S.bagH.pop() || "dark"; S.lastH = kind; }
      }
      if (GAMES.includes(kind)) return startGame(kind);
      const al = alive(), lead = [...al].sort((a, b) => known(b) - known(a)); let who = null;
      if (WARD.includes(kind)) { const least = Math.min(...al.map(p => p.st.haunted || 0)); let l = lead.filter(p => p.pid !== S.lastHit && (p.st.haunted || 0) < least + 2 && (kind !== "smudge" || Object.values(p.seen).some(f => !["mine", "clear"].includes(f))) && (kind !== "puff" || p.candles) && (kind !== "pocket" || handOf(p.pid).length > 1)); if (!l.length) { kind = "scatter"; } else { const cross = [...l].sort((a, b) => b.gr - a.gr)[0], z = rnd(); who = cross.gr > 1 && (z < .5 || kind === "revenge") ? cross : z < .8 ? l[0] : pick(l); S.lastHit = who.pid; } }
      const o = { h: kind, p: who?.pid || null, o: {} }; const H = W.haunt[kind], X = o.o; if (who) X.n = who.name;
      if (kind === "lock") { const r = pick([0, 1, 2, 3, 4, 5, 6, 7, 8]); X.r = CARDS["r" + r].the; o.r = r; } if (kind === "revenge") X.r = CARDS.r7.the;
      if (kind === "swap") { const [a, b] = mix(al.length > 1 ? al : S.players); o.a = a.pid; o.b = b.pid; X.n = a.name; X.m = b.name; }
      if (kind === "law") X.law = usedPick("laws", W.laws);
      const why = who && who.gr > 1 && who.grWhy ? fill(W.grudge.why, { why: who.grWhy, n: who.name }) : ""; if (why) who.gr--; say(why + pick(H.s), X); o.t = H.t; o.d = fill(H.d, X);
      if (who) stat(who, "haunted");
      if (who && WARD.includes(kind) && who.candles > 0) { o.ward = true; o.w = fill(W.threat[kind], X); return step("ward", o); }
      log(`${H.t}! ${o.d}`, "ghost");
      apply(o);
    }
    function apply(o) {
      const n = S.players.length, until = S.turn + n + 1, p = P(o.p), k = o.h;
      if (k === "lock") S.fx.lock = { r: o.r, until }; if (k === "dark") S.fx.dark = { until: S.turn + n }; if (k === "reverse") { S.dir = -S.dir; S.at = (S.at + 2 * S.dir + 2 * n) % n; } // so the next person isn't the one who has just been
      if (k === "swap") { const a = P(o.a), b = P(o.b);[a.node, b.node] = [b.node, a.node]; a.free = b.free = true; }
      if (k === "scatter") { const rs = mix([0, 1, 2, 3, 4, 5, 6, 7, 8].filter(r => r !== S.fx.lock?.r)); alive().forEach((q, i) => { q.node = "r" + rs[i % rs.length]; q.free = true; }); }
      if (k === "revenge") { p.node = "r7"; p.free = false; p.slow = 1; } if (k === "slow") p.slow = 1; if (k === "puff") give(p, -2);
      if (k === "smudge") { const l = mix(Object.keys(p.seen).filter(c => !["mine", "clear"].includes(p.seen[c]))).slice(0, 2); l.forEach(c => { p.smudged.push([c, p.seen[c]]); delete p.seen[c]; }); }
      if (k === "pocket") { const c = pick(handOf(p.pid)); S.where[c] = "ghost"; p.seen[c] = "ghost"; o.took = c; }
      if (k === "possess") S.fx.possess = { until, p: pick(alive()).pid, lies: 0 };
      if (k === "time") S.ms = Math.min(S.len, S.ms + S.len / 20);
      if (k === "law") S.law = { t: o.o.law, until, by: [] };
      if (k === "whisper") { const al = alive(), liar = pick(al), all = Object.keys(S.where); o.whisper = {}; al.forEach(q => { const lie = q === liar || rnd() < .3, un = all.filter(c => !q.seen[c]); const c = lie ? S.sol[pick(["s", "w", "r"])] : pick(un.filter(c => S.where[c])) || pick(all.filter(c => S.where[c])); o.whisper[q.pid] = c; }); }
      if (k === "pass") { o.gave = {}; o.who = S.order.filter(id => handOf(id).length); if (o.who.length > 1) return step("pass", o); }
      delete o.k; delete o.id; delete o.t0; step("haunt", { ...o });
    }
    function passed() {
      const o = S.step, who = o.who, got = {}; who.forEach((id, i) => { const to = who[(i + 1) % who.length], c = o.gave[id]; S.where[c] = to; see(P(id), c, to); P(id).seen[c] = to; P(to).seen[c] = "mine"; got[to] = c; });
      log("Everyone has passed a card on.", "ghost"); step("haunt", { h: "pass", t: o.t, d: "Everyone has a new card in their hand.", got, o: {} });
    }

    /* ---- side games. The phones play them and send back { ok, score } ---- */
    function startGame(g) {
      const G = W.games[g], all = S.players.map(p => p.pid), o = { g, t: G.t, res: {}, who: all, data: {}, need: Math.max(1, Math.ceil(all.length / 2)) };
      const star = pick(S.players);
      if (g === "act" || g === "draw") { o.star = star.pid; o.data[star.pid] = { word: usedPick(g, W[g]) }; o.dur = 75000; }
      S.players.forEach(p => {
        const e = p.band === "kid" ? 0 : p.band === "teen" ? 1 : 2; let d = null;
        if (g === "bells") d = { seq: Array.from({ length: 4 + e }, () => int(4)) };
        if (g === "cipher") { const w = usedPick("c_" + p.band, W.cipher[p.band]); let m; do m = mix([...w]).join(""); while (m === w); d = { w, m, first: e === 0 }; }
        if (g === "riddle") d = question(p);
        if (g === "stare") d = { at: 3500 + int(6500) };
        if (g === "safe") { const max = [30, 60, 100][e]; d = { max, a: 1 + int(max) }; }
        if (g === "swat") d = { goal: [9, 12, 12][e] };
        if (d) o.data[p.pid] = d;
      });
      if (g === "missing") { const l = mix(W.shelf), items = l.slice(0, 10), gone = int(10); o.shelf = items; o.gone = gone; o.opts = mix([items[gone], ...mix(items.filter((_, i) => i !== gone)).slice(0, 2), l[10]]); }
      if (g === "vote") o.q = usedPick("vote", W.vote);
      o.dur ||= { swat: 24000, missing: 45000, candle: 30000, bells: 50000, cipher: 75000, riddle: 45000, stare: 22000, safe: 60000, vote: 40000 }[g];
      o.d = fill(G.d, { n: star.name }); say(G.s, { n: star.name }); log(`Side game: ${G.t}.`, "ghost"); o.ready = {}; step("ready", o);
    }
    function play() { const o = { ...S.step }; delete o.k; delete o.id; delete o.t0; step("game", { ...o, left: o.dur, t0: 0 }); S.step.el = 0; }
    function score() {
      const o = S.step, r = o.res, ps = o.who.map(P); let won = [];
      if (o.g === "vote") { const n = {}; Object.values(r).forEach(x => n[x.pick] = (n[x.pick] || 0) + 1); const top = Math.max(0, ...Object.values(n)); o.votes = n; won = ps.filter(p => r[p.pid] && n[r[p.pid].pick] === top && top > 1); }
      else if (o.g === "act" || o.g === "draw") { if (o.got) won = ps; } else won = ps.filter(p => r[p.pid]?.ok);
      won.forEach(p => { give(p, 1); });
      const best = o.g === "vote" || o.star ? null : won.sort((a, b) => (r[b.pid].score || 0) - (r[a.pid].score || 0))[0]; if (best) { stat(best, "wins"); grudge(best, 1, `beating me at ${o.t}`); } if (o.got && o.star) stat(P(o.star), "wins");
      const beat = o.g === "vote" ? null : won.length >= o.need; const res = { g: o.g, t: o.t, won: won.map(p => p.pid), best: best?.pid || o.got && o.star || null, beat, res: r, votes: o.votes, ans: o.g === "missing" ? o.shelf[o.gone] : o.star ? o.data[o.star].word : "", data: o.data };
      if (beat) { const p = P(res.best); if (!p.ghost) { const c = pick(handOf("ghost").filter(c => !p.seen[c]).concat()); if (c) { see(p, c, "ghost"); res.card = c; } else { res.bonus = give(p, 1); } } say(pick(W.beat)); log(`You beat Lord Gloam at ${o.t}. ${p.ghost ? "" : res.card ? `${p.name} was best, and sees a card from his pocket.` : `${p.name} was best.`}`, "ghost"); }
      else if (beat === false) { S.ms = Math.min(S.len, S.ms + S.len / 20); say(pick(W.lost)); log(`Lord Gloam wins ${o.t}. The night jumps forward 30 minutes.`, "ghost"); }
      step("result", res);
    }

/* ---- real-life clues: everyone gets up and finds something around the house, and it clears a card for everybody ---- */
    function hunt(force) {
      const H = W.hunt, n = S.players.length, kind = force || (S.lenId === "practice" ? "torn" : usedPick("hunt", ["things", "torn", "mirror"])), o = { h: kind, t: H[kind].t, d: H[kind].d, data: {}, left: HUNT_MS, dur: HUNT_MS };
      if (kind === "things") {
        const per = n === 2 ? 2 : 1, w = usedPick("h_w" + n * per, H.words[n * per]), l = mix([...w]); o.ok = [w]; o.per = per;
        S.players.forEach((p, i) => o.data[p.pid] = { l: l.slice(i * per, i * per + per).map(c => { const x = usedPick("h_" + c, H.things[c]); return { n: x[0], q: x[p.band === "adult" ? 2 : 1] }; }) });
      } else if (kind === "torn") { const w = usedPick("h_torn", H.torn.l); o.ok = [w]; mix(S.players).forEach((p, i) => o.data[p.pid] = { w, i, n }); }
      else {
        const r = usedPick("h_mirror", H.mirror.l), ws = r.q.split(" "); o.ok = r.a; let at = 0;
        S.players.forEach((p, i) => { const to = Math.round((i + 1) * ws.length / n); o.data[p.pid] = { q: ws.slice(at, to).join(" "), i: i + 1, n, flip: p.band === "adult" }; at = to; });
      }
      say(H[kind].s); log(`${H[kind].t}: a real-life clue.`, "big"); step("hunt", o);
    }
    function hunted(won) {
      const st = S.step, left = Object.keys(S.where).filter(c => S.where[c] && S.where[c] !== "clear"), n = c => S.players.filter(p => !p.seen[c]).length, top = Math.max(0, ...left.map(n)); let card = "";
      if (won) { if (top) { card = pick(left.filter(c => n(c) === top)); S.players.forEach(p => see(p, card, "clue")); log(`Real-life clue solved! ${CARDS[card].n} is ruled out for everybody.`, "big"); } else { S.players.forEach(p => give(p, 1)); log("Real-life clue solved! Everyone wins a candle.", "big"); } }
      else log("Nobody found the evidence in time.", "ghost");
      say(pick(won ? W.hunt.win : W.hunt.lose)); step("hunted", { won, card, ans: st.ok[0], why: card ? fill(pick(W.hunt.why[card[0]]), { n: CARDS[card].n, N: CARDS[card].the[0].toUpperCase() + CARDS[card].the.slice(1), the: CARDS[card].the }) : "" });
    }

    /* ---- a message from a phone (or the iPad, with pid null) ---- */
    function act(pid, m) {
      const st = S.step, p = P(pid), mine = p && st?.p === pid, k = st?.k; if (!S.on && m.t !== "begin") return;
      const deck = c => S.deck[c?.[0]]?.includes(c), full = g => g && deck(g.s) && deck(g.w) && deck(g.r) && g.s[0] === "s" && g.w[0] === "w" && g.r[0] === "r";
      if (m.id && m.id !== st.id && !["mark", "claim", "agree", "caught", "clean", "note"].includes(m.t)) return; // a tap on something that has already gone
      switch (m.t) {
        case "begin": return begin(m);
        case "mark": if (deck(m.c)) { p.marks[m.c] = ["", "x", "?", "!"].includes(m.v) ? m.v : ""; } return;
        case "clean": if (p.smudged.length && p.candles) { give(p, -1); p.smudged.forEach(([c, f]) => see(p, c, f)); p.smudged = []; } return;
        case "claim": if (!S.claim && p.errand && !S.over) { S.claim = { id: ++S.n, p: pid, t: p.errand.t }; emit("claim"); } return;
        case "agree": if (S.claim && (!p || S.claim.p !== pid)) { const q = P(S.claim.p); if (m.v) { give(q, 2); stat(q, "errands"); log(`${q.name} pulled off a secret errand and wins two candles.`); } else log(`${q.name} didn't get away with their secret errand.`); errand(q); S.claim = null; } return;
        case "caught": if (S.law && m.who !== pid && P(m.who) && !S.law.by.includes(pid)) { S.law.by.push(pid); give(P(m.who), -1); give(p, 1); log(`${p.name} caught ${name(m.who)} breaking the rule, and takes a candle.`, "ghost"); emit("caught"); } return;
        case "ready": if (k === "twist") { if (p) st.ready[pid] = 1; if (!p || S.players.every(x => st.ready[x.pid])) nextTurn(); return; } if (k === "intro" || k === "ready") { if (p) k === "intro" ? p.ready = true : st.ready[pid] = 1; if (!p || S.players.every(x => k === "intro" ? x.ready : st.ready[x.pid])) k === "intro" ? turn() : play(); } return;
        case "roll": if (k === "roll" && mine) { const a = 1 + int(6), n = p.slow ? Math.ceil(a / 2) : a; p.slow = 0; p.free = false; emit("dice", a); log(`${p.name} rolls ${a === 1 ? "a one" : a}${n < a ? `, cut down to ${n}` : ""}.`); step("move", { p: pid, die: a, n, reach: reach(p, n) }); } return;
        case "hurry": if (k === "move" && mine && p.candles && !st.plus) { give(p, -1); st.plus = 1; st.n += 2; st.reach = reach(p, st.n); } return;
        case "here": if (k === "roll" && mine && p.free && p.node[0] === "r") askStep(p); return;
        case "go": if (k === "move" && mine && m.n in st.reach) { arrive(p, m.n); } return;
        case "seance": if (k === "roll" && mine && p.candles >= 3) { const c = pick(handOf("ghost").filter(c => !p.seen[c])); if (!c) return; give(p, -3); see(p, c, "ghost"); say("Get out of my pockets, {n}! That's private!", { n: p.name }); log(`${p.name} holds a séance and looks in Lord Gloam's pocket.`, "ghost"); grudge(p, 2, "going through my pockets"); step("shown", { p: pid, seance: true, cards: [["ghost", c]] }); } return;
        case "dog": if (["roll", "ask", "after"].includes(k) && mine && p.dog > 0) { const c = pick(unseen(p)); if (!c) return; p.dog--; see(p, c, "dog"); p.fetched = { id: ++S.n, c }; log(`Biscuit the dog fetches something for ${p.name}.`); emit("dog"); } return;
        case "ask": if (k === "ask" && mine && deck(m.s) && m.s[0] === "s" && deck(m.w) && m.w[0] === "w") ask(p, m.s, m.w); return;
        case "show": if (k === "show" && p && st.has[pid] && !st.gave[pid] && (st.has[pid].includes(m.c) || m.c === "lie" && (S.fx.possess?.p === pid || S.mole?.p === pid && S.mole.lies > 0))) show(p, m.c); return;
        case "find": if (k !== "find" || !mine) return;
          if (st.f === "puzzle" && st.ok == null) { st.ok = m.a === st.q.a; if (st.ok) give(p, 2); log(st.ok ? `${p.name} solves it and wins two candles.` : `${p.name} gets it wrong.`); return; }
          if (st.f === "door") { if (st.rooms.includes(m.r)) arrive(p, m.r); return; }
          if (st.f === "peek" && !st.card) { if (!st.who.includes(m.who)) return; const c = pick(handOf(m.who).filter(c => !p.seen[c])); if (c) { see(p, c, m.who); st.card = c; st.from = m.who; log(`${p.name} peeks at one of ${name(m.who)}'s cards.`); } return; }
          return step("after", { p: pid });
        case "ok": if ((k === "shown") && mine) return step("after", { p: pid }); if (k === "solved") return again(); if (k === "wrong" || k === "haunt") return k === "wrong" ? nextTurn() : turn(); if (k === "result" || k === "hunted") return turn(); return;
        case "hunt": if (k === "hunt" && p && !st.got) { const w = String(m.w || "").toUpperCase().replace(/[^A-Z]/g, ""); if (st.ok.includes(w)) { if (st.h === "things") return hunted(true); st.got = w; say(W.hunt.right); emit("found"); } else st.miss = { n: (st.miss?.n || 0) + 1, by: pid }; } return;
        case "fetched": if (k === "hunt" && st.got) hunted(true); return;
        case "end": if (k === "after" && mine) nextTurn(); return;
        case "accuse": if (["roll", "ask", "after", "move"].includes(k) && mine && full(m.g)) accuse(p, m.g); return;
        case "ward": if (k === "ward" && mine) { const o = { ...st }; delete o.k; delete o.id; if (m.v && p.candles) { give(p, -1); log(`${p.name} holds up a candle, and Lord Gloam backs away.`, "ghost"); grudge(p, 1, "waving that candle at me"); step("haunt", { ...o, ward: "yes", d: `${p.name} held up a candle, and Lord Gloam had to back away. Nothing happens!` }); } else { log(`${o.t}! ${o.d}`, "ghost"); apply({ ...o, ward: "" }); } } return;
        case "pass": if (k === "pass" && st.who.includes(pid) && S.where[m.c] === pid) { st.gave[pid] = m.c; if (st.who.every(id => st.gave[id])) passed(); } return;
        case "game": if (k === "game" && p && !st.res[pid] && !st.star) { st.res[pid] = { ok: !!m.ok, score: +m.score || 0, note: String(m.note || "").slice(0, 60), pick: P(m.pick) ? m.pick : undefined }; if (st.who.every(id => st.res[id])) score(); } else if (k === "game" && st.star && (pid === st.star || !p) && m.got != null) { st.got = !!m.got; score(); } return;
        case "spook": if (k === "spook" && mine) { const q = P(m.who); if (!q || q.ghost || q === p) return; if (m.v === "puff") give(q, -1); else if (m.v === "slow") q.slow = 1; else if (m.v === "throw") { q.node = "r" + pick([0, 1, 2, 3, 4, 5, 6, 7, 8]); q.free = false; } else return; stat(q, "haunted"); log(`The ghost of ${p.name} ${m.v === "puff" ? `blows out one of ${q.name}'s candles` : m.v === "slow" ? `sticks ${q.name}'s slippers to the floor` : `throws ${q.name} into another room`}.`, "ghost"); nextTurn(); } return;
        case "final": if (k === "final" && p && !p.ghost && !S.final.g[pid] && full(m.g)) { S.final.g[pid] = { s: m.g.s, w: m.g.w, r: m.g.r }; if (alive().every(x => S.final.g[x.pid])) finish(); } return;
        case "reveal": if (k === "over" && st.n < 5) { st.n++; emit("reveal", st.n); } return;
        case "unmask": if (k === "unmask" && p && !S.mole.g[pid] && P(m.who) && m.who !== pid) { S.mole.g[pid] = m.who; if (S.players.every(x => S.mole.g[x.pid])) finish(); } return;
        /* the accomplice's secret mischief. It looks as if he did it */
        case "mole": { const M = S.mole, q = P(m.who); if (!M || M.p !== pid || p.ghost || M.uses < 1 || S.turn - M.last < S.players.length || ["intro", "final", "unmask", "over", "solved", "twist"].includes(k)) return;
          if (m.v === "lock") { if (S.fx.lock) return; const r = int(9); S.fx.lock = { r, until: S.turn + S.players.length + 1 }; if (k === "move") st.reach = reach(P(st.p), st.n); if (st.rooms) st.rooms = st.rooms.filter(x => x !== "r" + r); say("Another door locked. I do enjoy a nice click."); log(`Lord Gloam has locked ${CARDS["r" + r].the} for a round.`, "ghost"); }
          else if (!q || q.ghost) return; else if (m.v === "puff") { give(q, -1); say("Whoops! Mind the draught, {n}.", { n: q.name }); log(`Lord Gloam blows out one of ${q.name}'s candles.`, "ghost"); } else if (m.v === "slow") { q.slow = 1; say("Something sticky on your slippers, {n}?", { n: q.name }); log(`Lord Gloam puts treacle in ${q.name}'s slippers. Their next roll is cut in half.`, "ghost"); } else return;
          M.uses--; M.last = S.turn; emit("spook"); return; }
        case "skip": return skip();
      }
    }
    /* somebody's phone has died, or they've wandered off: move things on for them */
    function skip() {
      const st = S.step, k = st?.k, p = P(st?.p), a = (t, o = {}) => act(p?.pid, { t, ...o });
      if (k === "intro" || k === "ready" || k === "twist") return act(null, { t: "ready" }); if (k === "solved") return again(); if (["roll", "move", "ask", "after", "find", "spook"].includes(k)) return nextTurn(); if (k === "show") { for (const id of Object.keys(st.has)) if (S.step === st) act(id, { t: "show", c: pick(st.has[id]) }); return; } if (k === "hunt") return hunted(!!st.got); if (["shown", "wrong", "haunt", "result", "hunted"].includes(k)) return p ? a("ok") : act(null, { t: "ok" });
      if (k === "ward") return a("ward", { v: 0 }); if (k === "pass") { st.who.forEach(id => st.gave[id] ||= pick(handOf(id))); return passed(); } if (k === "game") { if (st.star) st.got = false; return score(); } if (k === "final" || k === "unmask") return finish(); if (k === "over") return act(null, { t: "reveal" });
    }
    /* call this a few times a second. dt is real time in milliseconds */
    function tick(dt) {
      if (!S.on || S.over || S.pause) return; const st = S.step; st.t0 = (st.t0 || 0) + dt; if (!["intro", "final", "unmask", "solved", "twist"].includes(st.k)) S.ms = Math.min(S.len, S.ms + dt);
      if (["game", "final", "unmask", "hunt"].includes(st.k)) { st.left -= dt; if (st.left <= 0) return st.k === "hunt" ? hunted(!!st.got) : st.k === "game" ? score() : finish(); }
      if (st.k === "hunt" && !st.hint && !st.got && st.left < st.dur * .55) { st.hint = st.ok[0][0]; say(W.hunt.hint, { l: st.hint }); }
      if (["roll", "move", "ask", "show"].includes(st.k) && st.t0 > 50000 && !st.nag) { st.nag = 1; say(pick(W.idle), { n: name(st.k === "show" ? Object.keys(st.has).find(id => !st.gave[id]) : st.p) }); }
      if (st.k === "after" && !st.nag && st.t0 > 1500) { st.nag = 1; if (S.tellMole) { S.tellMole = false; say(W.mole.found); log(W.mole.found, "big"); return; } if (S.cross) { const c = P(S.cross); S.cross = ""; say(pick(W.grudge.start), { n: c.name }); return; } if (S.jokes?.length && S.turn - (S.lastTaunt || 0) > 2 && rnd() < .3) { const [w, x] = S.jokes.shift(); S.lastTaunt = S.turn; say(pick(W[w]).split("{x}").join(x)); return; } if (S.turn - (S.lastTaunt || 0) > 3 && S.turn + 1 < S.next && rnd() < .4) { S.lastTaunt = S.turn; say(pick([...W.taunt, ...K().taunt, ...K().taunt]), { n: pick(S.players).name }); } }
    }

    /* what one phone is allowed to know */
    function view(pid) {
      const p = P(pid), st = S.step, pub = S.players.map(q => ({ pid: q.pid, name: q.name, color: q.color, band: q.band, node: q.node, candles: q.candles, ghost: q.ghost, cards: S.on ? handOf(q.pid).length : 0, known: q.seen ? known(q) : 0, off: q.off, skip: q.skip, gr: q.gr }));
      if (!S.on) return { lobby: true, players: pub, me: p && { pid, name: p.name, band: p.band } };
      let o = st && { id: st.id, k: st.k, p: st.p }; const mine = st?.p === pid;
      if (o) {
        if (st.k === "move") Object.assign(o, { die: st.die, n: st.n, plus: st.plus, reach: st.reach }); if (st.k === "ask") o.r = st.r;
        if (st.k === "find") Object.assign(o, { f: st.f, text: st.text, ok: st.ok }, mine ? { q: st.q, rooms: st.rooms, who: st.who, card: st.card, from: st.from } : {});
        if (st.k === "show") { o.q = Q(st.q); o.wait = Object.keys(st.has).filter(id => !st.gave[id]); if (st.has[pid]) { o.has = st.has[pid]; o.gave = st.gave[pid]; o.lie = S.fx.possess?.p === pid ? "possessed" : S.mole?.p === pid && S.mole.lies > 0 ? "mole" : ""; } } if (st.k === "shown") { o.q = Q(st.q); o.seance = st.seance; o.cards = st.cards.map(([id, c]) => [id, mine ? c : ""]); }
        if (st.k === "wrong") Object.assign(o, { out: st.out }); if (["ward", "haunt", "pass"].includes(st.k)) { Object.assign(o, { h: st.h, t: st.t, d: st.k === "ward" ? st.w : st.d }); if (mine && st.took) o.took = st.took; if (st.whisper?.[pid]) o.whisper = st.whisper[pid]; if (st.got?.[pid]) o.got = st.got[pid]; if (st.k === "pass") { o.gave = !!st.gave[pid] || !st.who.includes(pid); o.wait = st.who.filter(id => !st.gave[id]); } if (st.h === "possess" && S.fx.possess) o.you = S.fx.possess.p === pid; }
        if (["ready", "game"].includes(st.k)) { Object.assign(o, { g: st.g, t: st.t, d: st.d, star: st.star, data: st.data[pid], opts: st.opts, ask: st.q, ans: st.g === "missing" ? st.shelf[st.gone] : undefined, done: !!st.res[pid], ready: !!st.ready[pid] }); }
        if (st.k === "result") Object.assign(o, { t: st.t, g: st.g, won: st.won.includes(pid), best: st.best, beat: st.beat, note: st.res[pid]?.note, card: st.best === pid ? st.card : null, bonus: st.best === pid ? st.bonus : 0, ans: st.g === "riddle" ? st.data[pid].o[st.data[pid].a] : st.g === "cipher" ? st.data[pid].w : st.g === "safe" ? String(st.data[pid].a) : st.ans });
        if (st.k === "solved") Object.assign(o, { sol: st.sol }); if (st.k === "twist") Object.assign(o, { act: st.act, ready: !!st.ready[pid] });
        if (st.k === "hunt") Object.assign(o, { h: st.h, t: st.t, d: st.d, data: st.data[pid], got: st.got, miss: st.miss?.by === pid ? st.miss.n : 0, hint: st.hint }); if (st.k === "hunted") Object.assign(o, { won: st.won, card: st.card, ans: st.ans, why: st.why });
        if (st.k === "final") Object.assign(o, { first: S.final.first, done: !!S.final.g[pid] }); if (st.k === "unmask") o.done = !!S.mole.g[pid]; if (st.k === "over") Object.assign(o, { mole: st.n >= 5 ? S.over.mole : null, n: st.n, rank: st.n >= 5 ? S.over.rank : null, solved: S.over.solved, sol: st.n >= 5 ? S.sol : null });
      }
      const story = {}; for (const [c, x] of Object.entries(S.story)) if (x.lvl) story[c] = { why: x.why, alibi: statement(c, 1), saw: x.lvl > 1 ? statement(c, 2) : "", of: x.lvl > 1 ? x.of : "", there: x.lvl > 1 ? x.there : null, secret: x.lvl > 2 ? x.secret : "" };
      return { caseId: S.caseId, names: S.names, story, said: S.said, players: pub, order: S.order, dir: S.dir, deck: S.deck, step: o, clear: handOf("clear"), ghostN: handOf("ghost").length, lock: S.fx.lock?.r, dark: !!S.fx.dark, law: S.law && { t: S.law.t, used: S.law.by.includes(pid) }, claim: S.claim && { ...S.claim }, log: S.log.slice(-14), qs: S.fx.dark ? [] : S.qs.slice(-24), pause: !!S.pause,
        me: p && { pid, name: p.name, band: p.band, color: p.color, node: p.node, hand: handOf(pid), seen: S.fx.dark ? {} : p.seen, marks: S.fx.dark ? {} : p.marks, smudged: p.smudged.length, candles: p.candles, wrong: p.wrong, ghost: p.ghost, slow: p.slow, free: p.free && p.node[0] === "r", ready: p.ready, dog: p.dog, fetched: p.fetched, errand: p.errand, mole: S.mole?.p === pid && !p.ghost ? { uses: S.mole.uses, lies: S.mole.lies, wait: S.turn - S.mole.last < S.players.length, known: S.mole.known } : null, can: handOf("ghost").some(c => !p.seen[c]), help: help(p), close: help(p) && !S.fx.dark && ["s", "w", "r"].every(k => S.deck[k].filter(c => !p.seen[c]).length === 1) } };
    }
    return { S, K, act, tick, view, minute, tier, handOf, right, haunt, hunt, reach };
  }
  const fresh = () => ({ v: 2, n: 0, on: false, players: [], used: {} });
  return { make, fresh, load, CS, CARDS, LINKS, LAND, LEN, GAMES, TIERS, COLORS };
})();
if (typeof module !== "undefined") module.exports = Engine;
