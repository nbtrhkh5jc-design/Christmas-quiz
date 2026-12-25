/* The family league: remembers every game's results on the host's device and
   turns them into one running table. The whole league (names, scores and which
   questions have been played) also packs into a link, because Safari can clear
   a website's storage when it hasn't been used for a week. Phones keep a copy
   too, and offer it back when they next join. */
window.League = (() => {
"use strict";
const KEY = "qn-league", COPY = "qn-lgcopy", POINTS = [10, 7, 5, 4, 3, 2], TURNUP = 1;
const get = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } };
const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const fresh = () => ({ id: Math.random().toString(36).slice(2, 10), rev: 0, games: [], champs: [] });
// games: { at: ms, th: theme id, r: [[name, score], ...] }   champs: { name, games, at }
const load = () => { const l = get(KEY, null); return l && Array.isArray(l.games) && Array.isArray(l.champs) ? l : fresh(); };
const save = l => { l.rev = (l.rev || 0) + 1; return set(KEY, l); };
const key = n => String(n).trim().toLowerCase();
const plain = n => String(n ?? "").replace(/\s+/g, " ").trim().slice(0, 16);

function placed(r) { // [{name, score, place, pts}] with ties sharing a place
  const s = r.slice().sort((a, b) => b[1] - a[1]);
  return s.map(([name, score]) => { const place = s.findIndex(x => x[1] === score) + 1; return { name, score, place, pts: POINTS[place - 1] || TURNUP }; });
}
function table(l, upto = l.games.length) {
  const m = new Map();
  l.games.slice(0, upto).forEach(g => placed(g.r).forEach(p => {
    const t = m.get(key(p.name)) || { name: p.name, pts: 0, wins: 0, games: 0, best: 0 };
    t.name = p.name; t.pts += p.pts; t.games++; if (p.place === 1) t.wins++; t.best = Math.max(t.best, p.score); m.set(key(p.name), t);
  }));
  const rows = [...m.values()].sort((a, b) => b.pts - a.pts || b.wins - a.wins || b.best - a.best || a.name.localeCompare(b.name));
  rows.forEach((r, i) => { r.pos = i && rows[i - 1].pts === r.pts && rows[i - 1].wins === r.wins ? rows[i - 1].pos : i + 1; });
  return rows;
}
function tableWithMoves(l) { // adds what the latest game changed
  const now = table(l), n = l.games.length; if (!n) return now;
  const before = new Map(table(l, n - 1).map(r => [key(r.name), r])), last = new Map(placed(l.games[n - 1].r).map(p => [key(p.name), p]));
  now.forEach(r => { const b = before.get(key(r.name)), p = last.get(key(r.name)); r.gain = p ? p.pts : 0; r.mv = b ? b.pos - r.pos : 0; });
  return now;
}
function record(th, results) { const l = load(); l.games.push({ at: Date.now(), th, r: results.map(([n, s]) => [plain(n), s | 0]) }); save(l); return l; }
function removeGame(i) { const l = load(); l.games.splice(i, 1); save(l); }
function rename(from, to) { // renaming to an existing name joins the two together
  to = plain(to); if (!to) return "Type a name first.";
  const l = load(), a = key(from), b = key(to);
  if (a !== b && l.games.some(g => g.r.some(x => key(x[0]) === a) && g.r.some(x => key(x[0]) === b))) return `${from} and ${to} have played in the same game, so they can't be the same person.`;
  l.games.forEach(g => g.r.forEach(x => { if (key(x[0]) === a || key(x[0]) === b) x[0] = to; })); save(l); return "";
}
function crown() {
  const l = load(), t = table(l); if (!t.length) return null;
  const c = { name: t.filter(r => r.pos === 1).map(r => r.name).join(" and "), games: l.games.length, at: Date.now() };
  l.champs.push(c); l.games = []; save(l); return c;
}

/* ----- packing into a link ----- */
const b64 = s => { let b = ""; for (const x of new TextEncoder().encode(s)) b += String.fromCharCode(x); return btoa(b).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const unb64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)));
const qkey = q => (q.emoji || "") + (q.flag || "") + (q.tune || "") + q.q;
function playedBits() {
  const played = get("qn-played", {}), out = {};
  for (const r of ROUNDS) { if (r.custom) continue; let hex = ""; for (let i = 0; i < r.questions.length; i += 4) { let v = 0; for (let k = 0; k < 4; k++) if (r.questions[i + k] && played[qkey(r.questions[i + k])]) v |= 1 << k; hex += v.toString(16); } hex = hex.replace(/0+$/, ""); if (hex) out[r.id] = hex; }
  return out;
}
function encode(l = load()) {
  const names = [], idx = n => { let i = names.indexOf(n); if (i < 0) i = names.push(n) - 1; return i; };
  const g = l.games.map(x => [Math.round(x.at / 6e4), THEMES.ids.indexOf(x.th), x.r.flatMap(([n, s]) => [idx(n), s])]);
  return b64(JSON.stringify({ v: 1, i: l.id, r: l.rev, n: names, g, c: l.champs.map(c => [c.name, c.games, Math.round(c.at / 6e4)]), p: playedBits() }));
}
function decode(code) { // returns null for anything that isn't a well-formed league
  try {
    if (typeof code !== "string" || code.length > 40000) return null;
    const o = JSON.parse(unb64(code.trim())); if (o.v !== 1 || !Array.isArray(o.g) || !Array.isArray(o.n) || !Array.isArray(o.c)) return null;
    const names = o.n.map(plain), num = x => Number.isFinite(x) ? Math.round(x) : 0;
    const games = o.g.slice(0, 500).map(([at, th, r]) => { const res = []; for (let i = 0; i + 1 < r.length; i += 2) if (names[r[i]]) res.push([names[r[i]], num(r[i + 1])]); return { at: num(at) * 6e4, th: THEMES.ids[th] || "everyday", r: res }; }).filter(g => g.r.length);
    const played = {}; for (const [k, v] of Object.entries(o.p || {})) if (/^[0-9a-f]*$/.test(v)) played[k] = v;
    return { league: { id: String(o.i).slice(0, 12), rev: num(o.r), games, champs: o.c.slice(0, 100).map(([n, g, at]) => ({ name: String(n).slice(0, 80), games: num(g), at: num(at) * 6e4 })) }, played };
  } catch { return null; }
}
const fromText = t => { const m = /(?:#league=|^\s*)([A-Za-z0-9_-]{20,})\s*$/.exec(String(t)); return m ? decode(m[1]) : null; };
function restore(d) {
  if (!set(KEY, d.league)) return false;
  const played = get("qn-played", {});
  for (const r of ROUNDS) { const hex = d.played[r.id]; if (!hex) continue; r.questions.forEach((q, i) => { if (parseInt(hex[i >> 2] || "0", 16) >> (i & 3) & 1) played[qkey(q)] = played[qkey(q)] || 1; }); }
  set("qn-played", played); return true;
}
// is this copy worth offering to the host?
function newer(d) { const l = get(KEY, null); return !!d && (d.league.games.length + d.league.champs.length > 0) && (!l || !l.rev || (l.id === d.league.id && d.league.rev > l.rev)); }
const link = () => { const u = new URL(location.href); u.search = ""; u.hash = "league=" + encode(); return u.toString(); };
const keepCopy = code => { if (decode(code)) set(COPY, code); };
const copy = () => get(COPY, "");
return { POINTS, load, table, tableWithMoves, placed, record, removeGame, rename, crown, encode, decode, fromText, restore, newer, link, keepCopy, copy, qkey };
})();
