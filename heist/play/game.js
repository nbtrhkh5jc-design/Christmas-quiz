/* The midnight heist: rules and screens. */
"use strict";
{
/* the live link to everyone's phones. The version without one (claude.ai) uses the stand-in and works as it always did */
const Live = window.LiveHost || Object.freeze({ off: true, by: null, has: () => false, any: () => false, card: () => () => {}, board() {}, pad() {}, send() {}, big() {}, clear() {}, say() {}, turn() {} });
const FINALE = 18; // minutes kept back for the confessions, the vault, the treasure, the last bets and the countdown
const ROLES = { adult: "Adult", teen: "Teen", kid: "Child" };
let S = null, gen = 0;
const P = () => S.players[S.turn];
const alive = g => g === gen;

/* ---- text ---- */
const hash = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
const by = f => S.players.reduce((a, b) => f(b) > f(a) ? b : a);
const leader = () => by(p => p.sparks), last = () => { const l = leader(); return S.players.filter(p => p !== l).reduce((a, b) => b.sparks < a.sparks ? b : a); };
const at = (p, d) => S.players[(S.players.indexOf(p) + d + S.players.length) % S.players.length];
const ctx = me => ({ me: me.name, left: at(me, 1).name, right: at(me, -1).name, rand: pick(S.players.filter(p => p !== me)).name, leader: leader().name, last: last().name, names: S.players.map(p => p.name).join(", ").replace(/, ([^,]*)$/, " and $1") });
const fill = (t, c) => t.replace(/\{(\w+)\}/g, (_, k) => c[k] ?? "");

/* draw a card that hasn't been seen, on any night, until the pile runs out */
function draw(pile) {
  let used = new Set(store.get("used", []));
  let fresh = pile.filter(c => !used.has(hash(c.t || c)));
  if (!fresh.length) { pile.forEach(c => used.delete(hash(c.t || c))); const now = S.seen.at(-1); fresh = pile.filter(c => hash(c.t || c) !== now); if (!fresh.length) fresh = pile; }
  const c = pick(fresh), h = hash(c.t || c); used.add(h); S.seen.push(h); store.set("used", [...used]); return c;
}
/* the practice game has its own few cards */
const cards = (k, real) => S.practice ? PRACTICE[k] : real;
/* things people wrote on their own phones and sent over: [{ id, n, q: [{q,a,w}], d, f, g }] */
const sent = () => store.get("sent", []);
const SENT = { owndares: "d", ownforfeits: "f", gossip: "g" };
const own = k => S?.practice ? [] : [...store.get(k, "").split("\n"), ...sent().flatMap(x => x[SENT[k]] || [])].map(s => String(s).trim().replace(/\|/g, "/")).filter(Boolean);

/* ---- setup ---- */
function setup() {
  gen++; Live.clear(); S = null; store.sand = null; Snd.music(false); hush(); Fire.stop(); $("#sheet").hidden = true; $("#full").hidden = true; $("#table").hidden = true; $("#setup").hidden = false; if (!Live.off && Live.code) pids.forEach((id, i) => id && Live.reply(id, { t: "hi", name: store.get("names", [])[i], game: false }));
  const saved = store.get("game", null), names = store.get("names", null) || ["", "", "", ""], roles = store.get("roles", null) || ["adult", "teen", "adult", "kid"];
  
  $("#setup").innerHTML = `<div class="setup"><section class="poster">${countSVG()}${Live.off ? "" : `<div class="join" id="join"></div>`}<h1>The midnight heist</h1><p>Count Down has stolen midnight. Win enough sparks to light the fireworks before his clock runs out, or there's no New Year.</p></section>
  <form id="sf"><h2>Who's playing?</h2><p class="hint">${Live.off ? "Add everyone in the order you're sitting, going clockwise. Ages set how hard the questions are." : "Everyone scans the code and types their name, and they'll appear here. Put them in the order you're sitting, going clockwise."}</p>
  ${saved ? `<button type="button" class="btn gold" id="resume">Carry on with your saved game</button>` : ""}
  ${[0, 1, 2, 3].map(i => `<div class="seat ${Live.off ? "" : "live"}">${token(i)}<input type="text" id="name${i}" maxlength="14" autocomplete="off" placeholder="Player ${i + 1}" aria-label="Name of player ${i + 1}"><select id="role${i}" aria-label="Age group of player ${i + 1}">${Object.entries(ROLES).map(([k, v]) => `<option value="${k}" ${roles[i] === k ? "selected" : ""}>${v}</option>`).join("")}<option value="none" ${roles[i] === "none" ? "selected" : ""}>Not playing</option></select>${Live.off ? "" : `<button type="button" class="up" data-up="${i}" aria-label="Move player ${i + 1} up" ${i ? "" : "disabled"}>↑</button><small id="on${i}"></small>`}</div>`).join("")}
  <fieldset><legend>How long?</legend><div class="seg">${[[60, "1 hour"], [90, "90 minutes"], [120, "2 hours"], [150, "2½ hours"], ["at", "Finish at a set time"]].map(([v, t]) => `<label><input type="radio" name="len" value="${v}" ${v === 150 ? "checked" : ""}><span>${t}</span></label>`).join("")}</div><div id="atbox" hidden><label class="lab" for="at">Pretend midnight strikes at</label><input type="time" id="at" value="21:30"></div></fieldset>
  <div class="btns" style="margin-top:16px"><button type="button" class="btn plain" id="fam" style="margin:0"></button><button type="button" class="btn plain" id="vox" style="margin:0"></button><button type="button" class="btn plain" id="share" style="margin:0">Let everyone write questions, or back up</button></div>
  <label class="tick"><input type="checkbox" id="tv" ${store.get("tv", true) ? "checked" : ""}><span>We're showing the game on a TV with AirPlay. Remind us to turn it off for private moments.</span></label>
  <label class="tick"><input type="checkbox" id="own" ${store.get("own", true) ? "checked" : ""}><span>Buy squares, charge rent and battle for them with dice</span></label>
  <details><summary>Prizes</summary><label class="lab" for="prize1">The winner</label><input type="text" id="prize1" maxlength="80"><label class="lab" for="prize2">Last place</label><input type="text" id="prize2" maxlength="80"></details>
  <details><summary>Add your own dares and forfeits</summary><label class="lab" for="owndares">Dares, one per line</label><textarea id="owndares" rows="3" placeholder="Do your impression of Grandad finding his glasses"></textarea><label class="lab" for="ownforfeits">Forfeits, one per line</label><textarea id="ownforfeits" rows="3" placeholder="Do the washing-up after breakfast"></textarea><p class="hint">Saved on this device only.</p></details>
  <details><summary>Hide a real treasure</summary><p class="hint">Hide a prize somewhere in the house and type in where it is. When the family opens the vault, the Count gives the place away and everyone races to find it. Type it before you turn AirPlay on.</p><div id="trbox"></div></details>
  <p class="hint" id="serr" role="alert"></p><button class="btn" id="go">Start the game</button><button type="button" class="btn plain" id="prac">Try a 10-minute practice game</button>${keeps().length ? `<button type="button" class="btn plain" id="old">Open your last keepsake</button>` : ""}</form></div>`;
  treasureBox(); if ($("#old")) $("#old").onclick = () => keepsake(keeps().at(-1)); $("#prac").onclick = practice;
  names.forEach((n, i) => { $("#name" + i).value = n; }); if (!Live.off) lobby();
  for (const k of ["owndares", "ownforfeits"]) { $("#" + k).value = store.get(k, ""); $("#" + k).oninput = e => store.set(k, e.target.value); }
  for (const [k, d] of [["prize1", "Chooses the New Year's Day film"], ["prize2", "Makes the hot chocolates"]]) { $("#" + k).value = store.get(k, d); $("#" + k).oninput = e => store.set(k, e.target.value); }
  $("#own").onchange = e => store.set("own", e.target.checked);
  $("#tv").onchange = e => store.set("tv", e.target.checked);
  const famLabel = () => { const n = family().length + gossip().length; $("#fam").textContent = n ? `Family questions and gossip (${n} added)` : "Add family questions and gossip"; }; famLabel(); $("#fam").onclick = async () => { await familyEditor(); famLabel(); };
  $("#share").onclick = async () => { if (await shareCard()) return setup(); famLabel(); };
  const voxLabel = () => { $("#vox").textContent = store.get("voice", true) ? "Change the Count's voice" : "The Count's voice (off)"; }; voxLabel(); $("#vox").onclick = async () => { await voicePicker(); voxLabel(); };
  document.querySelectorAll('[name="len"]').forEach(x => x.onchange = () => { $("#atbox").hidden = x.value !== "at"; });
  if (saved) $("#resume").onclick = () => { Snd.on(); unlockVoice(); S = upgrade(saved); claimSeats(); begin(true); };
  $("#sf").onsubmit = e => {
    e.preventDefault(); Snd.on(); unlockVoice();
    const nm = [0, 1, 2, 3].map(i => $("#name" + i).value.trim()), rl = [0, 1, 2, 3].map(i => $("#role" + i).value);
    store.set("names", nm); store.set("roles", rl);
    const players = seats(nm, rl);
    if (players.length < 2) { $("#serr").textContent = "You need at least two players."; return; }
    const v = new FormData(e.target).get("len"); let mins = +v, endAt = 0;
    if (v === "at") { const [h, m] = $("#at").value.split(":").map(Number), d = new Date(); d.setHours(h, m, 0, 0); if (d < Date.now()) d.setDate(d.getDate() + 1); mins = (d - Date.now()) / 6e4; endAt = +d; if (!(mins >= 45 && mins <= 300)) { $("#serr").textContent = "Pick a finish time between 45 minutes and 5 hours from now."; return; } }
    S = upgrade({ own: store.get("own", true), players, turn: 0, turns: 0, el: 0, len: mins - FINALE, endAt, next: 14, queue: makeQueue(players.length), rule: "", half: false, late: false, seen: [], capsule: [] });
    begin(false);
  };
}
const seats = (nm, rl) => [0, 1, 2, 3].filter(i => rl[i] !== "none").map(i => ({ name: nm[i] || "Player " + (i + 1), role: rl[i], tok: i, pos: 0, pid: Live.off ? "" : pids[i], sparks: 3, passes: 2, shield: false, boost: false, tag: "", st: { q: 0, dare: 0, forfeit: 0, pass: 0, duel: 0, late: 0 } }));
/* ---- phones joining ---- */
let pids = store.get("pids", ["", "", "", ""]);
const same = (a, b) => !!letters(a) && letters(a) === letters(b);
function lobby() {
  if (!Live.code) Live.start(store.get("code", "") || (() => { const c = Array.from({ length: 4 }, () => pick([..."ABCDEFGHJKMNPQRSTUVWXYZ"])).join(""); store.set("code", c); return c; })(), {
    find: id => S?.players.find(p => p.pid === id), players: () => S?.players || [], extra: p => ({ loot: p.loot.map(icon).join("") + (squaresOf(p) ? ` 🚩${squaresOf(p)}` : ""), mine: idle && P() === p && $("#sheet").hidden, who: P().name, sparks: p.sparks }), join: joined, msg: phoneSays, lost: () => S ? render() : seatMarks(), status: t => { const b = $("#jstat"); if (b) b.textContent = t; }
  });
  let qr = ""; try { const q = qrcode(0, "M"); q.addData(Live.url); q.make(); qr = q.createSvgTag({ cellSize: 4, margin: 3, scalable: true }); } catch (e) { console.error(e); }
  $("#join").innerHTML = `<div class="qr" role="img" aria-label="QR code to join on a phone">${qr}</div><div><p>Scan to join on your phone</p><b>${Live.code}</b><p id="jstat" role="status"></p></div>`;
  const swap = (a, b) => { for (const k of ["name", "role"]) { const x = $("#" + k + a), y = $("#" + k + b); [x.value, y.value] = [y.value, x.value]; } [pids[a], pids[b]] = [pids[b], pids[a]]; keepSeats(); };
  document.querySelectorAll("[data-up]").forEach(b => b.onclick = () => swap(+b.dataset.up, b.dataset.up - 1)); [0, 1, 2, 3].forEach(i => { $("#name" + i).onchange = keepSeats; $("#role" + i).onchange = keepSeats; }); seatMarks();
}
const seatName = i => $("#name" + i).value.trim();
function seatMarks() { if (!$("#on0")) return; for (let i = 0; i < 4; i++) $("#on" + i).textContent = pids[i] && Live.online(pids[i]) ? "On their phone" : pids[i] ? "Phone not connected" : ""; }
function keepSeats() { store.set("names", [0, 1, 2, 3].map(seatName)); store.set("roles", [0, 1, 2, 3].map(i => $("#role" + i).value)); store.set("pids", pids); seatMarks(); }
/* phones that joined on the start screen belong to the players with the same names in a saved game */
function claimSeats() { S.players.forEach(p => { const i = [0, 1, 2, 3].find(k => same(seatName(k), p.name) && pids[k]); if (i !== undefined) p.pid = pids[i]; }); }
/* a phone that joins once a game is going (the practice, say) keeps its seat on the start screen for the next one */
function keepSeat(p, id) { const nm = store.get("names", null) || []; let i = [0, 1, 2, 3].find(k => same(nm[k], p.name)); if (i === undefined && !nm[p.tok]) i = p.tok; if (i === undefined) return; pids = pids.map(x => x === id ? "" : x); pids[i] = id; store.set("pids", pids); }
function joined(id, m) {
  const name = String(m.name || "").trim().slice(0, 14), role = ROLES[m.role] ? m.role : "";
  if (S && !$("#table").hidden) {
    let p = S.players.find(x => x.pid === id); const free = S.players.filter(x => !Live.has(x));
    if (!p) p = m.seat && free.find(x => x.name === m.seat) || free.find(x => same(x.name, name)); if (!p) return Live.reply(id, { t: "pick", names: free.map(x => x.name) });
    p.pid = id; S.players.forEach(x => { if (x !== p && x.pid === id) x.pid = ""; }); save(); keepSeat(p, id); Live.reply(id, { t: "hi", name: p.name, game: true }); sendSecrets(p); Live.sync(p); if (kept && m.pic !== kept.id) sendKeepsake(p); render(); return;
  }
  if (!$("#name0")) return; let i = pids.indexOf(id); const known = i >= 0; if (m.t === "back") return seatMarks();
  const free = [0, 1, 2, 3].filter(k => !(pids[k] && Live.online(pids[k]) && pids[k] !== id));
  if (i < 0) i = m.seat ? free.find(k => seatName(k) === m.seat) ?? -1 : free.find(k => same(seatName(k), name)) ?? free.find(k => !seatName(k)) ?? -1;
  if (i < 0) return Live.reply(id, { t: "pick", names: free.map(seatName) });
  pids = pids.map(x => x === id ? "" : x); pids[i] = id; if (known && !m.fresh) { /* the iPad may have tidied up the name since */ } else if (name && !m.seat) $("#name" + i).value = name; if (role && (!known || m.fresh)) $("#role" + i).value = role; keepSeats(); if (m.wrote?.id && m.wrote.n) { bringIn(m.wrote); $("#fam").textContent = `Family questions and gossip (${family().length + gossip().length} added)`; } if (!known) Snd.play("bing"); Live.reply(id, { t: "hi", name: seatName(i), game: false });
}
function sendSecrets(p) { if (p.q?.own) Live.send(p, { t: "secrets", d: playerLink(p).split("#")[1], el: S.el, half: S.missions === 2 }); }
/* clues cracked on a phone open the lock here by themselves */
/* photos taken on the phones. They stay on this device: the newest are kept in case the page is reloaded */
let shots = [], kept = null;
function gotPhoto(p, m) {
  const d = String(m.d || ""), id = String(m.id || "").slice(0, 20); if (!id || d.length > 4e5 || !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(d)) return; Live.send(p, { t: "got", id }); if (shots.some(x => x.id === id)) return;
  shots.push({ id, n: p.name, d }); if (shots.length > 40) shots.shift(); Snd.play("bing");
  if ($("#gal")) $("#gal").refresh(); else { let room = 13e5; const keep = shots.slice().reverse().filter(x => (room -= x.d.length) > 0).reverse(); store.set("photos", keep); }
  if (document.querySelector(".arena")) return; $("#snap")?.remove(); const f = document.createElement("figure"), i = new Image(), c = document.createElement("figcaption"); f.id = "snap"; i.src = d; i.alt = ""; c.textContent = `Photo by ${p.name}`; f.append(i, c); document.body.append(f); setTimeout(() => f.remove(), 2800);
}
/* a few from each person, newest first, until someone chooses for themselves */
function bestShots(n) { const by = new Map(); shots.slice().reverse().forEach(x => by.set(x.n, [...(by.get(x.n) || []), x])); const out = []; for (let i = 0; out.length < n && i < shots.length; i++) for (const l of by.values()) if (l[i] && out.length < n) out.push(l[i]); return shots.filter(x => out.includes(x)); }
const saveKeep = r => store.set("keepsakes", [...keeps().filter(k => k.at !== r.at).map(k => ({ ...k, photos: undefined })), r].slice(-10)); // only the newest keeps its photos, so the device doesn't fill up
function gallery(rec) {
  const g = $("#gal"); let mine = null;
  g.refresh = () => { const on = mine || bestShots(6); rec.photos = on.map(x => x.d); saveKeep(rec); g.hidden = !shots.length; g.innerHTML = `<h3>Photos for the keepsake</h3><p>Tap to choose up to six.</p><div class="thumbs">${shots.map((x, i) => `<button data-s="${i}" aria-pressed="${on.includes(x)}" aria-label="Photo ${i + 1}, by ${esc(x.n)}"><img src="${x.d}" alt=""></button>`).join("")}</div>`;
    g.querySelectorAll("[data-s]").forEach(b => b.onclick = () => { const x = shots[b.dataset.s]; mine = on.includes(x) ? on.filter(y => y !== x) : on.length < 6 ? [...on, x] : on; mine = shots.filter(y => mine.includes(y)); g.refresh(); }); };
  g.refresh();
}
function sendKeepsake(p) { if (kept) Live.send(p, { t: "keep", id: kept.id, d: kept.d }); }
function phoneSays(p, m) {
  if (m.t === "photo") return gotPhoto(p, m);
  if (m.t === "ink") return ink?.p === p && ink.go(m);
  if (m.t === "codes" && p.q?.own && Array.isArray(m.c)) while (p.q.step < 5) { const c = String(m.c[p.q.step] || ""), h = [0, 1, 2, 3].find(k => proof(p.q.seed, p.q.step, k) === c); if (h === undefined) break; crack(p, h); float(p.q.step > 4 ? `${p.name} opened a lock!` : `${p.name} cracked clue ${p.q.step}`); Snd.play("bing"); }
}
function crack(p, h) { p.isNew = false; p.sparks = Math.max(0, p.sparks - HINT_COST[h]); step(p, h === 3 ? 0 : p.q.step === 4 ? 5 : 2); render(); save(); }
/* once it's typed in, the hiding place is never shown again until the vault opens */
function treasureBox() {
  const b = $("#trbox"), set = store.get("treasure", "");
  b.innerHTML = set ? `<p class="speech">The hiding place is saved, and nobody can see it.</p><button type="button" class="btn plain" id="trnew">Choose a new hiding place</button>` : `<label class="lab" for="treasure">Where is it?</label><input type="text" id="treasure" maxlength="120" autocomplete="off" placeholder="In the airing cupboard, behind the towels"><button type="button" class="btn gold" id="trok">Save and hide it</button>`;
  if (set) $("#trnew").onclick = () => { store.del("treasure"); treasureBox(); $("#treasure").focus(); };
  else { $("#treasure").oninput = e => store.set("treasure", e.target.value.trim()); $("#treasure").onchange = () => treasureBox(); $("#treasure").onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); treasureBox(); } }; $("#trok").onclick = () => treasureBox(); }
}
/* fill in anything a game saved by an older version doesn't have */
function upgrade(g) {
  if (g.endAt && g.endAt < Date.now()) g.endAt = 0;
  g.own ??= false; g.land ??= {}; g.goal ??= Math.ceil((g.len * .5 * g.players.length + 28) / 10) * 10; g.famSeen ??= []; g.gosSeen ??= []; g.missions ??= 0;
  g.players.forEach(p => { p.loot ??= []; p.grudges ??= []; p.q ??= null; p.m ??= ""; p.isNew ??= false; p.st.mission ??= 0; p.st.lock ??= 0; }); if (!g.loot) { g.loot = {}; g.pool = shuffle([...TRINKETS.keys(), ...TRINKETS.keys()]); scatter(g); } return g;
}
/* ---- trinkets: the Count's belongings, dropped round the board. Two of each, so later on the only way to get more is to steal ---- */
const TRINKETS = [["⏰", "an alarm clock"], ["🔔", "a silver bell"], ["🗝️", "an old key"], ["⚙️", "a golden cog"], ["🔮", "a crystal ball"], ["💎", "a diamond"]];
const icon = k => TRINKETS[k][0], thing = k => TRINKETS[k][1].replace(/^an? /, "");
function scatter(g) {
  while (g.pool.length && Object.keys(g.loot).length < 4) {
    const near = i => Object.keys(g.loot).some(j => { const d = Math.abs(i - j); return Math.min(d, 24 - d) < 3; }), free = SQUARES.map((_, i) => i).filter(i => i && g.loot[i] === undefined && !g.players.some(p => p.pos === i)), far = free.filter(i => !near(i));
    g.loot[pick(far.length ? far : free)] = g.pool.pop();
  }
}
/* ---- squares: buy them, charge rent, and roll dice to take them from each other ---- */
const PRICE = 2, TOPGUARD = 3, QUARTER = ["XII to III", "III to VI", "VI to IX", "IX to XII"];
const mineAt = i => S.land[i] && S.players[S.land[i].o], squaresOf = p => Object.values(S.land).filter(L => S.players[L.o] === p).length;
/* a player rules a quarter of the clock with three squares in it, if nobody else has as many */
const ruler = q => { const n = S.players.map((_, k) => Object.entries(S.land).filter(([i, L]) => i / 6 >> 0 === q && L.o === k).length), m = Math.max(...n); return m > 2 && n.filter(x => x === m).length === 1 ? S.players[n.indexOf(m)] : null; };
const rules = p => [0, 1, 2, 3].filter(q => ruler(q) === p), rentAt = i => S.land[i].n + (ruler(i / 6 >> 0) === mineAt(i) ? 2 : 0);
const squareName = i => `${TYPES[SQUARES[i]].name} square`, guards = n => n === 1 ? "1 guard" : n + " guards", dice2 = a => `<div class="roll">${a.map(die).join("")}</div>`, rolls = n => Array.from({ length: n }, () => 1 + rnd(6)).sort((a, b) => b - a);
function drawLand() {
  const s = Math.PI / 12, arc = (i, r) => { const [a, b] = pol(i * s - s / 2 + .02, r), [c, d] = pol(i * s + s / 2 - .02, r); return `M${f1(a)} ${f1(b)}A${r} ${r} 0 01${f1(c)} ${f1(d)}`; };
  $("#land").innerHTML = Object.entries(S.land).map(([i, L]) => `<path d="${arc(+i, 481)}" fill="none" stroke="#042429" stroke-width="28"/><path d="${arc(+i, 481)}" fill="none" stroke="${COLORS[S.players[L.o].tok]}" stroke-width="20"/>` + Array.from({ length: L.n }, (_, k) => { const [x, y] = pol(i * s + (k - (L.n - 1) / 2) * .05, 481); return `<circle cx="${f1(x)}" cy="${f1(y)}" r="8" fill="#fff" stroke="#08282c" stroke-width="3"/>`; }).join("")).join("");
}
/* landing on a square somebody owns */
async function toll(p) {
  const i = p.pos, L = S.land[i], me = S.players.indexOf(p); if (!S.own || !L) return;
  if (L.o === me) { if (L.n < TOPGUARD) { L.n++; Snd.play("bing"); float(`${p.name} adds a guard`); render(); await sleep(700); } return; }
  const o = mineAt(i), rent = rentAt(i), g = gen, v = await ask({ type: "duel", title: `${o.name}'s square`, to: [p], html: big(`${p.name}, pay ${o.name} ${s_(rent)} rent, or fight for the square?`) + `<p>You'd roll 2 dice. ${esc(o.name)} has ${guards(L.n)}, so rolls ${L.n}. The highest dice wins, and a tie goes to ${esc(o.name)}. Lose and you still pay the rent.</p>`, btns: [{ t: `Pay ${s_(rent)}`, v: 0, c: "plain" }, { t: "Fight for it!", v: 1, c: "gold" }] }); if (!alive(g)) return;
  if (v) {
    const a = rolls(2), d = rolls(L.n); Snd.play("dice"); await ask({ type: "duel", title: `${p.name} rolls a ${a[0]}`, to: [o], html: dice2(a) + big(`${o.name}, roll a ${a[0]}${a[0] < 6 ? " or higher" : ""} to hold them off.`), btns: [{ t: "Roll to defend", c: "gold" }] }); if (!alive(g)) return;
    const won = a[0] > d[0]; Snd.play("dice"); if (won) { L.o = me; L.n = 1; p.st.war = (p.st.war || 0) + 1; }
    await ask({ type: "duel", title: won ? "The square falls!" : "The guards hold!", html: `<div class="versus"><span>${esc(p.name)}${dice2(a)}</span><span>${esc(o.name)}${dice2(d)}</span></div>` + big(won ? `${p.name} takes the ${squareName(i)} from ${o.name}.` : `${o.name} keeps the square, and ${p.name} pays the rent.`), btns: [{ t: "Carry on", c: "gold" }] }); if (!alive(g)) return; if (won) { Snd.play("good"); render(); return; }
  }
  const n = Math.min(rent, p.sparks); p.sparks -= n; o.sparks += n; float(n ? `${p.name} pays ${o.name} ${s_(n)}` : `${p.name} has nothing to pay with`, true); Snd.play("bad"); render(); await sleep(700);
}
async function claim(p, i) {
  if (!S.own || !i || p.pos !== i || S.land[i] || p.sparks < PRICE) return; const g = gen, told = S.ownTold; S.ownTold = true;
  const v = await ask({ type: "luck", title: "Nobody owns this square", to: [p], html: big(`${p.name}, buy the ${squareName(i)} for ${s_(PRICE)}?`) + (told ? "" : "<p>Anyone who lands here pays you rent or has to fight you for it. Land here again to add a guard. Own three squares in the same quarter of the clock and the rent goes up. Every square is worth 2 sparks at the end.</p>"), btns: [{ t: "Buy it", v: 1, c: "gold" }, { t: "No thanks", v: 0, c: "plain" }] }); if (!alive(g) || !v) return;
  const had = rules(p).length; p.sparks -= Math.min(PRICE, p.sparks); S.land[i] = { o: S.players.indexOf(p), n: 1 }; Snd.play("good"); float(rules(p).length > had ? `${p.name} rules ${QUARTER[i / 6 >> 0]}!` : `${p.name} buys the ${squareName(i)}`); render();
}
/* resolves true when they're out in time to take their turn */
async function tower(p) {
  const g = gen, v = await ask({ type: "forfeit", title: "Locked in the clock tower", to: [p], html: big(`${p.name}, how are you getting out?`) + "<p>Get the question wrong and you miss this turn, then the Count gets bored and lets you go.</p>", btns: [{ t: "Answer a question", v: 1, c: "gold" }, { t: `Bribe the guard: ${s_(2)}`, v: 0, c: "plain", off: p.sparks < 2 }] }); if (!alive(g)) return false; p.jail = false;
  if (!v) { lose(p, 2); return true; } const ok = await askQ(p, "Answer to escape"); if (!alive(g)) return false; float(ok ? `${p.name} is free!` : `${p.name} misses a turn`, !ok); render(); return ok;
}
async function auction(k) {
  const free = SQUARES.map((_, i) => i).filter(i => i && !S.land[i]), lots = [S.pool.length && "loot", S.own && free.length && "square"].filter(Boolean), lot = lots.length ? pick(lots) : "shield", n = lot === "loot" ? S.pool.pop() : pick(free.length ? free : [0]), what = lot === "loot" ? TRINKETS[n][1] : lot === "square" ? `the ${squareName(n)} near ${["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"][Math.round(n / 2) % 12]}` : "a shield", g = gen;
  await ask({ ...k, html: (lot === "loot" ? `<p class="emo">${icon(n)}</p>` : "") + big(`For sale: ${what}.`) + "<p>Everyone makes one secret bid. The highest wins and pays up. Everybody else keeps their sparks.</p>", btns: [{ t: "Start the bidding", c: "gold" }] }); if (!alive(g)) return;
  const R = await inSecret(S.players, p => ({ type: "luck", title: "Your secret bid", html: big(`How much for ${what}?`) + `<p>You have ${s_(p.sparks)}.</p>`, btns: [0, 1, 2, 3, 4, 6, 8, 10].filter(b => b <= p.sparks).map(b => ({ t: b ? s_(b) : "No bid", v: b, c: b ? "gold" : "plain" })) }), "Going once...", "Bid in secret on your phones."); if (!alive(g)) return;
  const bids = S.players.map(p => [p, R.get(p) || 0]), top = Math.max(...bids.map(b => b[1])), tied = bids.filter(b => b[1] === top).map(b => b[0]), w = top ? pick(tied) : null;
  await ask({ type: "luck", title: w ? `Sold to ${w.name}!` : "Nobody wants it", html: `<div class="res">${bids.map(([p, b]) => `<div class="${p === w ? "win" : ""}"><span>${esc(p.name)}</span><span>${b ? s_(b) : "No bid"}</span></div>`).join("")}</div>` + (tied.length > 1 && w ? "<p>It was a tie, so the Count tossed a coin.</p>" : ""), btns: [{ t: "Carry on", c: "gold" }] }); if (!alive(g)) return;
  if (!w) { if (lot === "loot") { S.pool.push(n); scatter(S); } return render(); }
  w.sparks = Math.max(0, w.sparks - top); if (lot === "loot") w.loot.push(n); else if (lot === "square") S.land[n] = { o: S.players.indexOf(w), n: 1 }; else w.shield = true; Snd.play("good"); render();
}
/* the Count tries to take a square from whoever owns the most */
async function invasion(k) {
  const most = by(squaresOf), g = gen, its = Object.keys(S.land).filter(i => mineAt(i) === most), i = pick(its), L = S.land[i], a = rolls(2), d = rolls(L.n + 1);
  await ask({ ...k, to: [most], html: big(`He's after ${most.name}'s ${squareName(i)}. He rolls a ${a[0]}.`) + dice2(a) + `<p>${esc(most.name)}, you have ${guards(L.n)} and you're fighting too, so you roll ${L.n + 1} dice. Match him or beat him to win 3 sparks.</p>`, btns: [{ t: "Defend it!", c: "gold" }] }); if (!alive(g)) return; Snd.play("dice");
  const held = d[0] >= a[0]; if (!held) delete S.land[i]; await ask({ type: "count", title: held ? "He runs away!" : "The square is lost", html: dice2(d) + big(held ? `${most.name} sends the Count packing.` : "The Count moves in, breaks a chair and leaves. Anyone can buy the square now."), btns: [{ t: "Carry on", c: "gold" }] }); if (!alive(g)) return; if (held) gain(most, 3); render();
}
const lootChips = L => `<div class="chips">${L.map((x, i) => `<button class="chip" data-l="${i}"><span class="ico">${icon(x.k)}</span>${esc(x.t)}</button>`).join("")}</div>`;
const lootOf = o => [...new Set(o.loot)].map(k => ({ o, k, t: `${o.name}'s ${thing(k)}` }));
const chooseLoot = (L, end, sh) => sh.querySelectorAll("[data-l]").forEach(b => b.onclick = () => end(L[b.dataset.l]));
function moveLoot(from, to, k) { from.loot.splice(from.loot.indexOf(k), 1); to.loot.push(k); to.st.steal = (to.st.steal || 0) + 1; render(); }
async function pickUp(p) {
  const k = S.loot[p.pos]; if (k === undefined) return; delete S.loot[p.pos]; p.loot.push(k); scatter(S); Snd.play("good"); float(`${p.name} finds ${TRINKETS[k][1]}!`); render();
  if (S.lootTold) return sleep(900); S.lootTold = true;
  await ask({ type: "luck", title: `${p.name} found something`, to: [p], html: `<p class="emo">${icon(k)}</p>` + big(`It's ${TRINKETS[k][1]} the Count dropped on his way out.`) + "<p>Each trinket is worth 2 sparks at the end, and all six different ones are worth 10 more. Hold on tight: anyone who lands on your square can try to steal one.</p>", btns: [{ t: "Finders keepers", c: "gold" }] });
}
/* landing on someone: choose a trinket, they hide it in one hand, and you guess which */
async function pinch(p, anyone) {
  const L = S.players.filter(o => o !== p && (anyone || o.pos === p.pos)).flatMap(lootOf), g = gen; if (!L.length) return;
  const x = await ask({ type: "duel", title: `${p.name}, steal something?`, to: [p], html: big("Nobody's looking. Which one do you want?") + lootChips(L), btns: [{ t: "Leave them alone", v: null, c: "plain" }], mount: (sh, end) => chooseLoot(L, end, sh) }); if (!x || !alive(g)) return;
  if (x.o.shield) { x.o.shield = false; Snd.play("bing"); float(`${x.o.name}'s shield blocks it!`); render(); return; }
  const hands = [{ t: "Left hand", v: 0, c: "gold" }, { t: "Right hand", v: 1 }], R = await onPhones([x.o], () => ({ type: "duel", title: `${p.name} is after your ${thing(x.k)}!`, html: big("Quick, hide it! Which hand?"), btns: hands }), "Hide it!", `${x.o.name}, hide it in one hand on your phone.`); if (!alive(g)) return;
  const hid = R.has(x.o) ? R.get(x.o) : rnd(2), got = hid === await ask({ type: "duel", title: "Which hand?", to: [p], html: `<p class="emo">✊ ${icon(x.k)} ✊</p>` + big(`${p.name}, where's ${x.o.name} hiding the ${thing(x.k)}? You get one guess.`), btns: hands }); if (!alive(g)) return;
  Snd.play(got ? "good" : "bad"); if (got) moveLoot(x.o, p, x.k);
  await ask({ type: "duel", title: got ? "Got it!" : "Empty!", html: `<p class="emo">${got ? icon(x.k) : "🖐️"}</p>` + big(got ? `${p.name} makes off with ${x.o.name}'s ${thing(x.k)}.` : `Wrong hand. ${x.o.name} keeps the ${thing(x.k)}.`), btns: [{ t: "Carry on", c: "gold" }] });
}
/* whoever wins a duel takes a trinket from the loser as well */
async function spoils(w, l) {
  const L = lootOf(l); if (!L.length) return; const g = gen, x = L.length > 1 ? await ask({ type: "duel", title: `${w.name}, take your prize`, to: [w], html: big(`You beat ${l.name}, so one of these is yours.`) + lootChips(L), mount: (sh, end) => chooseLoot(L, end, sh) }) : L[0]; if (!alive(g)) return;
  moveLoot(l, w, x.k); float(`${w.name} takes ${l.name}'s ${thing(x.k)}!`);
}
async function countLoot() {
  if (!S.players.some(p => p.loot.length || squaresOf(p))) return; const full = p => new Set(p.loot).size === TRINKETS.length, worth = p => p.loot.length * 2 + (full(p) ? 10 : 0) + squaresOf(p) * 2 + rules(p).length * 5;
  await ask({ type: "luck", title: "Counting up", say: "My bell! My cog! My lovely squares! You've had them all night? You're worse than I am. I'm almost proud.", html: `<div class="res">${S.players.map(p => `<div><span>${esc(p.name)} ${p.loot.map(icon).join(" ")}${full(p) ? "<small>All six trinkets: 10 extra</small>" : ""}${squaresOf(p) ? `<small>${squaresOf(p) === 1 ? "1 square" : squaresOf(p) + " squares"}${rules(p).length ? `, and rules ${rules(p).map(q => QUARTER[q]).join(" and ")}: ${rules(p).length * 5} extra` : ""}</small>` : ""}</span><span>${s_(worth(p))}</span></div>`).join("")}</div>`, btns: [{ t: "Cash them in", c: "gold" }] });
  S.players.forEach((p, i) => { p.boost = false; if (worth(p)) gain(p, worth(p), i); }); S.fin.loot = 1; save();
}
/* ---- family questions and gossip: typed in by the family, kept on this device ---- */
const typed = () => store.get("family", []), family = () => [...typed(), ...sent().flatMap(x => (x.q || []).map(q => ({ ...q, not: x.n, by: x.n })))], gossip = () => own("gossip");
const IDEAS = ["Who once fell in the pool on holiday?", "What was the name of our first pet?", "Where did Mum and Dad meet?", "Who takes the longest in the bathroom?", "What was the best thing we did in 2026?", "What did someone say this year that still makes us laugh?", "Which dinner does nobody like?", "Who broke the thing we don't talk about?"];
function familyEditor() {
  return ask({ type: "all", title: "Questions about your family", html: `<p>These turn up in the game among the other questions. Add as many as you like. If you leave out the wrong answers, the player answers out loud.</p>
  <div class="chips ideas">${IDEAS.map(t => `<button class="chip" data-idea="${esc(t)}">${esc(t)}</button>`).join("")}</div>
  <div class="fam"><label class="lab" for="fq">Question</label><input type="text" id="fq" maxlength="140" autocomplete="off"><label class="lab" for="fa">Right answer</label><input type="text" id="fa" maxlength="60" autocomplete="off">
  <span class="lab">Wrong answers, if you want them</span><div class="three"><input type="text" id="fw0" maxlength="60" autocomplete="off" aria-label="Wrong answer 1"><input type="text" id="fw1" maxlength="60" autocomplete="off" aria-label="Wrong answer 2"><input type="text" id="fw2" maxlength="60" autocomplete="off" aria-label="Wrong answer 3"></div>
  <label class="lab" for="fn">Don't ask this player (type their name, or leave it blank)</label><input type="text" id="fn" maxlength="14" autocomplete="off"><p id="ferr" role="alert"></p><button class="btn gold" id="fadd">Add this question</button></div><div class="res" id="flist"></div>
  <label class="lab" for="gossip">Gossip for the Count, one thing per line</label><textarea id="gossip" rows="4" placeholder="Dad says he isn't asleep, he's resting his eyes."></textarea><p>He'll drop these into the game when you least expect it.</p>`, btns: [{ t: "Done", c: "gold" }],
    mount(sh, end) {
      const f = id => sh.querySelector("#" + id);
      const list = () => { f("flist").innerHTML = sent().map((x, i) => `<div><span>From ${esc(x.n)}: ${esc(sentCount(x))}, kept hidden</span><button class="btn plain" data-sent="${i}" aria-label="Remove everything from ${esc(x.n)}">Remove</button></div>`).join("") + typed().map((x, i) => `<div><span>${esc(x.q)} <b>${esc(x.a)}</b></span><button class="btn plain" data-del="${i}" aria-label="Remove: ${esc(x.q)}">Remove</button></div>`).join(""); sh.querySelectorAll("[data-sent]").forEach(b => b.onclick = () => { const a = sent(); a.splice(+b.dataset.sent, 1); store.set("sent", a); list(); }); sh.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { const a = typed(); a.splice(+b.dataset.del, 1); store.set("family", a); list(); }); };
      const add = () => { const q = f("fq").value.trim(), a = f("fa").value.trim(), w = [0, 1, 2].map(i => f("fw" + i).value.trim()).filter(x => x && x !== a); if (!q && !a) return true; if (!q || !a) { f("ferr").textContent = "It needs a question and a right answer."; return false; } store.set("family", [...typed(), { q, a, w: [...new Set(w)], not: f("fn").value.trim() }]); ["fq", "fa", "fw0", "fw1", "fw2", "fn"].forEach(k => { f(k).value = ""; }); f("ferr").textContent = ""; list(); return true; };
      sh.querySelectorAll("[data-idea]").forEach(b => b.onclick = () => { f("fq").value = b.dataset.idea; f("fa").focus(); });
      f("gossip").value = store.get("gossip", ""); f("gossip").oninput = e => store.set("gossip", e.target.value); f("fadd").onclick = add; sh.querySelector("[data-b]").onclick = () => { if (add()) end(); }; list();
    } });
}
const sentCount = x => { const many = (n, a) => n ? [`${n} ${a}${n === 1 ? "" : "s"}`] : [], l = [...many(x.q?.length, "question"), ...many(x.d?.length, "dare"), ...many(x.f?.length, "forfeit"), ...(x.g?.length ? [x.g.length === 1 ? "1 bit of gossip" : x.g.length + " bits of gossip"] : [])]; return l.join(", ") || "nothing yet"; };
const BACKUP = ["names", "roles", "family", "sent", "gossip", "owndares", "ownforfeits", "prize1", "prize2", "treasure", "voicepick", "used", "keepsakes"];
const backupCode = () => makeCode("B", Object.fromEntries(BACKUP.map(k => [k, k === "keepsakes" ? keeps().map(r => ({ ...r, photos: undefined })) : store.get(k, null)]).filter(([, v]) => v != null)));
async function copy(text, box) { try { await navigator.clipboard.writeText(text); return true; } catch {} try { box.focus(); box.select(); box.setSelectionRange(0, text.length); return document.execCommand("copy"); } catch { return false; } }
/* what someone wrote on their own phone, tidied up and kept hidden */
function bringIn(o) {
  const L = v => (Array.isArray(v) ? v : []).map(t => String(t).slice(0, 200)).filter(Boolean), x = { id: String(o.id), n: String(o.n || "Someone").slice(0, 14), q: (Array.isArray(o.q) ? o.q : []).filter(q => q && q.q && q.a).map(q => ({ q: String(q.q).slice(0, 160), a: String(q.a).slice(0, 80), w: L(q.w).filter(w => w !== q.a) })), d: L(o.d), f: L(o.f), g: L(o.g) };
  store.set("sent", [...sent().filter(y => y.id !== x.id), x]); return x;
}
/* questions from other people's phones, and a backup. Resolves true when a backup was restored */
function shareCard() {
  const link = PLAYER_PAGE + "write/"; let qr = ""; try { const q = qrcode(0, "L"); q.addData(link); q.make(); qr = q.createSvgTag({ cellSize: 4, margin: 4, scalable: true }); } catch (e) { console.error(e); }
  return ask({ type: "all", title: "Share and back up", html: `<h3>Let everyone write their own</h3><div class="scan small"><div class="qr" role="img" aria-label="QR code for the writing page">${qr}</div><div><p>Everyone scans this, or opens the link, and writes questions, dares and gossip on their own phone. The page gives them a code to send you. You won't see their answers.</p><button class="btn plain" id="lcopy">Copy the link</button></div></div>
  <label class="lab" for="pin">Paste a code here, from someone's message or your backup</label><textarea id="pin" rows="2" autocomplete="off" autocorrect="off" spellcheck="false"></textarea><button class="btn gold" id="pgo">Bring it in</button><p id="pmsg" role="status"></p>
  <h3>Keep a backup</h3><p>This saves your questions, dares, prizes and treasure as one long code. Copy it, then paste it into Notes. If this iPad ever forgets them, paste the code above.</p><button class="btn plain" id="bcopy">Copy my backup</button><textarea id="bout" rows="2" readonly hidden aria-label="Your backup code"></textarea>`, btns: [{ t: "Done", c: "gold" }],
    mount(sh, end) {
      const f = id => sh.querySelector("#" + id), say = t => { f("pmsg").textContent = t; };
      f("lcopy").onclick = async () => { const b = f("bout"); b.value = link; b.hidden = false; const ok = await copy(link, b); b.hidden = ok; f("lcopy").textContent = ok ? "Copied" : "Press and hold the link below to copy it"; };
      f("bcopy").onclick = async () => { const b = f("bout"), c = backupCode(); b.value = c; b.hidden = false; f("bcopy").textContent = await copy(c, b) ? "Copied. Now paste it into Notes" : "Press and hold the code below to copy it"; };
      let sure = false;
      f("pgo").onclick = () => {
        const got = readCodes(f("pin").value); if (!got.length) return say("That doesn't look like a whole code. Copy the full message and try again.");
        const back = got.find(x => x.kind === "B"), notes = [];
        if (back) { if (!sure && (family().length || own("gossip").length || own("owndares").length || own("ownforfeits").length)) { sure = true; f("pgo").textContent = "Yes, replace them"; return say("This will replace the questions, dares and prizes already on this iPad. Tap again if that's what you want."); } for (const k of BACKUP) if (k in back.o) store.set(k, back.o[k]); return end(true); }
        for (const { o } of got) { const x = bringIn(o); notes.push(`${sentCount(x)} from ${x.n}`); }
        f("pin").value = ""; Snd.play("good"); say(`Brought in ${notes.join(" and ")}.`);
      };
    } });
}
/* pick how the Count sounds, from the voices this device really has */
function voicePicker() {
  return ask({ type: "count", title: "The Count's voice", to: [], html: `<p id="vmsg" role="status"></p><div class="res vox" id="vlist"></div><details id="vmore" hidden><summary>Every English voice on this device</summary><div class="res vox" id="vall"></div></details>`, btns: [{ t: "Done", c: "gold" }, { t: store.get("voice", true) ? "Stop him talking" : "Let him talk", v: "off", c: "plain" }],
    mount(sh) {
      const f = id => sh.querySelector("#" + id), row = (id, t, d) => { const on = sound().id === id || store.get("voicepick", "classic") === id; return `<div class="${on ? "win" : ""}"><span>${esc(t)}${d ? `<small>${esc(d)}</small>` : ""}</span><span class="pair"><button class="btn plain" data-hear="${esc(id)}" aria-label="Hear ${esc(t)}">Hear it</button><button class="btn" data-use="${esc(id)}" aria-label="Use ${esc(t)}" ${on ? "disabled" : ""}>${on ? "Chosen" : "Choose"}</button></span></div>`; };
      const hear = id => { Snd.on(); f("vmsg").textContent = Snd.muted ? "The game's sound is off, so you won't hear anything. Turn it on with the speaker button beside the board." : ""; speak(sound(id).say, id); };
      const list = () => {
        if (!f("vlist")) return; const all = styles(); f("vlist").innerHTML = all.map(s => row(s.id, s.t, s.d)).join(""); if (!all.length) f("vmsg").textContent = "Looking for voices on this device...";
        f("vmore").hidden = english().length < 2; f("vall").innerHTML = [...new Set(english().map(v => v.name))].map(n => row("name:" + n, n)).join("");
        sh.querySelectorAll("[data-hear]").forEach(b => b.onclick = () => hear(b.dataset.hear)); sh.querySelectorAll("[data-use]").forEach(b => b.onclick = () => { store.set("voicepick", b.dataset.use); store.set("voice", true); const id = b.dataset.use; list(); hear(id); });
      };
      list(); if (!styles().length) { let n = 0; const t = setInterval(() => { if (!sh.contains(f("vlist"))) return clearInterval(t); if (styles().length) { clearInterval(t); f("vmsg").textContent = ""; list(); } else if (++n > 10) { clearInterval(t); f("vmsg").textContent = "This device hasn't given the game any voices, so his words will just appear on screen."; } }, 400); }
    } }).then(v => { if (v === "off") store.set("voice", !store.get("voice", true)); });
}
const famFor = p => S.practice ? [] : family().filter(x => !S.famSeen.includes(hash(x.q)) && !(p && x.not && letters(x.not) === letters(p.name)));
function makeQueue(n, again) {
  const ok = POPS.filter(p => (n === 4 || p.kind !== "teams") && !(again && p.kind === "capsule"));
  const g = id => ok.find(p => p.id === id), special = ["rule1", "rule2", "rule3", "capsule", "auction", "invade"];
  const fav = ["snow", "emoji1", "creep", "said", "rockets", "drawit", "emoji2", "tug"], loved = [...shuffle(fav.slice(0, 3)), ...shuffle(fav.slice(3))].filter(id => g(id) && (id !== "tug" || n === 4)).map(g);
  const big = shuffle(ok.filter(p => p.big && p.id !== "capsule" && !fav.includes(p.id))), sm = shuffle(ok.filter(p => !p.big && !special.includes(p.id)));
  const early = ["tax", "trial", "bargain"], held = sm.filter(p => early.includes(p.id)); // these need a clear leader, so not too soon
  sm.splice(0, sm.length, ...sm.filter(p => !early.includes(p.id))); held.forEach(p => sm.splice(2 + rnd(5), 0, p));
  const q = [g("rule1"), big.shift(), g("capsule")].filter(Boolean);
  while (big.length || sm.length) { if (sm.length) q.push(sm.shift()); if (big.length) q.push(big.shift()); }
  q.splice(5, 0, g("rule2")); q.splice(9, 0, g("rule3"));
  const out = q.filter(Boolean); [1, 3, 5, 6, 8, 10, 11, 13].forEach((at, i) => loved[i] && out.splice(at, 0, loved[i])); // the family's favourites always turn up in the first two hours
  [[4, "auction"], [9, "invade"], [15, "auction"]].forEach(([i, id]) => out.splice(i, 0, g(id)));
  return out.map(p => p.id);
}

