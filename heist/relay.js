/* Backup connection. If a phone can't open a direct (WebRTC) link to the
   host, both sides talk through a free public MQTT relay over secure
   WebSockets instead, which works on any network. */
window.Relay = (() => {
  "use strict";
  const params = new URLSearchParams(location.search);
  const URLS = params.get("mqtt") ? [params.get("mqtt")] : ["wss://broker.hivemq.com:8884/mqtt", "wss://broker.emqx.io:8084/mqtt", "wss://test.mosquitto.org:8081"];
  const T = "midnight-heist-2026";
  const rid = () => Math.random().toString(36).slice(2, 10);

  // Connect to the first relay that answers. Calls ready(client) once.
  function open(ready, fail) {
    if (typeof mqtt === "undefined") { fail && fail(); return null; }
    let i = 0, done = false, client = null;
    const tryNext = () => {
      if (done) return;
      if (i >= URLS.length) { fail && fail(); return; }
      const url = URLS[i++];
      try { client = mqtt.connect(url, { clientId: "mh_" + rid(), clean: true, connectTimeout: 6000, reconnectPeriod: 2000, keepalive: 20 }); } catch { return tryNext(); }
      let ok = false;
      const t = setTimeout(() => { if (!ok) { try { client.end(true); } catch {} tryNext(); } }, 7000);
      client.on("connect", () => { if (ok) return; ok = true; clearTimeout(t); if (!done) { done = true; ready(client); } });
      client.on("error", () => {});
    };
    tryNext();
    return { end() { done = true; try { client && client.end(true); } catch {} } };
  }

  /* Everything after the first hello is encrypted. The relay is public, so the two
     sides swap ECDH public keys and use AES-GCM with the shared secret. Long
     messages (photos, drawings, voice clips) are cut into pieces. */
  const EC = { name: "ECDH", namedCurve: "P-256" }, PIECE = 24000;
  const to64 = b => { b = new Uint8Array(b); let s = ""; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };
  const from64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const pair = () => crypto.subtle.generateKey(EC, false, ["deriveKey"]);
  const pub = async k => to64(await crypto.subtle.exportKey("raw", k.publicKey));
  const derive = async (mine, theirs) => crypto.subtle.deriveKey({ name: "ECDH", public: await crypto.subtle.importKey("raw", from64(theirs), EC, false, []) }, mine.privateKey, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);

  // one encrypted conversation: send() publishes, take() feeds in what arrives, both in order
  function channel(key, publish, onMsg) {
    let out = Promise.resolve(), into = Promise.resolve(); const parts = new Map();
    return {
      send(m) {
        out = out.then(async () => {
          const iv = crypto.getRandomValues(new Uint8Array(12)), ct = to64(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(m)))), id = rid(), n = Math.ceil(ct.length / PIECE);
          for (let i = 0; i < n; i++) publish({ id, i, n, v: to64(iv), c: ct.slice(i * PIECE, (i + 1) * PIECE) });
        }).catch(() => {});
      },
      take(d) {
        if (!(d.n > 0 && d.n <= 60 && d.i >= 0 && d.i < d.n) || typeof d.c !== "string") return;
        let p = parts.get(d.id); if (!p) { p = { got: 0, a: [] }; parts.set(d.id, p); if (parts.size > 8) parts.delete(parts.keys().next().value); }
        if (p.a[d.i] == null) { p.a[d.i] = d.c; p.got++; } if (p.got < d.n) return;
        parts.delete(d.id);
        into = into.then(async () => onMsg(JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: from64(d.v) }, key, from64(p.a.join(""))))))).catch(() => {});
      }
    };
  }

  function host(code, onMsg, onReady) {
    let client = null; const mine = pair(), chans = new Map(); // pid -> { k, ch }
    const h = open(c => {
      client = c;
      c.subscribe(`${T}/${code}/up`, { qos: 0 });
      c.on("message", async (topic, buf) => {
        let d; try { d = JSON.parse(buf.toString()); } catch { return; }
        if (!d || typeof d.pid !== "string") return;
        const pid = d.pid.slice(0, 24), down = x => { try { c.publish(`${T}/${code}/down/${pid}`, JSON.stringify(x)); } catch {} };
        if (typeof d.k === "string") { // hello: agree a key, then answer with ours
          try {
            const k = await mine, old = chans.get(pid);
            if (!old || old.k !== d.k) { const key = await derive(k, d.k); chans.set(pid, { k: d.k, ch: channel(key, down, m => onMsg(pid, m)) }); }
            down({ k: await pub(k) });
          } catch {}
        } else if (chans.has(pid)) chans.get(pid).ch.take(d);
        else down({ again: 1 }); // this page was reloaded and has forgotten the phone's key
      });
      onReady && onReady();
    });
    return {
      send(pid, m) { const x = chans.get(pid); if (x) x.ch.send(m); },
      get ready() { return !!client && client.connected; },
      end() { h && h.end(); }
    };
  }

  function player(code, pid, onMsg, onReady, onFail) {
    let client = null, ch = null, theirs = "", hello = 0, busy = false; const mine = pair();
    const h = open(async c => {
      client = c;
      const up = x => { try { c.publish(`${T}/${code}/up`, JSON.stringify({ pid, ...x })); } catch {} };
      c.subscribe(`${T}/${code}/down/${pid}`, { qos: 0 });
      c.on("message", async (topic, buf) => {
        let d; try { d = JSON.parse(buf.toString()); } catch { return; }
        if (typeof d.k === "string") {
          if (busy || d.k === theirs) return; busy = true;
          try { ch = channel(await derive(await mine, d.k), up, onMsg); theirs = d.k; clearInterval(hello); onReady && onReady(); } catch {}
          busy = false;
        } else if (d.again) { up({ k: await pub(await mine) });
        } else if (ch) ch.take(d);
      });
      const k = await pub(await mine); let n = 0;
      const say = () => { if (ch) return; if (++n > 5) { clearInterval(hello); onFail && onFail(); return; } up({ k }); };
      say(); hello = setInterval(say, 2500);
    }, onFail);
    return {
      send(m) { if (ch) ch.send(m); },
      get ready() { return !!client && client.connected && !!ch; },
      end() { clearInterval(hello); h && h.end(); }
    };
  }
  return { host, player };
})();
