/* The iPad: runs the game, shows the house, and sends each phone its own private view. */
"use strict";
const Host = (() => {
  const $ = (s, r = document) => r.querySelector(s), app = $("#app"), BANDS = { adult: "Adult", teen: "Teenager", kid: "Child" };
  let S, E, link, code, status = "", sent = {}, seatOf = store.get("seats", {}), phoneOf = {}, keys = {}, rolling = 0, speechT, saveT = 0, inkC;
  const P = id => S.players.find(p => p.pid === id), nm = id => esc(P(id)?.name || "Somebody"), dot = p => `<span class="dot" style="background:${p.color || "#c9f7e4"}">${esc(p.name[0].toUpperCase())}</span>`;
  const set = () => ({ len: "normal", help: true, win: "Chooses the next film", lose: "Makes the hot chocolates", ...store.get("set", {}) });
  const url = () => location.href.split("#")[0] + "#join=" + code;
  const save = () => { store.set("game", S); saveT = Date.now(); };
  /* only redraw a part of the screen when it has changed */
  const put = (sel, html) => { const e = $(sel); if (e && keys[sel] !== html) { keys[sel] = html; e.innerHTML = html; return e; } };

  /* ---- phones ---- */
  function onJoin(id, m) {
    let seat = seatOf[id] && P(seatOf[id]) ? seatOf[id] : P(id) ? id : "";
    if (!seat && m.t === "join") {
      const same = S.players.find(p => p.off && p.name.toLowerCase() === String(m.name || "").trim().toLowerCase());
      if (m.seat && P(m.seat)?.off) seat = m.seat; else if (same) seat = same.pid;
      else if (!S.on && S.players.length < 6) { let n = String(m.name || "Detective").trim().slice(0, 14) || "Detective", k = 2; const base = n; while (S.players.some(p => p.name.toLowerCase() === n.toLowerCase())) n = `${base} ${k++}`; S.players.push({ pid: id, name: n, band: BANDS[m.band] ? m.band : "adult", color: Engine.COLORS[S.players.length], candles: 0 }); seat = id; Snd.play("good"); }
      else return link.send(id, { t: "seats", full: !S.on, l: S.players.filter(p => p.off).map(p => ({ pid: p.pid, name: p.name })) });
      if (seat !== id) { seatOf[id] = seat; store.set("seats", seatOf); }
    }
    if (!seat) return link.send(id, { t: "again" });
    const old = phoneOf[seat]; if (old && old !== id && link.has(old)) { delete seatOf[id]; return link.send(id, { t: "seats", l: S.players.filter(p => p.off).map(p => ({ pid: p.pid, name: p.name })) }); }
    phoneOf[seat] = id; const p = P(seat); p.off = false; if (m.t === "join" && !S.on && seat === id) { if (BANDS[m.band] && m.fresh) p.band = m.band; if (m.fresh && m.name && !S.players.some(q => q !== p && q.name.toLowerCase() === m.name.trim().toLowerCase())) p.name = m.name.trim().slice(0, 14); } sent[seat] = ""; render();
  }
  function onMsg(id, m) {
    const seat = seatOf[id] || id; if (!P(seat) || phoneOf[seat] !== id) return;
    if (m.t === "do" && m.m && !["begin", "skip"].includes(m.m.t) && !(S.pause && !["mark"].includes(m.m.t))) { E.act(seat, m.m); render(); save(); }
    if (m.t === "ink" && S.step?.star === seat && inkC) { const x = inkC.getContext("2d"); if (m.clear) x.clearRect(0, 0, 600, 450); else if (Array.isArray(m.l)) for (const l of m.l.slice(0, 400)) { x.beginPath(); x.moveTo(+l[0], +l[1]); x.lineTo(+l[2], +l[3]); x.stroke(); } }
  }
  const onLost = id => { const seat = seatOf[id] || id, p = P(seat); if (p && phoneOf[seat] === id) { p.off = true; delete phoneOf[seat]; render(); } };
  const push = () => { for (const p of S.players) { const id = phoneOf[p.pid]; if (!id) continue; const v = JSON.stringify(E.view(p.pid)); if (v !== sent[p.pid]) { sent[p.pid] = v; link.send(id, { t: "v", v: JSON.parse(v) }); } } };

  /* ---- things that happen ---- */
  function emit(k, a) {
    if (k === "say") return speech(a); if (k === "dice") { rolling = Date.now(); Snd.play("dice"); } if (k === "hop") Snd.play("hop"); if (k === "turn") Snd.play("turn"); if (k === "claim") Snd.play("turn"); if (k === "caught") Snd.play("good"); if (k === "dog") Snd.play("good"); if (k === "over") { Snd.play("drum"); }
    if (k === "reveal") { Snd.play(a >= 5 ? S.over.solved ? "win" : "thunder" : "drum"); if (a === 5) setTimeout(() => speech(S.over.solved ? WORDS.winEnd.replace("{n}", P(S.over.rank[0].pid).name) : WORDS.loseEnd), 1600); }
    if (k === "step") { if (a === "haunt" || a === "ward") { Snd.play("ghost"); flash(); } if (a === "wrong") Snd.play("bad"); if (a === "final") Snd.play("bong"); if (a === "result") setTimeout(() => Snd.play(S.step?.beat === false ? "bad" : "good"), 50); if (a === "ready") Snd.play("ghost"); }
  }
  const flash = () => { document.body.classList.remove("thunder"); void document.body.offsetWidth; document.body.classList.add("thunder"); };
  function speech(t) { Voice.say(t); const show = () => { const b = $(".speech"); if (!b) return; b.querySelector("p").textContent = t; b.classList.add("show"); clearTimeout(speechT); speechT = setTimeout(() => b.classList.remove("show"), 2500 + t.length * 70); }; setTimeout(show, 60); }

  /* ---- before the game ---- */
  function lobby() {
    if (!$(".lobby")) {
      const o = set(); keys = {}; app.innerHTML = `<main class="host"><div class="lobby"><header class="hero">${Art.ghost}<div><h1>The Ghost of Gloam Hall</h1><p>Lord Gloam has been murdered, and you're the detectives. Work out who did it, with what, and in which room, before six in the morning. His ghost knows the answer. He'd rather you didn't.</p></div></header>
      <section class="panel"><h2>Join on your phone</h2><div class="qr"><div id="qr"></div><div><p>Scan this, or open the same page on your phone, tap "I'm a player" and type:</p><strong id="code"></strong></div></div><p role="alert" id="stat"></p><h2>Detectives</h2><div id="seats" style="display:grid;gap:8px"></div></section>
      <section class="panel"><h2>Tonight's game</h2><label>How long?<select id="len"><option value="practice">10-minute practice</option><option value="short">About 30 minutes</option><option value="normal">About an hour</option><option value="long">About an hour and a half</option></select></label><label class="tick"><input type="checkbox" id="help">Give the younger detectives extra help (easier puzzles are always on)</label><label>The winner<input id="win" maxlength="60" value="${esc(o.win)}"></label><label>Last place<input id="lose" maxlength="60" value="${esc(o.lose)}"></label><button id="go">Start the investigation</button><p id="why" class="muted"></p><div class="btns"><button class="plain" id="how">How to play</button><button class="plain" id="snd">Sound and voice</button><button class="plain" id="ply">I'm a player</button></div></section></div></main>`;
      $("#len").value = o.len; $("#help").checked = o.help; const keep = () => store.set("set", { len: $("#len").value, help: $("#help").checked, win: $("#win").value.trim(), lose: $("#lose").value.trim() }); for (const i of ["len", "help", "win", "lose"]) $("#" + i).onchange = keep;
      $("#go").onclick = () => { keep(); Voice.unlock(); Snd.on(); E.act(null, { t: "begin", len: set().len, help: set().help }); document.activeElement?.blur(); scrollTo(0, 0); render(); save(); }; $("#how").onclick = how; $("#snd").onclick = sound; $("#ply").onclick = () => location.hash = "join";
      $("#seats").onclick = e => { const b = e.target.closest("button"); if (!b) return; const p = P(b.dataset.p); if (b.dataset.a === "x") { link.send(phoneOf[p.pid], { t: "out" }); S.players = S.players.filter(q => q !== p); delete phoneOf[p.pid]; S.players.forEach((q, i) => q.color = Engine.COLORS[i]); } else { const k = Object.keys(BANDS); p.band = k[(k.indexOf(p.band) + 1) % 3]; } render(); save(); };
    }
    put("#qr", qr()); put("#code", code); put("#stat", esc(status));
    put("#seats", S.players.length ? S.players.map(p => `<div class="seat ${p.off ? "off" : ""}">${dot(p)}<b>${esc(p.name)}</b><button class="plain" data-p="${p.pid}" data-a="b" aria-label="Change ${esc(p.name)}'s age group">${BANDS[p.band]}</button><button class="plain" data-p="${p.pid}" data-a="x" aria-label="Remove ${esc(p.name)}">✕</button></div>`).join("") : `<p class="muted">Nobody yet. Two to six people can play, and four is ideal.</p>`);
    $("#go").disabled = S.players.length < 2; put("#why", S.players.length < 2 ? "You need at least two detectives." : "Tap someone's age group to change it.");
  }
  const qr = () => { try { const q = qrcode(0, "M"); q.addData(url()); q.make(); return q.createSvgTag({ cellSize: 4, margin: 3, scalable: true }); } catch { return ""; } };

  /* ---- the main screen ---- */
  const askCards = q => `<div class="cards">${[q.s, q.w, q.r].map(c => Art.card(c)).join("")}</div>`;
  function stage() {
    const st = S.step, p = P(st.p), k = st.k, n = p ? esc(p.name) : ""; if (!p) return "";
    if (k === "roll") return `<h2>${n}'s turn</h2><p>${p.free && p.node[0] === "r" ? `Roll to move, or ask a question in the ${WORDS.rooms[p.node[1]]}.` : "Roll the dice on your phone."}</p>`;
    if (k === "move") return `<h2>${n} is on the move</h2><div class="btns">${Art.die(st.die).replace('class="die"', `class="die ${Date.now() - rolling < 900 ? "roll" : ""}"`)}<p>Up to ${st.n} step${st.n > 1 ? "s" : ""}. Where to?</p></div>`;
    if (k === "ask") return `<h2>${n} is in the ${WORDS.rooms[p.node[1]]}</h2><p>Who do they suspect, and what did they use?</p>`;
    if (k === "show") return `<h2>${n} asks</h2>${askCards(S.qs.find(q => q.id === st.q))}<p>Checking everyone's cards...</p><div class="chips">${S.players.filter(q => q !== p).map(q => { const w = st.has[q.pid] && !st.gave[q.pid]; return `<span class="chip ${w ? "" : "done"}">${dot(q)}${esc(q.name)}${w ? " is choosing" : ""}</span>`; }).join("")}</div>`;
    if (k === "shown") return st.seance ? `<h2>${n} holds a séance</h2><p>And sneaks a look in Lord Gloam's pocket.</p>` : `<h2>${st.cards.length ? st.cards.length === 1 ? "One card shown" : `${st.cards.length} cards shown` : "Nobody has a card"}</h2>${askCards(S.qs.find(q => q.id === st.q))}<p>${st.cards.length ? `${st.cards.map(c => nm(c[0])).join(" and ")} showed ${n} something.` : `Has ${n} cracked it, or is Lord Gloam hiding the card?`}</p>`;
    if (k === "after") return `<h2>${n} is thinking</h2><p>They can make an accusation, or end their turn.</p>`;
    if (k === "find") return `<h2>${n} searches the landing</h2><p>${esc(st.text)}</p>${st.f === "puzzle" && st.ok != null ? `<p><b>${st.ok ? "Solved it! Two candles." : "Wrong answer."}</b></p>` : ""}`;
    if (k === "spook") return `<h2>The ghost of ${n}</h2><p>Choosing somebody to haunt...</p>`;
    return "";
  }
  function table() {
    const st = S.step;
    if (!$(".table")) { keys = {}; app.innerHTML = `<main class="host"><header class="top"><h1>Gloam Hall</h1><div class="night"><span id="clock"></span><div class="bar"><i id="moon"></i></div></div><span class="code">${code}</span><button class="plain" id="menu">Menu</button></header><div class="lawbar" id="law" hidden></div><div class="table"><div class="left"><div class="mapbox">${Art.house()}</div><div class="speech">${Art.ghost}<p>${esc(S.say?.t)}</p></div><section class="panel log" id="log"></section></div><div class="side"><section class="panel stage" id="stage"></section><section class="panel" id="who"></section></div></div></main>`; $("#menu").onclick = menu; $("#stage").onclick = e => { if (e.target.closest("[data-nudge]")) { E.act(null, { t: "skip" }); render(); save(); } }; Snd.bed(true); }
    const c = P(st.p); $("#stage").style.setProperty("--c", c?.color || "#3a2760"); const lost = (st.k === "show" ? Object.keys(st.has).filter(id => !st.gave[id]) : st.p ? [st.p] : []).map(P).filter(p => p?.off), sg = stage(); if (sg) put("#stage", sg + (lost.length ? `<p>${esc(lost[0].name)}'s phone has dropped out. It should come back by itself.</p><button class="plain" data-nudge>Carry on without them</button>` : ""));
    $("#law").hidden = !S.law; put("#law", S.law ? `Lord Gloam's rule: ${esc(S.law.t)}` : "");
    const deckN = Object.keys(S.where).length - 3, turn = S.order[S.at], L = S.order.map(P);
    put("#who", L.map(p => `<div class="pl ${p.pid === turn ? "on" : ""} ${p.off ? "off" : ""}">${dot(p)}<b>${esc(p.name)}${p.ghost ? " 👻" : ""}</b>${Art.candles(p.candles)}<span class="prog" title="Cards crossed off"><i style="width:${Math.min(100, Object.keys(p.seen).length / deckN * 100)}%"></i></span></div>`).join("") + `<small>Green bar: how many cards they've ruled out. Turns go ${S.dir > 0 ? "down" : "up"} this list. Lord Gloam has ${E.handOf("ghost").length} cards in his pocket.${E.handOf("clear").length ? ` The police have already ruled out: ${E.handOf("clear").map(c => Engine.CARDS[c].n).join(", ")}.` : ""}</small>`);
    put("#log", S.log.slice(-4).reverse().map(l => `<div class="${l.k}">${esc(l.t)}</div>`).join(""));
    const G = $("#pawns"), seen = {}; for (const p of S.players) { const [x, y] = Art.at(p.node), room = p.node[0] === "r", i = seen[p.node] = (seen[p.node] ?? -1) + 1, n = S.players.filter(q => q.node === p.node).length; let g = G.querySelector(`[data-p="${p.pid}"]`); if (!g) { g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.dataset.p = p.pid; g.innerHTML = `<ellipse cy="26" rx="22" ry="6" fill="#0007"/><circle r="25" fill="${p.color}" stroke="#1a1028" stroke-width="4"/><text y="10"></text>`; G.append(g); } g.lastChild.textContent = p.ghost ? "👻" : p.name[0].toUpperCase(); g.setAttribute("class", `pawn ${p.pid === turn ? "me" : ""}`); g.style.transform = `translate(${x + (i - (n - 1) / 2) * (room ? 56 : 40)}px,${y + (room ? 0 : -6)}px)`; }
    document.querySelectorAll("#house .room").forEach(g => { g.classList.toggle("locked", "r" + S.fx.lock?.r === g.dataset.r); g.classList.toggle("on", c?.node === g.dataset.r); });
    put("#locks", S.fx.lock ? (([x, y]) => `<text x="${x}" y="${y - 40}" font-size="92" text-anchor="middle">🔒</text>`)(Art.at("r" + S.fx.lock.r)) : "");
    clock(); overlay();
  }
  function clock() { const c = $("#clock"); if (!c) return; const m = Math.floor(E.minute()), h = (20 + Math.floor(m / 60)) % 24, t = `${h % 12 || 12}:${String(Math.floor(m % 60 / 5) * 5).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`, left = Math.ceil((S.len - S.ms) / 6e4); put("#clock", `${t} <span class="muted" style="font-size:16px;font-weight:500">${S.pause ? "Paused" : left > 0 ? `about ${left} minute${left === 1 ? "" : "s"} of play until dawn` : "last turn before dawn"}</span>`); $("#moon").style.left = 1 + m / 600 * 98 + "%"; }

  /* ---- full-screen moments ---- */
  const chips = (l, done) => `<div class="chips" style="justify-content:center">${l.map(p => `<span class="chip ${done(p) ? "done" : ""}">${dot(p)}${esc(p.name)}</span>`).join("")}</div>`;
  function big() {
    const st = S.step, k = st.k, go = (t = "Carry on") => `<button data-go="ok">${t}</button>`;
    if (k === "intro") return `${Art.ghost}<h2>Welcome to Gloam Hall</h2><p class="say">${esc(WORDS.open)}</p><p>Your cards are on your phone. They're all innocent, so nobody else can see them. Three cards are hidden: one suspect, one weapon and one room.</p>${chips(S.players, p => p.ready)}<button data-go="ready">Begin the night</button>`;
    if (k === "ward") return `${Art.ghost}<h2>${esc(st.t)}</h2><p class="say">${esc(S.say?.t)}</p><p>${esc(st.w)}</p><p>Holding up a candle would scare him off. Will ${nm(st.p)} use one?</p>`;
    if (k === "haunt") return `${Art.ghost}<h2>${esc(st.t)}</h2>${st.ward === "yes" ? "" : `<p class="say">${esc(S.say?.t)}</p>`}<p>${esc(st.d)}</p>${go()}`;
    if (k === "pass") return `${Art.ghost}<h2>${esc(st.t)}</h2><p>${esc(st.d)}</p>${chips(st.who.map(P), p => st.gave[p.pid])}`;
    if (k === "ready") return `${Art.ghost}<h2>${esc(st.t)}</h2><p class="say">${esc(S.say?.t)}</p><p>${esc(st.d)}</p><p class="muted">Beat him and the best player sees a card from his pocket.${st.g === "vote" ? " No losers in this one." : " Lose and the night jumps forward."}</p>${chips(S.players, p => st.ready[p.pid])}<button data-go="ready">Everyone's ready</button>`;
    if (k === "game") {
      const bar = `<div class="timer"><i id="tl"></i></div>`, who = st.star ? "" : chips(st.who.map(P), p => st.res[p.pid]);
      if (st.g === "missing") return `<h2>${st.gap ? "What's gone?" : "Remember these"}</h2><div class="shelf">${st.shelf.map((e, i) => st.gap && i === st.gone ? "" : `<span>${e}</span>`).join("")}</div>${st.gap ? who : ""}${bar}`;
      if (st.g === "draw") return `<h2>What's ${nm(st.star)} drawing?</h2><canvas class="ink" width="600" height="450"></canvas><p>Shout it out!</p>${bar}`;
      if (st.g === "act") return `<h2>${nm(st.star)} is acting</h2><p>No talking! Everyone else, shout out what you think it is. ${nm(st.star)} taps their phone when somebody gets it.</p>${bar}`;
      return `<h2>${esc(st.t)}</h2><p>${esc(st.g === "vote" ? st.q : st.d)}</p>${who}${bar}`;
    }
    if (k === "result") {
      const v = st.votes && Object.entries(st.votes).sort((a, b) => b[1] - a[1]); const b = P(st.best);
      return `<h2>${st.beat == null ? "The votes are in" : st.beat ? "You beat him!" : "Lord Gloam wins"}</h2>${v ? `<div class="rank">${v.map(([p, n]) => `<div><span>${n}</span>${dot(P(p))}<span>${nm(p)}</span><span>vote${n > 1 ? "s" : ""}</span></div>`).join("") || ""}</div>` : ""}${st.ans ? `<p>The answer was <b>${esc(st.ans)}</b></p>` : ""}${st.g === "vote" || st.ans && !st.star || !st.ans ? `<div class="chips" style="justify-content:center">${S.players.map(p => `<span class="chip ${st.won.includes(p.pid) ? "done" : ""}">${dot(p)}${esc(p.name)}${st.won.includes(p.pid) ? " +1 candle" : ""}</span>`).join("")}</div>` : st.beat ? "<p>Everybody wins a candle.</p>" : ""}<p>${st.beat ? b.ghost ? `${nm(st.best)} was best, for a ghost.` : st.card ? `${nm(st.best)} was best, and sees a card from Lord Gloam's pocket.` : `${nm(st.best)} was best, and wins an extra candle.` : st.beat === false ? "The night jumps forward by 30 minutes." : ""}</p>${go()}`;
    }
    if (k === "wrong") return `${Art.ghost}<h2>Wrong!</h2><div class="cards">${st.g.map(n => `<div class="chip" style="font-size:24px;padding:10px 22px">${esc(n)}</div>`).join("")}</div><p class="say">${esc(S.say?.t)}</p><p>At least one of those is wrong. ${st.out ? `${nm(st.p)} is now a ghost, and will haunt the rest of you.` : "One more wrong accusation and they'll become a ghost."}</p>${go()}`;
    if (k === "final") return `${Art.ghost}<h2>Final accusations</h2><p class="say">${esc(S.say?.t)}</p><p>Choose your three on your phone.</p>${chips(S.players.filter(p => !p.ghost), p => S.final.g[p.pid])}<div class="timer"><i id="tl"></i></div>`;
    if (k === "over") {
      const o = S.over, n = st.n, s = S.sol, w = P(o.rank[0].pid), W = WORDS; if (n < 5) return `<h2>${["The envelope, please", "It happened in the...", "The weapon was the...", "And the murderer is...", "The truth"][n]}</h2><div class="cards">${Art.card(n > 3 ? s.s : "", "big" + (n === 4 ? " pop" : ""))}${Art.card(n > 2 ? s.w : "", "big" + (n === 3 ? " pop" : ""))}${Art.card(n > 1 ? s.r : "", "big" + (n === 2 ? " pop" : ""))}</div>${n === 4 ? `<p>${esc(W.suspects[+s.s.slice(1)].n)} did it in the ${esc(W.rooms[+s.r[1]])}, with ${esc(W.weapons[+s.w.slice(1)].how)}. The reason? ${esc(W.suspects[+s.s.slice(1)].why[S.why])}</p>` : ""}<button data-go="reveal">${["Open it", "Reveal the weapon", "Reveal the murderer", "Tell us everything", "Who won?"][n]}</button>`;
      const z = set(); return `${Art.ghost}<h2>${o.solved ? `${esc(w.name)} solved it!` : "Lord Gloam wins!"}</h2><p>${o.solved ? "" : `Nobody got all three, so he's staying. ${esc(w.name)} came closest.`}</p><div class="rank">${o.rank.map((r, i) => `<div><span>${i + 1}</span>${dot(P(r.pid))}<span>${nm(r.pid)}</span><span>${r.ghost ? "Became a ghost" : `${r.n} out of 3`}</span></div>`).join("")}</div><p>${z.win ? `<b>${esc(w.name)}:</b> ${esc(z.win)}. ` : ""}${z.lose ? `<b>${nm(o.rank.at(-1).pid)}:</b> ${esc(z.lose)}.` : ""}</p><div class="awards">${o.awards.map(a => `<div><b>${esc(a.t)}</b>${esc(a.n)}. ${esc(a.d)}</div>`).join("")}</div><button data-go="again">Play again with a new mystery</button>`;
    }
    return "";
  }
  function overlay() {
    let h = big(); let o = $(".ov");
    if (S.claim && !h) h = `<h2>Secret errand!</h2><p>${nm(S.claim.p)} says they've pulled this off:</p><p class="say">${esc(S.claim.t)}</p><p>Did they? Somebody else, answer on your phone.</p>`;
    if (S.pause) h = `<h2>Paused</h2><p>Lord Gloam is waiting. He's humming.</p><button data-go="pause">Carry on playing</button>`;
    if (!h) { o?.remove(); keys.ov = ""; inkC = null; return; }
    if (!o) { o = document.createElement("div"); o.className = "ov"; o.innerHTML = "<div></div>"; document.body.append(o); o.onclick = e => { const g = e.target.closest("[data-go]")?.dataset.go; if (!g) return; if (g === "pause") S.pause = false; else if (g === "again") return again(); else E.act(null, { t: g }); render(); save(); }; keys.ov = ""; }
    if (keys.ov !== h) { const top = keys.ovid === S.step.id ? o.scrollTop : 0; keys.ov = h; keys.ovid = S.step.id; o.firstChild.innerHTML = h; o.scrollTop = top; inkC = $("canvas.ink", o); if (inkC) { const x = inkC.getContext("2d"); x.lineWidth = 7; x.lineCap = x.lineJoin = "round"; x.strokeStyle = "#1a1028"; } }
    const tl = $("#tl", o); if (tl) tl.style.width = Math.max(0, S.step.left / (S.step.dur || 90000) * 100) + "%";
  }

  /* ---- menus ---- */
  function modal(h) { $(".modal")?.remove(); const m = document.createElement("div"); m.className = "modal"; m.innerHTML = `<div role="dialog" aria-modal="true">${h}<button class="plain" data-x>Close</button></div>`; m.onclick = e => { if (e.target === m || e.target.closest("[data-x]")) m.remove(); }; document.body.append(m); return m; }
  const how = () => modal(`<h2>How to play</h2><ul class="how"><li>Three cards are hidden: the murderer, the weapon and the room. Everyone else's cards are innocent.</li><li>On your turn, roll and move. In a room, ask about a suspect and a weapon. The room you're in is part of the question.</li><li>Everyone who has one of those three cards secretly shows you one. Your notebook crosses it off.</li><li>If nobody shows a card, you may have cracked it, or Lord Gloam is hiding it in his pocket.</li><li>Landings have surprises. Some are nice.</li><li>Candles scare him off. Use one to go two steps further, or three to hold a séance and look in his pocket.</li><li>Accuse on your turn when you're sure. Get it wrong and you lose your candles and a turn. Get it wrong twice and you become a ghost.</li><li>Solve it before six in the morning, or he wins.</li></ul>`);
  function sound() {
    const v = Voice.list(), pick = store.get("voice", ""), m = modal(`<h2>Sound and voice</h2><label class="tick"><input type="checkbox" id="mu" ${Snd.muted ? "" : "checked"}>Play sounds and speech</label><label>Lord Gloam's voice<select id="vo"><option value="">Best one on this iPad</option>${v.map(x => `<option ${x.name === pick ? "selected" : ""} value="${esc(x.name)}">${esc(x.name)} (${esc(x.lang)})</option>`).join("")}<option value="off" ${pick === "off" ? "selected" : ""}>No voice, just words</option></select></label><button id="tr">Hear him</button>`);
    $("#mu", m).onchange = e => Snd.mute(!e.target.checked); $("#vo", m).onchange = e => store.set("voice", e.target.value); $("#tr", m).onclick = () => Voice.say("I am Lord Gloam, and I'm standing right behind you.");
  }
  function menu() {
    const m = modal(`<h2>Menu</h2><button id="mp">Pause the game</button><button class="plain" id="ms">Somebody's stuck: move things on</button><button class="plain" id="mj">Join again, or swap to another phone</button><button class="plain" id="mh">How to play</button><button class="plain" id="mv">Sound and voice</button><button class="red" id="me">End this game</button>`);
    $("#mp", m).onclick = () => { S.pause = true; m.remove(); render(); save(); }; $("#ms", m).onclick = () => { m.remove(); E.act(null, { t: "skip" }); render(); save(); }; $("#mh", m).onclick = how; $("#mv", m).onclick = sound;
    $("#mj", m).onclick = () => modal(`<h2>Join again</h2><div class="qr">${qr()}<p>Scan this on any phone and choose who you are. If somebody's battery has died, they can use another phone or tablet.</p></div>`);
    $("#me", m).onclick = () => { const c = modal(`<h2>End this game?</h2><p>This mystery will be lost, and you'll go back to the start.</p><button class="red" id="ye">Yes, end it</button>`); $("#ye", c).onclick = () => { c.remove(); again(); }; };
  }
  function again() { Voice.hush(); Snd.bed(false); $(".ov")?.remove(); const o = S; S = Engine.fresh(); S.used = o.used; S.players = o.players.filter(p => !p.off || phoneOf[p.pid]).map((p, i) => ({ pid: p.pid, name: p.name, band: p.band, color: Engine.COLORS[i], candles: 0, off: p.off })); S.n = o.n + 1000; make(); app.innerHTML = ""; render(); save(); }

  /* ---- running ---- */
  let due = 0; const make = () => E = Engine.make(S, emit);
  function draw() { due = 0; if (S.on) table(); else lobby(); push(); }
  const render = () => { due ||= setTimeout(draw, 25); };
  let last = Date.now();
  function beat() {
    const now = Date.now(), dt = Math.min(2000, now - last); last = now; if (!S.on || S.pause || document.hidden) return; const id = S.step.id; E.tick(dt);
    if (S.step.k === "game" && S.step.g === "missing" && !S.step.gap && S.step.t0 > 11500) { S.step.gap = true; Snd.play("ghost"); render(); }
    if (S.step.id !== id || S.say?.id !== beat.say) { beat.say = S.say?.id; render(); } clock(); const tl = $("#tl"); if (tl) { tl.style.width = Math.max(0, S.step.left / (S.step.dur || 90000) * 100) + "%"; if (S.step.left < 6000 && now - (beat.tk || 0) > 950) { beat.tk = now; Snd.play("tick"); } } if (now - saveT > 5000) save();
  }
  function start() {
    code = store.get("code") || Array.from({ length: 4 }, () => "BCDFGHJKLMNPRSTVWXZ"[Math.floor(Math.random() * 19)]).join(""); store.set("code", code);
    S = store.get("game") || Engine.fresh(); if (S.v !== 1) S = Engine.fresh(); S.players.forEach(p => p.off = true); if (S.on && !S.over) S.pause = true; make();
    link = Link.host(code, { join: onJoin, msg: onMsg, lost: onLost, status: t => { status = t; render(); } }); render(); setInterval(beat, 250); addEventListener("pagehide", save);
  }
  return { start, get S() { return S; }, get E() { return E; }, render };
})();