/* ---- table ---- */
const ICON = {
  snd: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path class="w"/></svg>`,
  menu: `<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>`
};
function table() {
  $("#setup").hidden = true; $("#setup").innerHTML = ""; $("#table").hidden = false;
  $("#table").innerHTML = boardSVG() + `<section class="side"><div class="top"><div class="time"><b id="left"></b><span id="leftl">until the clock strikes</span></div><button class="icon" id="mute"></button><button class="icon" id="menu" aria-label="Menu">${ICON.menu}</button></div>
  <div class="fund"><div><span>Firework sparks</span><span id="fundn"></span></div><span class="bar"><i id="fundb"></i></span></div><div class="who" id="who"></div><div id="law"></div><div class="act" id="act"></div></section>`;
  $("#mute").onclick = () => { Snd.on(); Snd.mute(!Snd.muted); muteIcon(); }; muteIcon(); $("#menu").onclick = menu;
  $("#toks").innerHTML = S.players.map((p, i) => `<g id="tok${i}"><ellipse cx="0" cy="33" rx="26" ry="8" fill="#000" opacity=".25"/><circle r="35" fill="#fff" stroke="#08282c" stroke-width="4"/><svg x="-27" y="-28" width="54" height="54" viewBox="0 0 100 100">${TOKENS[p.tok]}</svg></g>`).join("");
  Live.board($("#act"), $("#law")); if (!Live.off) S.players.forEach(p => { Live.send(p, { t: "hi", name: p.name, game: true }); sendSecrets(p); Live.sync(p); }), pids.forEach(id => { if (id && Live.online(id) && !S.players.some(p => p.pid === id)) Live.reply(id, { t: "pick", names: S.players.filter(p => !Live.has(p)).map(p => p.name) }); }); render();
}
function muteIcon() { const b = $("#mute"); b.innerHTML = ICON.snd; b.querySelector(".w").setAttribute("d", Snd.muted ? "M17 9l5 6M22 9l-5 6" : "M16 9q3 3 0 6M19 6q6 6 0 12"); b.setAttribute("aria-label", Snd.muted ? "Turn sound on" : "Turn sound off"); }
const goal = () => S.goal;
const mood = () => { const f = fund() / S.goal; return f >= .75 ? "desperate" : f >= .4 ? "rattled" : "smug"; };
const fund = () => S.players.reduce((a, p) => a + p.sparks, 0);
function place() {
  S.players.forEach((p, i) => {
    const same = S.players.filter(o => o.pos === p.pos), k = same.indexOf(p), n = same.length, a = p.pos * Math.PI / 12;
    const [x, y] = pol(a + (n > 1 ? (k % 2 ? .068 : -.068) : 0), n > 2 ? (k < 2 ? 356 : 296) : 336);
    $("#tok" + i).setAttribute("transform", `translate(${f1(x)} ${f1(y)})`);
  });
  const p = P(), [x, y] = pol(p.pos * Math.PI / 12, 1); $("#pup").setAttribute("transform", `translate(${f1((x - 500) * 22)} ${f1((y - 500) * 26)})`);
  $("#toks").append($("#tok" + S.turn));
}
function render() {
  if (!S || $("#table").hidden) return;
  $("#who").innerHTML = S.players.map((p, i) => { const bits = [p.tag && "Forfeit: " + p.tag, p.shield && "shield", p.boost && "next win doubled", p.jail && "locked in the clock tower", squaresOf(p) && (squaresOf(p) === 1 ? "1 square" : squaresOf(p) + " squares"), rules(p).length && "rules " + rules(p).map(q => QUARTER[q]).join(" and "), p.passes + (p.passes === 1 ? " pass" : " passes"), p.pid && !Live.off && !Live.has(p) && "phone not connected"].filter(Boolean); return `<div class="pl ${i === S.turn ? "on" : ""}">${token(p.tok)}<span><strong>${esc(p.name)}</strong><small>${esc(bits.join(", "))}</small>${p.loot.length ? `<span class="loot" role="img" aria-label="${esc("Trinkets: " + p.loot.map(thing).join(", "))}">${p.loot.map(icon).join("")}</span>` : ""}</span><span class="num"><b>${p.sparks}</b>${p.q ? `<span class="pips" role="img" aria-label="${p.q.step} of 5 locks open">${[0, 1, 2, 3, 4].map(k => `<i class="${k < p.q.step ? "on" : ""}"></i>`).join("")}</span>` : ""}</span></div>`; }).join("");
  $("#board").dataset.mood = mood();
  $("#law").innerHTML = S.rule ? `<div class="law"><span>The Count's law: ${esc(S.rule)}</span><button id="caught">Caught!</button></div>` : "";
  if (S.rule) $("#caught").onclick = async () => { if (!idle || !$("#sheet").hidden) return; const g = gen, w = await who({ type: "count", title: "Who broke the law?", text: S.rule, none: "False alarm" }); if (alive(g) && w[0]) { lose(w[0], 1); grudge(w[0], "broke my law"); } };
  const f = fund(), G = goal(); $("#fundn").textContent = f >= G ? `${f}, enough to light them!` : `${f} of ${G}`; $("#fundb").style.width = Math.min(100, f / G * 100) + "%";
  $("#loot").innerHTML = Object.entries(S.loot).map(([i, k]) => { const [x, y] = pol(i * Math.PI / 12, 338); return `<circle cx="${f1(x)}" cy="${f1(y)}" r="28" fill="#fff" stroke="#ffcf5c" stroke-width="5"/><text x="${f1(x)}" y="${f1(y + 11)}" text-anchor="middle" font-size="32">${icon(k)}</text>`; }).join("");
  drawLand(); place(); clock(); Live.turn();
}
function clock() {
  const r = Math.max(0, S.len - S.el), m = Math.floor(r), s = Math.floor((r - m) * 60);
  $("#left").textContent = r <= 0 ? "Last turn" : m >= 60 ? `${Math.floor(m / 60)} hr ${String(m % 60).padStart(2, "0")} min` : `${m}:${String(s).padStart(2, "0")}`;
  $("#leftl").textContent = S.pause && !S.endAt ? "clock paused" : S.late ? "until the clock strikes. Sparks count double!" : "until the clock strikes";
  $("#minh").setAttribute("transform", `rotate(${f1(360 - (r % 60) * 6)} 500 500)`); $("#hourh").setAttribute("transform", `rotate(${f1(360 - r * .5)} 500 500)`);
}
let lastT = performance.now();
setInterval(() => {
  const t = performance.now(), dt = Math.min(3, (t - lastT) / 1000); lastT = t;
  if (S && !S.over && !$("#table").hidden) { if (S.endAt) S.el = Math.max(S.el, S.len - ((S.endAt - Date.now()) / 6e4 - FINALE)); else if (!S.pause && !document.hidden) S.el += dt / 60; clock(); if (S.el >= S.next && popWaiter) popWaiter(); }
  realMidnight();
}, 1000);
const save = () => { if (S && !S.done) store.set("game", S); };
/* background music: soft at the board, softer under a card, and out of the way when the Count talks or a game is on */
setInterval(() => { const quiet = !S || S.pause || S.over || $("#table").hidden || Snd.playing || document.querySelector(".arena,#mid,#keepv") || !store.get("bed", true); Snd.bed(quiet ? 0 : window.speechSynthesis?.speaking ? .03 : $("#sheet").hidden ? .2 : .07); }, 400);

