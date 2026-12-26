/* What each phone shows. Cards on this screen are copied to the phones, and a tap on a phone presses the same button here,
   so every card works on both. Private cards are built off screen and go to one phone only. */
"use strict";
window.LiveHost = (() => {
  let big = null, link = null, code = "", find = () => null, players = () => [], extra = () => ({}), hooks = {}, n = 0, pub = null, act = null, law = null, pad = null; const priv = new Map();
  const has = p => !!(p?.pid && link?.has(p.pid)), send = (p, m) => { if (p?.pid) link?.send(p.pid, m); }, all = m => players().forEach(p => send(p, m));
  /* number the buttons before leaving anything out, so a tap always lands on the right one */
  const copy = root => { const c = root.cloneNode(true); c.querySelectorAll("button").forEach((b, i) => { b.dataset.n = i; }); c.querySelectorAll(".host-only,.duo>.count,canvas").forEach(x => x.remove()); return root.classList.contains("card") ? c.outerHTML : c.innerHTML; };
  const cardOf = sh => sh.querySelector(".card") || sh;
  const watch = (el, go) => { let t = 0; const o = new MutationObserver(() => { t ||= setTimeout(() => { t = 0; go(); }, 70); }); o.observe(el, { subtree: true, childList: true, characterData: true, attributes: true }); return () => { o.disconnect(); clearTimeout(t); }; };
  const may = (o, p) => !o.to || o.to.includes(p);
  const shut = o => o.to && !o.to.length && !o.show; // private or iPad-only cards are never copied
  const pubMsg = p => pub && shut(pub.o) ? { t: "pub", id: 0, shut: true } : pub ? { t: "pub", id: pub.id, html: pub.html, can: may(pub.o, p), only: !!pub.o.to && pub.o.to.length < 2, who: (pub.o.to || []).map(x => x.name).join(" or ") } : { t: "pub", id: 0 };
  const sendPub = () => { if (!pub) return; const h = copy(cardOf(pub.sh)); if (h === pub.html || shut(pub.o) && pub.html) return; pub.html = h; players().forEach(p => has(p) && send(p, pubMsg(p))); };
  const sendPriv = (p, force) => { const x = priv.get(p); if (!x) return send(p, { t: "priv", id: 0 }); const h = copy(cardOf(x.sh)); if (h === x.html && !force) return; x.html = h; send(p, { t: "priv", id: x.id, html: h, art: x.o.art }); };
  const sendAct = p => { const s = extra(p); send(p, { t: "act", mine: s.mine, who: s.who, sparks: s.sparks, loot: s.loot, html: s.mine && act ? copy(act) : "", law: law?.firstElementChild ? law.textContent.replace(/Caught!$/, "") : "" }); };
  const padMsg = i => pad && { t: "pad", id: pad.id, kind: pad.kind, name: pad.names[i], color: pad.colors[i], hub: pad.h.textContent, cls: pad.a.className, score: pad.z[i].querySelector("b").textContent };
  const sendPad = () => { if (!pad) return; if (!pad.a.isConnected) { pad.stop(); pad = null; return all({ t: "pad", id: 0 }); } pad.who.forEach((ps, i) => { const m = padMsg(i), k = JSON.stringify(m); if (k !== pad.sent[i]) { pad.sent[i] = k; ps.forEach(p => send(p, m)); } }); };
  const press = (root, m, p) => {
    const b = root.querySelectorAll("button")[m.n]; if (!b || b.disabled || b.closest("[hidden]")) return;
    for (const [id, v] of Object.entries(m.v || {})) { const i = [...root.querySelectorAll("input,textarea")].find(x => x.id === id); if (i) i.value = String(v).slice(0, i.maxLength > 0 ? i.maxLength : 300); }
    api.by = p; try { if (b.classList.contains("pad")) { if (+b.dataset.k === players().indexOf(p)) b.onpointerdown?.(); } else b.click(); } finally { api.by = null; }
  };
  const sync = p => { sendAct(p); send(p, pub ? pubMsg(p) : { t: "pub", id: 0 }); if (big) send(p, big); sendPriv(p, true); const i = pad ? pad.who.findIndex(ps => ps.includes(p)) : -1; send(p, i < 0 ? { t: "pad", id: 0 } : padMsg(i)); };
  const onMsg = (id, m) => {
    const p = find(id); if (!p) return;
    if (m.t === "tap") { if (m.w === "priv") { const x = priv.get(p); if (x && x.id === m.id) press(cardOf(x.sh), m, p); } else if (m.w === "pub") { if (pub && pub.id === m.id && may(pub.o, p)) press(cardOf(pub.sh), m, p); } else if (m.w === "act") { if (act && extra(p).mine) press(act, m, p); } else if (m.w === "law") law?.querySelector("button")?.click(); }
    else if (m.t === "h" && pad && pad.id === m.id) { const i = pad.who.findIndex(ps => ps.includes(p)); if (i < 0) return; const z = pad.z[i], r = z.getBoundingClientRect(); z.onpointerdown?.({ preventDefault() {}, stopPropagation() {}, clientX: r.left + r.width * (.25 + Math.random() * .5), clientY: r.top + r.height * (.25 + Math.random() * .5), phone: true, saw: m.saw, ms: m.ms }); }
    else if (m.t === "rk" && pad && pad.id === m.id) { const i = pad.who.findIndex(ps => ps.includes(p)); if (i >= 0) pad.rocket?.(i, m.d > 0 ? 1 : -2); }
    else hooks.msg?.(p, m);
  };
  const api = {
    by: null, has, send, sync, any: () => players().some(has), get code() { return code; }, get url() { return new URL("../", location.href).href.split("#")[0].replace(/\?.*/, "") + location.search + "#join=" + code; },
    start(c, h) { code = c; hooks = h; find = h.find; players = h.players; extra = h.extra; link?.end(); link = Link.host(code, { msg: (id, m) => { try { onMsg(id, m); } catch (e) { console.error(e); } }, join: (id, m) => h.join(id, m), lost: id => h.lost(id), status: t => h.status(t) }); },
    reply: (id, m) => link.send(id, m), online: id => !!link?.has(id),
    say(m) { all(m); }, big(v, title = "", lines = []) { big = { t: "big", v, title, lines }; all(big); },
    clear() { pub?.stop(); pub = null; pad?.stop(); pad = null; big = null; priv.forEach(x => x.stop()); priv.clear(); },
    /* the card on this screen, copied to everyone. o.to says who may press its buttons: leave it out for anyone */
    card(sh, o) { pub?.stop(); big = null; pub = { id: ++n, sh, o, html: "" }; pub.stop = watch(sh, sendPub); sendPub(); const me = pub; return () => { me.stop(); if (pub === me) { pub = null; all({ t: "pub", id: 0 }); setTimeout(api.turn, 80); } }; },
    /* a card for one phone only. ask() fills in sh */
    hold(p, sh, o) { priv.get(p)?.stop(); const x = { id: ++n, sh, o, html: "" }; x.stop = watch(sh, () => priv.get(p) === x && sendPriv(p)); priv.set(p, x); sendPriv(p); return () => { x.stop(); if (priv.get(p) === x) { priv.delete(p); sendPriv(p); } }; },
    drop(p) { const x = priv.get(p); if (x) { x.stop(); priv.delete(p); sendPriv(p); } },
    board(a, l) { if (act !== a) { act = a; watch(a, api.turn); watch(l, api.turn); } law = l; api.turn(); }, turn() { players().forEach(p => has(p) && sendAct(p)); },
    pad(A, ps, kind) { const who = ps.map(p => p.players || [p]); if (!who.flat().some(has)) return; pad?.stop?.(); const o = new MutationObserver(sendPad); pad = { id: ++n, a: A.a, z: A.z, h: A.h, who, kind, names: ps.map(p => p.name), colors: A.z.map(z => z.style.background), sent: [], stop: () => o.disconnect() }; o.observe(A.a, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["class"] }); o.observe(document.body, { childList: true }); sendPad(); return pad; }
  };
  return api;
})();
