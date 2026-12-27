/* The 3D rooms. When somebody walks into a room, it opens up in 3D with the detectives, the suspect they're asking about
   and the ghost. If the iPad can't manage it, the game carries on with the flat zoom instead. */
"use strict";
window.Room3D = (() => {
  if (typeof THREE === "undefined") return null; const T = THREE, slow = /slow3d/.test(location.search);
  let gl, scene, cam, wrap, label, on = "", actors = {}, room = null, ghost = null, weapon = null, raf = 0, t0 = 0, last = 0, dead = false, sum = 0, cnt = 0, wkey = "", key = "", stopT = 0;
  const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .75, ...o }), rnd = Math.random;
  const mesh = (g, m, x = 0, y = 0, z = 0, p) => { const k = new T.Mesh(g, m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; p?.add(k); return k; };
  const tex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const x = c.getContext("2d"); draw(x, () => t.needsUpdate = true); return t; };
  const free = o => o?.traverse(m => { m.geometry?.dispose(); if (m.material) { m.material.map?.dispose(); m.material.dispose(); } });
  const emoji = e => tex(256, 256, x => { x.font = "200px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(e, 128, 140); });
  const SKIN = ["#f0c3a0", "#c98d63", "#8a5a3c", "#f3c9a5"];

  /* a face, wrapped round the front of a head */
  const faceOn = (g, map, r) => { const m = new T.Mesh(new T.SphereGeometry(r * 1.012, 40, 32, Math.PI * .12, Math.PI * .76, Math.PI * .17, Math.PI * .68), new T.MeshStandardMaterial({ map, roughness: .8 })); m.castShadow = true; g.add(m); return m; };
  const pictureOf = (src, cut) => tex(256, 256, (x, ready) => { x.fillStyle = "#e8bd9b"; x.fillRect(0, 0, 256, 256); const i = new Image(); i.onload = () => { const s = i.naturalWidth || 100; if (cut) x.drawImage(i, 0, 0, 256, 256); else x.drawImage(i, s * .06, s * .03, s * .88, s * .94, 0, 0, 256, 256); ready(); }; i.src = src; });
  const drawn = l => tex(256, 256, x => { x.fillStyle = "#f0c3a0"; x.fillRect(0, 0, 256, 256); x.fillStyle = "#1c1420"; for (const c of [92, 164]) { x.beginPath(); x.ellipse(c, 112, 9, 13, 0, 0, 7); x.fill(); } x.strokeStyle = "#7a2230"; x.lineWidth = 7; x.lineCap = "round"; x.beginPath(); x.arc(128, 150, 32, .4, 2.74); x.stroke(); x.fillStyle = "#e98a7a77"; for (const c of [66, 190]) { x.beginPath(); x.arc(c, 148, 16, 0, 7); x.fill(); } });
  function body(g, color) {
    const coat = mat(color, { roughness: .85 }), dark = mat(new T.Color(color).multiplyScalar(.55)); const P = [[.0, 0], [.5, 0], [.5, .06], [.44, .5], [.36, .95], [.3, 1.22], [.14, 1.36], [0, 1.38]].map(([x, y]) => new T.Vector2(x, y + .12));
    mesh(new T.LatheGeometry(P, 36), coat, 0, 0, 0, g); for (const s of [-1, 1]) { const a = new T.Group(); a.position.set(s * .33, 1.26, 0); a.rotation.z = s * .32; mesh(new T.CapsuleGeometry(.1, .52, 6, 14), coat, 0, -.34, 0, a); mesh(new T.SphereGeometry(.105, 16, 12), mat("#f0c3a0"), 0, -.72, 0, a); g.add(a); (g.userData.arms ||= []).push(a); mesh(new T.SphereGeometry(.17, 16, 10), dark, s * .2, .08, .1, g).scale.set(1, .55, 1.5); }
    for (const y of [.55, .8, 1.05]) mesh(new T.SphereGeometry(.035, 10, 8), mat("#ffd54a", { metalness: .5, roughness: .35 }), 0, y + .12, .47 - y * .13, g); mesh(new T.TorusGeometry(.19, .07, 10, 28), dark, 0, 1.45, 0, g).rotation.x = Math.PI / 2;
  }
  function detective(p) {
    const g = new T.Group(); if (p.ghost) { sheet(g, .72); return g; } body(g, p.color); const h = new T.Group(); h.position.y = 1.92; g.add(h); mesh(new T.SphereGeometry(.44, 36, 28), mat("#6b4a30"), 0, 0, 0, h); faceOn(h, Pics[p.pid] ? pictureOf(Pics[p.pid]) : drawn(), .44);
    const tweed = mat("#7a5636", { roughness: 1 }), trim = mat("#4a3322", { roughness: 1 }); const cap = mesh(new T.SphereGeometry(.47, 32, 16, 0, Math.PI * 2, 0, Math.PI * .42), tweed, 0, .06, 0, h); cap.scale.y = .95; for (const s of [-1, 1]) { const b = mesh(new T.SphereGeometry(.32, 24, 10), trim, 0, .2, s * .42, h); b.scale.set(1, .13, .75); b.rotation.x = s * .22; } mesh(new T.SphereGeometry(.07, 12, 10), trim, 0, .52, 0, h); mesh(new T.CapsuleGeometry(.05, .3, 4, 10), trim, 0, .5, 0, h).rotation.z = Math.PI / 2;
    g.userData.head = h; return g;
  }
  function suspect(c) {
    const g = new T.Group(), svg = Art.pic(c), bg = /<rect width="100" height="100" fill="(#\w+)"/.exec(svg)?.[1] || "#884466"; body(g, new T.Color(bg).offsetHSL(0, .08, .1).getStyle()); const h = new T.Group(); h.position.y = 1.98; g.add(h);
    /* their portrait, standing up like a big round locket so the hats and hair fit too */
    const src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" ').replace(/viewBox="[^"]*"/, 'viewBox="12 0 76 76"')); const map = pictureOf(src, true);
    mesh(new T.SphereGeometry(.56, 40, 30), mat(bg), 0, 0, 0, h).scale.z = .62; const f = faceOn(h, map, .56); f.scale.z = .62; mesh(new T.TorusGeometry(.545, .04, 12, 48), mat("#ffcf6a", { metalness: .6, roughness: .3 }), 0, 0, 0, h); g.userData.head = h; return g;
  }
  function sheet(g, k = 1) {
    const m = new T.MeshStandardMaterial({ color: "#d8fff0", emissive: "#7fe8c4", emissiveIntensity: .35, transparent: true, opacity: .88, side: T.DoubleSide, roughness: .5 }), P = [[.62, 0], [.56, .3], [.5, .8], [.48, 1.2], [.42, 1.5], [.26, 1.72], [0, 1.8]].map(([x, y]) => new T.Vector2(x, y)), L = new T.LatheGeometry(P, 48), a = L.attributes.position; for (let i = 0; i < a.count; i++) if (a.getY(i) < .31) { const an = Math.atan2(a.getZ(i), a.getX(i)); a.setY(i, a.getY(i) + Math.sin(an * 7) * .1); } L.computeVertexNormals();
    const b = new T.Group(); b.scale.setScalar(k); g.add(b); const s = mesh(L, m, 0, 0, 0, b); s.receiveShadow = false; const ink = mat("#1a1028", { roughness: .3 }); for (const x of [-.16, .16]) { mesh(new T.SphereGeometry(.085, 18, 14), ink, x, 1.3, .41, b).scale.y = 1.4; mesh(new T.SphereGeometry(.026, 10, 8), new T.MeshBasicMaterial({ color: "#fff" }), x + .03, 1.36, .49, b); const st = mesh(new T.CapsuleGeometry(.05, .2, 4, 10), mat("#6d5a86"), x * .95, 1.05, .47, b); st.rotation.z = Math.PI / 2 + (x < 0 ? -.35 : .35); }
    return b;
  }
  function villain() {
    const g = new T.Group(), b = sheet(g), id = Skin.id || "hall"; mesh(new T.TorusGeometry(.15, .02, 10, 30), mat("#ff9d3c", { metalness: .6, roughness: .3 }), .16, 1.3, .47, b); const hat = new T.Group(); hat.position.y = 1.72; hat.rotation.z = -.1; b.add(hat);
    if (id === "hall") { mesh(new T.CylinderGeometry(.58, .58, .05, 36), mat("#1a1028"), 0, 0, 0, hat); mesh(new T.CylinderGeometry(.4, .36, .62, 36), mat("#1a1028"), 0, .33, 0, hat); mesh(new T.CylinderGeometry(.375, .37, .12, 36), mat("#ff9d3c"), 0, .1, 0, hat); }
    else if (id === "train") { mesh(new T.CylinderGeometry(.5, .4, .28, 36), mat("#20407a"), 0, .12, 0, hat); mesh(new T.CylinderGeometry(.41, .41, .1, 36), mat("#142a52"), 0, -.02, 0, hat); const v = mesh(new T.SphereGeometry(.36, 24, 10), mat("#0c1a36", { roughness: .3 }), 0, -.06, .3, hat); v.scale.set(1, .1, .8); mesh(new T.SphereGeometry(.07, 14, 12), mat("#ffd54a", { metalness: .7, roughness: .3 }), 0, .12, .46, hat); }
    else { mesh(new T.CylinderGeometry(.34, .38, .32, 36), mat("#b3202e"), 0, .12, 0, hat); for (const y of [.02, .24]) mesh(new T.TorusGeometry(.365, .02, 8, 36), mat("#ffd54a", { metalness: .6, roughness: .3 }), 0, y, 0, hat).rotation.x = Math.PI / 2; for (const x of [-1, 1]) { const w = mesh(new T.SphereGeometry(.14, 14, 10), mat("#b3202e"), x * .14, .8, .54, b); w.scale.set(1, .7, .4); } }
    return g;
  }
  function build(id) {
    if (room) { scene.remove(room); free(room); } const [col, a, b, d] = Art.R(id[1]), g = room = new T.Group(), c = new T.Color(col), hex = k => c.clone().offsetHSL(0, 0, k).getStyle();
    const paper = tex(512, 256, x => { x.fillStyle = hex(.1); x.fillRect(0, 0, 512, 256); x.fillStyle = hex(.15); for (let i = 0; i < 16; i += 2) x.fillRect(i * 32, 0, 32, 256); x.fillStyle = hex(.24); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(i * 64 + 16, j * 64 + (i % 2 ? 44 : 14), 4, 0, 7); x.fill(); } }), boards = tex(512, 512, x => { for (let i = 0; i < 8; i++) { x.fillStyle = `hsl(26 38% ${23 + (i * 5) % 8}%)`; x.fillRect(0, i * 64, 512, 62); x.fillStyle = "#0006"; x.fillRect(0, i * 64 + 62, 512, 2); x.fillRect((i * 173) % 512, i * 64, 2, 62); } });
    const wall = new T.MeshStandardMaterial({ map: paper, roughness: .95 }), fl = mesh(new T.PlaneGeometry(9, 6), new T.MeshStandardMaterial({ map: boards, roughness: .6 }), 0, 0, 0, g); fl.rotation.x = -Math.PI / 2; mesh(new T.PlaneGeometry(9, 4.6), wall, 0, 2.3, -3, g); for (const s of [-1, 1]) { const w = mesh(new T.PlaneGeometry(6, 4.6), wall, s * 4.5, 2.3, 0, g); w.rotation.y = -s * Math.PI / 2; mesh(new T.BoxGeometry(.08, .3, 6), mat("#e9d9b8"), s * 4.46, .15, 0, g); } mesh(new T.BoxGeometry(9, .3, .08), mat("#e9d9b8"), 0, .15, -2.96, g); mesh(new T.BoxGeometry(9, .1, .08), mat("#e9d9b8"), 0, 1.3, -2.96, g);
    const rug = mesh(new T.CircleGeometry(2.1, 48), mat(hex(.22), { roughness: 1 }), 0, .012, .5, g); rug.rotation.x = -Math.PI / 2; rug.scale.y = .62; const rug2 = mesh(new T.CircleGeometry(1.85, 48), mat(hex(.06), { roughness: 1 }), 0, .02, .5, g); rug2.rotation.x = -Math.PI / 2; rug2.scale.y = .62;
    /* window, with the moon outside */
    const sky = tex(256, 300, x => { const q = x.createLinearGradient(0, 0, 0, 300); q.addColorStop(0, "#120a2c"); q.addColorStop(1, "#4a3a86"); x.fillStyle = q; x.fillRect(0, 0, 256, 300); x.fillStyle = "#fff"; for (let i = 0; i < 30; i++) x.fillRect(rnd() * 256, rnd() * 220, 2, 2); x.fillStyle = "#ffeec2"; x.beginPath(); x.arc(176, 90, 36, 0, 7); x.fill(); }); mesh(new T.PlaneGeometry(1.5, 1.8), new T.MeshBasicMaterial({ map: sky }), 0, 2.75, -2.93, g); for (const [w, h, x, y] of [[1.7, .1, 0, 3.68], [1.7, .14, 0, 1.82], [.1, 1.9, -.8, 2.75], [.1, 1.9, .8, 2.75], [.05, 1.8, 0, 2.75], [1.5, .05, 0, 2.8]]) mesh(new T.BoxGeometry(w, h, .1), mat("#e9d9b8"), x, y, -2.9, g);
    /* the things in the room, on stands */
    for (const [e, x, z, s, y] of [[a, -3.05, -1.75, 1.75, .5], [b, 3.05, -1.7, 1.45, .7]]) { mesh(new T.CylinderGeometry(.62, .72, y, 32), mat("#5a3a22"), x, y / 2, z, g); mesh(new T.CylinderGeometry(.7, .7, .07, 32), mat("#c79a4a", { metalness: .4, roughness: .4 }), x, y, z, g); const q = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshStandardMaterial({ map: emoji(e), transparent: true, alphaTest: .35, side: T.DoubleSide, roughness: .7 })); q.position.set(x, y + s * .48, z); q.rotation.y = x < 0 ? .3 : -.3; q.castShadow = true; g.add(q); }
    { mesh(new T.BoxGeometry(1.15, 1.15, .08), mat("#c79a4a", { metalness: .4, roughness: .4 }), -2, 2.8, -2.94, g); mesh(new T.PlaneGeometry(1, 1), mat(hex(-.04)), -2, 2.8, -2.89, g); const q = new T.Mesh(new T.PlaneGeometry(.85, .85), new T.MeshBasicMaterial({ map: emoji(d), transparent: true })); q.position.set(-2, 2.8, -2.87); g.add(q); }
    g.userData.flames = []; for (const x of [-4.1, 4.1]) { const z = .6; mesh(new T.CylinderGeometry(.05, .2, 1.5, 16), mat("#c79a4a", { metalness: .6, roughness: .3 }), x, .75, z, g); mesh(new T.CylinderGeometry(.08, .08, .4, 16), mat("#fff3d6"), x, 1.7, z, g); const f = mesh(new T.SphereGeometry(.08, 12, 12), new T.MeshBasicMaterial({ color: "#ffd27a" }), x, 2, z, g); f.scale.y = 1.8; f.castShadow = false; const l = new T.PointLight("#ffb45a", 9, 7, 1.8); l.position.set(x * .94, 2.1, z + .1); g.add(l); g.userData.flames.push([f, l]); }
    scene.add(g);
  }
  function init(box) {
    gl = new T.WebGLRenderer({ antialias: true, powerPreference: "low-power" }); gl.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; scene = new T.Scene(); scene.background = new T.Color("#160d2b"); cam = new T.PerspectiveCamera(38, 1.41, .1, 40); scene.add(new T.HemisphereLight("#cfc4ff", "#3a2418", 1.15)); const s = new T.SpotLight("#fff0d0", 85, 20, .75, .55, 1.6); s.position.set(1.4, 5.6, 5); s.target.position.set(0, .9, 0); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -.0006; s.shadow.normalBias = .03; scene.add(s, s.target); ghost = villain(); scene.add(ghost);
    wrap = document.createElement("div"); wrap.className = "r3"; label = document.createElement("h2"); wrap.append(gl.domElement, label); gl.domElement.addEventListener("webglcontextlost", e => { e.preventDefault(); off(); });
  }
  const off = () => { dead = true; on = ""; cancelAnimationFrame(raf); wrap?.remove(); try { gl?.dispose(); } catch {} };
  const put = (id, make, k) => { let a = actors[id]; if (a && a.k !== k) { scene.remove(a.g); free(a.g); a = null; } if (!a) { a = actors[id] = { g: make(), k, x: -5.4, z: 1, to: [0, 0], turn: 0, at: performance.now() }; a.g.position.set(a.x, 0, a.z); scene.add(a.g); } a.keep = true; return a; };
  function cast(node, S, P) {
    const st = S.step, me = P(st.p), here = S.players.filter(p => p.node === node && p !== me); for (const a of Object.values(actors)) a.keep = false;
    const m = put(me.pid, () => detective(me), me.color + me.ghost + (Pics[me.pid] || "").length); const said = S.said && S.said.q === st.q ? S.said.s : ""; m.to = said ? [-1.05, .9] : [0, 1]; m.face = said ? .5 : 0; m.hero = true;
    here.slice(0, 4).forEach((p, i) => { const a = put(p.pid, () => detective(p), p.color + p.ghost + (Pics[p.pid] || "").length); a.to = [[-2.35, -.55], [2.45, -.5], [-1.5, -1.6], [1.6, -1.6]][i]; a.face = i % 2 ? -.4 : .4; a.hero = false; });
    if (said) { const a = put(said, () => suspect(said), "s" + Skin.id); if (a.x === -5.4) { a.x = 5.4; } a.to = [1.05, .75]; a.face = -.5; a.talk = true; }
    for (const [k, a] of Object.entries(actors)) if (!a.keep) { scene.remove(a.g); free(a.g); delete actors[k]; }
    const w = said ? S.qs.find(q => q.id === st.q)?.w : ""; if (w !== wkey) { wkey = w; if (weapon) { scene.remove(weapon); free(weapon); weapon = null; } if (w) { weapon = new T.Mesh(new T.PlaneGeometry(.8, .8), new T.MeshBasicMaterial({ map: emoji(Engine.CARDS[w].e), transparent: true, alphaTest: .1, side: T.DoubleSide })); scene.add(weapon); } }
  }
  function frame(now) {
    if (!on) return; raf = requestAnimationFrame(frame); if (now - last < 30) return; const dt = Math.min(.1, (now - last) / 1000); last = now; const t = now / 1000, s = (now - t0) / 1000;
    if (s > 1.5 && !slow && !document.hidden) { sum += dt; if (++cnt === 40) { if (sum / cnt > .095) return off(); sum = cnt = 0; } } // too slow on this device, so go back to flat
    const w = wrap.clientWidth, h = wrap.clientHeight; if (w && (gl.domElement.width !== Math.floor(w * gl.getPixelRatio()) || gl.domElement.height !== Math.floor(h * gl.getPixelRatio()))) { gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    for (const a of Object.values(actors)) { const dx = a.to[0] - a.x, dz = a.to[1] - a.z, d = Math.hypot(dx, dz), go = Math.min(d, 2.9 * dt); if (d > .02 && s > 1) { a.x += dx / d * go; a.z += dz / d * go; } const walk = d > .05 && s > 1, want = walk ? Math.atan2(dx, dz) : a.face; a.turn += (want - a.turn) * Math.min(1, dt * 7); a.g.position.set(a.x, walk ? Math.abs(Math.sin(t * 9)) * .1 : Math.sin(t * 2 + a.to[0]) * .012, a.z); a.g.rotation.set(0, a.turn, walk ? Math.sin(t * 9) * .05 : 0); a.g.userData.arms?.forEach((r, i) => r.rotation.x = walk ? Math.sin(t * 9 + i * Math.PI) * .6 : a.talk ? Math.sin(t * 5 + i * 2) * .28 - .25 : Math.sin(t * 1.7 + i) * .06); const hd = a.g.userData.head; if (hd) { hd.rotation.z = Math.sin(t * (a.talk ? 5 : 1.3) + a.to[0]) * .06; hd.rotation.y = Math.sin(t * .8 + a.to[1]) * .12; } }
    ghost.position.set(Math.sin(t * .5) * 2.5, 1.45 + Math.sin(t * 1.4) * .16, -1.9); ghost.rotation.y = Math.cos(t * .5) * .5; if (weapon) { weapon.position.set(0, 2.55 + Math.sin(t * 2) * .07, 1); weapon.rotation.y = Math.sin(t * 1.2) * .5; } room?.userData.flames.forEach(([f, l], i) => { const k = 1 + Math.sin(t * 13 + i * 4) * .08 + Math.sin(t * 7.3 + i) * .08; f.scale.y = 1.8 * k; l.intensity = 9 * k; });
    const e = 1 - Math.pow(1 - Math.min(1, s / 3.2), 3); cam.position.set(Math.sin(t * .25) * .35, 3.3 - e * 1.05, 10.6 - e * 3.4); cam.lookAt(0, 1.45, -.2); gl.render(scene, cam);
  }
  return {
    get live() { return !!on && !dead; }, get dead() { return dead; }, off,
    show(node, S, P) {
      if (dead || store.get("flat", false)) node = ""; try {
        if (!node) { if (!on) return; const was = on; on = "closing"; wrap.classList.remove("in"); clearTimeout(stopT); stopT = setTimeout(() => { if (on !== "closing") return; on = ""; cancelAnimationFrame(raf); wrap.remove(); for (const k in actors) { scene.remove(actors[k].g); free(actors[k].g); delete actors[k]; } }, 700); return; }
        const box = document.querySelector(".mapbox"); if (!box) return; if (!gl) init(box); const k = Skin.id + node; if (ghost.userData.id !== Skin.id) { scene.remove(ghost); free(ghost); ghost = villain(); ghost.userData.id = Skin.id; scene.add(ghost); }
        if (on !== node) { clearTimeout(stopT); for (const q in actors) { scene.remove(actors[q].g); free(actors[q].g); delete actors[q]; } if (key !== k) { build(node); key = k; } on = node; t0 = performance.now() + 900; last = 0; sum = cnt = 0; label.textContent = Engine.CARDS[node].n; box.append(wrap); void wrap.offsetWidth; wrap.classList.add("in"); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); }
        else if (!wrap.isConnected) { box.append(wrap); wrap.classList.add("in"); }
        cast(node, S, P);
      } catch (e) { console.warn("3D is off:", e.message); off(); }
    }
  };
})();