/* ---- sparks ---- */
const float = (t, neg) => { const d = document.createElement("div"); d.textContent = t; if (neg) d.className = "neg"; $("#float").append(d); setTimeout(() => d.remove(), 2100); };
const s_ = n => n === 1 ? "1 spark" : n + " sparks";
function gain(p, n, quiet) { if (S.late) n *= 2; if (p.boost) { n *= 2; p.boost = false; } p.sparks += n; if (S.late) p.st.late += n; float(`${p.name} wins ${s_(n)}`); if (!quiet) { Snd.play("good"); Fire.pop(); } render(); }
function lose(p, n, theft) {
  if (theft && p.shield) { p.shield = false; float(`${p.name}'s shield blocks it!`); Snd.play("bing"); render(); return 0; }
  n = Math.min(n, p.sparks); p.sparks -= n; if (n) float(`${p.name} loses ${s_(n)}`, true); Snd.play("bad"); render(); return n;
}

/* ---- cards ---- */
function ask(o, sh = $("#sheet")) {
  return new Promise(done => {
    const T = TYPES[o.type] || TYPES.mid, here = sh.id === "sheet";
    let over = false; const card = `<section class="card" style="--c:${T.c};--ci:${T.ink}"><header>${glyph(o.type)}<h2 id="ch" tabindex="-1">${esc(o.title)}</h2></header><div class="in">${o.html || ""}${o.secs ? `<div class="tim"><b>${o.secs}</b><span class="bar"><i style="width:100%"></i></span><button class="btn plain" data-go>Start timer</button></div>` : ""}<div class="btns">${(o.btns || []).map((b, i) => `<button class="btn ${b.c || ""}" data-b="${i}" ${b.off ? "disabled" : ""}>${esc(b.t)}</button>`).join("")}</div></div></section>`;
    sh.innerHTML = o.say ? `<div class="duo">${countSVG()}<div style="display:grid;gap:12px"><p class="speech">${esc(o.say)}</p>${card}</div></div>` : card;
    sh.hidden = false; sh.scrollTop = 0; if (here) { sh.setAttribute("aria-labelledby", "ch"); $("#ch").focus({ preventScroll: true }); }
    if (o.say) speak(o.say);
    let iv, off = () => {}; const end = v => { if (over) return; over = true; clearInterval(iv); off(); if (here) hush(); sh.hidden = true; sh.innerHTML = ""; done(v); };
    sh.querySelectorAll("[data-b]").forEach(b => b.onclick = () => { Snd.play("tap"); end(o.btns[b.dataset.b].v); });
    const go = sh.querySelector("[data-go]");
    if (go) go.onclick = () => { clearInterval(iv); let n = o.secs; const nb = sh.querySelector(".tim b"), bar = sh.querySelector(".tim i"); nb.textContent = n; bar.style.width = "100%"; go.textContent = "Start again"; iv = setInterval(() => { n--; nb.textContent = Math.max(0, n); bar.style.width = n / o.secs * 100 + "%"; if (n <= 0) { clearInterval(iv); nb.textContent = "Time!"; Snd.play("bong"); } else Snd.play("tick"); }, 1000); };
    o.mount?.(sh, end); if (!over) off = here ? Live.card(sh, o) : Live.hold(o.on, sh, o);
  });
}
/* cards that go to phones only, all at the same time. make(p) gives each player's card. Resolves to a Map of answers; anyone missing still needs asking on this screen */
async function onPhones(ps, make, title, text, html = "") {
  const live = ps.filter(Live.has), R = new Map(), g = gen; if (!live.length) return R; let close = null;
  const left = () => live.filter(p => !R.has(p)).map(p => p.name).join(" and "), line = () => { const w = $("#pwait"); if (w) w.textContent = "Waiting for " + left() + "."; };
  live.forEach(p => ask({ type: "count", ...make(p), on: p }, document.createElement("div")).then(v => { if (!alive(g)) return; R.set(p, v); R.size === live.length ? close?.() : line(); }));
  await ask({ type: "count", title, to: [], show: true, html: html + big(text || "Look at your phones.") + `<p id="pwait"></p>`, btns: [{ t: "Use this screen for the rest", c: "plain host-only" }], mount(sh, end) { close = end; line(); if (R.size === live.length) end(); } });
  live.forEach(p => { if (!R.has(p)) Live.drop(p); }); return new Map(R);
}
/* the same, but nobody is left out: players without a phone take turns with this one */
async function inSecret(ps, make, title, text) {
  const R = await onPhones(ps, make, title, text), rest = ps.filter(p => !R.has(p)), g = gen; if (!rest.length || !alive(g)) return R;
  await tvOff(rest.length > 1 ? "Some of you are" : rest[0].name + " is"); for (const p of rest) { await passTo(p, "This part is just for you."); R.set(p, await ask({ type: "count", to: [], ...make(p) })); if (!alive(g)) return R; } await tvOn(); return R;
}
/* everyone picks a person, in secret on their phones or out loud here. Resolves to a Map of player to choice */
async function votes(title, text, from, html = "") {
  const card = p => ({ title, html: html + big(text) + `<div class="chips">${from(p).map((o, i) => `<button class="chip" data-p="${i}">${token(o.tok)}${esc(o.name)}</button>`).join("")}</div>`, btns: [{ t: "I don't know", v: null, c: "plain" }], mount(sh, end) { sh.querySelectorAll("[data-p]").forEach(b => b.onclick = () => end(from(p)[b.dataset.p])); } });
  const R = await onPhones(S.players, card, title, "Vote on your phones.", html); for (const p of S.players) if (!R.has(p)) R.set(p, (await who({ type: "count", title: `Who does ${p.name} point at?`, text, from: from(p), none: "Nobody" }))[0]); return R;
}
const big = t => `<p class="big">${esc(t)}</p>`;
/* tap players. Resolves to an array. */
function who({ type, title, text = "", say, to, multi, none = "Nobody", from = S.players, secs, ok = "That's the winner" }) {
  return ask({ type, title, say, secs, to, html: `${text ? big(text) : ""}<div class="chips">${from.map((p, i) => `<button class="chip" data-p="${i}" ${multi ? 'aria-pressed="false"' : ""}>${token(p.tok)}${esc(p.name)}</button>`).join("")}</div>`, btns: [...(multi ? [{ t: ok, v: "ok" }] : []), ...(none ? [{ t: none, v: "none", c: "plain" }] : [])],
    mount(sh, end) { const on = new Set(); sh.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { const p = from[b.dataset.p]; if (!multi) return end([p]); on.has(p) ? on.delete(p) : on.add(p); b.setAttribute("aria-pressed", on.has(p)); }); const k = sh.querySelector('[data-b="0"]'); if (multi) k.onclick = () => end([...on]); } }).then(v => Array.isArray(v) ? v : []);
}

