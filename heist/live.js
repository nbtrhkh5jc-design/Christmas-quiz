/* This phone, joined to the game on the iPad. The iPad sends the card to show, and this sends back what was tapped. */
"use strict";
if (window.JOINING) {
  const box = document.getElementById("live"), mine = document.getElementById("app"), $ = s => box.querySelector(s);
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, keep = () => { try { localStorage.setItem("heist_live", JSON.stringify(me)); } catch {} };
  const me = { pid: Math.random().toString(36).slice(2, 12), code: "", name: "", role: "adult", ...read("heist_live") }, asked = (/^#join=([A-Za-z]{4})/.exec(location.hash) || [])[1]?.toUpperCase();
  const ROLES = { adult: "Adult", teen: "Teenager", kid: "Child" };
  const quiet = () => { try { return localStorage.getItem("heist_quiet") === "1"; } catch { return false; } };
  let link = null, tab = "game", fresh = false, seat = "", V = blank(), padAt = 0, spawnT = 0, lit = "", wl = null;
  function blank() { return { pub: { id: 0 }, priv: { id: 0 }, pad: { id: 0 }, act: null, big: null, hi: null }; }
  mine.hidden = true; box.hidden = false;

  /* ---- sounds: phones only allow them after a tap ---- */
  let ac = null; const TUNES = { turn: [[660, 0], [880, .14], [1175, .28]], crack: [[523, 0], [659, .1], [784, .2], [1047, .3]], count: [[196, 0, 1.3], [98, 0, 1.6]], snap: [[1400, 0], [900, .07]] };
  const unlock = () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== "running") ac.resume(); } catch {} }; addEventListener("pointerup", unlock); addEventListener("click", unlock);
  function chime(k) { window.lastChime = k; if (quiet() || ac?.state !== "running" || document.hidden) return; const t = ac.currentTime + .02; for (const [f, at, len = .35] of TUNES[k]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = k === "count" ? "sine" : "triangle"; o.frequency.value = f; g.gain.setValueAtTime(0, t + at); g.gain.linearRampToValueAtTime(.35, t + at + .015); g.gain.exponentialRampToValueAtTime(.001, t + at + len); o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + len + .05); } }

  /* ---- photos: made smaller here, then sent until the iPad says it has them ---- */
  const queue = new Map(); let note = "";
  async function photo(file) {
    if (!file) return; const say = t => { note = t; paint(); }; say("Getting your photo ready...");
    try {
      const u = URL.createObjectURL(file), i = new Image(); await new Promise((ok, no) => { i.onload = ok; i.onerror = no; i.src = u; }); const k = Math.min(1, 760 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement("canvas"); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
      const x = { id: Math.random().toString(36).slice(2, 12), d: c.toDataURL("image/jpeg", .65), n: 0 }; queue.set(x.id, x); say("Sending your photo..."); push(x);
    } catch { say("That photo didn't work. Try another one."); }
  }
  const push = x => { link?.send({ t: "photo", id: x.id, d: x.d }); x.at = Date.now(); };
  setInterval(() => { for (const x of queue.values()) if (live.on && Date.now() - x.at > 9000) { if (++x.n > 6) { queue.delete(x.id); note = "Your photo didn't reach the iPad. Try again."; paint(); } else push(x); } }, 2000);

  /* ---- the finished keepsake ---- */
  let pic = read("heist_keepsake");
  function showPic() {
    document.getElementById("pic")?.remove(); const v = document.createElement("div"); v.id = "pic"; v.innerHTML = `<h1>Your keepsake</h1><p>Press and hold the picture, then choose Save to Photos.</p><div class="btns"><button id="psave" hidden>Save or share it</button><button class="plain" id="pclose">Close</button></div><img alt="Tonight's results, photos and predictions">`; v.querySelector("img").src = pic.d; document.body.append(v); v.querySelector("#pclose").onclick = () => v.remove();
    try { const b = Uint8Array.from(atob(pic.d.split(",")[1]), c => c.charCodeAt(0)), f = new File([b], "midnight-heist-keepsake.jpg", { type: "image/jpeg" }); if (navigator.canShare?.({ files: [f] })) { const s = v.querySelector("#psave"); s.hidden = false; s.onclick = () => navigator.share({ files: [f] }).catch(() => {}); } } catch {}
  }

  /* ---- joining ---- */
  function form(err = "") {
    document.getElementById("tap")?.remove(); box.className = ""; mine.hidden = true; const code = asked || me.code;
    box.innerHTML = `<h1>The midnight heist</h1><section class="join"><h2>Join the game</h2>${asked ? "" : `<label>The four letters on the iPad<input id="jc" maxlength="4" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" value="${esc(code)}"></label>`}<label>Your name<input id="jn" maxlength="14" autocomplete="given-name" value="${esc(me.name)}"></label><label>You are<select id="jr">${Object.entries(ROLES).map(([k, t]) => `<option value="${k}" ${k === me.role ? "selected" : ""}>${t}</option>`).join("")}</select></label><p id="err" role="alert">${esc(err)}</p><button id="jgo">Join</button></section>`;
    $("#jgo").onclick = () => { const c = asked || $("#jc").value.trim().toUpperCase(), n = $("#jn").value.trim(); if (!/^[A-Z]{4}$/.test(c)) return void ($("#err").textContent = "Type the four letters from the iPad."); if (!n) return void ($("#err").textContent = "Type your name."); Object.assign(me, { code: c, name: n, role: $("#jr").value }); fresh = true; seat = ""; keep(); go(); };
    $("#jn").onkeydown = e => { if (e.key === "Enter") $("#jgo").click(); };
  }
  const wrote = () => { const D = read("heist_write"); if (!D?.id) return null; const L = k => String(D[k] || "").split("\n").map(s => s.trim()).filter(Boolean), o = { id: D.id, n: String(D.n || me.name).trim(), q: D.q || [], d: L("d"), f: L("f"), g: L("g") }; return o.q.length || o.d.length || o.f.length || o.g.length ? o : null; };
  const awake = async () => { try { if (!wl || wl.released) wl = await navigator.wakeLock.request("screen"); } catch {} };
  function go() {
    link?.end(); V = blank(); box.innerHTML = `<h1>The midnight heist</h1><section><p class="big">Joining the game...</p></section>`; awake();
    link = Link.player(me.code, () => ({ t: "join", pid: me.pid, name: me.name, role: me.role, fresh, seat, pic: pic?.id, wrote: wrote() }), { msg, status: s => { if (s === "none") { link.end(); link = null; return form("We can't find that game. Check the letters on the iPad, and that the game is open there."); } if (live.on !== (s === "on")) { live.on = s === "on"; paint(); } } });
  }
  const live = { on: true, half: false, codes: (c, now) => { link?.send({ t: "codes", c }); if (now) chime("crack"); } }; Secrets.live(live);

  /* ---- messages from the iPad ---- */
  function msg(m) {
    if (m.t === "pick") { box.innerHTML = `<h1>Which one are you?</h1><section>${m.names.length ? m.names.map((n, i) => `<button data-i="${i}">${esc(n)}</button>`).join("") : `<p class="big">Everyone in this game already has a phone.</p>`}<button class="plain" id="back">Go back</button></section>`; box.querySelectorAll("[data-i]").forEach(b => b.onclick = () => { seat = m.names[b.dataset.i]; if (seat) me.name = seat; keep(); link.send({ t: "join", pid: me.pid, name: me.name, role: me.role, seat, wrote: wrote() }); }); $("#back").onclick = () => { link?.end(); link = null; form(); }; return; }
    if (m.t === "hi") { fresh = false; seat = ""; if (m.name) { me.name = m.name; keep(); } if (!m.game) { V = blank(); tab = "game"; hasSecrets = false; } V.hi = m; return paint(); }
    if (m.t === "secrets") { hasSecrets = true; Secrets.set(m.d, m.half); return paint(); }
    if (m.t === "count") return chime("count");
    if (m.t === "got") { if (queue.delete(m.id)) { chime("snap"); note = "Your photo is on the iPad."; paint(); setTimeout(() => { if (/is on the iPad/.test(note)) { note = ""; paint(); } }, 4000); } return; }
    if (m.t === "keep") { if (!/^data:image\/jpeg;base64,/.test(m.d) || pic?.id === m.id) return; pic = { id: m.id, d: m.d }; try { localStorage.setItem("heist_keepsake", JSON.stringify(pic)); } catch {} showPic(); return paint(); }
    if (m.t === "act" && m.mine && /id="roll"/.test(m.html) && !(V.act?.mine && V.act.html)) chime("turn");
    if (!["pub", "priv", "pad", "act", "big"].includes(m.t)) return; V[m.t] = m;
    if (m.t === "pub" && (m.id || m.shut)) V.big = null; if (m.t === "pad" && m.id && V.padSeen !== m.id) { V.padSeen = m.id; lit = ""; }
    if (m.t === "priv" && m.id || m.t === "pad" && m.id || m.t === "big") tab = "game"; paint();
  }
  let hasSecrets = false;

  /* ---- showing it ---- */
  /* change only what's different, so a button under someone's finger and half-typed words stay put */
  function morph(a, b) {
    if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) return a.replaceWith(b);
    if (a.nodeType !== 1) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
    for (const { name } of [...a.attributes]) if (!b.hasAttribute(name)) a.removeAttribute(name); for (const { name, value } of [...b.attributes]) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
    const x = [...a.childNodes], y = [...b.childNodes]; y.forEach((n, i) => x[i] ? morph(x[i], n) : a.append(n)); x.slice(y.length).forEach(n => n.remove());
  }
  const into = (el, html, id) => { if (el.dataset.id !== id) { el.dataset.id = id; el.innerHTML = html; el._h = html; if (id !== "0") scrollTo(0, 0); } else if (el._h !== html) { el._h = html; const t = el.cloneNode(false); t.innerHTML = html; morph(el, t); } };
  function now() {
    if (V.priv.id) return { w: "priv", id: V.priv.id, html: V.priv.html, art: V.priv.art, can: true };
    if (V.big) return { w: "big", id: 0, html: `<p class="huge">${esc(V.big.v)}</p>${V.big.title ? `<div class="panel"><h2>${esc(V.big.title)}</h2>${V.big.lines.length ? `<ol>${V.big.lines.map(l => `<li>${esc(l)}</li>`).join("")}</ol>` : ""}</div>` : ""}` };
    if (V.pub.id) return { w: "pub", id: V.pub.id, html: V.pub.html, can: V.pub.can, note: V.pub.can ? "" : V.pub.who ? `This one's for ${V.pub.who}.` : "Look at the iPad for this one." };
    if (V.pub.shut) return { w: "shut", id: 0, html: `<div class="panel"><p class="big">Someone is using the iPad. No peeking!</p></div>` };
    if (V.act?.mine && V.act.html) return { w: "act", id: 0, html: `<div class="panel">${V.act.html}</div>`, can: true };
    if (V.hi && !V.hi.game) return { w: "hi", id: 0, html: `<div class="panel"><h2>You're in, ${esc(V.hi.name || me.name)}!</h2><p class="big">Keep this page open. The game starts on the iPad.</p><p>While you wait, write some questions, dares or gossip for tonight. They go to the iPad by themselves when you come back here, and nobody sees your answers.</p><button class="btn plain" id="wr">Write something</button><button class="btn quiet" id="nm">Change my name</button></div>` };
    return { w: "idle", id: 0, html: `<div class="panel"><p class="big">${V.act?.mine ? "Watch the board." : V.act?.who ? `It's ${esc(V.act.who)}'s turn.` : "Watch the iPad."}</p>${hasSecrets ? "<p>It's a good time to work on your clue.</p>" : ""}</div>` };
  }
  function paint() {
    if (!V.hi) return; pad(); const n = now(), sec = hasSecrets && tab === "mine";
    if (!$("#game")) { box.className = "on"; box.innerHTML = `<div class="bar1"><span><span id="who"></span><span id="lt"></span></span><span class="tools"><b id="sp"></b><button id="qt"></button></span></div><p class="lostbar" id="lost" role="status" hidden>Lost the iPad for a moment. Reconnecting...</p><div class="tabs" role="tablist"><button role="tab" id="tg">Game</button><button role="tab" id="tm">My secrets</button></div><div id="law"></div><div id="game"></div><div id="art"></div><div id="extra"><p class="wait" id="note" role="status"></p><label class="shot" id="shot">Take a photo for the keepsake<input type="file" accept="image/*" capture="environment"></label><button class="plain" id="pk">Open your keepsake</button></div>`; $("#shot input").onchange = e => { const f = e.target.files[0]; e.target.value = ""; photo(f); }; $("#pk").onclick = showPic; $("#qt").onclick = () => { try { localStorage.setItem("heist_quiet", quiet() ? "0" : "1"); } catch {} paint(); if (!quiet()) { unlock(); setTimeout(() => chime("snap"), 100); } }; $("#tg").onclick = () => { tab = "game"; paint(); scrollTo(0, 0); }; $("#tm").onclick = () => { tab = "mine"; paint(); scrollTo(0, 0); }; $("#game").addEventListener("click", tapped); $("#game").addEventListener("pointerdown", e => { const b = e.target.closest(".pad"); if (b && !b.closest(".locked")) send(b); }); }
    $("#who").textContent = V.hi.name || me.name; $("#sp").textContent = V.act && V.hi.game ? `${V.act.sparks} spark${V.act.sparks === 1 ? "" : "s"}` : ""; $("#lt").textContent = V.hi.game && V.act?.loot || ""; $("#lt").setAttribute("aria-label", "Your trinkets"); $("#lost").hidden = live.on; $(".tabs").hidden = !hasSecrets;
    const urgent = n.can && (n.w !== "pub" || V.pub.only); $("#tg").innerHTML = (n.w === "act" ? "Your turn" : "Game") + (sec && urgent ? "<i></i>" : ""); $("#tm").innerHTML = "My secrets" + (!sec && Secrets.waiting ? "<i></i>" : ""); $("#tg").setAttribute("aria-selected", !sec); $("#tm").setAttribute("aria-selected", sec);
    mine.hidden = !sec; $("#game").hidden = sec; const g = $("#game"); g.className = n.can === false ? "locked" : "";
    into(g, (n.note ? `<p class="wait">${esc(n.note)}</p>` : "") + n.html, n.w + n.id); g.dataset.w = n.w; g.dataset.n = n.id;
    const law = V.act?.law && !sec && !V.pub.id && !V.priv.id ? V.act.law : ""; if ($("#law").dataset.t !== law) { $("#law").dataset.t = law; $("#law").innerHTML = law ? `<div class="law"><span>${esc(law)}</span><button id="cg">Caught!</button></div>` : ""; if (law) $("#cg").onclick = () => link.send({ t: "tap", w: "law" }); }
    if ($("#wr")) $("#wr").onclick = () => open("write/", "_blank"); if ($("#nm")) $("#nm").onclick = () => { link?.end(); link = null; form(); };
    $("#extra").hidden = sec; $("#shot").hidden = !V.hi.game || !!n.art; $("#pk").hidden = !pic || !!n.art; $("#note").textContent = note; const q = quiet(); if ($("#qt").dataset.q !== String(q)) { $("#qt").dataset.q = q; $("#qt").textContent = q ? "🔇" : "🔊"; $("#qt").setAttribute("aria-label", q ? "Turn sounds on" : "Turn sounds off"); }
    art(n.art && !sec ? n.id : 0);
  }
  const send = b => { const g = $("#game"), v = {}; g.querySelectorAll("input,textarea").forEach(i => { if (i.id) v[i.id] = i.value; }); link?.send({ t: "tap", w: g.dataset.w, id: +g.dataset.n, n: +b.dataset.n, v }); };
  function tapped(e) { const b = e.target.closest("button"); if (!b || b.disabled || b.classList.contains("pad") || b.dataset.n === undefined || b.closest(".locked")) return; navigator.vibrate?.(15); send(b); }

  /* ---- drawing, sent to the iPad stroke by stroke ---- */
  function art(id) {
    const a = $("#art"); if (a.dataset.id === String(id)) return; a.dataset.id = id; a.innerHTML = ""; if (!id) return;
    const inks = ["#08282c", "#d6293e", "#1d8a64", "#2d6fd1", "#e39a12"]; let ink = inks[0], last = null, out = [], t = 0;
    a.innerHTML = `<canvas aria-label="Draw here"></canvas><div class="inks">${inks.map((c, i) => `<button data-ink="${c}" style="background:${c}" aria-label="Pen ${i + 1}" aria-pressed="${!i}"></button>`).join("")}<button class="plain" id="wipe">Rub it out</button></div>`;
    const c = a.querySelector("canvas"), x = c.getContext("2d"), r = c.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); c.width = c.clientWidth * k; c.height = c.clientHeight * k; x.lineCap = x.lineJoin = "round"; x.lineWidth = Math.max(3, r.width / 110) * k;
    const flush = () => { t = 0; if (out.length > 2) { link?.send({ t: "ink", c: ink, d: out }); out = out.slice(-2); } }, xy = e => { const b = c.getBoundingClientRect(); return [(e.clientX - b.left - 3) / c.clientWidth, (e.clientY - b.top - 3) / c.clientHeight].map(n => Math.round(Math.max(0, Math.min(1, n)) * 1e4) / 1e4); };
    const to = p => { x.strokeStyle = ink; x.beginPath(); x.moveTo(last[0] * c.width, last[1] * c.height); x.lineTo(p[0] * c.width, p[1] * c.height); x.stroke(); last = p; out.push(...p); t ||= setTimeout(flush, 60); };
    c.onpointerdown = e => { if (last) return; e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch {} c.dataset.f = e.pointerId; last = xy(e); out = [...last]; to([last[0] + .0005, last[1]]); };
    c.onpointermove = e => { if (last && c.dataset.f === String(e.pointerId)) { const l = e.getCoalescedEvents?.(); for (const q of l?.length ? l : [e]) to(xy(q)); } };
    c.onpointerup = c.onpointercancel = e => { if (c.dataset.f !== String(e.pointerId)) return; clearTimeout(t); flush(); last = null; out = []; };
    a.querySelectorAll("[data-ink]").forEach(b => b.onclick = () => { ink = b.dataset.ink; a.querySelectorAll("[data-ink]").forEach(o => o.setAttribute("aria-pressed", o === b)); }); a.querySelector("#wipe").onclick = () => { x.clearRect(0, 0, c.width, c.height); link?.send({ t: "ink", wipe: 1 }); };
  }

  /* ---- tapping games: the whole phone is your button ---- */
  function pad() {
    const m = V.pad; let d = document.getElementById("tap"); if (!m.id) { d?.remove(); return; }
    if (!d || d.dataset.id !== String(m.id)) {
      d?.remove(); d = document.createElement("div"); d.id = "tap"; d.dataset.id = m.id; d.setAttribute("role", "button"); d.setAttribute("aria-label", "Tap here"); d.innerHTML = `<span id="tn"></span><div class="hub" aria-live="assertive"></div><b id="ts"></b>`; document.body.append(d); d.addEventListener("touchstart", e => e.preventDefault(), { passive: false });
      d.onpointerdown = e => { e.preventDefault(); if (V.pad.kind === "rockets") return; const h = V.pad.hub; link?.send({ t: "h", id: V.pad.id, saw: /BONG!|Freeze/.test(h), ms: Math.round(performance.now() - padAt) }); navigator.vibrate?.(10); d.classList.add("hit"); setTimeout(() => d.classList.remove("hit"), 60); };
    }
    const snowy = / snowy/.test(m.cls), started = / live/.test(m.cls), hub = snowy ? (/ down/.test(m.cls) ? "He's down!" : !started ? "Get ready..." : / duck/.test(m.cls) ? "He's ducking!" : "Throw!") : m.hub; if (lit !== m.hub) { lit = m.hub; padAt = performance.now(); }
    d.style.background = m.color; d.classList.toggle("stop", /Freeze|ducking|Too early/.test(hub + m.score)); d.classList.toggle("bong", /BONG!/.test(hub)); d.querySelector("#tn").textContent = m.name; d.querySelector(".hub").innerHTML = esc(hub.replace(/^Zzz\.\.\./, "").replace("👀", "")); d.querySelector("#ts").textContent = m.score || "";
    if (m.kind === "rockets") { if (started && !d.querySelector(".tgt")) target(d); if (!started) { clearTimeout(spawnT); d.querySelector(".tgt")?.remove(); } }
  }
  function target(d) {
    clearTimeout(spawnT); d.querySelector(".tgt")?.remove(); if (!d.isConnected || !/ live/.test(V.pad.cls)) return; const bomb = Math.random() < .22, b = document.createElement("button"); b.className = "tgt"; b.textContent = bomb ? "💣" : "🚀"; b.setAttribute("aria-label", bomb ? "Bomb" : "Rocket");
    b.style.left = 8 + Math.random() * Math.max(0, d.clientWidth - 108) + "px"; const top = Math.random() < .5, h = d.clientHeight; b.style.top = (top ? 60 + Math.random() * Math.max(0, h * .36 - 150) : h * .64 + Math.random() * Math.max(0, h * .36 - 110)) + "px"; d.append(b);
    b.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); link?.send({ t: "rk", id: V.pad.id, d: bomb ? -2 : 1 }); navigator.vibrate?.(bomb ? 60 : 10); target(d); }; spawnT = setTimeout(() => target(d), bomb ? 1100 : 1700);
  }
  setInterval(() => { if (V.hi && $("#game")) paint(); }, 5000); // a clue may have turned up
  addEventListener("hashchange", () => location.reload()); document.addEventListener("visibilitychange", () => { if (!document.hidden && link) awake(); });
  me.name && me.code && (!asked || asked === me.code) ? go() : form();
}
