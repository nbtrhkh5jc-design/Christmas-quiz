/* Write questions on your own phone. Everything stays on this device until you send the code yourself. */
"use strict";
{
  const $ = id => document.getElementById(id), KEY = "heist_write";
  let D = {}; try { D = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  D.id ||= Math.random().toString(36).slice(2, 10); D.q ||= [];
  const save = () => { for (const k of ["n", "d", "f", "g"]) D[k] = $(k).value; try { localStorage.setItem(KEY, JSON.stringify(D)); } catch {} };
  const list = () => {
    $("list").replaceChildren(...D.q.map((x, i) => { const r = document.createElement("div"), t = document.createElement("span"), b = document.createElement("button"); r.className = "item"; t.textContent = `${x.q} (${x.a})`; b.className = "plain"; b.textContent = "Remove"; b.setAttribute("aria-label", "Remove: " + x.q); b.onclick = () => { D.q.splice(i, 1); save(); list(); }; r.append(t, b); return r; }));
    $("list").style.cssText = "display:grid;gap:8px";
  };
  /* returns false when a half-written question needs finishing */
  const add = () => {
    const q = $("q").value.trim(), a = $("a").value.trim(), w = [...new Set(["w0", "w1", "w2"].map(k => $(k).value.trim()).filter(x => x && x !== a))]; $("qe").textContent = "";
    if (!q && !a) return true; if (!q || !a) { $("qe").textContent = "It needs a question and a right answer."; return false; }
    D.q.push({ q, a, w }); for (const k of ["q", "a", "w0", "w1", "w2"]) $(k).value = ""; save(); list(); return true;
  };
  for (const k of ["n", "d", "f", "g"]) { $(k).value = D[k] || ""; $(k).oninput = save; }
  $("add").onclick = add; list();
  $("send").onclick = async () => {
    const say = t => { $("msg").textContent = t; }; if (!add()) { $("q").scrollIntoView({ block: "center" }); return say("Finish the question above first."); } save();
    const lines = k => $(k).value.split("\n").map(s => s.trim()).filter(Boolean), n = $("n").value.trim(); if (!n) { $("n").focus(); return say("Type your name at the top first."); }
    const o = { id: D.id, n, q: D.q, d: lines("d"), f: lines("f"), g: lines("g") }; if (!o.q.length && !o.d.length && !o.f.length && !o.g.length) return say("Write at least one thing first.");
    const text = `${n}'s secrets for the midnight heist. Paste this whole message into the game. ${makeCode("Q", o)}`, out = $("out"); out.value = text;
    if (navigator.share) try { await navigator.share({ text }); return say("Sent. Add more and send it again whenever you like."); } catch (e) { if (e.name === "AbortError") return say("Not sent yet."); }
    out.hidden = false; try { await navigator.clipboard.writeText(text); say("Copied. Paste it into a message."); } catch { out.focus(); out.select(); say("Press and hold the code to copy it, then paste it into a message."); }
  };
}