/* ---- questions ---- */
function question(level) {
  const r = Math.random(); let pile = S.practice ? PRACTICE.q : r < .15 ? QUESTIONS.newyear : r < (level === "kid" ? .22 : .3) ? QUESTIONS.year : QUESTIONS[level];
  const [q, a, b, c, d, fact] = draw(pile).split("|"); return { q, a, opts: shuffle([a, b, c, d]), fact };
}
async function askOpen(p, title, x) {
  return ask({ type: "q", title, to: S.players.filter(o => o !== p), html: `<p>A family question. ${esc(p.name)}, answer out loud.</p>${big(x.q)}<div class="ans" style="grid-template-columns:minmax(0,1fr)"><button id="rev">Show the answer</button></div>`, btns: [{ t: "Got it right", v: true, c: "gold" }, { t: "Wrong", v: false, c: "plain" }],
    mount(sh) { const bs = sh.querySelectorAll("[data-b]"); bs.forEach(b => { b.hidden = true; }); sh.querySelector("#rev").onclick = e => { e.target.textContent = x.a; e.target.className = "yes"; bs.forEach(b => { b.hidden = false; }); }; } }).then(ok => { speak(pick(ok ? COUNT.good : COUNT.bad)); return ok; });
}
const emoji = lv => { const [, e, kind, a, ...w] = draw(EMOJI.filter(x => x[0] === lv)).split("|"); return { e, kind, a, w }; };
const emoHTML = x => `<p class="emo" role="img" aria-label="${esc(x.e)}">${esc(x.e)}</p>`;
async function askEmoji(p, title) {
  const x = emoji({ kid: "k", teen: "t", adult: pick(["a", "t"]) }[p.role]), opts = shuffle([x.a, ...x.w]);
  return ask({ type: "q", title, to: [p], html: `<p>Only ${esc(p.name)} can answer. Everyone else, no clues!</p>${emoHTML(x)}${big(`Which ${x.kind} is this?`)}<div class="ans">${opts.map(o => `<button>${esc(o)}</button>`).join("")}</div>`, btns: [{ t: "Carry on" }],
    mount(sh, end) { const on = sh.querySelector('[data-b="0"]'), bs = [...sh.querySelectorAll(".ans button")]; let ok; on.hidden = true; bs.forEach((b, i) => b.onclick = () => { ok = opts[i] === x.a; bs.forEach((y, j) => { y.disabled = true; if (opts[j] === x.a) y.className = "yes"; else if (j === i) y.className = "no"; }); Snd.play(ok ? "good" : "bad"); speak(pick(ok ? COUNT.good : COUNT.bad)); on.hidden = false; on.scrollIntoView({ block: "nearest" }); }); on.onclick = () => end(ok); } });
}
/* a buzzer on every phone for the shout-it-out questions */
const buzzer = () => Live.any() ? `<p class="buzzed" id="bzw" role="status">First to buzz in answers out loud.</p><button class="btn gold buzz phone-only" id="bz">Buzz!</button><button class="btn plain" id="bzr" hidden>Wrong! Let someone else try</button>` : "";
function buzz(sh) {
  const b = sh.querySelector("#bz"), w = sh.querySelector("#bzw"), r = sh.querySelector("#bzr"), out = new Set(); if (!b) return; let on = null; const mark = () => sh.querySelectorAll("[data-p]").forEach(c => c.setAttribute("aria-pressed", S.players[c.dataset.p] === on));
  b.onclick = () => { const p = Live.by; if (!p || on || out.has(p)) return; on = p; Snd.play("bong"); w.textContent = `${p.name} buzzed first! What's your answer?`; b.hidden = true; r.hidden = false; mark(); };
  r.onclick = () => { out.add(on); on = null; Snd.play("bad"); b.hidden = false; r.hidden = true; w.textContent = `Not ${[...out].map(p => p.name).join(" or ")}. Anyone else?`; mark(); };
}
/* shout it out: first right answer wins */
async function shoutEmoji(title, lv, n) {
  const x = emoji(lv), w = await ask({ type: "q", title, html: emoHTML(x) + big(`Which ${x.kind} is this? Shout it out!`) + buzzer() + `<div class="ans" style="grid-template-columns:1fr"><button id="rev">Show the answer</button></div><p>Who got it first?</p><div class="chips">${S.players.map((p, j) => `<button class="chip" data-p="${j}">${token(p.tok)}${esc(p.name)}</button>`).join("")}</div>`, btns: [{ t: "Nobody", v: -1, c: "plain" }], mount(sh, end) { buzz(sh); sh.querySelector("#rev").onclick = e => { e.target.textContent = x.a; e.target.className = "yes"; }; sh.querySelectorAll("[data-p]").forEach(b => b.onclick = () => end(+b.dataset.p)); } });
  if (w >= 0) { S.players[w].st.emoji = (S.players[w].st.emoji || 0) + 1; gain(S.players[w], n); }
}
async function askQ(p, title, note) {
  const fam = famFor(p); let Q;
  if (fam.length && Math.random() < .4) { const x = pick(fam); S.famSeen.push(hash(x.q)); if (!x.w.length) return askOpen(p, title, x); Q = { q: x.q, a: x.a, opts: shuffle([x.a, ...x.w]) }; }
  else if (!S.practice && Math.random() < .22) return askEmoji(p, title);
  else Q = question(p.role);
  return ask({ type: "q", title, to: [p], html: `<p>${esc(note || `Only ${p.name} can answer. Everyone else, no clues!`)}</p>${big(Q.q)}<div class="ans">${Q.opts.map(o => `<button>${esc(o)}</button>`).join("")}</div><p id="fact" class="speech" hidden></p>`, btns: [{ t: "Carry on", v: null }],
    mount(sh, end) {
      const on = sh.querySelector('[data-b="0"]'), bs = [...sh.querySelectorAll(".ans button")]; on.hidden = true; let ok;
      bs.forEach((b, i) => b.onclick = () => { ok = Q.opts[i] === Q.a; bs.forEach((x, j) => { x.disabled = true; if (Q.opts[j] === Q.a) x.className = "yes"; else if (j === i) x.className = "no"; }); Snd.play(ok ? "good" : "bad"); const f = sh.querySelector("#fact"), quip = pick(ok ? COUNT.good : COUNT.bad); f.hidden = false; f.textContent = (Q.fact ? Q.fact + " " : "") + `“${quip}”`; speak(quip); on.hidden = false; on.scrollIntoView({ block: "nearest" }); });
      on.onclick = () => end(ok);
    } });
}

/* ---- grudges ---- */
const grudge = (p, deed, dare) => { p.grudges.push({ deed, dare }); };
/* ---- squares ---- */
async function forfeit(p, why = "Time to pay up") {
  let swapped = false;
  for (;;) {
    const mine = own("ownforfeits"), raw = draw(mine.length && Math.random() < .3 ? mine : cards("forfeits", FORFEITS)), [t, tag] = raw.split("|"), text = fill(t, ctx(p));
    const v = await ask({ type: "forfeit", title: `${p.name}: ${why}`, to: [p], html: big(text), btns: [{ t: tag ? "I accept" : "Done it", v: "ok", c: "gold" }, ...(swapped ? [] : [{ t: "Swap it once", v: "swap", c: "plain" }]), { t: `Use a pass (${p.passes} left)`, v: "pass", c: "plain", off: !p.passes }] });
    if (v === "swap") { swapped = true; continue; }
    if (v === "pass") { p.passes--; p.st.pass++; grudge(p, "wriggled out of a forfeit"); render(); return; }
    p.st.forfeit++; if (tag) p.tag = tag; float(`Good sport, ${p.name}!`); render(); return;
  }
}
const squares = {
  async q(p) {
    if (await askQ(p, `A question for ${p.name}`)) {
      p.st.q++;
      const v = await ask({ type: "q", title: "Correct!", to: [p], html: big(`Take 3 sparks now, or risk them on one more question for 7.`), btns: [{ t: "Take 3 sparks", v: 0, c: "gold" }, { t: "Risk it for 7", v: 1 }] });
      if (!v) return gain(p, 3);
      if (await askQ(p, "Seven or nothing")) { p.st.q++; return gain(p, 7); }
      return ask({ type: "q", title: "Gone!", html: big(`The Count pockets your sparks, but there's no forfeit for being brave.`), btns: [{ t: "Carry on" }] });
    }
    const v = await ask({ type: "forfeit", title: "Wrong answer", to: [p], html: big(`${p.name}, do a forfeit or pay the Count 2 sparks.`), btns: [{ t: "Do a forfeit", v: 1 }, { t: "Pay 2 sparks", v: 0, c: "plain", off: p.sparks < 2 }] });
    v ? await forfeit(p) : lose(p, 2);
  },
  async dare(p) {
    let swapped = false;
    for (;;) {
      const mine = own("owndares"), c = draw(mine.length && Math.random() < .3 ? mine : cards("dares", DARES).filter(d => { const r = d.split("|")[2]; return !r || r === p.role; })), [t, secs] = c.split("|");
      const v = await ask({ type: "dare", title: `I dare you, ${p.name}`, html: big(fill(t, ctx(p))) + `<p>Everyone else decides how it went.</p>`, secs: +secs || 0, btns: [{ t: "Nailed it: 4 sparks", v: "yes", c: "gold" }, { t: "Had a go: 2 sparks", v: "try" }, ...(swapped ? [] : [{ t: "Swap it once", v: "swap", c: "plain" }]), { t: `Use a pass (${p.passes} left)`, v: "pass", c: "plain", off: !p.passes }, { t: "Chicken out: forfeit", v: "no", c: "plain" }] });
      if (v === "swap") { swapped = true; continue; }
      if (v === "pass" || v === "no") grudge(p, "ran away from a dare", fill(t, ctx(p)));
      if (v === "pass") { p.passes--; p.st.pass++; render(); speak(pick(COUNT.chicken)); return; }
      if (v === "no") return forfeit(p, "chicken's forfeit");
      p.st.dare++; return gain(p, v === "yes" ? 4 : 2);
    }
  },
  async luck(p) {
    const c = draw(cards("luck", LUCK)), others = S.players.filter(o => o !== p);
    await ask({ type: "luck", title: `Lucky star for ${p.name}`, to: [p], html: big(c.t), btns: [{ t: "Carry on", c: "gold" }] });
    const choose = async (title) => (await who({ type: "luck", title, to: [p], from: others, none: "" }))[0];
    if (c.fx === "gain") gain(p, c.n); else if (c.fx === "lose") lose(p, c.n, true);
    else if (c.fx === "shield" || c.fx === "boost") { p[c.fx] = true; render(); } else if (c.fx === "pass") { p.passes++; render(); }
    else if (c.fx === "again") S.again = true;
    else if (c.fx === "jail") { p.jail = true; Snd.play("bad"); render(); }
    else if (c.fx === "rents") gain(p, 2 + squaresOf(p));
    else if (c.fx === "pinch") { if (S.players.some(o => o !== p && o.loot.length)) await pinch(p, true); else { await ask({ type: "luck", title: "Nothing to steal", html: big("Nobody has a trinket yet, so take 2 sparks instead."), btns: [{ t: "Fair enough", c: "gold" }] }); gain(p, 2); } }
    else if (c.fx === "steal") { const o = await choose("Steal from who?"), n = lose(o, c.n, true); if (n) { p.sparks += n; render(); } }
    else if (c.fx === "give") { const o = await choose("Give sparks to who?"), n = Math.min(c.n, p.sparks); p.sparks -= n; o.sparks += n; gain(p, 4); }
    else if (c.fx === "swap") { const o = await choose("Swap places with who?"); [p.pos, o.pos] = [o.pos, p.pos]; Snd.play("hop", 6); render(); }
    else if (c.fx === "party") { others.forEach(o => { o.sparks++; }); gain(p, 3); }
    else if (c.fx === "midnight") { p.pos = 0; render(); await sleep(500); await squares.mid(p); }
  },
  async all(p) {
    const r = S.practice ? 1 : Math.random();
    if (r < .3) { const id = pick(["snow", "creep", "rockets", "tap"].filter(x => x !== S.lastTap)); S.lastTap = id; return tapGame(id); }
    if (r < .5) return shoutEmoji("Everyone: guess the emojis", pick(["k", "t", "a"]), 3);
    const [t, secs] = draw(cards("all", EVERYONE)).split("|"), w = await who({ type: "all", title: "Everyone plays", text: fill(t, ctx(p)), secs: +secs || 0, multi: true, none: "Nobody won" });
    w.forEach((o, i) => gain(o, 3, i));
  },
  async duel(p) {
    const others = S.players.filter(o => o !== p), o = others.length > 1 ? (await who({ type: "duel", title: `${p.name}, pick your rival`, to: [p], from: others, none: "" }))[0] : others[0];
    let w; const r = Math.random();
    if (r < .22) w = await taprace([p, o]); else if (r < .44) w = await quickdraw([p, o]);
    else { const t = fill(draw(DUELS), ctx(p)); w = (await who({ type: "duel", title: `${p.name} against ${o.name}`, text: t, from: [p, o], none: "It's a draw", secs: /30 seconds/.test(t) ? 30 : 0 }))[0]; }
    if (!w) return; const l = w === p ? o : p, safe = l.shield; w.st.duel++; gain(w, 3); lose(l, 1, true); if (!safe) await spoils(w, l);
  },
  async mid(p) { Snd.play("bong"); await ask({ type: "mid", title: "The stroke of midnight", html: big(`${p.name} lands right on twelve and grabs 6 sparks from under the Count's nose.`), btns: [{ t: "Grab them", c: "gold" }] }); gain(p, 6); },
  async forfeit(p) { await forfeit(p, "forfeit square"); p.sparks++; render(); },
  async count() { let i = S.queue.findIndex(id => !/^rule|capsule/.test(id)); if (i < 0) { S.queue.push(...makeQueue(S.players.length, true)); i = S.queue.findIndex(id => !/^rule/.test(id)); } const [id] = S.queue.splice(i, 1); await pop(POPS.find(x => x.id === id)); }
};

/* ---- the Count's visits ---- */
async function entrance() { Live.say({ t: "count" }); const d = document.createElement("div"); d.id = "dark"; d.textContent = "BONG!"; document.body.append(d); Snd.play("bong"); await sleep(1000); d.remove(); }
async function timedPop() {
  S.next = S.el + 6 + Math.random() * 2.5; if (S.rule) { S.rule = ""; render(); }
  if (!S.queue.length) S.queue = makeQueue(S.players.length, true);
  const id = S.queue.shift(); await pop(POPS.find(x => x.id === id));
}
async function pop(E) {
  await entrance(); const c = ctx(P()), say = fill(E.say, c), text = fill(E.text || "", c), k = { type: "count", title: E.t, say };
  const all = n => S.players.forEach((p, i) => gain(p, n, i));
  if (E.kind === "coop" && Math.random() < .3 && mood() === "desperate") k.say = say + " And no showing off, I'm under a lot of stress."; const ready = t => ask({ ...k, html: big(t), btns: [{ t: "We're ready", c: "gold" }] });
  if (E.kind === "coop") { if (await ask({ ...k, html: big(text) + `<p>Win together and everyone gets ${E.pts} sparks.</p>`, secs: E.secs, btns: [{ t: "We did it!", v: 1, c: "gold" }, { t: "We failed", v: 0, c: "plain" }] })) all(E.pts); }
  else if (E.kind === "info") await ask({ ...k, html: big(text), btns: [{ t: "Carry on", c: "gold" }] });
  else if (E.kind === "pick") { const w = await who({ ...k, text: `${text} Prize: ${E.pts} sparks.`, secs: E.secs }); if (w[0]) gain(w[0], E.pts); }
  else if (E.kind === "lose") { const w = await who({ ...k, text, secs: E.secs, none: "Nobody was found" }); if (w[0]) lose(w[0], E.pts, true); }
  else if (E.kind === "teams") {
    const kids = S.players.filter(p => p.role !== "adult"); let A = kids.length === 2 ? kids : shuffle(S.players).slice(0, 2), B = S.players.filter(p => !A.includes(p)); if (Math.random() < .5) { A = [A[0], B[0]]; B = S.players.filter(p => !A.includes(p)); }
    const nm = t => t.map(p => p.name).join(" and "), v = await ask({ ...k, html: big(`${nm(A)} against ${nm(B)}.`) + `<p>${esc(text)} Winners get 3 sparks each.</p>`, secs: E.secs, btns: [{ t: nm(A) + " won", v: A, c: "gold" }, { t: nm(B) + " won", v: B }, { t: "Draw", v: [], c: "plain" }] }); v.forEach((p, i) => gain(p, 3, i));
  }
  else if (E.kind === "grudge") {
    const p = S.players.reduce((a, b) => b.grudges.length > a.grudges.length ? b : a), n = p.grudges.length, skipped = p.grudges.find(x => x.dare);
    if (!n) { const l = leader(); await ask({ ...k, say: `My little black book is empty. ${l.name}, that's suspicious. Nobody is that well behaved.`, html: big(`${l.name} pays 2 sparks for being suspiciously good.`), btns: [{ t: "How rude", c: "gold" }] }); lose(l, 2, true); }
    else { const say2 = `I keep a list of everyone who has annoyed me tonight. Let me see. Ah, yes. ${p.name}. You ${[...new Set(p.grudges.map(x => x.deed))].slice(0, 3).join(", and you ")}.`;
      if (skipped) { const v = await ask({ ...k, say: say2, html: big(`${p.name}, this is the dare you ran away from: ${skipped.dare}`) + "<p>Do it now for 5 sparks, or pay the Count 3.</p>", btns: [{ t: "Done it: 5 sparks", v: 1, c: "gold" }, { t: "Pay 3 sparks", v: 0, c: "plain" }] }); p.grudges = []; v ? gain(p, 5) : lose(p, 3, true); }
      else { await ask({ ...k, say: say2, html: big(`${p.name} must do a forfeit to be crossed out of the book.`), btns: [{ t: "Fine", c: "gold" }] }); p.grudges = []; await forfeit(p, "the Count's revenge"); } }
  }
  else if (E.kind === "rule") { S.rule = draw(cards("rules", RULES)); await ask({ ...k, html: big(S.rule) + `<p>The law lasts until the Count comes back. When someone breaks it, tap <b>Caught!</b> beside the board and they lose a spark.</p>`, btns: [{ t: "We'll obey", c: "gold" }] }); render(); }
  else if (E.kind === "auction" || E.kind === "invade" && !Object.keys(S.land).length) { const A = POPS.find(x => x.id === "auction"); await auction({ type: "count", title: A.t, say: A.say }); }
  else if (E.kind === "invade") await invasion(k);
  else if (E.kind === "tax") { const a = leader(), b = last(), v = await ask({ ...k, to: [a], html: big(`${a.name}, give 3 sparks to ${b.name} or do a forfeit.`), btns: [{ t: "Hand over 3 sparks", v: 0, off: a.sparks < 3 }, { t: "Do a forfeit", v: 1, c: "gold" }] }); if (v) await forfeit(a, "tax bill"); else { const n = lose(a, 3, true); b.sparks += n; render(); } }
  else if (E.kind === "shuffle") { await ask({ ...k, html: big("Everyone's piece jumps to somebody else's square. Hold on to your hats."), btns: [{ t: "Do your worst", c: "gold" }] }); const pos = S.players.map(p => p.pos), d = 1 + rnd(pos.length - 1); S.players.forEach((p, i) => { p.pos = pos[(i + d) % pos.length]; }); Snd.play("hop", 8); render(); }
  else if (E.kind === "bargain") {
    const p = last(), v = await ask({ ...k, to: [p], html: big(`${p.name}, the Count rolls one dice. If it's 3 or more, you win 5 sparks. If it's 1 or 2, you do a forfeit.`), btns: [{ t: "Deal", v: 1, c: "gold" }, { t: "No deal", v: 0, c: "plain" }] });
    if (v) { Snd.play("dice"); const n = 1 + rnd(6); await ask({ type: "count", title: `The Count rolls a ${n}`, html: die(n) + big(n > 2 ? `${p.name} wins the bargain!` : "Mwah ha ha! Forfeit time."), btns: [{ t: "Carry on", c: "gold" }] }); n > 2 ? gain(p, 5) : await forfeit(p, "a bad bargain"); } else grudge(p, "turned down my very generous bargain");
  }
  else if (E.kind === "trial") { const p = leader(), v = await ask({ ...k, to: S.players.filter(o => o !== p), html: big(`${p.name}, you have 30 seconds to explain why you deserve to keep your sparks. Then everyone else votes.`), secs: E.secs, btns: [{ t: "Not guilty: win 3", v: 1, c: "gold" }, { t: "Guilty: lose 3", v: 0 }] }); if (v) gain(p, 3); else { lose(p, 3, true); grudge(p, "lost in my own court"); } }
  else if (E.kind === "likely") {
    const qs = [draw(LIKELY), draw(LIKELY), draw(LIKELY)], n = new Map(); 
    if (Live.any()) { await ready("Three votes. The person picked most has to do a forfeit."); for (const q of qs) for (const v of (await votes("Most likely to", q, () => S.players)).values()) if (v) n.set(v, (n.get(v) || 0) + 1); }
    else for (let i = 0; i < 3; i++) { const w = await who({ type: "count", title: E.t, say: i ? undefined : say, text: `${qs[i]} On three, everybody point.`, none: "It's a tie" }); if (w[0]) n.set(w[0], (n.get(w[0]) || 0) + 1); }
    const top = [...n].sort((a, b) => b[1] - a[1])[0]; if (top) await forfeit(top[0], "most pointed at");
  }
  else if (E.kind === "quickfire") {
    await ready("Someone reads each question out loud. First to shout the right answer wins a spark. No options this time!");
    for (let i = 1; i <= 5; i++) { const fx = i % 2 ? famFor() : [], fq = fx.length && pick(fx); if (fq) S.famSeen.push(hash(fq.q)); const pile = [QUESTIONS.kid, QUESTIONS.teen, QUESTIONS.newyear, QUESTIONS.kid, QUESTIONS.adult][i - 1].filter(q => !/which of|these/i.test(q)), [q, a, , , , f] = fq ? [fq.q, fq.a] : draw(pile).split("|");
      const w = await ask({ type: "q", title: `Quick-fire ${i} of 5`, html: (fq?.by ? `<p>${esc(fq.by)} wrote this one, so they sit it out.</p>` : "") + big(q) + buzzer() + `<div class="ans" style="grid-template-columns:1fr"><button id="rev">Show the answer</button></div><p>Who got it first?</p><div class="chips">${S.players.map((p, j) => `<button class="chip" data-p="${j}">${token(p.tok)}${esc(p.name)}</button>`).join("")}</div>`, btns: [{ t: "Nobody", v: -1, c: "plain" }], mount(sh, end) { buzz(sh); sh.querySelector("#rev").onclick = e => { e.target.textContent = a + (f ? ". " + f : ""); e.target.className = "yes"; }; sh.querySelectorAll("[data-p]").forEach(b => b.onclick = () => end(+b.dataset.p)); } });
      if (w >= 0) gain(S.players[w], 1); }
  }
  else if (E.kind === "statues") {
    await ready("Stand up and dance while the music plays. When it stops, freeze! Anyone who moves is out."); let inn = S.players.slice();
    for (let r = 1; r <= 5 && inn.length > 1; r++) {
      if (await ask({ type: "count", title: `Dance! Round ${r}`, html: big("Keep dancing...") + (Snd.muted ? "<p>The sound is off, so watch this card for the word FREEZE.</p>" : ""), mount(sh, end) { const g = gen; Snd.music(true); setTimeout(() => { if (alive(g)) { Snd.music(false); Snd.play("boom"); end(1); } }, 5000 + rnd(9000)); } })) {
        const out = await who({ type: "count", title: "FREEZE!", text: "Hold it... Tap anyone who moved.", from: inn, multi: true, none: "Nobody moved", ok: "They're out" }); if (out.length < inn.length) inn = inn.filter(p => !out.includes(p)); }
    }
    inn.forEach((p, i) => gain(p, 3, i));
  }
  else if (E.kind === "capsule") {
    await ready("Each player makes one prediction for next year. You'll hear them again when the clock strikes."); const y = new Date().getFullYear() + (new Date().getMonth() > 5 ? 1 : 0);
    const asks = ["What will {left} be doing this time next year?", "What's the best thing that will happen to you in " + y + "?", "What will {right} finally learn to do in " + y + "?", "What will this family still be arguing about in " + y + "?", "Where will you go in " + y + "?"], qs = shuffle(asks);
    const sealed = await onPhones(S.players, p => ({ title: "Your prediction", html: big(fill(qs[S.players.indexOf(p)], ctx(p))) + `<input type="text" id="cap" maxlength="120" autocomplete="off" aria-label="Your prediction">`, btns: [{ t: "Seal it in the capsule", c: "gold" }], mount(sh, end) { sh.querySelector('[data-b="0"]').onclick = () => { const v = sh.querySelector("#cap").value.trim(); if (v) S.capsule.push({ n: p.name, q: fill(qs[S.players.indexOf(p)], ctx(p)), a: v }); end(); }; } }), "The time capsule", "Write your predictions on your phones.");
    for (const [i, p] of S.players.entries()) { if (sealed.has(p)) continue; const q = fill(qs[i], ctx(p)); await ask({ type: "count", title: `Pass it to ${p.name}`, to: [], html: big(q) + `<input type="text" id="cap" maxlength="120" autocomplete="off" aria-label="Your prediction">`, btns: [{ t: "Seal it in the capsule", c: "gold" }], mount(sh, end) { sh.querySelector('[data-b="0"]').onclick = () => { const v = sh.querySelector("#cap").value.trim(); if (v) S.capsule.push({ n: p.name, q, a: v }); end(); }; } }); }
    all(1);
  }
  else if (E.kind === "stopclock") { await ready("Take turns. Start the clock, watch the numbers vanish, then stop it as close to 10 seconds as you can. Closest wins 4 sparks."); await stopclock(); }
  else if (E.kind === "simon") { await ready(`Everyone has their own button${Live.any() ? ", here and on your phone" : ""}. Watch the pattern, then tap it back, but only tap your own. Open the safe and everyone wins 3 sparks.`); const n = await simon(); if (n) all(n); }
  else if (E.kind === "bomb") await bomb();
  else if (E.kind === "quickdraw") { await ready("One finger each, over your own colour" + (Live.any() ? " here or on your phone" : "") + ". Don't be fooled by a bing or a bung. Only tap on BONG! First one wins 4 sparks."); const w = await quickdraw(S.players); if (w) gain(w, 4); }
  else if (["snow", "creep", "rockets", "tug"].includes(E.kind)) { S.lastTap = E.kind; await tapGame(E.kind, k); }
  else if (E.kind === "emoji") { await ready("Five puzzles made of emojis. First to shout the right answer wins a spark, and the last one is worth 3."); for (const [i, lv] of ["k", "t", "k", "a", "t"].entries()) await shoutEmoji(`Emoji ${i + 1} of 5`, lv, i === 4 ? 3 : 1); }
  else if (E.kind === "draw") await drawing(ready);
  else if (E.kind === "said") await said(ready);
  else if (E.kind === "taprace") { await ready("Ten seconds of the fastest tapping you can do. Most taps wins 4 sparks."); const w = await taprace(S.players); if (w) gain(w, 4); }
  save();
}

