/* Frostbite: the grumpy snowman who interrupts the quiz.
   An original character for this game. Draws him, speaks for him and
   holds his lines and surprise events. Used by app.js. */
window.Frostbite = (() => {
  "use strict";
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const fill = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");

  const svg = (cls = "") => `<svg class="frost ${cls}" viewBox="0 -24 200 290" role="img" aria-label="Frostbite the grumpy snowman">
    <g class="arms" stroke="#5b3a1e" stroke-width="5" stroke-linecap="round" fill="none"><path d="M62 128L18 96M30 104l-12-2M30 104l-4-12"/><path d="M138 128L182 92M170 100l12 2M170 100l2-13"/></g>
    <circle cx="100" cy="206" r="56" fill="#f4f8ff" stroke="#bcd0e4" stroke-width="3"/>
    <circle cx="100" cy="132" r="43" fill="#f4f8ff" stroke="#bcd0e4" stroke-width="3"/>
    <g fill="#1d1d24"><circle cx="100" cy="122" r="4.5"/><circle cx="100" cy="140" r="4.5"/><circle cx="100" cy="190" r="5"/><circle cx="100" cy="210" r="5"/></g>
    <path d="M60 98q40 18 80 0l2 12q-42 18-84 0z" fill="#1f9d55"/><path d="M118 104l14 42l12-4l-10-40z" fill="#1f9d55"/><path d="M70 101l4 12M84 106l2 12M100 108v12M116 106l-2 12M130 101l-4 12M124 118l10-3M128 130l10-3" stroke="#f6c445" stroke-width="3"/>
    <circle cx="100" cy="66" r="35" fill="#f4f8ff" stroke="#bcd0e4" stroke-width="3"/>
    <g class="hat"><rect x="72" y="-14" width="56" height="48" rx="4" fill="#1d1d24"/><rect x="72" y="20" width="56" height="9" fill="#a3162f"/><rect x="56" y="30" width="88" height="10" rx="5" fill="#1d1d24"/><ellipse cx="80" cy="22" rx="8" ry="4" fill="#16694f" transform="rotate(-25 80 22)"/><ellipse cx="90" cy="20" rx="8" ry="4" fill="#16694f" transform="rotate(20 90 20)"/><circle cx="85" cy="24" r="3.4" fill="#e0393e"/><circle cx="90" cy="26" r="3" fill="#e0393e"/></g>
    <g class="brows" stroke="#1d1d24" stroke-width="5" stroke-linecap="round"><path d="M78 48l16 8"/><path d="M122 48l-16 8"/></g>
    <g class="eyes" fill="#1d1d24"><circle cx="88" cy="62" r="5"/><circle cx="112" cy="62" r="5"/><circle cx="89.5" cy="60.5" r="1.4" fill="#fff"/><circle cx="113.5" cy="60.5" r="1.4" fill="#fff"/></g>
    <path d="M99 70l3 8l40-2z" fill="#f28c28" stroke="#d06a10" stroke-width="1.5" stroke-linejoin="round"/>
    <ellipse class="mouth" cx="100" cy="88" rx="12" ry="3.5" fill="#3a0a10"/>
    <g fill="#1d1d24"><circle cx="84" cy="84" r="2.4"/><circle cx="116" cy="84" r="2.4"/></g>
  </svg>`;

  /* ----- lines ----- */
  const L = {
    hello: [
      "Well, well, well. A room full of jolly little Christmas fans. I'm Frostbite, and I HATE Christmas. I'll be keeping an eye on you. Let the quiz begin... if you must.",
      "Who invited all you cheerful people? I'm Frostbite. This is MY quiz now. I'll be popping in when you least expect it. Mwah ha ha!"
    ],
    round: [
      "Round {n}: {title}. {last}, this might be a good time to start trying.",
      "Oh look, {leader} is winning. How very... dull. Let's see if round {n} changes that.",
      "Round {n}. {title}. I've hidden the easy questions in my freezer. Good luck!",
      "Still here? Fine. Round {n} is {title}. {random}, I'm watching you especially."
    ],
    double: [
      "Bah! You lot are far too cheerful. Let's raise the stakes. The next question is worth DOUBLE points!",
      "I'm feeling generous, which is very worrying. The next question scores DOUBLE. {last}, this is your chance. Don't waste it."
    ],
    steal: [
      "{leader}, you've been far too smug. I'm taking {amt} of your points and giving them to {last}. Don't thank me, {last}. I just love the chaos!",
      "Snow thief on the loose! {amt} points are sliding from {leader} straight over to {last}. Mwah ha ha!"
    ],
    quick: [
      "Too slow! Too slow! The next question gets just 7 seconds. Think fast, little snowflakes!",
      "My nose is melting and I'm out of patience. Quick-fire question! You have 7 seconds."
    ],
    freeze: [
      "{leader}, I'm freezing you solid! Even if you get the next question right, you'll score nothing. Brrr!",
      "Freeze! {leader} is on ice. No points for them on the next question. Everyone else, now's your chance!"
    ],
    challenge: [
      "Everybody off your sofas! Room challenge! {challenge} The host picks the winner, who gets 250 points.",
      "Enough quizzing. Time for a challenge! {challenge} The host decides who wins 250 points."
    ],
    taunt: [
      "{last}, I've seen snowmen with more brains than you, and I AM a snowman. {leader}, enjoy the top spot while it lasts.",
      "Just popping in to say {random} has been very suspicious. Carry on.",
      "{leader} is in the lead? I'll be having words with the elves about that."
    ],
    sabotage: [
      "Time for some treachery! Grab your phones and vote for one player to freeze. Whoever gets the most votes scores nothing on the next question!",
      "I can't freeze you all, so you'll have to betray each other. Vote on your phones! The most popular victim gets frozen solid."
    ],
    sabotaged: [
      "The room has spoken! {name} is frozen solid for the next question. Mwah ha ha!",
      "{n} votes for {name}! Into the freezer you go. No points for you next question."
    ],
    taprace: [
      "Snowball fight! When I say go, tap the snowball on your phone as fast as you can. The top three throwers win points. Ready your fingers!",
      "Let's see how fast those festive fingers are. Tap the snowball on your phone like your Christmas depends on it! Top three win points."
    ],
    tapwin: [
      "{name} threw {n} snowballs! Disgustingly energetic. Have some points.",
      "And the snowball champion is {name}, with {n} throws. My nose is still ringing."
    ],
    gamble: [
      "Fancy a gamble? Bet some of your points on the next question using your phone. Get it right and you win the bet. Get it wrong and the points are MINE!",
      "Feeling lucky, punks? Choose your bet on your phone. Right answer doubles your stake back. Wrong answer, and I keep it!"
    ],
    gambled: [
      "{n} brave fools are gambling. I do love a gamble. Especially when you lose!",
      "The bets are in. {n} of you have risked your points. This should be fun."
    ],
    forfeit: [
      "End of the round, which means forfeits! Drinks up, you lot. And the little ones, soft drinks only, or I'll be having words.",
      "Forfeit time! My favourite part. Look at the screen, find your name, and take your sips. Soft drinks for the kids!",
      "The round is over and somebody has to pay. Sips, please! Juice for the youngsters, of course."
    ],
    awards: [
      "Before I reveal the winner, I've made up some awards. Mostly so I can be rude about you.",
      "Awards time! I spent all of thirty seconds on these. You're welcome."
    ],
    standings: [
      "{leader} is on top. For now. I've seen snowmen melt faster.",
      "Look at that table. {last}, I'd hide if I were you.",
      "{leader} leads! Enjoy it while it lasts. Mwah ha ha!",
      "Halfway to misery. {leader} is winning, and I don't like it."
    ],
    final: [
      "Fine. FINE. {winner} wins. I'm going back to my freezer. Bah, humbug!",
      "{winner} wins?! I demand a recount! Merry... ugh... Christmas, everyone."
    ]
  };
  const CHALLENGES = [
    "Do your best reindeer impression. Antlers, hooves, the lot!",
    "Everyone, stand on one leg. The last one still balancing wins!",
    "Freeze like a snowman! The last one who manages to stay completely still wins.",
    "Give us your best Santa laugh. Ho ho ho!",
    "Sing the first line of Jingle Bells in your poshest voice.",
    "Do an elf dance for ten seconds. Most festive moves win!",
    "Pull your best grumpy snowman face. Grumpier than mine!",
    "Name as many of Santa's reindeer as you can in 20 seconds."
  ];
  const TITLES = { double: "Double points!", steal: "Snow thief!", quick: "Quick-fire!", freeze: "Frozen solid!", challenge: "Room challenge!", taunt: "Frostbite says…", sabotage: "Sabotage!", taprace: "Snowball fight!", gamble: "Frostbite's gamble" };
  const QUIPS = {
    none: ["Ha! Not one of you knew that!", "Nobody? Wonderful. My favourite kind of answer.", "Brilliant. A room full of empty heads. I love it."],
    all: ["Pah! Too easy. I'll speak to the question writer.", "Everyone got it? How dreadfully festive.", "Show-offs, the lot of you."],
    some: ["{fast} was the fastest. Show-off.", "Hmm. {fast} got that quickly. Too quickly...", "{fast} again? I'm keeping an eye on you.", "Only {n} of you got that. Delicious."]
  };

  /* ----- speech ----- */
  // Character styles change pitch and speed; the host can also pin a device voice. Saved on this device only.
  const STYLES = [
    { id: "grump", t: "Grumpy snowman", d: "The usual Frostbite: low and grumbly", pitch: .45, rate: .96, pref: /en-GB/i },
    { id: "giant", t: "Booming ice giant", d: "Very deep and slow", pitch: .1, rate: .82, pref: /en-GB|en-US/i },
    { id: "posh", t: "Posh butler", d: "Plummy and proper", pitch: .85, rate: .9, pref: /en-GB/i },
    { id: "spooky", t: "Spooky ghost", d: "Slow and creepy", pitch: .6, rate: .72, pref: /en/i },
    { id: "elf", t: "Squeaky elf", d: "High and fast", pitch: 1.9, rate: 1.15, pref: /en/i }
  ];
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  let all = [];
  function load() { try { all = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); } catch { all = []; } }
  if ("speechSynthesis" in window) { load(); speechSynthesis.addEventListener?.("voiceschanged", load); }
  const cfg = () => ({ style: "grump", voice: "", off: false, ...get("xq-voice", {}) });
  const styleOf = id => STYLES.find(x => x.id === id) || STYLES[0];
  function voiceFor(c) {
    if (!all.length) load();
    if (c.voice) { const v = all.find(v => v.name === c.voice); if (v) return v; }
    const st = styleOf(c.style);
    return all.find(v => st.pref.test(v.lang) && /male|daniel|arthur|oliver|fred|alex/i.test(v.name)) || all.find(v => st.pref.test(v.lang)) || all[0] || null;
  }
  function unlock() { // iOS: first utterance must be inside a tap
    try { if (!("speechSynthesis" in window)) return; const u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u); } catch {}
  }
  function speakRaw(text, c, onend) {
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text), st = styleOf(c.style), v = voiceFor(c);
      if (v) u.voice = v;
      u.pitch = st.pitch; u.rate = st.rate; u.volume = 1;
      u.onend = onend || null; u.onerror = () => {};
      speechSynthesis.speak(u); return true;
    } catch { return false; }
  }
  function say(text, el) {
    const talk = on => document.querySelectorAll(el || ".frost.live").forEach(f => f.classList.toggle("talk", on));
    const muted = document.documentElement.classList.contains("muted"), c = cfg();
    let done = false; const end = () => { if (!done) { done = true; talk(false); } };
    talk(true);
    const fallback = setTimeout(end, Math.min(12000, 600 + text.length * 55));
    if (muted || c.off || !("speechSynthesis" in window)) return;
    speakRaw(text, c, () => { clearTimeout(fallback); end(); });
  }
  const voice = {
    styles: () => STYLES,
    voices: () => { load(); return all; },
    get: cfg,
    set: c => set("xq-voice", { ...cfg(), ...c }),
    hear: c => speakRaw("Ho ho... no. I am Frostbite, and this is my quiz.", { ...cfg(), ...c }),
    supported: () => "speechSynthesis" in window
  };
  function hush() { try { speechSynthesis.cancel(); } catch {} document.querySelectorAll(".frost.talk").forEach(f => f.classList.remove("talk")); }

  /* ----- crackly-TV interruption ----- */
  function staticBurst(ms = 1100) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) ms = 250;
    const wrap = document.createElement("div"); wrap.className = "static"; wrap.setAttribute("aria-hidden", "true");
    const cv = document.createElement("canvas"); cv.width = 160; cv.height = 90; wrap.append(cv);
    const tx = document.createElement("div"); tx.className = "static-text"; tx.textContent = "Signal interrupted"; wrap.append(tx);
    document.body.append(wrap);
    const cx = cv.getContext("2d"), img = cx.createImageData(160, 90), t0 = performance.now();
    (function frame(t) {
      const d = img.data; for (let i = 0; i < d.length; i += 4) { const v = Math.random() * 255 | 0; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
      cx.putImageData(img, 0, 0);
      if (t - t0 < ms) requestAnimationFrame(frame); else { wrap.classList.add("gone"); setTimeout(() => wrap.remove(), 300); }
    })(t0);
    return ms;
  }

  return { voice, svg, L, CHALLENGES, TITLES, QUIPS, pick, fill, say, hush, unlock, staticBurst };
})();
