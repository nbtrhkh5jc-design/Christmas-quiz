/* The live link between the iPad and everyone's phones. Phones connect straight to the iPad where they can (WebRTC),
   and through an encrypted relay where they can't. Both sides see the same thing: messages in, messages out. */
"use strict";
const Link = (() => {
  const params = new URLSearchParams(location.search), PREFIX = "midnight-heist-2026-", noRTC = params.get("nortc") === "1";
  const opts = () => params.get("peerhost") ? { debug: 0, host: params.get("peerhost"), port: +params.get("peerport") || 9000, path: "/", secure: false } : { debug: 0 }; // peerhost is for local testing only
  const put = (c, m) => { try { if (c && c.open) c.send(m); } catch {} };

  /* cb: msg(id, message), join(id, message), lost(id), status(text) */
  function host(code, cb) {
    let peer = null, relay = null, dead = false; const conns = new Map(), viaRelay = new Map();
    const take = (conn, m) => {
      if (!m || typeof m !== "object" || dead) return; conn.last = Date.now();
      if (m.t === "join") { const id = String(m.pid || "").slice(0, 24); if (!id) return; conn.pid = id; const old = conns.get(id); conns.set(id, conn); if (old && old !== conn && !old.relay) try { old.close(); } catch {} cb.join(id, m); return; }
      if (!conn.pid) return put(conn, { t: "again" });
      if (conns.get(conn.pid) !== conn) { if (conns.has(conn.pid)) return; conns.set(conn.pid, conn); cb.join(conn.pid, { t: "back" }); }
      if (m.t !== "ping") cb.msg(conn.pid, m);
    };
    const drop = conn => { if (conn.pid && conns.get(conn.pid) === conn) { conns.delete(conn.pid); cb.lost(conn.pid); } };
    const open = (tries = 0) => {
      if (dead || noRTC) return; try { peer?.destroy(); } catch {}
      const me = peer = new Peer(PREFIX + code, opts());
      me.on("open", () => cb.status(""));
      me.on("connection", c => { c.on("data", m => take(c, m)); c.on("close", () => drop(c)); c.on("error", () => {}); });
      me.on("disconnected", () => setTimeout(() => { try { if (!dead && me === peer && !me.destroyed) me.reconnect(); } catch {} }, 1500));
      me.on("error", e => {
        if (dead || me !== peer) return;
        if (e.type === "unavailable-id") { if (tries < 12) setTimeout(() => open(tries + 1), 2500); else cb.status("This code is in use on another screen. Close the other one, then reload."); } // an old page can hold the code for a little while
        else if (["network", "server-error", "socket-error", "socket-closed"].includes(e.type) && !me.open) { cb.status("Can't reach the internet. Trying again..."); setTimeout(() => open(tries), 4000); }
      });
    };
    open();
    relay = Relay.host(code, (id, m) => { let c = viaRelay.get(id); if (!c) { c = { relay: true, open: true, send: x => relay.send(id, x), close() {} }; viaRelay.set(id, c); } take(c, m); }, () => cb.status(""));
    const sweep = setInterval(() => { for (const c of [...conns.values()]) if (Date.now() - c.last > 16000) drop(c); }, 4000);
    return { send: (id, m) => put(conns.get(id), m), has: id => conns.has(id), end() { dead = true; clearInterval(sweep); try { peer?.destroy(); } catch {} try { relay.end(); } catch {} } };
  }

  /* hello() is the join message. cb: msg(message), status("on" | "lost" | "none") */
  function player(code, hello, cb) {
    let peer = null, conn = null, relay = null, dead = false, joined = false, tries = 0, again = 0, giveUp = 0;
    const send = m => { try { relay ? relay.send(m) : conn?.open && conn.send(m); } catch {} };
    const got = m => { if (dead || !m || typeof m !== "object") return; if (m.t === "again") return send(hello()); if (!joined) { joined = true; clearTimeout(giveUp); } tries = 0; cb.status("on"); cb.msg(m); };
    const useRelay = () => {
      if (relay || dead) return; try { peer?.destroy(); } catch {} peer = conn = null; clearTimeout(again);
      relay = Relay.player(code, hello().pid, got, () => { send(hello()); if (!joined) giveUp = setTimeout(() => !joined && cb.status("none"), 9000); }, () => { if (!joined) cb.status("none"); else { relay = null; retry(); } });
    };
    const retry = () => { if (dead) return; cb.status("lost"); clearTimeout(again); if (++tries > 3) return useRelay(); again = setTimeout(open, 900 * tries); };
    const dial = () => {
      if (dead || relay) return; const c = conn = peer.connect(PREFIX + code, { reliable: true });
      setTimeout(() => { if (conn === c && !c.open && !relay) joined ? retry() : useRelay(); }, 7000);
      c.on("open", () => c.send(hello())); c.on("data", m => conn === c && got(m)); c.on("close", () => conn === c && !relay && retry()); c.on("error", () => {});
    };
    const open = () => {
      if (dead || relay) return; if (noRTC) return useRelay(); if (peer && !peer.destroyed && peer.open) return dial();
      try { peer?.destroy(); } catch {} const me = peer = new Peer(undefined, opts()); me.on("open", dial);
      me.on("disconnected", () => setTimeout(() => { try { if (!dead && me === peer && !me.destroyed) me.reconnect(); } catch {} }, 1000));
      me.on("error", e => { if (dead || me !== peer || relay) return; if (e.type === "peer-unavailable") return joined ? retry() : useRelay(); if (!conn?.open) joined ? retry() : useRelay(); });
    };
    open(); const ping = setInterval(() => send({ t: "ping" }), 4000);
    const wake = () => { if (document.hidden || dead) return; if (relay || conn?.open) send(hello()); else { tries = 0; retry(); } }; document.addEventListener("visibilitychange", wake);
    return { send, end() { dead = true; clearInterval(ping); clearTimeout(again); clearTimeout(giveUp); document.removeEventListener("visibilitychange", wake); try { peer?.destroy(); } catch {} try { relay?.end(); } catch {} } };
  }
  return { host, player };
})();