/* ---- draw and guess: each artist gets a word nobody else can see ---- */
async function drawing(ready) {
  await ready("Two artists take a turn each. " + (S.players.some(Live.has) ? "Draw your secret word with your finger, on your own phone if it's connected." : "Draw your secret word on this screen with your finger.") + " No letters and no talking. First to guess wins 3 sparks, and the artist wins 2.");
  const g = gen, fresh = S.players.filter(p => !S.drew?.includes(p.name)), arts = [...shuffle(fresh), ...shuffle(S.players.filter(p => !fresh.includes(p)))].slice(0, 2);
  for (const p of arts) {
    let word = p.q?.own ? drawWord(p.q.seed, p.role) : draw(DRAW[p.role]);
    const far = Live.has(p); // the word then only goes to the artist's phone
    if (!far && (!p.q?.own || !await ask({ type: "count", title: `${p.name} is the artist`, html: big(`${p.name}, open your own screen and tap “Show my drawing word”.`) + "<p>Don't let anyone see it.</p>", btns: [{ t: "I've got my word", v: 1, c: "gold" }, { t: "Show it on this iPad", v: 0, c: "plain" }] }))) {
      await tvOff(p.name + " is"); await passTo(p, "You're about to see your secret word."); await ask({ type: "count", title: "Draw this", to: [], html: big(word), btns: [{ t: "Hide it", c: "gold" }] }); await tvOn();
    }
    if (!alive(g)) return; (S.drew ??= []).push(p.name);
    await ask({ type: "all", title: `${p.name} is drawing`, to: far ? S.players.filter(o => o !== p) : undefined, secs: 75, html: `<div class="easel ${far ? "far" : ""}"><canvas id="dw" aria-label="Drawing area"></canvas></div><div class="inks">${["#08282c", "#d6293e", "#1d8a64", "#2d6fd1", "#e39a12"].map((c, i) => `<button data-ink="${c}" style="background:${c}" aria-label="Pen ${i + 1}" aria-pressed="${!i}"></button>`).join("")}<button class="btn plain" id="wipe">Rub it out</button></div>`, btns: [{ t: "Someone got it, or time's up", c: "gold" }], mount(sh) { sh.querySelector("[data-go]").click(); sketch(sh, p); if (far) ask({ type: "all", title: "Draw this", on: p, art: 1, html: big(word) }, document.createElement("div")); } }); ink = null; if (far) Live.drop(p);
    if (!alive(g)) return; const w = (await who({ type: "all", title: `It was ${word}`, text: "Who guessed it?", from: S.players.filter(o => o !== p) }))[0]; if (w) { gain(w, 3); gain(p, 2, true); }
  }
}
let ink = null; // strokes arriving from the artist's phone
function sketch(sh, p) {
  const c = sh.querySelector("#dw"), x = c.getContext("2d"), r = c.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); c.width = r.width * k; c.height = r.height * k; x.scale(k, k); x.lineCap = x.lineJoin = "round"; x.lineWidth = 6; const at = new Map();
  const xy = e => { const b = c.getBoundingClientRect(); return [(e.clientX - b.left) * r.width / b.width, (e.clientY - b.top) * r.height / b.height]; };
  const line = (a, b) => { x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); };
  c.onpointerdown = e => { e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch {} const p = xy(e); at.set(e.pointerId, p); line(p, [p[0] + .1, p[1]]); };
  c.onpointermove = e => { if (!at.has(e.pointerId)) return; const l = e.getCoalescedEvents?.(); for (const m of l?.length ? l : [e]) { const p = xy(m); line(at.get(e.pointerId), p); at.set(e.pointerId, p); } };
  c.onpointerup = c.onpointercancel = e => at.delete(e.pointerId);
  sh.querySelectorAll("[data-ink]").forEach(b => b.onclick = () => { x.strokeStyle = b.dataset.ink; sh.querySelectorAll("[data-ink]").forEach(o => o.setAttribute("aria-pressed", o === b)); }); x.strokeStyle = "#08282c"; sh.querySelector("#wipe").onclick = () => x.clearRect(0, 0, r.width, r.height);
  ink = { p, go(m) { if (m.wipe) return x.clearRect(0, 0, r.width, r.height); if (!Array.isArray(m.d)) return; const was = x.strokeStyle; if (/^#[0-9a-f]{6}$/.test(m.c)) x.strokeStyle = m.c; for (let i = 0; i + 3 < m.d.length; i += 2) line([m.d[i] * r.width, m.d[i + 1] * r.height], [m.d[i + 2] * r.width, m.d[i + 3] * r.height]); x.strokeStyle = was; } };
}
/* ---- who said that ---- */
async function said(ready) {
  await ready("Everyone secretly answers the same question, then you guess who wrote what."); const g = gen, q = draw(SAID), A = [];
  for (const [p, a] of await inSecret(S.players, p => ({ title: `${p.name}, just between us`, html: big(q) + `<input type="text" id="sd" maxlength="90" autocomplete="off" aria-label="Your answer"><p id="se" role="alert"></p>`, btns: [{ t: "Lock it in", c: "gold" }, { t: "Skip me", v: "", c: "plain" }], mount(sh, end) { sh.querySelector('[data-b="0"]').onclick = () => { const v = sh.querySelector("#sd").value.trim(); v ? end(v) : sh.querySelector("#se").textContent = "Write something first, however silly."; }; } }), "Just between us", "Answer in secret on your phones.")) if (a) A.push([p, a]);
  if (!alive(g)) return; if (!A.length) return ask({ type: "count", title: "Nobody would talk", html: big("Fine. Keep your secrets."), btns: [{ t: "Carry on", c: "gold" }] });
  for (const [p, a] of shuffle(A)) {
    if (Live.any()) {
      const V = await votes("Who said that?", "Who wrote it? If it was you, bluff.", () => S.players, `<p>${esc(q)}</p><p class="speech">“${esc(a)}”</p>`); if (!alive(g)) return; const right = S.players.filter(o => o !== p && V.get(o) === p);
      await ask({ type: "count", title: `It was ${p.name}!`, html: `<p class="speech">“${esc(a)}”</p>` + big(right.length ? `${right.map(o => o.name).join(" and ")} guessed right and win${right.length > 1 ? "" : "s"} 1.` : `Nobody guessed. ${p.name} wins 2.`), btns: [{ t: "Carry on", c: "gold" }] }); if (!alive(g)) return; right.length ? right.forEach((o, i) => gain(o, 1, i)) : gain(p, 2); continue;
    }
    await ask({ type: "count", title: "Who said that?", html: `<p>${esc(q)}</p><p class="speech">“${esc(a)}”</p>` + big("On three, everyone point at who wrote it."), btns: [{ t: "Reveal the writer", c: "gold" }] }); if (!alive(g)) return;
    const w = await who({ type: "count", title: `It was ${p.name}!`, text: "Tap everyone who guessed right.", from: S.players.filter(o => o !== p), multi: true, none: `Nobody. ${p.name} wins 2`, ok: "They win 1 each" }); if (!alive(g)) return; w.length ? w.forEach((o, i) => gain(o, 1, i)) : gain(p, 2);
  }
}

/* ---- secrets: only one player looks ---- */
const onTV = () => store.get("tv", true);
/* a web page can't tell whether AirPlay is on, so people have to check the TV themselves */
async function tvOff(who) {
  if (!onTV()) return; hush();
  await ask({ type: "count", title: "Turn AirPlay off", to: [], html: big(`${who} about to see something private.`) + `<ol class="clue"><li>Swipe down from the top-right corner of the iPad</li><li>Tap Screen Mirroring (two overlapping rectangles)</li><li>Tap Stop Mirroring</li></ol>`, btns: [{ t: "I've turned it off", c: "gold" }, { t: "We're not using a TV", v: "none", c: "plain" }] }).then(v => { if (v === "none") store.set("tv", false); });
  if (onTV()) while (!await ask({ type: "count", title: "Check the TV", html: big("Can you still see this message on the TV?"), btns: [{ t: "No, the TV is clear", v: 1, c: "gold" }, { t: "Yes, it's still there", v: 0, c: "plain" }] })) await ask({ type: "count", title: "Still on the TV", html: big("Swipe down from the top-right corner, tap Screen Mirroring, then Stop Mirroring. If that doesn't work, switch the TV off for a minute."), btns: [{ t: "Check again", c: "gold" }] });
}
async function tvOn() { if (onTV()) await ask({ type: "luck", title: "Turn AirPlay back on", html: big("The private part is over. Swipe down from the top-right corner, tap Screen Mirroring and pick your TV."), btns: [{ t: "It's back on", c: "gold" }, { t: "Leave it off", c: "plain" }] }); }
async function passTo(p, why) { hush(); await ask({ type: "count", title: `Pass it to ${p.name}`, to: [], html: big(why) + "<p>Everyone else, look away.</p>", btns: [{ t: `I'm ${p.name}, show me`, c: "gold" }] }); }
const missionPile = p => missionsFor(S.practice ? "try" : p.role);
const newMission = p => fill(draw(missionPile(p)), ctx(p));
const giveMission = p => { p.m = p.m2 || newMission(p); p.m2 = ""; };
/* a player's own phone or iPad: they scan once, then crack clues there and type the codes in here */
const PLAYER_PAGE = Live.off ? "https://nbtrhkh5jc-design.github.io/Christmas-quiz/heist/" : new URL("../", location.href).href.split(/[?#]/)[0];
const HINT_COST = [0, 1, 2, 5];
function playerLink(p) { return PLAYER_PAGE + "#" + packPlayer({ seed: p.q.seed, name: p.name, role: p.role, left: p.q.left, right: at(p, -1).name, obj: p.q.obj, start: Math.round(Date.now() / 1000 - S.el * 60), mins: Math.round(S.len), missions: p.q.missions, extra: S.tr && S.players[S.tr.i] === p ? S.tr.jobs : 0 }); }
function showQR(p, again) {
  let qr = ""; try { const q = qrcode(0, "L"); q.addData(playerLink(p)); q.make(); qr = q.createSvgTag({ cellSize: 4, margin: 4, scalable: true }); } catch (e) { console.error(e); }
  return ask({ type: "count", title: `${p.name}, scan this`, to: [], html: `<div class="scan"><div class="qr" role="img" aria-label="QR code for ${esc(p.name)}">${qr}</div><div><p class="big">Point your phone or iPad camera at the code and tap the link.</p><p>It's just for ${esc(p.name)}. The TV can stay on, because your secrets only appear on your own screen.</p></div></div>`, btns: [{ t: `It's open on ${p.name}'s screen`, v: 1, c: "gold" }, ...(again ? [] : [{ t: "It won't scan, use this iPad", v: 0, c: "plain" }])] });
}
async function enterCode(p) {
  for (;;) {
    const q = p.q; if (q.step > 4) { p.isNew = false; await ask({ type: "luck", title: `${p.name}'s lock is open`, html: big("All five codes are in. Keep your key safe for the vault."), btns: [{ t: "Carry on", v: 0, c: "gold" }, { t: "Show my QR code again", v: 1, c: "plain" }] }).then(v => v && showQR(p, true)); return; }
    const v = await ask({ type: "count", title: `${p.name}'s lock: code ${q.step + 1} of 5`, to: [], html: big("Crack a clue on your own screen, then type its four-digit code here.") + `<div class="answer"><input type="text" id="pc" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="Four-digit code"><button class="btn gold" id="pgo">Enter</button></div><p id="pe" role="alert"></p>`, btns: [{ t: "Back to the board", v: "back" }, { t: "Show my QR code again", v: "qr", c: "plain" }, { t: "My screen's not working", v: "ipad", c: "plain" }],
      mount(sh, end) { const i = sh.querySelector("#pc"), t = () => { const c = i.value.replace(/\D/g, ""), h = [0, 1, 2, 3].find(k => proof(q.seed, q.step, k) === c); if (h !== undefined) end({ h }); else if (c) { Snd.play("bad"); sh.querySelector("#pe").textContent = allProofs(q.seed).includes(c) ? "That code is for a different clue. Enter them in order." : "The lock doesn't budge. Check the code."; } }; sh.querySelector("#pgo").onclick = t; i.onkeydown = e => { if (e.key === "Enter") t(); }; } });
    if (v === "back") { p.isNew = false; render(); return; }
    if (v === "qr") { await showQR(p, true); continue; }
    if (v === "ipad") { await moveToPad(p); return; }
    const last = q.step === 4; crack(p, v.h);
    await ask({ type: "luck", title: last ? "Lock open!" : "Click!", html: big(last ? `${p.name} has opened a whole lock. Keep that key ready for the vault.` : `${p.name} has cracked ${q.step} of 5.`) + (v.h ? `<p>Hints cost ${s_(HINT_COST[v.h])}.</p>` : ""), btns: [{ t: "Carry on", c: "gold" }] });
  }
}
/* the player's own device has dropped out, so carry on here with a fresh trail at the same clue */
async function moveToPad(p) {
  const old = p.q; await tvOff(p.name + " is"); await passTo(p, "Your secrets are moving to this iPad."); const w = await secretWord([]);
  p.q = makeQuest(p, old.left, w, [], old.obj); p.q.step = old.step; save(); await secrets(p, true); await tvOn();
}
function secretWord(words) {
  return ask({ type: "count", title: "Tell the Count a secret word", to: [], html: `<p>Choose one word that only you will know: a food, a place, a pet, anything. It needs 4 to 10 letters. All your clues are built from it, so <b>write it down and don't tell anyone</b>.</p><input type="text" id="sw" maxlength="16" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Your secret word"><p id="swe" role="alert"></p>`, btns: [{ t: "Lock it in", c: "gold" }], mount(sh, end) { sh.querySelector("[data-b]").onclick = () => { const v = letters(sh.querySelector("#sw").value), e = sh.querySelector("#swe"); if (v.length < 4 || v.length > 10) e.textContent = "It needs 4 to 10 letters, with no numbers."; else if (words.includes(v)) e.textContent = "Too obvious. Choose a different word."; else end(v); }; } });
}
const clueReady = p => p.q && p.q.step < 5 && S.el >= STEP_AT[p.q.step] * S.len;
async function ownScreen(p) {
  p.q = { own: true, seed: newSeed(), step: 0, hints: 0, left: at(p, 1).name, obj: pick(Q_OBJECTS.filter(o => !S.players.some(x => x.q?.obj === o))), missions: [0, 1].map(() => [MISSIONS.indexOf(draw(missionPile(p))), pick(S.players.filter(o => o !== p)).name]) };
  if (Live.has(p) || await showQR(p)) { [p.m, p.m2] = unpackPlayer(playerLink(p).split("#")[1]).m; save(); sendSecrets(p); return true; } p.q = null; return false;
}
async function sharedScreen(p, words) {
  await passTo(p, "The Count wants a word with you. Alone."); const w = await secretWord(words);
  words.push(w); p.q = makeQuest(p, at(p, 1).name, w, S.players.map(o => o.q?.obj)); giveMission(p); save();
}
async function envelopes() {
  await entrance(); const words = [];
  const grown = S.players.filter(p => p.role === "adult"); if (!S.tr && grown.length && S.players.length > 2) S.tr = { i: S.players.indexOf(pick(grown)), jobs: shuffle(TASKS.map((_, i) => i)).slice(0, 3) };
  for (const p of S.players) if (!p.q && Live.has(p)) await ownScreen(p);
  const lost = S.players.filter(p => !p.q), intro = "Midnight is locked in my vault, and each of you must open a lock of your own. The clues will make sense to you and nobody else. Fetch a pen and paper, all of you.";
  if (!lost.length) await ask({ type: "count", title: "Four locks on the vault", say: intro, html: big("Your secret mission and your first clue are on your phone now. Tap My secrets to see them.") + "<p>Don't show anyone. Work on your clues while other people take their turns, and your lock opens by itself when you crack them.</p>", btns: [{ t: "Got it", c: "gold" }] });
  else await ask({ type: "count", title: "Four locks on the vault", say: intro, html: big("You'll each get a secret mission and a trail of clues of your own. " + (Live.any() ? `Where does ${lost.map(p => p.name).join(" and ")} want to see them?` : "Where do you want to see them?")) + "<p>Keep notes and keep them hidden. You can work on your clue while other people take their turns.</p>", btns: [{ t: "On our own phones and iPads", v: 1, c: "gold" }, { t: "Pass this iPad round", v: 0, c: "plain" }] }).then(async own => {
    if (own) for (const p of S.players) if (!p.q) await ownScreen(p);
  });
  const here = S.players.filter(p => !p.q?.own); if (here.length) await tvOff(here.length > 1 ? "Some of you are" : here[0].name + " is");
  for (const p of here) {
    if (!p.q) await sharedScreen(p, words);
    await secrets(p, true);
  }
  if (here.length) await tvOn(); S.env = true; S.missions = 1; S.next = Math.max(S.next, S.el + 4); render(); save();
}
/* one player's private page: mission, notes so far, current clue */
async function secrets(p, ready) {
  if (p.q.own) return enterCode(p);
  if (!ready) { await tvOff(p.name + " is"); await passTo(p, "Time for a private look at your secrets."); }
  p.isNew = false;
  for (;;) {
    const q = p.q, open = clueReady(p), s = q.steps[q.step], found = q.steps.slice(0, q.step).map((x, i) => `<li>${esc(STEP_NAME[i])}: <b>${esc(x.ans)}</b></li>`).join("");
    const v = await ask({ type: "count", title: `${p.name}'s secrets`, to: [], html: `<div class="secret"><p><b>Secret mission:</b> ${esc(p.m)}</p>${S.missions === 2 && S.tr && S.players[S.tr.i] === p ? tasksHTML(S.tr.jobs.map(i => TASKS[i][0])) : ""}<p>Your secret word: <b>${esc(q.secret)}</b></p>${found ? `<ul>${found}</ul>` : ""}${q.step > 1 ? `<p>${esc(DEED(q))}</p>` : ""}</div>${q.step > 4 ? big(`Your lock is open. Remember your key, ${q.steps[4].ans}. You'll need it at the vault.`) : open ? `<h3>${esc(STEP_NAME[q.step])}: clue ${q.step + 1} of 5</h3>${clueHTML(p)}${[0, 1].slice(0, q.hints).map(n => `<p class="speech">${esc(hintFor(p, n))}</p>`).join("")}<div class="answer"><input type="text" id="qa" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" ${s.kind === "lock" ? 'inputmode="numeric"' : ""} aria-label="Your answer"><button class="btn gold" id="qgo">Try it</button></div><p id="qe" role="alert"></p>` : big("Your next clue hasn't turned up yet. Keep playing.")}`,
      btns: [{ t: "Hide my secrets", v: "hide" }, ...(open && q.hints < 3 ? [{ t: ["Hint for 1 spark", "Another hint for 1 spark", "Give me the answer for 3 sparks"][q.hints], v: "hint", c: "plain", off: p.sparks < (q.hints > 1 ? 3 : 1) }] : [])],
      mount(sh, end) { const go = sh.querySelector("#qgo"), i = sh.querySelector("#qa"); if (!go) return; const t = () => { const g = i.value.toUpperCase().replace(/[^A-Z0-9]/g, ""); if (!g) return; if (g === s.ans) end("ok"); else { Snd.play("bad"); sh.querySelector("#qe").textContent = pick(["The lock doesn't budge.", "Nope. The Count sniggers.", "Not that. Check your working."]); } }; go.onclick = t; i.onkeydown = e => { if (e.key === "Enter") t(); }; } });
    if (v === "hide") { save(); render(); if (!ready) await tvOn(); return; }
    if (v === "hint") { const c = q.hints > 1 ? 3 : 1; p.sparks = Math.max(0, p.sparks - c); if (q.hints > 1) { await ask({ type: "count", title: "The answer", to: [], html: big(s.ans) + "<p>Write it down. You may need it later.</p>", btns: [{ t: "Carry on", c: "gold" }] }); step(p, 0); } else q.hints++; render(); save(); continue; }
    const last = q.step === 4; step(p, last ? 5 : 2); save();
    await ask({ type: "luck", title: last ? "Your lock is open!" : "Click!", to: [], html: big(last ? `${s.ans} is your key. Tell nobody. At the vault, you'll be asked for it.` : q.step === 2 ? DEED(q) : `${s.ans} is right. Write it down, because you'll need it later.`), btns: [{ t: "Carry on", c: "gold" }] });
  }
}
function step(p, n) { p.q.step++; p.q.hints = 0; p.st.lock++; if (n) gain(p, n); }
async function missionReveal(title) {
  for (const p of S.players.filter(x => x.m)) {
    const v = await ask({ type: "count", title: `${title}: ${p.name}`, to: [p], html: big(p.m) + `<p>${esc(p.name)}, did you manage it?</p>`, btns: [{ t: "Yes, and nobody noticed: 5", v: 5, c: "gold" }, { t: "Yes, but I was spotted: 2", v: 2 }, { t: "No", v: 0, c: "plain" }] });
    if (v) { p.st.mission++; gain(p, v); } p.m = ""; save();
  }
}
async function vault() {
  await entrance(); await ask({ type: "count", title: "The vault", say: "You found my vault! It doesn't matter. Four locks, four keys. You'll never do it.", html: big("One at a time, tell the vault your key. Anyone without one gets a last look at their clue."), btns: [{ t: "To the vault", c: "gold" }] });
  const F = S.fin; let all = true;
  for (const [i, p] of S.players.entries()) {
    if (!p.q) { all = false; continue; }
    const q = p.q, key = q.own ? "" : q.steps[4].ans; if (!F["lock" + i]) { const typed = q.own ? await ask({ type: "mid", title: `${p.name}'s lock`, to: [p], html: q.step > 4 ? big(`${p.name}, read your key out loud from your screen.`) : big(`${q.step} of 5 codes are in. If you've cracked the last clue, type its code. If not, you'll have to break the lock.`) + `<input type="text" id="vk" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="Four-digit code"><p id="ve" role="alert"></p>`, btns: [{ t: "Turn the key", v: 1, c: "gold" }, ...(q.step > 4 ? [] : [{ t: "Break the lock with a forfeit", v: 0, c: "plain" }])], mount(sh, end) { const i = sh.querySelector("#vk"); if (i) sh.querySelector('[data-b="0"]').onclick = () => { if ([0, 1, 2, 3].some(h => proof(q.seed, 4, h) === i.value.trim())) end(1); else { Snd.play("bad"); sh.querySelector("#ve").textContent = "The key sticks. It needs the code from the very last clue."; } }; } }) : await ask({ type: "mid", title: `${p.name}'s lock`, to: [], html: big(q.step > 4 ? "Type your key." : `You've opened ${q.step} of your 5 clues. If you've worked out the key, type it. If not, you'll have to break the lock.`) + `<input type="text" id="vk" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" aria-label="Your key"><p id="ve" role="alert"></p>`, btns: [{ t: "Turn the key", c: "gold" }, { t: "Break the lock with a forfeit", v: 0, c: "plain" }], mount(sh, end) { sh.querySelector('[data-b="0"]').onclick = () => { if (letters(sh.querySelector("#vk").value) === key) end(1); else { Snd.play("bad"); sh.querySelector("#ve").textContent = "The key sticks. Check your notes and try again."; } }; } });
    if (typed) { if (q.step < 5) p.st.lock += 5 - q.step; q.step = 5; Snd.play("boom"); gain(p, 5); F["lock" + i] = 1; save(); } else { F["lock" + i] = F.broke = 1; save(); await forfeit(p, "break the lock"); } }
    if (q.step > 1 && !F["hid" + i]) { const n = q.obj.toLowerCase(), v = await ask({ type: "luck", title: `${q.left}, look around your seat`, html: big(`${p.name} was secretly told to hide ${/^[aeiou]/.test(n) ? "an" : "a"} ${n} near you. Is it there?`), btns: [{ t: "It's here!", v: 1, c: "gold" }, { t: "No sign of it", v: 0, c: "plain" }] }); if (v) gain(p, 3); F["hid" + i] = 1; save(); }
  }
  if (F.broke) all = false; const n = all ? 4 : 2; await ask({ type: "luck", title: "The vault swings open", html: big(all ? `Every lock opened with its proper key. Everyone gets ${n} sparks.` : `It's open, more or less. Everyone gets ${n} sparks.`), btns: [{ t: "Grab them", c: "gold" }] }); S.players.forEach((p, i) => gain(p, n, i)); F.vault = 1; save();
}
/* the reveal, saved for the very end: the clues, the vote, then the truth */
async function unmask() {
  const t = S.players[S.tr.i], rest = S.players.filter(p => p !== t);
  await ask({ type: "count", title: "There's a traitor!", say: COUNT.traitor, html: big("Since half-time, one of you has secretly been helping the Count. Now you have to work out who."), btns: [{ t: "Who?!", c: "gold" }] });
  await ask({ type: "count", title: "Think back", html: big("The Count gave his helper three jobs. Did you see anybody do these?") + `<ul class="clue">${S.tr.jobs.map(i => `<li>${esc(TASKS[i][1])}</li>`).join("")}</ul><p>Talk it over for two minutes. The traitor is allowed to fib.</p>`, secs: 120, btns: [{ t: "We're ready to vote", c: "gold" }] });
  if (!Live.any()) await ask({ type: "count", title: "On three, point!", html: big("Everybody point at the person you suspect, all at once. Then keep pointing while we count the votes."), btns: [{ t: "We're pointing", c: "gold" }] });
  const right = []; let n = 0;
  for (const [p, v] of await votes("Who is the traitor?", "Who has been helping the Count?", p => S.players.filter(o => o !== p))) if (v === t && p !== t) { right.push(p); n++; }
  await ask({ type: "count", title: "Would the traitor please stand up?", html: big("Three... two... one..."), btns: [{ t: "They're standing!", c: "gold" }] }); await entrance();
  const caught = n * 2 >= rest.length, say = caught ? `Oh, ${t.name}. You had one job. Well, three. And they caught you!` : `Magnificent, ${t.name}! Right under their noses! I've never been so proud.`; t.st.traitor = 1;
  if (caught) { await ask({ type: "count", title: `It was ${t.name}!`, say, html: big(`The family caught the traitor. ${t.name} must do a forfeit, and everyone who guessed right wins 3 sparks.`), btns: [{ t: "Caught!", c: "gold" }] }); right.forEach((p, i) => gain(p, 3, i)); S.tr.done = true; save(); await forfeit(t, "the traitor's forfeit"); }
  else { const jobs = await ask({ type: "count", title: `It was ${t.name}!`, say, html: big(`${t.name} got away with it, and wins 2 sparks for every job done.`) + `<p>${esc(t.name)}, be honest. How many did you manage?</p>`, btns: [0, 1, 2, 3].map(v => ({ t: v ? String(v) : "None", v, c: v === 3 ? "gold" : v ? "" : "plain" })) }); if (jobs) gain(t, jobs * 2); right.forEach((p, i) => gain(p, 3, i)); S.tr.done = true; }
  save();
}
/* a real prize, hidden in the house by whoever set up the game */
async function treasure() {
  const where = store.get("treasure", ""); if (!where) return; const kids = S.players.filter(p => p.role === "kid"), early = kids.length && kids.length < S.players.length;
  await ask({ type: "luck", title: "There's something else in here", say: "What's that at the back? Don't look at that! That's my treasure! I stole it fair and square!", html: big("Real treasure is hidden somewhere in this house.") + `<p>Whoever hid it sits this one out, and no hints. Everyone else, get ready to run.${early ? ` ${esc(kids.map(p => p.name).join(" and "))} gets a five-second head start.` : ""}</p>`, btns: [{ t: "Show us where", c: "gold" }] });
  await ask({ type: "luck", title: "The treasure is hidden...", html: big(where), btns: [{ t: "Somebody's found it!", c: "gold" }] });
  const w = await who({ type: "luck", title: "Who found it?", text: "The finder wins 3 sparks as well.", none: "We found it together" }); w[0] ? gain(w[0], 3) : S.players.forEach((p, i) => gain(p, 1, i)); store.del("treasure"); save();
}
/* the Count reacts as the family closes in */
async function bribe() {
  S.bribed = true; await entrance(); const p = pick(S.players), v = await ask({ type: "count", title: "A quiet word", to: [p], say: `Psst. ${p.name}. This is going too well for them. Take 6 of my sparks, and I'll just make the fireworks a little harder to light. Nobody needs to know. Apart from everyone in this room.`, html: big(`${p.name}, take 6 sparks for yourself, but the family needs 12 more to win.`), btns: [{ t: "Take the bribe", v: 1 }, { t: "Never!", v: 0, c: "gold" }] });
  if (v) { S.goal += 12; gain(p, 6); grudge(p, "took my bribe and didn't even say thank you"); } else { S.players.forEach((o, i) => { o.sparks++; }); float("Loyalty! Everyone gets 1 spark"); grudge(p, "refused my lovely bribe"); render(); }
}
async function tantrum() {
  S.tantrum = true; await entrance(); const v = await ask({ type: "count", title: "The Count has a tantrum", say: "No, no, no! You're nearly there! It isn't fair! I'll hold my breath! I'll stamp my feet! I'll take back the sparks!", html: big("Drown him out. Everybody do your best evil laugh, all together, for 15 seconds without stopping. If anyone stops, he grabs a spark from each of you."), secs: 15, btns: [{ t: "We out-laughed him", v: 1, c: "gold" }, { t: "Somebody stopped", v: 0, c: "plain" }] });
  if (v) S.players.forEach((p, i) => gain(p, 2, i)); else S.players.forEach(p => lose(p, 1));
}

/* ---- games on the screen ---- */
async function stopclock() {
  const R = [];
  for (const p of S.players) R.push([p, await ask({ type: "count", title: Live.has(p) ? `${p.name}, stop the clock` : `Pass it to ${p.name}`, to: [p], html: `<div class="clockface">0.0</div>${big("Stop at exactly 10 seconds.")}<button class="btn gold" id="ss" style="min-height:90px;font-size:26px">Start</button>`, mount(sh, end) {
    const b = sh.querySelector("#ss"), f = sh.querySelector(".clockface"); let t0 = 0, iv, lock = false;
    b.onclick = () => { if (lock) return; if (!t0) { t0 = performance.now(); b.textContent = "Stop!"; lock = true; setTimeout(() => { lock = false; }, 600); iv = setInterval(() => { const s = (performance.now() - t0) / 1000; f.textContent = s < 3 ? s.toFixed(1) : "?.?"; }, 50); } else { clearInterval(iv); const s = (performance.now() - t0) / 1000; lock = true; f.textContent = s.toFixed(2); Snd.play(Math.abs(s - 10) < .5 ? "good" : "bing"); b.textContent = "Stopped"; setTimeout(() => end(s), 2200); } };
  } })]);
  R.sort((a, b) => Math.abs(a[1] - 10) - Math.abs(b[1] - 10));
  await ask({ type: "count", title: `${R[0][0].name} is closest`, html: `<div class="res">${R.map(([p, s], i) => `<div class="${i ? "" : "win"}"><span>${esc(p.name)}</span><span>${s.toFixed(2)} seconds</span></div>`).join("")}</div>`, btns: [{ t: "Carry on", c: "gold" }] }); gain(R[0][0], 4);
}
function simon() {
  return ask({ type: "count", title: "Crack the midnight safe", html: `<p class="big" id="sm" aria-live="polite">Watch closely...</p><div class="pads">${S.players.map((p, i) => `<button class="pad" data-k="${i}" style="background:${COLORS[p.tok]}">${token(p.tok)}${esc(p.name)}</button>`).join("")}</div>`, btns: [{ t: "Give up", v: 0, c: "quiet" }],
    async mount(sh, end) {
      const g = gen, msg = sh.querySelector("#sm"), pads = [...sh.querySelectorAll(".pad")], n = pads.length, T = [3, 4, 5, 6, 7]; let seq = [], lv = 0, lives = 2, pos = 0, live = false;
      const here = () => alive(g) && msg.isConnected;
      const flash = async (i, ms) => { pads[i].classList.add("lit"); Snd.play("pad", i); await sleep(ms); pads[i].classList.remove("lit"); };
      const show = async () => { live = false; msg.textContent = `Lock ${lv + 1} of 5. Watch...`; await sleep(900); for (const i of seq) { if (!here()) return; await flash(i, 430); await sleep(150); } if (!here()) return; pos = 0; live = true; msg.textContent = "Your turn. Tap only your own button."; };
      const grow = () => { while (seq.length < T[lv]) seq.push(rnd(n)); };
      pads.forEach((b, i) => b.onpointerdown = async () => {
        if (!live) return; flash(i, 170);
        if (i !== seq[pos]) { live = false; lives--; Snd.play("bad"); if (!lives) { msg.textContent = lv > 2 ? "The safe jams, but a few sparks fall out." : "The safe slams shut!"; await sleep(2000); if (here()) end(lv > 2 ? 1 : 0); return; } msg.textContent = "Wrong button! One more chance."; await sleep(1300); seq = []; grow(); if (here()) show(); return; }
        if (++pos === seq.length) { live = false; lv++; if (lv === 5) { msg.textContent = "Click! The safe is open!"; Snd.play("good"); await sleep(1600); if (here()) end(3); return; } msg.textContent = "Click!"; Snd.play("bing"); await sleep(800); seq = seq.slice(); grow(); if (here()) show(); }
      });
      grow(); show();
    } });
}
async function bomb() {
  const cat = draw(BOMB), say = "I've brought you a parcel. It's ticking. That's probably fine. Mwah ha ha!";
  await ask({ type: "count", title: "The ticking parcel", say, html: big("Grab a cushion. That's the bomb. Say an answer, then pass it on. Whoever holds it when it goes BOOM loses 2 sparks. Everyone else wins 1."), btns: [{ t: "Light the fuse", c: "gold" }] });
  await ask({ type: "count", title: "Tick, tick, tick...", html: big(cat) + `<p>No repeats! The cushion can't move until you've said an answer.</p><div class="clockface" id="tk">Tick</div>`, mount(sh, end) { const g = gen, total = 18000 + rnd(27000), t0 = performance.now(); let i = 0; const t = () => { if (!alive(g)) return; const el = performance.now() - t0; if (el >= total) { Snd.play("boom"); return end(); } Snd.play("tick"); $("#tk").textContent = i++ % 2 ? "Tock" : "Tick"; setTimeout(t, Math.max(170, 800 - el / total * 560)); }; t(); } });
  const w = await who({ type: "forfeit", title: "BOOM!", text: "Who's holding the cushion?", none: "Nobody, it was in mid-air" }); if (w[0]) { lose(w[0], 2, true); S.players.filter(p => p !== w[0]).forEach((p, i) => gain(p, 1, i)); }
}
function arena(ps, hub) { const a = document.createElement("div"); a.className = "arena n" + ps.length; a.innerHTML = ps.map(p => `<div class="zone" role="button" aria-label="${esc(p.name)}" style="background:${COLORS[p.tok]}">${token(p.tok)}<span>${esc(p.name)}</span><b></b></div>`).join("") + `<div class="hub" aria-live="assertive">${hub}</div>`; document.body.append(a); return { a, z: [...a.querySelectorAll(".zone")], h: a.querySelector(".hub"), ps }; }
/* ---- tapping games ---- */
const TAP = {
  snow: ["Snowball fight!", "Tap your own corner, or your phone, to throw snowballs at the Count. When he ducks, you'll miss. Knock him down and everyone wins 2 sparks. The best shot wins 2 more."],
  creep: ["Creep past the Count", "Tap your own corner, or your phone, to creep forward while he's asleep. Freeze when he looks, or you'll slide back. First one past wins 4 sparks."],
  rockets: ["Catch the rockets", "Rockets pop up in your corner, or on your phone. Tap as many as you can in 20 seconds. Bombs cost you 2. Most rockets wins 4 sparks."],
  tug: ["Tug of war", "Tap your team's side, or your phone, as fast as you can to pull the rope. Everyone on the winning team gets 3 sparks."],
  tap: ["Tap to midnight", "Ten seconds of the fastest tapping you can do. Most taps wins 4 sparks."]
};
async function tapGame(id, card) {
  const [t, text] = TAP[id], g = gen; await ask({ type: card ? "count" : "all", title: t, ...card, html: big(text), btns: [{ t: "We're ready", c: "gold" }] }); if (!alive(g)) return; let w = null;
  if (id === "snow") { const r = await snowfight(S.players); if (!r || !alive(g)) return; if (r.down) S.players.forEach((p, i) => gain(p, 2, i)); w = r.best; if (w) gain(w, 2, r.down); return; }
  if (id === "tug") { const r = await tug(); if (alive(g)) (r || []).forEach((p, i) => gain(p, 3, i)); return; }
  w = await { creep, rockets, tap: taprace }[id](S.players); if (w && alive(g)) gain(w, 4);
}
/* every corner's taps go to tap(i, event) until the game stops. Fingers on different corners all count at once */
function tapArena(ps, hub, tap) { const A = arena(ps, hub), G = { ...A, live: false }; A.z.forEach((z, i) => z.onpointerdown = e => { e.preventDefault(); if (G.live) { tap(i, e, z); z.classList.add("hit"); setTimeout(() => z.classList.remove("hit"), 60); } }); Live.pad(G, ps, "tap"); return G; }
async function countIn(A) { await sleep(1500); for (const c of [3, 2, 1]) { A.h.textContent = c; Snd.play("bing"); await sleep(750); } A.live = true; A.a.classList.add("live"); }
async function finishArena(A, text) { A.live = false; A.a.classList.remove("live"); Snd.play("bong"); A.h.textContent = text; await sleep(2300); A.a.remove(); }
const topOf = (ps, n) => { const m = Math.max(...n); return m > 0 && n.filter(x => x === m).length === 1 ? ps[n.indexOf(m)] : null; };
async function snowfight(ps) {
  const g = gen, need = 40 * ps.length, n = ps.map(() => 0); let hits = 0, duck = false;
  const A = tapArena(ps, `<span class="face">${countSVG()}</span><i class="meter"><b></b></i>`, (i, e, z) => {
    const b = document.createElement("i"), h = A.h.getBoundingClientRect(); b.className = "ball"; b.style.cssText = `left:${e.clientX || 0}px;top:${e.clientY || 0}px;--x:${h.left + h.width / 2 - (e.clientX || 0)}px;--y:${h.top + h.height / 2 - (e.clientY || 0)}px`; A.a.append(b); setTimeout(() => b.remove(), 260);
    if (duck) { z.querySelector("b").textContent = "Missed!"; return; } n[i]++; hits++; z.querySelector("b").textContent = n[i]; if (hits % 6 === 0) Snd.play("crack"); A.h.querySelector(".meter b").style.width = Math.min(100, hits / need * 100) + "%";
  });
  A.a.classList.add("snowy"); await sleep(1800); A.live = true; A.a.classList.add("live"); Snd.play("bing"); const ducks = [3 + rnd(3), 8 + rnd(3)];
  for (let s = 0; s < 14 && hits < need; s++) { duck = ducks.some(d => s === d || s === d + 1); A.a.classList.toggle("duck", duck); Snd.play("tick"); for (let j = 0; j < 5 && hits < need; j++) await sleep(200); if (!alive(g)) { A.a.remove(); return null; } }
  const down = hits >= need, best = topOf(ps, n); A.a.classList.toggle("down", down); await finishArena(A, down ? "He's down!" : "He got away!"); return { down, best };
}
async function creep(ps) {
  const g = gen, GOAL = 40, n = ps.map(() => 0); let look = false, seen = 0, win = null;
  const show = i => { A.z[i].querySelector("b").textContent = `${Math.round(n[i] / GOAL * 100)}%`; A.z[i].style.setProperty("--go", n[i] / GOAL * 100 + "%"); };
  const A = tapArena(ps, "Ready?", (i, e) => { if (win) return; if (look) { if (performance.now() - seen < 380 || e.phone && !e.saw) return; n[i] = Math.max(0, n[i] - 6); A.z[i].classList.add("out"); setTimeout(() => A.z[i].classList.remove("out"), 260); Snd.play("bad"); } else if (++n[i] >= GOAL) win = ps[i]; show(i); });
  A.a.classList.add("creep"); await countIn(A); const t0 = performance.now();
  while (!win && performance.now() - t0 < 45000) {
    look = false; A.h.classList.remove("go"); A.h.innerHTML = "Zzz...<small>Creep!</small>"; for (let t = 1200 + rnd(2600); t > 0 && !win; t -= 100) await sleep(100); if (win) break;
    look = true; seen = performance.now(); A.h.classList.add("go"); A.h.innerHTML = "👀<small>Freeze!</small>"; Snd.play("bing"); for (let t = 1100 + rnd(900); t > 0; t -= 100) await sleep(100); if (!alive(g)) { A.a.remove(); return null; }
  }
  win ||= topOf(ps, n); await finishArena(A, win ? `${win.name} got past!` : "Nobody got past"); return win;
}
async function rockets(ps) {
  const g = gen, n = ps.map(() => 0), A = tapArena(ps, "Ready?", () => {}); A.a.classList.add("small"); const pad = Live.pad(A, ps, "rockets"), score = (i, d) => { if (!A.live) return; n[i] = Math.max(0, n[i] + d); A.z[i].querySelector("b").textContent = n[i]; }; if (pad) pad.rocket = score; await countIn(A);
  const spawn = i => {
    const z = A.z[i]; z.querySelector(".tgt")?.remove(); if (!A.live) return; const b = document.createElement("button"), bomb = Math.random() < .22, r = z.getBoundingClientRect(), S0 = Math.min(96, r.width * .36, r.height * .36); let x, y, k = 0;
    do { x = 6 + Math.random() * (r.width - S0 - 12); y = 6 + Math.random() * (r.height - S0 - 12); } while (++k < 20 && Math.hypot(r.left + x + S0 / 2 - innerWidth / 2, r.top + y + S0 / 2 - innerHeight / 2) < A.h.offsetWidth / 2 + S0 * .7);
    b.className = "tgt"; b.textContent = bomb ? "💣" : "🚀"; b.setAttribute("aria-label", bomb ? "Bomb" : "Rocket"); b.style.cssText = `left:${x}px;top:${y}px;width:${S0}px;height:${S0}px;font-size:${S0 * .66}px`; z.append(b);
    const id = setTimeout(() => b.isConnected && spawn(i), bomb ? 1100 : 1700); b.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); if (!A.live) return; clearTimeout(id); n[i] = Math.max(0, n[i] + (bomb ? -2 : 1)); z.querySelector("b").textContent = n[i]; Snd.play(bomb ? "boom" : "tap"); spawn(i); };
  };
  ps.forEach((p, i) => Live.has(p) || spawn(i)); for (let s = 20; s > 0; s--) { A.h.textContent = s; await sleep(1000); if (!alive(g)) { A.live = false; A.a.remove(); return null; } }
  A.live = false; A.z.forEach(z => z.querySelector(".tgt")?.remove()); const w = topOf(ps, n); await finishArena(A, w ? `${w.name} wins!` : "It's a tie!"); return w;
}
async function tug() {
  const g = gen, grown = shuffle(S.players.filter(p => p.role === "adult")), young = shuffle(S.players.filter(p => p.role !== "adult")), L = [], R = []; [...grown, ...young].forEach((p, i) => ([L, R, R, L][i % 4]).push(p)); // share the grown-ups out
  const teams = [L, R], nm = t => t.map(p => p.name).join(" and "); let pos = 0;
  const A = tapArena(teams.map(t => ({ name: nm(t), tok: t[0].tok, players: t })), "Ready?", i => { pos += i ? 1 : -1; A.a.style.setProperty("--pull", Math.max(-1, Math.min(1, pos / 28))); });
  A.a.classList.add("tug", "small"); await countIn(A); let left = 20;
  while (left > 0 && Math.abs(pos) < 28) { A.h.textContent = Math.ceil(left); await sleep(200); left -= .2; if (!alive(g)) { A.a.remove(); return null; } }
  const w = pos ? teams[pos > 0 ? 1 : 0] : null; await finishArena(A, w ? `${nm(w)} win!` : "It's a draw!"); return w;
}
async function quickdraw(ps) {
  const g = gen, A = arena(ps, "Wait for the BONG"), out = new Set(); let live = false, win = null, best = Infinity, bongAt = 0, soon = 0, fin; const over = new Promise(r => { fin = r; });
  A.z.forEach((z, i) => z.onpointerdown = e => { e.preventDefault(); if (out.has(i) || win && !soon) return; if (live && (!e.phone || e.saw)) { const ms = e.phone && e.ms > 0 ? e.ms : performance.now() - bongAt; if (ms < best) { best = ms; win = ps[i]; } if (!soon) soon = setTimeout(() => { soon = 0; A.z[ps.indexOf(win)].querySelector("b").textContent = "First!"; fin(); }, Live.any() ? 350 : 0); } else { out.add(i); z.classList.add("out"); z.querySelector("b").textContent = "Too early!"; Snd.play("bad"); if (out.size === ps.length) fin(); else if (ps.length === 2) { win = ps[1 - i]; fin(); } } });
  Live.pad(A, ps, "draw"); (async () => { await sleep(2200); for (const w of shuffle(["BING", "BUNG", "DONG", "BANG"]).slice(0, rnd(4))) { if (win || out.size === ps.length) return; A.h.textContent = w + "!"; Snd.play("bing"); await sleep(700); if (win) return; A.h.textContent = "..."; await sleep(700 + rnd(1800)); } await sleep(500 + rnd(2200)); if (win || out.size === ps.length) return; live = true; bongAt = performance.now(); A.h.textContent = "BONG!"; A.h.classList.add("go"); Snd.play("bong"); })();
  await Promise.race([over, sleep(45000)]); if (!alive(g)) { A.a.remove(); return null; } A.h.textContent = win ? win.name + " wins!" : "Nobody wins"; await sleep(1900); A.a.remove(); return win;
}
async function taprace(ps) {
  const g = gen, N = new Map();
  const size = ps.every(Live.has) ? ps.length : 2;
  for (let i = 0; i < ps.length; i += size) {
    const pair = ps.slice(i, i + size), A = arena(pair, "Ready?"), n = pair.map(() => 0); let live = false;
    A.z.forEach((z, j) => z.onpointerdown = e => { e.preventDefault(); if (!live) return; n[j]++; z.querySelector("b").textContent = n[j]; z.classList.add("hit"); setTimeout(() => z.classList.remove("hit"), 60); });
    Live.pad(A, pair, "tap"); await sleep(1800); for (const c of [3, 2, 1]) { A.h.textContent = c; Snd.play("bing"); await sleep(800); }
    live = true; A.h.classList.add("go"); for (let s = 10; s > 0; s--) { A.h.textContent = s; Snd.play("tick"); await sleep(1000); } live = false; Snd.play("bong"); A.h.textContent = "Stop!"; pair.forEach((p, j) => N.set(p, n[j])); await sleep(2000); A.a.remove(); if (!alive(g)) return null;
  }
  const r = [...N].sort((a, b) => b[1] - a[1]), tie = r[1] && r[0][1] === r[1][1];
  await ask({ type: "duel", title: tie ? "It's a tie!" : `${r[0][0].name} wins!`, html: `<div class="res">${r.map(([p, c], i) => `<div class="${i || tie ? "" : "win"}"><span>${esc(p.name)}</span><span>${c} taps</span></div>`).join("")}</div>`, btns: [{ t: "Carry on", c: "gold" }] }); return tie ? null : r[0][0];
}

/* everybody looks at a new mission at the same moment */
async function secondHalf() {
  const rest = S.missions === 2 ? await onPhones(S.players, p => ({ title: "Your new secret mission", html: big(p.m) + (S.tr && S.players[S.tr.i] === p ? tasksHTML(S.tr.jobs.map(i => TASKS[i][0])) : "") + "<p>Read every word and keep a straight face. It's saved under My secrets.</p>", btns: [{ t: "I've read it", c: "gold" }] }), "New secret missions", "Read your new mission on your phone. Don't let anyone see.") : new Map();
  S.players.forEach(p => { if (rest.has(p)) sendSecrets(p); }); const need = S.players.filter(p => !rest.has(p)), here = need.filter(p => !p.q?.own); if (!need.length) return;
  if (here.length < need.length) await ask({ type: "count", title: "New secret missions", html: big(`${here.length || rest.size ? need.filter(p => p.q?.own).map(p => p.name).join(" and ") + ", open" : "Everybody, open"} your own screen and tap “It's after half-time”.`) + "<p>Read every word, keep a straight face, and don't let anyone see.</p>", btns: [{ t: "Done", c: "gold" }] });
  if (here.length) { await tvOff(here.length > 1 ? "Some of you are" : here[0].name + " is"); for (const p of here) if (p.q) { await passTo(p, "You have a new secret mission. Read every word."); await secrets(p, true); } await tvOn(); }
}

/* ---- turns ---- */
let popWaiter = null, idle = false; // idle: waiting for a tap beside the board, so it is safe to open a card
async function begin(resumed) {
  const g = ++gen; Live.clear(); S.pause = false; S.over = false; kept = null; shots = resumed ? store.get("photos", []) : []; if (!resumed) store.del("photos"); table(); keepAwake();
  if (!resumed) { await entrance(); await ask({ type: "count", title: "The Count has stolen midnight", say: fill(COUNT.hello, ctx(P())), html: `<p class="big">Win sparks on the board. If the family has ${goal()} between you when the clock strikes, the fireworks light and midnight is saved.</p><p>Pick up the trinkets he dropped round the board. They're worth sparks at the end, and you can steal them from each other.</p>${S.own ? "<p>Buy the squares you land on. Anyone who lands there pays you rent, or rolls the dice to take the square off you.</p>" : ""}<p>Most sparks wins the night. The winner: ${esc(store.get("prize1", "Chooses the New Year's Day film"))}. Last place: ${esc(store.get("prize2", "Makes the hot chocolates"))}.</p>`, btns: [{ t: "Take it back!", c: "gold" }] }); }
  while (alive(g)) {
    if (S.el >= S.len) return finale(g);
    if (!S.env && S.turns >= S.players.length) { await envelopes(); if (!alive(g)) return; }
    if (!S.half && S.el >= S.len / 2) { await entrance(); if (S.missions === 1) { await ask({ type: "count", title: "Half-time confessions", say: "Before you eat, a little honesty. Who has been behaving strangely?", html: big("Time to reveal your secret missions."), btns: [{ t: "Confess", c: "gold" }] }); await missionReveal("Secret mission"); S.players.forEach(giveMission); S.missions = 2; save(); } if (!alive(g)) return; S.pause = true; await ask({ type: "count", title: "Half-time", to: [], show: true, say: COUNT.half, html: big(S.endAt ? "Ten minutes, no more. The clock keeps running, so you still finish on time." : "The clock is paused. Top up the drinks, raid the snacks, then come back to beat him.") + "", btns: [{ t: "We're back", c: "gold" }] }); if (S.missions === 2) await secondHalf(); if (!alive(g)) return; S.half = true; S.pause = false; save(); S.players.forEach(sendSecrets); }
    if (!S.late && S.el >= S.len - S.len / 9) { S.late = true; await entrance(); await ask({ type: "count", title: "Double sparks!", say: COUNT.last, html: big("Every win is worth double until the clock strikes."), btns: [{ t: "Quick, roll!", c: "gold" }] }); }
    if (!S.bribed && S.el > S.len * .3 && fund() >= S.goal * .45) await bribe(); else if (!S.tantrum && fund() >= S.goal * .85) await tantrum();
    if (!alive(g)) return; save();
    try { await turn(g); } catch (e) { console.error("Turn skipped", e); if (alive(g)) { Live.clear(); Snd.music(false); $("#sheet").hidden = true; document.querySelectorAll(".arena,#dark").forEach(x => x.remove()); idle = false; } } // one bad card must never end the night
    if (!alive(g)) return;
    if (S.again) { S.again = false; } else S.turn = (S.turn + 1) % S.players.length; S.turns++;
    S.players[S.turn].tag = ""; render();
  }
}
async function turn(g) {
  const p = P(), r = Math.random(), gos = gossip().filter(x => !S.gosSeen.includes(hash(x))), c = ctx(p); let bank = COUNT.start;
  if (S.turns > 3 && gos.length && r < .2) { c.g = pick(gos); if (!/[.!?]$/.test(c.g)) c.g += "."; S.gosSeen.push(hash(c.g.slice(0, -1)), hash(c.g)); bank = COUNT.gossip; }
  else if (p.grudges.length && r < .45) { c.deed = pick(p.grudges).deed; bank = COUNT.grudge; }
  else if (S.turns > 3 && r < .65) bank = COUNT[mood()]; else if (p === leader() && p.sparks > 8 && r < .75) bank = COUNT.leader; else if (p === last() && S.turns > 5 && r < .85) bank = COUNT.last_;
  const line = fill(pick(bank), c); if (clueReady(p) && !p.q.told?.includes(p.q.step)) { (p.q.told ??= []).push(p.q.step); p.isNew = p.q.step > 0 || p.isNew; }
  if (p.jail && (!await tower(p) || !alive(g))) return;
  let popped = false;
  for (;;) {
    $("#act").innerHTML = `<h2>${esc(p.name)}'s turn</h2><p class="say">“${esc(line)}”</p>${p.q?.own && p.isNew && clueReady(p) ? `<p class="note">${esc(p.name)}, there's a clue waiting on your own screen.</p>` : ""}${p.q && !p.q.own && p.q.step === 1 && clueReady(p) ? `<p class="note">A note for ${esc(p.name)} has fallen out of the clock: <b>${esc(p.q.steps[1].code)}</b></p>` : ""}<div class="go"><button class="btn" id="roll">Roll the dice</button>${p.q && !(p.q.own && Live.has(p)) ? `<button class="btn ${p.isNew ? "gold" : "quiet"}" id="sec">${p.q.own ? "Enter a code" : p.isNew ? "My secrets (new)" : "My secrets"}</button>` : ""}</div>`; if (!popped && S.turns && Math.random() < .55) speak(line);
    idle = true; const what = await new Promise(res => { $("#roll").onclick = () => res("roll"); if ($("#sec")) $("#sec").onclick = () => res("sec"); popWaiter = () => { if ($("#sheet").hidden && S.el < S.len) res("pop"); }; }); idle = false; popWaiter = null; if (!alive(g)) return;
    if (what === "roll") break; popped = true; if (what === "sec") { await secrets(p); if (!alive(g)) return; continue; } await timedPop(); if (!alive(g)) return;
  }
  hush(); const n = S.dice?.shift() || 1 + rnd(6); Snd.play("dice"); $("#act").innerHTML = `<div id="dd">${die(6)}</div>`; $("#dd svg").classList.add("roll");
  for (let i = 0; i < 6; i++) { await sleep(110); if (!alive(g)) return; $("#dd").innerHTML = die(1 + rnd(6)); $("#dd svg").classList.add("roll"); } $("#dd").innerHTML = die(n);
  const a = (p.pos + n) % 24, b = (p.pos - n + 24) % 24, T = i => { const m = S.players.filter(o => o !== p && o.pos === i && o.loot.length); return TYPES[SQUARES[i]].name + (S.loot[i] === undefined ? "" : " " + icon(S.loot[i])) + (!S.own || !i ? "" : !S.land[i] ? "<small>For sale</small>" : `<small>${mineAt(i) === p ? "Yours" : `${esc(mineAt(i).name)}'s: rent ${rentAt(i)}`}</small>`) + (m.length ? `<small>Steal from ${esc(m.map(o => o.name).join(" or "))}</small>` : ""); };
  $("#glow").innerHTML = [a, b].map(i => { const [x, y] = pol(i * Math.PI / 12, 418); return `<circle cx="${f1(x)}" cy="${f1(y)}" r="66" fill="none" stroke="#fff" stroke-width="9"/>`; }).join("");
  idle = true; const dir = await new Promise(res => {
    $("#act").innerHTML = `<div class="way"><div id="dd">${die(n)}</div><h2>Which way, ${esc(p.name)}?</h2></div><div class="row"><button class="btn plain" id="back"><small>Back ${n}</small>${T(b)}</button><button class="btn" id="fwd"><small>Forward ${n}</small>${T(a)}</button></div>`;
    $("#fwd").onclick = () => res(1); $("#back").onclick = () => res(-1);
    $("#board").onclick = e => { const i = +(e.target.closest(".sq")?.dataset.i ?? -1); if (i === a) res(1); else if (i === b) res(-1); };
  });
  idle = false; if (!alive(g)) return; $("#board").onclick = null; $("#glow").innerHTML = ""; $("#act").innerHTML = `<h2>${esc(p.name)} moves ${n}</h2>`;
  for (let i = 0; i < n; i++) { p.pos = (p.pos + dir + 24) % 24; Snd.play("hop", i); place(); if (S.own && dir > 0 && !p.pos && i < n - 1) { p.sparks += 2; float(`${p.name} passes midnight and collects 2 sparks`); render(); } await sleep(230); if (!alive(g)) return; }
  await sleep(250); if (!alive(g)) return; await pickUp(p); if (!alive(g)) return; await pinch(p); if (!alive(g)) return; const here = p.pos; await toll(p); if (!alive(g)) return; await squares[SQUARES[here]](p); if (alive(g)) await claim(p, here);
}

/* ---- the end ---- */
async function finale(g) {
  S.over = true; S.rule = ""; S.late = false; S.fin ??= {}; const F = S.fin; save(); render(); $("#act").innerHTML = "<h2>The clock has struck</h2>"; await entrance();
  if (S.tr && !S.tr.done && S.missions === 2) { await unmask(); if (!alive(g)) return; }
  if (S.players.some(p => p.m)) { await missionReveal("Secret mission"); if (!alive(g)) return; } if (S.env && !F.vault) { await vault(); if (!alive(g)) return; }
  await treasure(); if (!alive(g)) return; if (!F.loot) await countLoot(); if (!alive(g)) return; await entrance();
  if (S.players.some((p, i) => !F["bet" + i])) await ask({ type: "count", title: "The final bet", say: COUNT.end, html: big("Everyone gets one last question. Choose your bet before you see it. Right wins your bet again. Wrong loses it."), btns: [{ t: "Bring it on", c: "gold" }] });
  for (const [i, p] of S.players.entries()) {
    if (F["bet" + i]) continue; S.turn = i; render(); const half = Math.ceil(p.sparks / 2);
    const bet = await ask({ type: "mid", title: `${p.name}, place your bet`, to: [p], html: big(`You have ${s_(p.sparks)}.`), btns: [{ t: "Play it safe: 2", v: Math.min(2, p.sparks), c: "plain" }, { t: `Half: ${half}`, v: half }, { t: `Everything: ${p.sparks}`, v: p.sparks, c: "gold" }] }); if (!alive(g)) return;
    p.boost = false; if (await askQ(p, "The final question", `${p.name} is playing for ${s_(bet)}.`)) { p.st.q++; gain(p, bet); } else if (alive(g)) lose(p, bet); if (!alive(g)) return; F["bet" + i] = 1; save();
  }
  const won = fund() >= goal(), w = by(p => p.sparks);
  if (!won) { await entrance(); await ask({ type: "count", title: `${fund()} sparks. You needed ${goal()}.`, say: COUNT.lost, html: big("On three, everybody shout HAPPY NEW YEAR as loudly as you can."), btns: [{ t: "We shouted!", c: "gold" }] }); }
  if (!alive(g)) return; if (await strike(g, 10, "Crown the winner")) end(w, won);
}
async function strike(g, from, next) {
  const F = $("#full"); F.hidden = false;
  for (let i = from; i > 0; i--) { F.innerHTML = `<div class="num">${i}</div>`; Live.big(i); Snd.play(i < 4 ? "bong" : "bing"); await sleep(1000); if (!alive(g)) return; }
  Fire.show(26); const y = new Date(Date.now() + 864e5 * 20).getFullYear(); Live.big("XII", `Happy New Year ${y}!`);
  F.innerHTML = `<div class="num" style="font-size:clamp(90px,26vmin,260px)">XII</div><h1>Happy New Year ${y}!</h1><p class="big">Hugs, cheers and a very loud Auld Lang Syne.</p><button class="btn gold" id="crown">${next}</button>`;
  for (let i = 0; i < 4; i++) setTimeout(() => alive(g) && Snd.play("bong"), i * 1200); setTimeout(() => alive(g) && Snd.syne(), 5200);
  await new Promise(r => { $("#crown").onclick = r; }); return alive(g);
}
function end(w, won) {
  S.done = true; store.del("game");
  const F = $("#full"), rank = S.players.slice().sort((a, b) => b.sparks - a.sparks), tied = rank.filter(p => p.sparks === rank[0].sparks);
  const aw = [["dare", "Daredevil", "Dares done"], ["q", "Brainbox", "Questions right"], ["forfeit", "Best sport", "Forfeits done"], ["duel", "Duel champion", "Duels won"], ["late", "Last-minute hero", "Sparks won in the final stretch"], ["mission", "Master spy", "Secret missions done"], ["lock", "Escape artist", "Clues cracked"], ["steal", "Light fingers", "Trinkets taken"], ["war", "Conqueror", "Squares won in battle"], ["pass", "Chief chicken", "Passes used"], ["emoji", "Emoji expert", "Emoji puzzles solved"], ["traitor", "The Count's traitor", ""]].map(([k, t, l]) => { const p = by(o => o.st[k] || 0); return p.st[k] ? [t, p.name, l ? `${l}: ${p.st[k]}` : "Working for him since half-time"] : null; }).filter(Boolean);
  const title = tied.length > 1 ? `${tied.map(p => p.name).join(" and ")} share it!` : `${w.name} wins the night!`;
  const rec = { at: Date.now(), title, won, scores: rank.map(p => [p.name, p.sparks, p.tok]), awards: aw, capsule: S.capsule }; store.del("photos"); saveKeep(rec);
  F.innerHTML = `<div class="end"><h1>${esc(title)}</h1><p style="text-align:center">${won ? "The fireworks are lit and midnight is saved." : "That shout did it. The Count dropped midnight and ran."}</p><div class="podium">${rank.map((p, i) => `<div class="pl ${i ? "" : "on"}">${token(p.tok)}<span><strong>${esc(p.name)}</strong></span><b>${p.sparks}</b></div>`).join("")}</div>
  <div class="prizes"><p><b>${esc(tied.map(p => p.name).join(" and "))}:</b> ${esc(store.get("prize1", "Chooses the New Year's Day film"))}</p>${rank.at(-1).sparks < rank[0].sparks ? `<p><b>${esc(rank.at(-1).name)}:</b> ${esc(store.get("prize2", "Makes the hot chocolates"))}</p>` : ""}</div>
  <div class="two"><section><h3>The Count's awards</h3><ul>${aw.map(([t, n, d]) => `<li><strong>${esc(t)}: ${esc(n)}</strong><br>${esc(d)}</li>`).join("")}</ul></section>${S.capsule.length ? `<section><h3>The time capsule</h3><ul>${S.capsule.map(c => `<li>${esc(c.q)}<br><strong>${esc(c.n)}: ${esc(c.a)}</strong></li>`).join("")}</ul></section>` : ""}</div>
  <section id="gal" hidden></section>
  <div class="btns"><button class="btn gold" id="keep">${Live.any() ? "Open your keepsake and send it to every phone" : "Open your keepsake"}</button><button class="btn plain" id="again">Play again</button><button class="btn plain" id="mn">Count down to the real midnight</button></div></div>`;
  Live.big("", title, rank.map(p => `${p.name}: ${p.sparks}`)); F.style.placeContent = "start center"; speak(won ? fill(COUNT.won, { winner: tied.length > 1 ? "All of you" : w.name }) : "Argh! My ears! Take it! Take your midnight! Happy New Year. Ugh.");
  gallery(rec); $("#keep").onclick = () => keepsake(rec); $("#again").onclick = () => { F.style.placeContent = ""; setup(); }; $("#mn").onclick = () => midnight();
}

/* ---- a keepsake picture of the night, to open again next year ---- */
function keeps() { return store.get("keepsakes", []); }
async function keepsakeCanvas(r) {
  const W = 1200, M = 70, c = document.createElement("canvas"), x = c.getContext("2d"), D = "Limelight, Didot, Georgia, serif", U = "Figtree, system-ui, sans-serif";
  try { await Promise.race([Promise.all([document.fonts.load("60px Limelight"), document.fonts.load("700 30px Figtree")]), sleep(2500)]); } catch {}
  const img = svg => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); setTimeout(() => ok(null), 2500); i.src = "data:image/svg+xml," + encodeURIComponent(svg.replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" `)); });
  const count = await img(countSVG()), toks = await Promise.all(TOKENS.map((_, i) => img(token(i)))), pics = (await Promise.all((r.photos || []).map(d => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); setTimeout(() => ok(null), 4000); i.src = d; })))).filter(Boolean), date = new Date(r.at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const wrap = (t, w) => { const out = [""]; for (let word of String(t).split(/\s+/)) { while (x.measureText(word).width > w) { let n = word.length; while (x.measureText(word.slice(0, n)).width > w) n--; out.push(word.slice(0, n)); word = word.slice(n); } const l = out.at(-1), j = l ? l + " " + word : word; x.measureText(j).width > w ? out.push(word) : out[out.length - 1] = j; } return out.filter(Boolean); };
  const paint = real => {
    let y = 0; const text = (t, X, f, col, w, lh) => { x.font = f; x.fillStyle = col; for (const l of wrap(t, w)) { if (real) x.fillText(l, X, y); y += lh; } };
    const box = (X, Y, w, h, col) => { if (!real) return; x.fillStyle = col; x.beginPath(); x.roundRect ? x.roundRect(X, Y, w, h, 22) : x.rect(X, Y, w, h); x.fill(); };
    x.textBaseline = "top"; if (real) { x.fillStyle = "#06343a"; x.fillRect(0, 0, W, c.height); if (count) { const k = 330 / Math.max(count.width, count.height); x.drawImage(count, W - M - count.width * k, 40, count.width * k, count.height * k); } }
    y = 80; text("The midnight heist", M, `82px ${D}`, "#fff0d2", 720, 88); y += 8; text(date, M, `700 34px ${U}`, "#ffcf5c", 720, 44); y += 6; text(r.title + (r.won ? " The fireworks were lit and midnight was saved." : " One enormous shout saved midnight."), M, `500 30px ${U}`, "#fff0d2", 700, 40);
    y = Math.max(y + 30, 400);
    r.scores.forEach(([n, s, t], i) => { box(M, y, W - 2 * M, 84, i ? "#0b4a50" : "#ffcf5c"); if (real) { if (toks[t]) x.drawImage(toks[t], M + 16, y + 10, 64, 64); x.fillStyle = i ? "#fff0d2" : "#352300"; x.font = `800 36px ${U}`; x.fillText(n, M + 100, y + 23); x.font = `46px ${D}`; x.textAlign = "right"; x.fillText(s, W - M - 28, y + 18); x.textAlign = "left"; } y += 96; });
    if (pics.length) {
      y += 24; text("The night in pictures", M, `48px ${D}`, "#fff0d2", 1000, 66); const cols = [1, 1, 2, 3, 2, 3, 3][pics.length], w = (W - 2 * M - 20 * (cols - 1)) / cols, h = cols === 1 ? w * .75 : w;
      pics.forEach((p, i) => { if (!real) return; const X = M + (i % cols) * (w + 20), Y = y + Math.floor(i / cols) * (h + 20), k = Math.max(w / p.width, h / p.height), sw = w / k, sh = h / k; x.fillStyle = "#fff"; x.fillRect(X, Y, w, h); x.drawImage(p, (p.width - sw) / 2, (p.height - sh) * .4, sw, sh, X + 8, Y + 8, w - 16, h - 16); }); y += Math.ceil(pics.length / cols) * (h + 20);
    }
    const half = (W - 2 * M - 24) / 2;
    if (r.awards.length) { y += 24; text("The Count's awards", M, `48px ${D}`, "#fff0d2", 1000, 66); for (let i = 0; i < r.awards.length; i += 2) { const top = y; let low = y; const draw = (paintIt, j, h) => { const [t, n, d] = r.awards[j], X = M + (j % 2) * (half + 24); if (paintIt) box(X, top, half, h, "#0b4a50"); const was = real; real = paintIt; y = top + 20; text(`${t}: ${n}`, X + 24, `800 28px ${U}`, "#fff0d2", half - 48, 36); text(d, X + 24, `500 25px ${U}`, "#cfe6dc", half - 48, 34); real = was; low = Math.max(low, y + 16); }; const js = [i, i + 1].filter(j => j < r.awards.length); js.forEach(j => draw(false, j)); if (real) js.forEach(j => draw(true, j, low - top)); y = low + 16; } }
    if (r.capsule.length) { y += 24; text("What we said would happen", M, `48px ${D}`, "#fff0d2", 1000, 60); text("Tick the ones that came true.", M, `500 27px ${U}`, "#ffcf5c", 1000, 50); for (const p of r.capsule) { const top = y, go = () => { y = top + 22; text(p.q, M + 100, `500 27px ${U}`, "#4a3d22", W - 2 * M - 130, 36); text(`${p.n}: ${p.a}`, M + 100, `800 32px ${U}`, "#08282c", W - 2 * M - 130, 42); y += 18; }; const was = real; real = false; go(); real = was; if (real) { box(M, top, W - 2 * M, y - top, "#fff0d2"); x.strokeStyle = "#08282c"; x.lineWidth = 5; x.strokeRect(M + 28, top + 28, 44, 44); go(); } y += 16; } }
    y += 24; text(r.capsule.length ? "Open this again next New Year's Eve and see who was right." : "Same time next year?", M, `700 28px ${U}`, "#7fe0c3", W - 2 * M, 38); return y + 50;
  };
  c.width = W; c.height = 10; c.height = Math.ceil(paint(false)); paint(true); return c;
}
async function keepsake(r) {
  if ($("#keepv")) return; const F = document.createElement("div"); F.id = "keepv"; F.innerHTML = `<div><h1>Your keepsake</h1><p class="big">Press and hold the picture, then choose Save to Photos.</p><p id="kmsg" role="status">Drawing it now...</p><div class="btns"><button class="btn gold" id="ksave" hidden>Save the picture</button><button class="btn plain" id="kback">Close</button></div></div>`; document.body.append(F);
  const done = new Promise(ok => { F.querySelector("#kback").onclick = () => { F.remove(); ok(); }; }), msg = F.querySelector("#kmsg");
  try {
    const c = await keepsakeCanvas(r), i = new Image(); i.alt = `${r.title} ${r.scores.map(([n, s]) => `${n} ${s}`).join(", ")}. ${r.capsule.map(p => `${p.q} ${p.n}: ${p.a}`).join(" ")}`; i.src = c.toDataURL("image/png"); F.firstChild.append(i); if (S && Live.any()) { kept = { id: Date.now(), d: c.toDataURL("image/jpeg", .75) }; S.players.forEach(sendKeepsake); }
    msg.textContent = r.sample ? "This one is just an example." + (kept ? " It's on everyone's phone too." : "") : kept ? "It's on everyone's phone too. Save it somewhere safe, because this iPad may clear its own copy before next year." : "Save it somewhere safe. This iPad may clear its own copy before next year.";
    window.claude?.use?.("downloads").then(d => { const b = F.querySelector("#ksave"); if (!d) return; b.hidden = false; b.onclick = async () => { try { await d.save({ filename: "midnight-heist-keepsake.png", data: await new Promise(k => c.toBlob(k, "image/png")) }); msg.textContent = "Saved."; } catch { msg.textContent = "That didn't save. Press and hold the picture instead."; } }; }).catch(() => {});
  } catch (e) { console.error(e); msg.textContent = "The picture couldn't be drawn. Take a screenshot of the results instead."; }
  return done;
}

/* ---- a ten-minute practice: one of everything, with made-up cards and nothing saved ---- */
async function practice() {
  const nm = [0, 1, 2, 3].map(i => $("#name" + i).value.trim()), rl = [0, 1, 2, 3].map(i => $("#role" + i).value), players = seats(nm, rl);
  if (players.length < 2) { $("#serr").textContent = "You need at least two players."; return; }
  Snd.on(); unlockVoice(); if (nm.some(Boolean)) { store.set("names", nm); store.set("roles", rl); } store.sand = new Map();
  S = upgrade({ players, turn: 0, turns: 0, el: 0, len: 10, endAt: 0, next: 1e9, queue: [], rule: "", half: true, late: false, seen: [], capsule: [], own: true, practice: true, bribed: true, tantrum: true });
  const g = ++gen; Live.clear(); S.pause = false; S.over = false; kept = null; shots = []; table(); keepAwake(); let n = 0; const parts = 8;
  const part = async (t, html) => { n++; const v = await ask({ type: "all", title: `${n} of ${parts}: ${t}`, html, btns: [{ t: "Show me", v: 1, c: "gold" }, { t: "Skip this", v: 0, c: "plain" }] }); return v && alive(g); };
  const go = async (i, pos, dice) => { S.turn = i % players.length; P().pos = pos; S.dice = [dice]; render(); await turn(g); S.turns++; };
  await entrance(); await ask({ type: "count", title: "A quick practice", say: "Practising? How sweet. It won't help you. I have been wicked for three hundred years.", html: big("This shows you the main parts of the game in about ten minutes.") + "<p>The cards are made up, so your real ones stay a surprise. Nothing here is saved. If you can hear the Count, the sound is working.</p>", btns: [{ t: "Let's go", c: "gold" }] }); if (!alive(g)) return;
  if (await part("A turn", big("Roll the dice, then choose which way round to go. This time you'll pick up a trinket and land on a question. If you like the square, you can buy it."))) { S.loot = { 1: 3, 5: 1 }; await go(0, 3, 2); } if (!alive(g)) return;
  if (await part("Dares", big("You'll land on someone else's square first, so pay the rent or fight for it. Then do the dare, and everyone else decides how it went."))) { S.land[7] = { o: 0, n: 1 }; S.land[13] = { o: 0, n: 1 }; await go(1, 10, 3); } if (!alive(g)) return;
  if (await part("Lucky stars", big("These are quick, and mostly kind. You'll land on someone too, so you can try to steal a trinket."))) { const o = S.players.filter((_, i) => i !== 2 % S.players.length); [3, 23].forEach((at, i) => { const v = o[i]; if (v) { v.pos = at; if (!v.loot.length) v.loot.push(i); } }); await go(2, 1, 2); } if (!alive(g)) return;
  if (await part("Everyone plays", big("One player lands on it, and all of you join in."))) await go(3, 8, 4); if (!alive(g)) return;
  if (await part("The Count barges in", big("He turns up every six to eight minutes. First he'll make a law. Then he'll test your fingers, start a snowball fight and set some emoji puzzles."))) { for (const id of ["rule1", "draw", "snow", "emoji1"]) { await pop(POPS.find(q => q.id === id)); if (!alive(g)) return; } S.rule = ""; render(); } if (!alive(g)) return;
  if (await part("Secrets on your own screen", big(Live.any() ? "On the night, your own mission and clues turn up on your phone. Try it with one of you now." : "On the night, each of you scans a code to get your own mission and clues. Try it with one phone or iPad now."))) {
    const p = (await who({ type: "all", title: "Who's got a phone or iPad?", none: "" }))[0]; S.turn = S.players.indexOf(p); render();
    if (await ownScreen(p)) { await ask({ type: "all", title: "Crack the first clue", html: big(`${p.name}, choose a secret word, then solve the first clue. A hint is fine.`) + (Live.has(p) ? "<p>It's on your phone, under My secrets. The lock here opens by itself.</p>" : "<p>You'll get a four-digit code to type in on the next card.</p>"), btns: [{ t: Live.has(p) ? "Carry on" : "I've got a code", c: "gold" }] }); if (!Live.has(p)) await enterCode(p); }
    else { await tvOff(p.name + " is"); await sharedScreen(p, []); await secrets(p, true); await tvOn(); }
  } if (!alive(g)) return;
  if (await part("AirPlay", big("If someone can't use their own screen, the game asks you to turn AirPlay off first.") + "<p>If the TV is on, try it now.</p>")) { const was = onTV(); store.set("tv", true); await tvOff("Somebody is"); await tvOn(); store.set("tv", was); } if (!alive(g)) return;
  if (await part("The finale", big("When the clock runs out, you open the vault, bet on one last question and count down to midnight. Here's a short version."))) {
    S.turn = 0; S.over = true; render(); if (await askQ(P(), "The final question", `${P().name} is playing for 3 sparks.`)) gain(P(), 3); if (!alive(g)) return;
    if (!await strike(g, 5, "See an example keepsake")) return; await keepsake({ at: Date.now(), sample: true, photos: bestShots(6).map(x => x.d), won: true, title: `${players[0].name} wins the night!`, scores: players.map((p, i) => [p.name, 40 - i * 7, p.tok]), awards: [["Daredevil", players[1].name, "Dares done: 5"], ["Brainbox", players[0].name, "Questions right: 9"]], capsule: [{ q: "What's the best thing that will happen next year?", n: players[1].name, a: "This is where your predictions will go." }] });
  }
  if (alive(g)) { setup(); await ask({ type: "all", title: "Practice over", html: big("That's everything you need. Nothing from the practice was saved."), btns: [{ t: "Back to the start", c: "gold" }] }); }
}

/* ---- the real midnight ---- */
let mnOn = false, mnDone = false;
function midnight() {
  if (mnOn) return; mnOn = true; const F = document.createElement("div"); F.style.cssText = "position:fixed;inset:0;z-index:55;background:#042429;display:grid;place-content:center;justify-items:center;text-align:center;gap:16px;padding:20px"; F.id = "mid";
  const now = new Date(), T = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1), was = S && S.pause; if (S) S.pause = true; let prev = null;
  const btn = `<button class="btn plain" id="mb">Back to the game</button>`; F.innerHTML = `<h1 id="mt" style="font-size:clamp(30px,5vw,60px)">The real midnight is coming</h1><div id="mc" style="font:400 clamp(64px,17vw,210px)/1 var(--display);color:var(--gold);font-variant-numeric:tabular-nums"></div>${btn}`; document.body.append(F);
  const close = () => { clearInterval(iv); mnOn = false; if (T - Date.now() <= 6e4) mnDone = true; if (S) S.pause = was; F.remove(); };
  const tick = () => { const s = Math.ceil((T - Date.now()) / 1000); if (s === prev) return; prev = s;
    if (s <= 0) { clearInterval(iv); mnDone = true; const y = T.getMonth() === 0 && T.getDate() === 1 ? " " + T.getFullYear() : ""; $("#mt").textContent = "Happy New Year" + y + "!"; $("#mc").textContent = "XII"; Fire.show(40); let n = 0; const b = setInterval(() => { Snd.play("bong"); if (++n >= 12) { clearInterval(b); setTimeout(() => Snd.syne(), 1500); } }, 1400); return; }
    const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; $("#mc").textContent = s <= 60 ? s : (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(s % 60).padStart(2, "0"); if (s <= 10) Snd.play("bing"); };
  const iv = setInterval(tick, 100); tick(); $("#mb").onclick = close;
}
function realMidnight() { const d = new Date(); if (S && !mnOn && !mnDone && d.getMonth() === 11 && d.getDate() === 31 && d.getHours() === 23 && d.getMinutes() === 59 && !document.querySelector(".arena")) midnight(); }

/* ---- menu ---- */
async function menu() {
  if (!idle || !$("#sheet").hidden) return; const g = gen, was = S.pause; S.pause = true; clock();
  const v = await ask({ type: "mid", title: "Clock paused", to: [], html: `<p>Something not fair? Fix the scores here.</p><div class="adj">${S.players.map((p, i) => `<div><span>${esc(p.name)}</span><button class="btn plain" data-a="${i},-1" aria-label="Take a spark from ${esc(p.name)}">−</button><span id="ad${i}">${p.sparks}</span><button class="btn plain" data-a="${i},1" aria-label="Give a spark to ${esc(p.name)}">+</button></div>`).join("")}</div><details><summary>How to play</summary><ol><li>Roll, then choose which way round the clock to go.</li><li>Do what the square says and win sparks. Swap any dare or forfeit once, or use a pass.</li><li>Land on a trinket to pick it up. Each is worth 2 sparks at the end, and all six different ones are worth 10 more. Land on a player to try to steal one, or win a duel to take one.</li>${S.own ? "<li>Buy a free square for 2 sparks. Anyone landing there pays rent or fights: 2 dice against one for each of your guards, and ties go to you. Land on your own square to add a guard, up to 3. Own three squares in a quarter of the clock, and more than anyone else, and rent there goes up by 2. Squares are worth 2 sparks at the end, and a quarter 5.</li><li>Go forward past midnight to collect 2 sparks.</li>" : ""}<li>When the Count barges in, do what he says.</li><li>On your turn, type in any code you've cracked on your own screen, or tap <b>My secrets</b> if you're sharing the iPad. Phones that joined at the start send their codes in by themselves. Five clues open your lock.</li><li>When the clock runs out, reveal your missions, open the vault, then bet on a final question.</li></ol></details>`,
    btns: [{ t: "Carry on", v: "", c: "gold" }, { t: "Add 10 minutes", v: "more", c: "plain" }, { t: "The Count's voice", v: "voice", c: "plain" }, { t: store.get("bed", true) ? "Turn the music off" : "Turn the music on", v: "bed", c: "plain" }, { t: onTV() ? "Stop AirPlay reminders" : "Turn on AirPlay reminders", v: "tv", c: "plain" }, { t: "Skip to the finale", v: "fin", c: "plain" }, { t: S.practice ? "Stop practising" : "Quit to start", v: "quit", c: "plain" }].filter(b => !S.practice || !/^(more|fin|tv)$/.test(b.v)),
    mount(sh) { sh.querySelectorAll("[data-a]").forEach(b => b.onclick = () => { const [i, d] = b.dataset.a.split(",").map(Number), p = S.players[i]; p.sparks = Math.max(0, p.sparks + d); $("#ad" + i).textContent = p.sparks; render(); }); } });
  if (!alive(g)) return; if (v === "voice") await voicePicker(); if (v === "bed") store.set("bed", !store.get("bed", true)); S.pause = was;
  if (v === "more") { S.len += 10; S.goal += Math.round(5 * S.players.length); if (S.endAt) S.endAt += 6e5; if (S.late && S.el < S.len - S.len / 9) S.late = false; } if (v === "tv") store.set("tv", !onTV());
  if (v === "fin") { S.endAt = 0; S.el = S.len; S.next = 1e9; finaleNow(); return; } save(); if (v === "quit") return setup(); render();
}
function finaleNow() { const g = ++gen; Live.clear(); popWaiter = null; idle = false; $("#board").onclick = null; $("#glow").innerHTML = ""; finale(g); }
let wl = null; async function keepAwake() { try { wl = await navigator.wakeLock.request("screen"); } catch {} }
document.addEventListener("visibilitychange", () => { if (!document.hidden && S) { keepAwake(); Snd.on(); } else if (S && !S.over) save(); });
document.addEventListener("pointerdown", () => Snd.on(), { passive: true });
setup();
}
