/* The side games, as played on a phone. Each one fills a box and calls done({ ok, score, note }) once. */
"use strict";
const SideGames = (() => {
  const rnd = n => Math.floor(Math.random() * n), el = (h, c = "") => { const d = document.createElement("div"); d.className = c; d.innerHTML = h; return d; };
  const G = {
    swat(box, d, done) {
      box.innerHTML = `<p class="bigt">Ghosts swatted: <span id="n">0</span> <span class="muted">(${d.goal} to win)</span></p><div class="field"></div>`; const f = box.querySelector(".field"), n = box.querySelector("#n"); let s = 0, live = true;
      const put = () => { if (!live) return; const bad = Math.random() < .22, b = document.createElement("button"); b.textContent = bad ? "🕯️" : "👻"; b.setAttribute("aria-label", bad ? "Candle" : "Ghost"); b.style.left = Math.random() * (f.clientWidth - 74) + "px"; b.style.top = Math.random() * (f.clientHeight - 74) + "px"; b.onpointerdown = e => { e.preventDefault(); if (!b.isConnected || !live) return; s = Math.max(0, s + (bad ? -2 : 1)); n.textContent = s; Snd.play(bad ? "bad" : "tap"); b.remove(); }; f.append(b); setTimeout(() => b.remove(), 1150); };
      const t = setInterval(put, 430); put(); const e = setTimeout(() => { live = false; clearInterval(t); done({ ok: s >= d.goal, score: s, note: `You swatted ${s}.` }); }, 15000); return () => { live = false; clearInterval(t); clearTimeout(e); };
    },
    missing(box, d, done, st) {
      box.innerHTML = `<p class="bigt">Look at the shelf on the big screen!</p>`; const t0 = Date.now(); const t = setTimeout(() => { const at = Date.now(); box.innerHTML = `<p class="bigt">Something's gone. What did he take?</p><div class="emo">${st.opts.map((o, i) => `<button data-i="${i}">${o}</button>`).join("")}</div>`; box.querySelectorAll("button").forEach(b => b.onclick = () => { const ok = st.opts[b.dataset.i] === st.ans; done({ ok, score: ok ? 100 - (Date.now() - at) / 1000 : 0 }); }); }, 12500); return () => clearTimeout(t);
    },
    candle(box, d, done) {
      box.innerHTML = `<p class="bigt">Press and hold for exactly 10 seconds.</p><div class="hold" role="button" aria-label="Hold the candle">🕯️</div><p class="muted">You win if you're within 1.5 seconds.</p>`; const h = box.querySelector(".hold"); let t0 = 0;
      h.oncontextmenu = e => e.preventDefault(); h.onpointerdown = e => { e.preventDefault(); try { h.setPointerCapture(e.pointerId); } catch {} t0 = performance.now(); h.classList.add("on"); };
      h.onpointerup = h.onpointercancel = () => { if (!t0) return; const s = (performance.now() - t0) / 1000; t0 = 0; h.classList.remove("on"); if (s < 1) return; const off = Math.abs(s - 10); done({ ok: off <= 1.5, score: 100 - off, note: `You held it for ${s.toFixed(1)} seconds.` }); };
    },
    bells(box, d, done) {
      box.innerHTML = `<p class="bigt">Watch and listen...</p><div class="bells">${["#ff7a59", "#4fc3f7", "#ffd54a", "#7bd88f"].map((c, i) => `<button style="background:${c}" data-i="${i}" aria-label="Bell ${i + 1}">🔔</button>`).join("")}</div>`; const p = box.querySelector("p"), B = [...box.querySelectorAll("button")]; let live = false, at = 0, ts = [], t0;
      const lit = i => { B[i].classList.add("lit"); Snd.play("bell", i); ts.push(setTimeout(() => B[i].classList.remove("lit"), 420)); };
      const show = () => { live = false; at = 0; d.seq.forEach((x, i) => ts.push(setTimeout(() => lit(x), 900 + i * 750))); ts.push(setTimeout(() => { live = true; t0 ||= Date.now(); p.textContent = "Your turn!"; }, 900 + d.seq.length * 750)); }; let second = true; show();
      B.forEach((b, i) => b.onpointerdown = e => { e.preventDefault(); if (!live) return; lit(i); if (d.seq[at] !== i) { live = false; Snd.play("bad"); if (second) { second = false; p.textContent = "Not quite. Watch once more..."; return show(); } return done({ ok: false, score: at }); } if (++at === d.seq.length) { live = false; done({ ok: true, score: 100 + (second ? 50 : 0) - (Date.now() - t0) / 1000 }); } }); return () => ts.forEach(clearTimeout);
    },
    cipher(box, d, done) {
      const t0 = Date.now(); box.innerHTML = `<p class="bigt">Unscramble this word:</p><p class="jumble"${d.m.length > 7 ? ` style="font-size:min(${Math.floor(78 / d.m.length * 10) / 10}vw,44px);letter-spacing:.06em"` : ""}>${d.m}</p>${d.first ? `<p class="bigt">It starts with ${d.w[0]}.</p>` : ""}<input id="cw" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" aria-label="Your answer"><button id="cg">That's it</button><button class="plain" id="ch">${d.first ? "Another letter" : "Give me the first letter"}</button><p role="alert"></p>`;
      const i = box.querySelector("input"), a = box.querySelector("[role=alert]"); let k = d.first ? 1 : 0; box.querySelector("#ch").onclick = () => { k = Math.min(d.w.length - 1, k + 1); a.textContent = `It starts with ${d.w.slice(0, k)}.`; };
      const go = () => { if (i.value.toUpperCase().replace(/[^A-Z]/g, "") === d.w) done({ ok: true, score: 200 - (Date.now() - t0) / 1000 - k * 5 }); else { a.textContent = "Not that. Have another go."; Snd.play("bad"); } }; box.querySelector("#cg").onclick = go; i.onkeydown = e => { if (e.key === "Enter") go(); };
    },
    riddle(box, d, done) { const t0 = Date.now(); box.innerHTML = `<p class="bigt">${esc(d.q)}</p>${d.o.map((o, i) => `<button class="plain" data-i="${i}">${esc(o)}</button>`).join("")}`; box.querySelectorAll("button").forEach(b => b.onclick = () => done({ ok: +b.dataset.i === d.a, score: 100 - (Date.now() - t0) / 1000 })); },
    stare(box, d, done) {
      box.innerHTML = `<p class="bigt">Shh. Tap him when his eyes open.</p><div class="hold" style="overflow:hidden">😴</div>`; const h = box.querySelector(".hold"); let t0 = 0; const t = setTimeout(() => { h.textContent = "👁️👁️"; h.style.fontSize = "76px"; h.classList.add("on"); t0 = performance.now(); }, d.at);
      h.onpointerdown = e => { e.preventDefault(); clearTimeout(t); if (!t0) { h.textContent = "😡"; return done({ ok: false, score: 0, note: "Too soon! You woke him up." }); } const ms = Math.round(performance.now() - t0); done({ ok: ms <= 650, score: 2000 - ms, note: `You took ${(ms / 1000).toFixed(2)} seconds. You needed 0.65 or less.` }); }; return () => clearTimeout(t);
    },
    safe(box, d, done) {
      let left = 7, lo = 1, hi = d.max; const t0 = Date.now(); box.innerHTML = `<p class="bigt">The number is from 1 to ${d.max}.</p><p class="jumble" id="r">${lo} to ${hi}</p><input id="sn" type="number" inputmode="numeric" min="1" max="${d.max}" aria-label="Your guess"><button>Try it</button><p class="bigt" id="m" role="status">7 goes left</p>`; const i = box.querySelector("input"), m = box.querySelector("#m");
      const go = () => { const v = +i.value; if (!i.value || v < 1 || v > d.max) return; i.value = ""; left--; if (v === d.a) return done({ ok: true, score: 100 + left * 20 - (Date.now() - t0) / 1000, note: `Cracked it with ${left} ${left === 1 ? "go" : "goes"} left.` }); if (v < d.a) lo = Math.max(lo, v + 1); else hi = Math.min(hi, v - 1); box.querySelector("#r").textContent = `${lo} to ${hi}`; m.textContent = `${v < d.a ? "Higher!" : "Lower!"} ${left} ${left === 1 ? "go" : "goes"} left`; Snd.play("tap"); if (!left) done({ ok: false, score: 0 }); }; box.querySelector("button").onclick = go; i.onkeydown = e => { if (e.key === "Enter") go(); };
    },
    vote(box, d, done, st, V) { box.innerHTML = `<p class="bigt">${esc(st.ask)}</p>${V.players.map(p => `<button class="plain" data-p="${p.pid}">${esc(p.name)}</button>`).join("")}`; box.querySelectorAll("button").forEach(b => b.onclick = () => done({ pick: b.dataset.p })); },
    act(box, d, done, st, V) { if (st.star !== V.me.pid) { box.innerHTML = `<p class="bigt">Watch ${esc(V.players.find(p => p.pid === st.star)?.name)} and shout out your guesses!</p>`; return; } box.innerHTML = `<p class="bigt">Act this out. No talking!</p><p class="jumble" style="letter-spacing:0">${esc(d.word)}</p><button id="y">They got it!</button>`; box.querySelector("#y").onclick = () => done({ got: true }); },
    draw(box, d, done, st, V, send) {
      if (st.star !== V.me.pid) return G.act(box, d, done, st, V); box.innerHTML = `<p class="bigt">Draw: ${esc(d.word)}</p><canvas class="draw" width="600" height="450"></canvas><div class="btns"><button class="plain" id="c">Rub out</button><button id="y">They got it!</button></div>`; const c = box.querySelector("canvas"), x = c.getContext("2d"); x.lineWidth = 7; x.lineCap = x.lineJoin = "round"; x.strokeStyle = "#1a1028"; let last = null, buf = [];
      const at = e => { const r = c.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 600), Math.round((e.clientY - r.top) / r.height * 450)]; }, line = (a, b) => { x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); buf.push([...a, ...b]); };
      c.onpointerdown = e => { e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch {} last = at(e); line(last, last); }; c.onpointermove = e => { if (!last) return; const p = at(e); line(last, p); last = p; }; c.onpointerup = c.onpointercancel = () => last = null;
      const t = setInterval(() => { if (buf.length) { send({ t: "ink", l: buf }); buf = []; } }, 120); box.querySelector("#c").onclick = () => { x.clearRect(0, 0, 600, 450); buf = []; send({ t: "ink", clear: 1 }); }; box.querySelector("#y").onclick = () => done({ got: true }); return () => clearInterval(t);
    }
  };
  /* real-life clues: this phone's piece of the puzzle, and somewhere to type the answer */
  G.hunt = (box, st, act) => {
    const d = st.data || {}, T = { things: "What do the first letters spell?", torn: "What's the word?", mirror: "What is it?" }[st.h];
    if (st.got) { box.innerHTML = `<p class="bigt">Yes! Now somebody fetch one: ${esc(st.got)}.</p><p>Hold it up to the big screen.</p><button>It's here</button>`; box.querySelector("button").onclick = () => act({ t: "fetched" }); return; }
    const piece = st.h === "things" ? (d.l || []).map((x, i) => `<p class="bigt">${esc(x.q)}</p><p class="muted">${x.n.replace(/ /g, "").length} letters${x.n.includes(" ") ? `, ${x.n.split(" ").length} words` : ""}</p><button class="plain" data-i="${i}">I can't find it. What is it?</button>`).join("") + `<p>Bring it to the big screen. Put everyone's things in a row, and swap them round until their first letters spell a word.</p>`
      : st.h === "torn" ? `<div class="torn"><svg viewBox="${d.i * 300} 0 300 300" role="img" aria-label="Your piece of the torn note"><text x="${d.n * 150}" y="205" textLength="${d.n * 300 - 60}" lengthAdjust="spacingAndGlyphs" text-anchor="middle">${esc(d.w)}</text></svg></div><p>Lay all the phones side by side and swap them round until you can read it.</p>`
      : `<p class="mirror" style="transform:scale(-1,${d.flip ? -1 : 1})">${esc(d.q)}</p><p>Piece ${d.i} of ${d.n}. Take it to a mirror, then put your pieces together.</p>`;
    box.innerHTML = `${piece}<label>${T}<input autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" maxlength="24"></label><button data-go>Try it</button><p class="muted">Anyone can type the answer.</p>`;
    box.querySelectorAll("[data-i]").forEach(b => b.onclick = () => { b.outerHTML = `<p class="bigt">${esc(d.l[b.dataset.i].n)}. Haven't got one? Write the word on some paper instead.</p>`; });
    const i = box.querySelector("input"), go = () => { if (i.value.trim()) act({ t: "hunt", w: i.value }); }; box.querySelector("[data-go]").onclick = go; i.onkeydown = e => { if (e.key === "Enter") go(); };
  };
  return G;
})();
