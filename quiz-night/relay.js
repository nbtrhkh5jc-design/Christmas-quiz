/* Backup connection. If a phone can't open a direct (WebRTC) link to the
   host, both sides talk through a free public MQTT relay over secure
   WebSockets instead, which works on any network. */
window.Relay = (() => {
  "use strict";
  const params = new URLSearchParams(location.search);
  const URLS = params.get("mqtt") ? [params.get("mqtt")] : ["wss://broker.hivemq.com:8884/mqtt", "wss://broker.emqx.io:8084/mqtt", "wss://test.mosquitto.org:8081"];
  const T = "quiz-night-2026";
  const rid = () => Math.random().toString(36).slice(2, 10);

  // Connect to the first relay that answers. Calls ready(client) once.
  function open(ready, fail) {
    if (typeof mqtt === "undefined") { fail && fail(); return null; }
    let i = 0, done = false, client = null;
    const tryNext = () => {
      if (done) return;
      if (i >= URLS.length) { fail && fail(); return; }
      const url = URLS[i++];
      try { client = mqtt.connect(url, { clientId: "qn_" + rid(), clean: true, connectTimeout: 6000, reconnectPeriod: 2000, keepalive: 20 }); } catch { return tryNext(); }
      let ok = false;
      const t = setTimeout(() => { if (!ok) { try { client.end(true); } catch {} tryNext(); } }, 7000);
      client.on("connect", () => { if (ok) return; ok = true; clearTimeout(t); if (!done) { done = true; ready(client); } });
      client.on("error", () => {});
    };
    tryNext();
    return { end() { done = true; try { client && client.end(true); } catch {} } };
  }

  function host(code, onMsg, onReady) {
    let client = null;
    const h = open(c => {
      client = c;
      c.subscribe(`${T}/${code}/up`, { qos: 0 });
      c.on("message", (topic, buf) => { try { const d = JSON.parse(buf.toString()); if (d && typeof d.pid === "string" && d.m) onMsg(d.pid.slice(0, 24), d.m); } catch {} });
      onReady && onReady();
    });
    return {
      send(pid, m) { try { client && client.publish(`${T}/${code}/down/${pid}`, JSON.stringify(m)); } catch {} },
      get ready() { return !!client && client.connected; },
      end() { h && h.end(); }
    };
  }

  function player(code, pid, onMsg, onReady, onFail) {
    let client = null;
    const h = open(c => {
      client = c;
      c.subscribe(`${T}/${code}/down/${pid}`, { qos: 0 });
      c.on("message", (topic, buf) => { try { onMsg(JSON.parse(buf.toString())); } catch {} });
      onReady && onReady();
    }, onFail);
    return {
      send(m) { try { client && client.publish(`${T}/${code}/up`, JSON.stringify({ pid, m })); } catch {} },
      get ready() { return !!client && client.connected; },
      end() { h && h.end(); }
    };
  }
  return { host, player };
})();
