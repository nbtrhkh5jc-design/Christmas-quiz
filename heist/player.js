/* One player's private page. Everything arrives in the link's #part, which browsers never send to a server.
   Progress is kept on this device, so closing the page or refreshing it loses nothing. */
"use strict";
{
  const app = document.getElementById("app"), $ = s => app.querySelector(s);
  let G = null, P = null, shown = null, live = null; // live: joined through the iPad, so codes send themselves
  const key = () => "heist_" + G.g;
  const save = () => { try { localStorage.setItem(key(), JSON.stringify(P)); } catch {} };
  const load = data => {
    try { G = unpackPlayer(data || location.hash.slice(1)); if (!G.g || !G.r) throw 0; if (!live) try { localStorage.setItem("heist_link", location.hash); } catch {} } catch { G = null; }
    if (!G) { let old = ""; try { old = localStorage.getItem("heist_link") || ""; } catch {} if (old && location.hash.length < 2) { history.replaceState(null, "", old); return load(); } app.innerHTML = `<h1>The midnight heist</h1><section><p class="big">Scan your own QR code from the main screen to see your secrets.</p></section>`; return; }
    try { P = JSON.parse(localStorage.getItem(key())); } catch {}
    P ??= { role: G.r, own: true, q: null, used: [], second: false }; if (live?.half) { P.second = true; save(); } draw();
  };
  const opensAt = step => G.t * 1000 + STEP_AT[step] * G.d * 6e4;

  const halfTime = () => Date.now() >= G.t * 1000 + .45 * G.d * 6e4; let sawHalf = false;

  function draw() {
    if (!P.q) {
      app.innerHTML = `<h1>${esc(G.n)}'s secrets</h1><section><h2>Tell the Count a secret word</h2><p>Choose one word that only you will know: a food, a place, a pet, anything. It needs 4 to 10 letters.</p><p>All your clues are built from it, so <b>don't tell anyone</b>.</p><input id="sw" maxlength="16" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Your secret word"><p id="err" role="alert"></p><button id="ok">Lock it in</button></section>`;
      $("#ok").onclick = () => { const w = letters($("#sw").value); if (w.length < 4 || w.length > 10) { $("#err").textContent = "It needs 4 to 10 letters, with no numbers."; return; } P.q = makeQuest(P, G.l, w, [], G.o); save(); draw(); scrollTo(0, 0); };
      $("#sw").onkeydown = e => { if (e.key === "Enter") $("#ok").click(); }; return;
    }
    sawHalf = halfTime(); const q = P.q, done = q.step > 4, open = !done && Date.now() >= opensAt(q.step), s = q.steps[q.step]; shown = q.step + ":" + open;
    app.innerHTML = `<h1>${esc(G.n)}'s secrets</h1>
    <section class="mission"><h2>Your secret mission</h2><p class="big">${esc(G.m[P.second ? 1 : 0])}</p><p>${P.second ? "This is your second-half mission. You'll confess at the end." : "Don't get caught. You'll confess at half-time."}</p>${P.second && G.x.length ? tasksHTML(G.x) : ""}${P.second || live?.on || !halfTime() ? "" : `<button class="plain" id="half">It's after half-time: show my new mission</button>`}</section>
    ${q.step ? `<section class="codes"><h2>${done ? "Your lock is open" : live ? "Clues you've cracked" : "Codes for the main screen"}</h2><p>${done ? `Your key is <b>${esc(q.steps[4].ans)}</b>. Read it out when the vault opens.` : live ? "The iPad has these already. If it ever asks for a code, type them in, in order." : "On your turn, tap Enter a code and type these in, in order."}</p><ul class="found">${P.used.map((h, i) => `<li><span>${esc(STEP_NAME[i])}<small>Answer: ${esc(q.steps[i].ans)}</small></span><b class="code">${proof(G.g, i, h)}</b></li>`).join("")}</ul></section>` : ""}
    ${q.step > 1 ? `<section><h2>Your secret job</h2><p>${esc(DEED(q))}</p></section>` : ""}
    ${done ? "" : open ? `<section><h2>${esc(STEP_NAME[q.step])}: clue ${q.step + 1} of 5</h2>${clueHTML(P)}${[0, 1].slice(0, q.hints).map(n => `<p class="hint">${esc(hintFor(P, n))}</p>`).join("")}${q.hints > 2 ? `<p class="hint">The answer is ${esc(s.ans)}.</p>` : ""}<div class="answer"><input id="an" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" ${s.kind === "lock" ? 'inputmode="numeric"' : ""} aria-label="Your answer"><button id="go">Try it</button></div><p id="err" role="alert"></p>${q.hints < 3 ? `<button class="plain" id="hint">${["Hint for 1 spark", "Another hint for 1 spark", "Give me the answer for 3 more sparks"][q.hints]}</button>` : ""}</section>`
      : `<section><h2>Your next clue is on its way</h2><p>It should turn up in about ${Math.max(1, Math.ceil((opensAt(q.step) - Date.now()) / 6e4))} minutes. Keep this page and it will appear here.</p></section>`}
    <section ${live ? "hidden" : ""}><h2>If you're asked to draw</h2><p>Only open this when the Count wants an artist.</p><button class="plain" id="dw">Show my drawing word</button><p class="big" id="dwt" hidden></p></section>
    <section><p>Your secret word is <b>${esc(q.secret)}</b>.</p></section>`;
    $("#dw").onclick = () => { const t = $("#dwt"); t.hidden = !t.hidden; t.textContent = `Draw ${drawWord(G.g, G.r)}`; $("#dw").textContent = t.hidden ? "Show my drawing word" : "Hide it"; };
    if ($("#half")) $("#half").onclick = () => { P.second = true; save(); draw(); };
    if ($("#hint")) $("#hint").onclick = () => { const v = $("#an").value; q.hints++; save(); draw(); $("#an").value = v; };
    if ($("#go")) {
      const go = () => { const g = $("#an").value.toUpperCase().replace(/[^A-Z0-9]/g, ""); if (!g) return; if (g !== s.ans) { $("#err").textContent = pick(["The lock doesn't budge.", "Nope. The Count sniggers.", "Not that. Check your working."]); return; } P.used.push(q.hints); q.step++; q.hints = 0; save(); live?.codes(codes(), true); draw(); $(".codes").scrollIntoView({ block: "start" }); };
      $("#go").onclick = go; $("#an").onkeydown = e => { if (e.key === "Enter") go(); };
    }
  }
  /* bring in the next clue when it's due, without disturbing anyone who is typing */
  setInterval(() => { if (!G || !P?.q) return; if (halfTime() && !sawHalf && !document.activeElement?.value) return draw(); if (P.q.step > 4) return; const open = Date.now() >= opensAt(P.q.step); if (!open || shown !== P.q.step + ":" + open) draw(); }, 5000);
  const codes = () => P?.used.map((h, i) => proof(G.g, i, h)) || [];
  /* used by live.js when this phone has joined the iPad's game */
  window.Secrets = {
    live(o) { live = o; }, set(data, half) { live.half = half; const was = G?.g, typing = $("#an")?.value || $("#sw")?.value || ""; P = null; load(data); if (typing && was === G?.g) { const i = $("#an") || $("#sw"); if (i) i.value = typing; } live.codes(codes()); },
    get waiting() { return !!G && (!P?.q || P.q.step < 5 && Date.now() >= opensAt(P.q.step)); }
  };
  if (!window.JOINING) { addEventListener("hashchange", () => { if (/^#join=/.test(location.hash)) return location.reload(); P = null; load(); }); load(); }
}
