/* The five kinds of quiz night. Each has its own look (colours are in
   style.css), its own grumpy host, team names and phone mini-game.
   All five characters are original to this game. */
window.THEMES = (() => {
"use strict";
const arms = (c, w = 6) => `<g class="arms" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none">`;
const face = (y, brow = "#1d1d24", dx = 13) => `<g class="brows" stroke="${brow}" stroke-width="5" stroke-linecap="round"><path d="M${100 - dx - 11} ${y - 15}l17 8"/><path d="M${100 + dx + 11} ${y - 15}l-17 8"/></g>
  <g class="eyes"><circle cx="${100 - dx}" cy="${y}" r="7" fill="#fff"/><circle cx="${100 + dx}" cy="${y}" r="7" fill="#fff"/><circle cx="${101 - dx}" cy="${y + 1}" r="4" fill="#1d1d24"/><circle cx="${99 + dx}" cy="${y + 1}" r="4" fill="#1d1d24"/></g>`;
const mouth = (y, fill = "#3a0a10", rx = 13) => `<ellipse class="mouth" cx="100" cy="${y}" rx="${rx}" ry="3.5" fill="${fill}"/>`;

const BARON = `
  <path d="M40 262L62 122Q100 104 138 122L160 262Z" fill="#7a1fa0"/><path d="M62 122L30 250L52 258L76 140ZM138 122L170 250L148 258L124 140Z" fill="#5a1379"/>
  <path d="M84 116L100 176L116 116Z" fill="#fff"/><path d="M84 116L74 150L100 190L126 150L116 116L100 172Z" fill="#ffb627"/>
  <g fill="#ffe9a8"><circle cx="58" cy="206" r="2.5"/><circle cx="72" cy="230" r="2.5"/><circle cx="142" cy="204" r="2.5"/><circle cx="128" cy="232" r="2.5"/><circle cx="66" cy="174" r="2.5"/><circle cx="134" cy="172" r="2.5"/></g>
  <path d="M100 124l-20-10v20zM100 124l20-10v20z" fill="#e3342f"/><circle cx="100" cy="124" r="5" fill="#a51d19"/>
  ${arms("#7a1fa0", 15)}<path d="M66 134Q34 150 26 116"/><path d="M134 134Q168 156 170 120"/></g>
  <circle cx="26" cy="110" r="9" fill="#f2c49b"/><circle cx="170" cy="114" r="9" fill="#f2c49b"/><rect x="21" y="78" width="9" height="34" rx="4" fill="#333"/><circle cx="25.5" cy="72" r="11" fill="#8b98a5"/><path d="M16 72h19M25 62v20" stroke="#55606b" stroke-width="2"/>
  <ellipse cx="100" cy="66" rx="36" ry="42" fill="#f2c49b"/>
  <path d="M58 58Q48 6 92 -2Q104 -22 134 -6Q160 10 142 58Q138 34 116 28Q88 36 66 30Q60 42 58 58Z" fill="#23202e"/><path d="M80 14Q104 -6 130 10" stroke="#5a5370" stroke-width="5" fill="none" stroke-linecap="round"/>
  ${face(60)}<path d="M96 66q-6 14 6 13" stroke="#c98f63" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M100 82Q84 76 74 86Q64 94 58 82M100 82Q116 76 126 86Q136 94 142 82" stroke="#23202e" stroke-width="6" fill="none" stroke-linecap="round"/>${mouth(94, "#6b1420")}`;
const CAKE = `
  ${arms("#7a4a2a")}<path d="M46 178Q14 166 12 132M12 132l-8-8M12 132l6-10"/><path d="M154 178Q188 170 190 138M190 138l8-8M190 138l-6-10"/></g>
  <ellipse cx="100" cy="252" rx="92" ry="12" fill="#e9f3f7"/><rect x="30" y="160" width="140" height="88" rx="14" fill="#f7a8c4"/><path d="M30 174Q30 158 46 158H154Q170 158 170 174V186q-8 16-17 0q-9 24-18 2q-9 16-17-1q-9 22-18 2q-9 16-17-2q-9 22-18 1q-8 14-17-2q-9 18-18-2Z" fill="#fff6fb"/>
  <g fill="#3bb5c9"><circle cx="48" cy="226" r="6"/><circle cx="100" cy="232" r="6"/><circle cx="152" cy="226" r="6"/></g><g fill="#ffd23f"><circle cx="74" cy="230" r="6"/><circle cx="126" cy="230" r="6"/></g>
  <rect x="50" y="68" width="100" height="92" rx="16" fill="#a85a34"/><path d="M50 86Q50 66 66 66H134Q150 66 150 86V92q-7 14-14 0q-8 18-15 1q-7 14-14 0q-8 20-15 0q-7 14-14 0q-8 16-14-1q-7 12-14 0Z" fill="#ff6fa3"/>
  <rect x="93" y="22" width="14" height="46" rx="4" fill="#fff"/><path d="M93 32l14-7M93 46l14-7M93 60l14-7" stroke="#3bb5c9" stroke-width="4"/><path class="flame" d="M100 -16Q116 6 100 18Q84 6 100 -16Z" fill="#ffb627"/><path d="M100 -4Q107 8 100 14Q93 8 100 -4Z" fill="#fff3c4"/>
  ${face(116, "#3a1a0a", 17)}${mouth(141)}`;
const EGG = `
  ${arms("#d9822b", 7)}<path d="M46 190Q20 176 20 148M20 148l-10-6M20 148l2-13M20 148l11-6"/><path d="M154 190Q182 178 182 150M182 150l10-6M182 150l-2-13M182 150l-11-6"/></g>
  <path d="M80 240v18M68 262l12-6l12 6M120 240v18M108 262l12-6l12 6" stroke="#d9822b" stroke-width="7" stroke-linecap="round" fill="none"/>
  <path d="M100 14C150 14 168 110 166 164C164 216 136 246 100 246C64 246 36 216 34 164C32 110 50 14 100 14Z" fill="#fff4dc"/><path d="M100 14C150 14 168 110 166 164C164 216 136 246 100 246C140 226 148 90 100 14Z" fill="#f3dfb6"/>
  <path d="M34 172l18 14l16-18l18 20l16-20l18 20l16-18l14 14l16-12Q164 216 136 236Q118 246 100 246Q64 246 46 218Q36 200 34 172Z" fill="#8bc7e8"/><g fill="#fff"><circle cx="62" cy="210" r="6"/><circle cx="90" cy="222" r="6"/><circle cx="120" cy="212" r="6"/><circle cx="144" cy="200" r="5"/></g>
  <path d="M118 22l-8 18l14 8l-8 18" stroke="#8a744a" stroke-width="3.500" fill="none" stroke-linejoin="round"/>
  <path d="M56 50Q60 -6 100 -10Q140 -6 144 50Q100 36 56 50Z" fill="#5f7f3b"/><path d="M48 54Q100 30 152 54" stroke="#46602a" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M100 4l5 10l11 1l-8 8l2 11l-10-5l-10 5l2-11l-8-8l11-1z" fill="#ffd23f"/>
  ${face(96, "#6b4a1a", 18)}<path d="M90 114h20l-10 13z" fill="#f28c28"/>${mouth(142)}`;
const CRAB = `
  <g stroke="#b8321f" stroke-width="9" stroke-linecap="round" fill="none"><path d="M48 196L18 214L12 246M58 214L38 236L38 258M152 196L182 214L188 246M142 214L162 236L162 258"/></g>
  ${arms("#d9452c", 12)}<path d="M44 164Q10 150 20 108"/><path d="M156 164Q190 150 180 108"/></g>
  <path d="M20 112C-10 100 -6 58 16 52C10 70 18 78 24 80C24 66 34 58 44 62C54 84 44 112 20 112Z" fill="#e8553a"/><path d="M180 112C210 100 206 58 184 52C190 70 182 78 176 80C176 66 166 58 156 62C146 84 156 112 180 112Z" fill="#e8553a"/>
  <ellipse cx="100" cy="178" rx="72" ry="54" fill="#e8553a"/><path d="M42 160Q100 120 158 160" stroke="#f58a6f" stroke-width="7" fill="none" stroke-linecap="round"/><g fill="#c23a22"><circle cx="58" cy="190" r="5"/><circle cx="70" cy="206" r="4"/><circle cx="142" cy="190" r="5"/><circle cx="130" cy="206" r="4"/></g>
  <path d="M80 134V92M120 134V92" stroke="#d9452c" stroke-width="9"/><circle cx="80" cy="84" r="17" fill="#fff"/><circle cx="120" cy="84" r="17" fill="#fff"/><g class="eyes" fill="#1d1d24"><circle cx="84" cy="87" r="7"/><circle cx="116" cy="87" r="7"/></g>
  <g class="brows" stroke="#7a1c0e" stroke-width="6" stroke-linecap="round"><path d="M64 64l28 12"/><path d="M136 64l-28 12"/></g>
  <path d="M58 50Q56 6 100 4Q144 6 142 50Q100 38 58 50Z" fill="#fff"/><path d="M56 46Q100 32 144 46L142 58Q100 44 58 58Z" fill="#17324d"/><path d="M50 60Q100 40 150 60Q100 54 50 60Z" fill="#0c1e30"/><path d="M100 10v24M92 16h16M88 26q12 14 24 0" stroke="#e0a21a" stroke-width="3.500" fill="none" stroke-linecap="round"/>
  ${mouth(176, "#5c1208", 18)}`;
const GOURD = `
  <path d="M100 120V262" stroke="#5b3a1e" stroke-width="10"/><path d="M10 142H190" stroke="#5b3a1e" stroke-width="9" stroke-linecap="round"/>
  <path d="M34 130L166 130L156 170L148 168L156 250L138 236L126 256L110 238L94 258L78 238L62 254L46 246L54 168L44 172Z" fill="#3c4a3a"/><path d="M34 130L24 164L44 172L54 168ZM166 130L176 164L156 170L148 168Z" fill="#2e392d"/><path d="M100 132V240" stroke="#222b21" stroke-width="3"/><g fill="#ff8a1f"><circle cx="100" cy="160" r="4.500"/><circle cx="100" cy="186" r="4.500"/><circle cx="100" cy="212" r="4.500"/></g><rect x="62" y="196" width="22" height="20" fill="#6b4a7a" transform="rotate(-6 73 206)"/>
  <g class="arms" stroke="#d8b35a" stroke-width="4" stroke-linecap="round" fill="none"><path d="M12 142l-12-12M12 142l-14 0M12 142l-10 12M188 142l12-12M188 142l14 0M188 142l10 12"/></g>
  <ellipse cx="100" cy="76" rx="58" ry="48" fill="#f07c13"/><ellipse cx="72" cy="76" rx="26" ry="46" fill="#ff962e"/><ellipse cx="128" cy="76" rx="26" ry="46" fill="#ff962e"/><ellipse cx="100" cy="76" rx="24" ry="48" fill="#ffa94d"/>
  <path d="M96 30Q92 8 112 -4L122 4Q108 12 110 30Z" fill="#4f6b2e"/>
  <g class="brows" stroke="#5c2500" stroke-width="6" stroke-linecap="round"><path d="M58 50l26 10"/><path d="M142 50l-26 10"/></g>
  <g class="eyes" fill="#2a0d00"><path d="M60 64l28 4l-14 18z"/><path d="M140 64l-28 4l14 18z"/></g><g fill="#ffe066"><circle cx="74" cy="73" r="4"/><circle cx="126" cy="73" r="4"/></g><path d="M100 78l7 12h-14z" fill="#2a0d00"/>
  <path d="M60 94Q100 126 140 94L132 98L126 108L116 102L108 113L100 104L92 113L84 102L74 108L68 98Z" fill="#2a0d00"/>${mouth(103, "#ffe066", 9)}`;

const T = {
  everyday: {
    id: "everyday", pick: "Classic quiz night", title: "Quiz Night", sub: "The family showdown", emoji: "🎬", win: "🏆", bye: "Same time next month?", color: "#0a3540",
    teams: ["Foxes", "Badgers"], loading: "Warming up the studio lights", react: "🎉",
    confetti: ["#ffb627", "#ff5d3b", "#2ec4b6", "#fff6e6", "#7a1fa0"],
    tap: { title: "Custard pie fight!", one: "custard pie", many: "custard pies", did: "thrown", emoji: "🥧", champ: "Pie-Flinging Champion" },
    me: { name: "Baron von Buzzkill", short: "The Baron", is: "the grumpiest game-show host on television", svg: BARON, pitch: .7, rate: .95 },
    L: {
      hello: ["Good evening, and welcome to MY show. I'm Baron von Buzzkill, and I have never liked a contestant yet. Let the quiz begin.", "Lights! Cameras! Disappointment! I'm Baron von Buzzkill, your host. I shall be interrupting whenever I please.", "Oh, it's you lot again. I asked the studio for geniuses. Never mind. I'm Baron von Buzzkill. Let's get this over with.", "Welcome to the show where everyone's a loser, apart from one of you, and even they annoy me. I am Baron von Buzzkill!"],
      final: ["Fine. {winner} wins. My moustache is drooping with disappointment. Goodnight!", "{winner} wins?! Cut the cameras! Fetch my lawyer!", "Congratulations, {winner}. Your prize is my deepest resentment."],
      taunt: ["{random}, the camera adds ten pounds, but it can't add brains. Carry on.", "{leader}, stop smiling. It's putting me off my moustache wax.", "We've had a complaint about {last}'s answers. It was from me."]
    },
    photos: ["Your best game-show winner face.", "A new prize for my show, made from things in this room."],
    challenges: ["Do your best game-show host walk across the room. Big smile, big wave!", "Give us your best evil laugh. The most villainous one wins!", "Do your best impression of someone else in this room. No names. Others must guess!", "Announce the weather as if it's the most exciting news in history. Ten seconds each!"]
  },
  birthday: {
    id: "birthday", pick: "Birthday night", title: "Birthday Quiz", sub: "Eat cake. Win points.", emoji: "🎂", win: "🎁", bye: "Happy birthday!", color: "#7d1550",
    teams: ["Balloons", "Cupcakes"], loading: "Lighting the candles", react: "🎂",
    confetti: ["#ff6fa3", "#ffd23f", "#3bb5c9", "#ffffff", "#8e5cf7"],
    tap: { title: "Balloon pump race!", one: "balloon pump", many: "pumps", did: "pumped", emoji: "🎈", champ: "Balloon Pumping Champion" },
    me: { name: "Crumbs", short: "Crumbs", is: "a birthday cake with a very short fuse", svg: CAKE, pitch: 1.5, rate: 1.05 },
    L: {
      hello: ["Stop! Put down that knife! I'm Crumbs, and nobody is slicing me tonight. {starline} Now answer my questions!", "Every year you light my head on fire and sing at me. Tonight I get my revenge. I'm Crumbs. {starline} Let the quiz begin!"],
      final: ["{winner} wins! You may have ONE slice. A thin one. From the back.", "All right, {winner} takes the cake. Not THIS cake! Put the fork down!"],
      taunt: ["{random}, I can see you looking at my icing. Eyes on the questions.", "{leader} is winning. How sickly sweet. I should know, I'm forty per cent sugar.", "{last}, you're as flat as a cake with no baking powder."]
    },
    photos: ["Your face when you open a terrible present.", "The best party hat you can make in one minute."],
    challenges: ["Sing Happy Birthday in the silliest voice you can manage!", "Everybody freeze! It's musical statues with no music. First to wobble is out.", "Mime opening the worst birthday present ever, and pretend to love it.", "Who can blow for the longest in one breath? Candle practice!"]
  },
  easter: {
    id: "easter", pick: "Easter night", title: "Easter Quiz", sub: "A cracking night in", emoji: "🐣", win: "🐰", bye: "Happy Easter!", color: "#1f5c3a",
    teams: ["Chicks", "Bunnies"], loading: "Hiding the eggs", react: "🐣",
    confetti: ["#ffe066", "#ff9ec7", "#8bc7e8", "#b8e986", "#ffffff"],
    tap: { title: "Egg-cracking race!", one: "egg", many: "eggs", did: "cracked", emoji: "🥚", champ: "Egg-Cracking Champion" },
    me: { name: "General Scramble", short: "General Scramble", is: "a bad egg with a bad temper", svg: EGG, pitch: .6, rate: 1.08 },
    L: {
      hello: ["Atten-SHUN! I am General Scramble, and you are the scruffiest quiz troops I have ever seen. No yolks, no jokes, no slouching. Begin!", "Right, you horrible lot. I'm General Scramble. I have hidden the eggs, and I have hidden the easy questions with them. Quick march!"],
      final: ["{winner} wins. I've cracked under the pressure. Dismissed!", "Medal for {winner}. Everyone else: washing-up duty. Fall out!"],
      taunt: ["{random}, stand up straight when I'm shouting at you!", "{leader} is ahead. Don't get cocky. I've seen better soldiers dipped in yolk.", "{last}, that is a shell of a performance."]
    },
    photos: ["Your best bunny ears.", "Something egg-shaped that is not an egg."],
    challenges: ["Do the best bunny hop across the room. Style counts!", "Walk like a chicken, cluck like a chicken. Best chicken wins!", "Balance something soft on your head. Last one still balancing wins!", "March on the spot like the finest soldier in the egg army!"]
  },
  summer: {
    id: "summer", pick: "Summer night", title: "Summer Quiz", sub: "Sun, sea and showing off", emoji: "🏖️", win: "🍦", bye: "Don't forget your sun cream!", color: "#0a4a8a",
    teams: ["Seagulls", "Sandcastles"], loading: "Blowing up the armbands", react: "☀️",
    confetti: ["#ffd23f", "#ff7f50", "#4fd1e8", "#ffffff", "#ff6fa3"],
    tap: { title: "Water balloon fight!", one: "water balloon", many: "water balloons", did: "thrown", emoji: "💦", champ: "Water Balloon Champion" },
    me: { name: "Captain Pinch", short: "Captain Pinch", is: "the crabbiest crab on the beach", svg: CRAB, pitch: .5, rate: 1 },
    L: {
      hello: ["Oi! Who put their towels on MY beach? I'm Captain Pinch, and if you want to stay, you'll have to answer my questions. Sideways, if possible.", "Ahoy, you soggy lot. Captain Pinch here. I've got sand in places sand should never be, and I'm taking it out on you."],
      final: ["{winner} wins the treasure. I'm off to sulk under a rock.", "Shiver me pincers, {winner} wins! Now get off my beach!"],
      taunt: ["{random}, a seagull has just told me a very rude joke about you.", "{leader} is riding high. Tides turn, you know. Twice a day.", "{last}, I've met cleverer seaweed."]
    },
    photos: ["Pretend you are on a sunny beach.", "Your best surfing pose."],
    challenges: ["Crab-walk race! Sideways, on hands and feet if you're able.", "Do your best seagull stealing chips. Noise is compulsory!", "Mime putting up a deckchair that is fighting back.", "Surf on the spot! Best wave-riding pose for ten seconds wins."]
  },
  halloween: {
    id: "halloween", pick: "Halloween night", title: "Halloween Quiz", sub: "Answer, if you dare", emoji: "🎃", win: "👻", bye: "Sleep tight. Check under the bed.", color: "#150a1c",
    teams: ["Ghosts", "Goblins"], loading: "Waking the bats", react: "🎃",
    confetti: ["#ff8a1f", "#9d4edd", "#7ae582", "#fff3c4", "#e0393e"],
    tap: { title: "Pumpkin-splatting race!", one: "pumpkin", many: "pumpkins", did: "splatted", emoji: "🎃", champ: "Pumpkin-Splatting Champion" },
    me: { name: "Old Rotgourd", short: "Old Rotgourd", is: "the scarecrow who scares everyone", svg: GOURD, pitch: .4, rate: .8 },
    L: {
      hello: ["Who dares to knock at my gate? I am Old Rotgourd. I've stood in that field for three hundred years, and I am VERY bored. Entertain me with your answers.", "Come in, come in. Wipe your feet. Mind the cobwebs. I'm Old Rotgourd, and nobody leaves until the quiz is done. Mwah ha ha!"],
      final: ["{winner} has beaten me. I shall return to my field. And I shall remember your face.", "{winner} wins! Curses! Real ones! I'll post them to you."],
      taunt: ["{random}, don't look behind you. Too late. You looked, didn't you?", "{leader} is winning. The crows have been told.", "{last}, I have straw for brains and I'm still ahead of you."]
    },
    photos: ["Your scariest face, lit from below.", "The spookiest corner of the room."],
    challenges: ["Best zombie walk across the room. Groaning encouraged!", "Howl like a werewolf at a full moon. Longest howl wins!", "Pull your scariest face and hold it for ten seconds.", "Tell a scary story in exactly one sentence."]
  }
};

/* Easter Sunday for a year (the standard Gregorian calculation) */
function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 19 * l) / 433), mo = Math.floor((h + l - 7 * m + 90) / 25), da = (h + l - 7 * m + 33 * mo + 19) % 32;
  return new Date(y, mo - 1, da);
}
function suggest(now = new Date()) {
  const m = now.getMonth(), gap = (easter(now.getFullYear()) - now) / 864e5;
  if (gap <= 28 && gap > -8) return "easter";
  if (m === 9) return "halloween";
  if (m >= 5 && m <= 7) return "summer";
  return "everyday";
}
return { all: T, ids: Object.keys(T), get: id => T[id] || T.everyday, suggest, easter };
})();

/* The host character: draws them, speaks for them and holds their lines. */
window.Villain = (() => {
"use strict";
const pick = a => a[Math.floor(Math.random() * a.length)];
const fill = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
let cur = THEMES.get("everyday");
const use = id => { cur = THEMES.get(id); };
const svg = (cls = "") => `<svg class="frost ${cls}" viewBox="-4 -26 208 296" role="img" aria-label="${cur.me.name}">${cur.me.svg}</svg>`;

/* lines every host shares; each character adds their own on top */
const SHARED = {
  round: ["Round {n}: {title}. {last}, this might be a good time to start trying.", "Oh look, {leader} is winning. How very dull. Let's see if round {n} changes that.", "Round {n}. {title}. I've hidden the easy questions. Good luck!", "Still here? Fine. Round {n} is {title}. {random}, I'm watching you especially.", "Next up, {title}. I predict tears.", "{title}! {random}, I hear this is your worst subject."],
  double: ["You lot are getting comfortable. I can't have that. The next question is worth DOUBLE points!", "I'm feeling generous, which is very worrying. The next question scores DOUBLE. {last}, this is your chance. Don't waste it.", "Double points on the next one! Because I like watching you panic."],
  steal: ["{leader}, you've been far too smug. I'm taking {amt} of your points and giving them to {last}. I just love the chaos!", "Thief on the loose! {amt} points are sliding from {leader} straight over to {last}. Mwah ha ha!", "Tax time, {leader}! {amt} points, please. {last}, try not to lose them."],
  quick: ["Too slow! Too slow! The next question gets just 7 seconds.", "I'm out of patience. Quick-fire question! You have 7 seconds.", "My tea is going cold. You get 7 seconds for the next one. Go!"],
  freeze: ["{leader}, I'm freezing you solid! Even if you get the next question right, you'll score nothing.", "Freeze! {leader} is on ice. No points for them on the next question. Everyone else, now's your chance!", "{leader} has had enough fun. Frozen for the next question!"],
  challenge: ["Everybody off your sofas! Room challenge! {challenge} The host picks the winner, who gets 250 points.", "Enough quizzing. Time for a challenge! {challenge} The host decides who wins 250 points."],
  taunt: ["Just popping in to say {random} has been very suspicious. Carry on.", "{leader} is in the lead? I'll be having words about that.", "Is everybody enjoying themselves? I'll put a stop to that."],
  sabotage: ["Time for some treachery! Grab your phones and vote for one player to freeze. Whoever gets the most votes scores nothing on the next question!", "I can't freeze you all, so you'll have to betray each other. Vote on your phones!", "Who's been showing off tonight? Vote on your phones, and I'll freeze the winner. Well, the loser."],
  sabotaged: ["The room has spoken! {name} is frozen solid for the next question. Mwah ha ha!", "{n} votes for {name}! No points for you next question."],
  taprace: ["{tapTitle} When I say go, tap your phone as fast as you can. The top three win points. Ready your fingers!", "Let's see how fast those fingers are. {tapTitle} Tap your phone like mad! Top three win points."],
  tapwin: ["{name} wins, with {n} {tapDid}! Disgustingly energetic. Have some points.", "{n} {tapDid} by {name}! Somebody check that phone for scorch marks."],
  gamble: ["Fancy a gamble? Bet some of your points on the next question using your phone. Get it right and you win the bet. Get it wrong and the points are MINE!", "Feeling lucky? Choose your bet on your phone. Get it right and you win it. Get it wrong, and I keep it!"],
  gambled: ["{n} brave fools are gambling. I do love a gamble. Especially when you lose!", "The bets are in. {n} of you have risked your points. This should be fun."],
  photo: ["Photo challenge! {challenge} Send it from your phone, then everyone votes. The best one wins 300 points.", "Cameras out! {challenge} Best photo wins 300 points, and I'll be judging you. All of you. Constantly."],
  draw: ["Drawing challenge! {challenge} Use your finger on your phone, then everyone votes. The best one wins 300 points.", "Fingers at the ready, artists. I use the word loosely. {challenge} Best drawing wins 300 points."],
  voicegame: ["Voice challenge! {challenge} Record it on your phone, then everyone votes. The best one wins 300 points.", "Clear your throats. {challenge} The best recording wins 300 points."],
  guess: ["Draw and guess! One of you draws a secret word, and the rest of you type what you think it is. Fast guesses score more.", "Art class! One of you draws, everyone else guesses. I've seen better work from a sneezing horse."],
  guessed: ["It was {word}. Correct guesses: {n}, no thanks to {name}'s drawing.", "{word}! Correct guesses: {n}. Well done, {name}. I think."],
  who: ["Who said that? Answer the question on your phone, in secret. Then we'll see how well you know each other.", "Secrets time! Type your answer. Nobody will know it's you. Until I tell them."],
  photovote: ["Well, these are dreadful. Vote on your phones for the least dreadful one!", "What am I looking at? Never mind. Vote for the best one. Not your own!"],
  photowin: ["{name} wins the challenge! 300 points. Frame it. In a cupboard.", "The best one is by {name}. 300 points. The rest of you, stick to the quiz."],
  forfeit: ["End of the round, which means forfeits! Drinks up, you lot. Soft drinks only for the little ones.", "Forfeit time! My favourite part. Find your name on the screen and take your sips.", "The round is over and somebody has to pay. Sips, please! Juice for the youngsters, of course."],
  awards: ["Before I reveal the winner, I've made up some awards. Mostly so I can be rude about you.", "Awards time! I spent all of thirty seconds on these. You're welcome.", "And now, awards. Please hold your applause. Forever."],
  standings: ["{leader} is on top. For now.", "Look at that table. {last}, I'd hide if I were you.", "{leader} leads! Enjoy it while it lasts. Mwah ha ha!", "{leader} is winning, and I don't like it.", "{last}, the only way is up. Technically."],
  league: ["Behold, the league table! {leader} is top. I blame the judges.", "This is the table that really matters. {leader} leads the family. How insufferable.", "{leader} sits on top of the league. The rest of you have a month to do something about it."]
};
const QUIPS = {
  none: ["Ha! Not one of you knew that!", "Nobody? Wonderful. My favourite kind of answer.", "Brilliant. A room full of empty heads. I love it.", "Silence. Beautiful, clueless silence."],
  all: ["Pah! Too easy. I'll speak to the question writer.", "Everyone got it? How dreadful.", "Show-offs, the lot of you.", "All of you? Somebody's cheating."],
  some: ["{fast} was the fastest. Show-off.", "Hmm. {fast} got that quickly. Too quickly...", "{fast} again? I'm keeping an eye on you.", "Only {n} of you got that. Delicious.", "{fast}, nobody likes a know-it-all. Except your mum."]
};
const CHALLENGES = ["Everyone, stand on one leg. The last one still balancing wins!", "Freeze! The last one who stays completely still wins.", "Name as many countries as you can in 20 seconds.", "Hum a song until someone guesses it. First correct guess wins, and so does the hummer.", "Best dance move, ten seconds each. No music. No mercy.", "Say 'red lorry, yellow lorry' five times fast. Cleanest one wins!", "Everyone close your eyes and put a hand up when you think 30 seconds have passed. Closest wins!", "Find something in this room beginning with B. First one back wins!", "Rock, paper, scissors knockout. Pair up and play until one person is left!", "Do your best robot voice and introduce yourself.", "Tell a joke. The biggest groan wins.", "Staring contest! Last one to blink wins."];
const PHOTOS = ["Your silliest face.", "The reddest thing you can find.", "Your best superhero pose.", "Something in this room that looks like a face.", "Your most dramatic pretend faint.", "A shoe being used as something else.", "The strangest thing within arm's reach.", "Your best shadow puppet.", "A film scene, acted out with whatever is nearby.", "The cosiest thing in the room."];
const DRAWINGS = ["Draw your host. That's me. Be kind.", "Draw the person on your left.", "Draw a cat driving a bus.", "Draw your dream sandwich.", "Draw a dinosaur on a day out.", "Draw a self-portrait without looking at your phone.", "Draw a brand new animal.", "Draw a famous film in one picture.", "Draw a robot doing the washing up.", "Draw the worst holiday ever."];
const TITLES = { voicegame: "Voice challenge!", photo: "Photo challenge!", draw: "Drawing challenge!", double: "Double points!", steal: "Stop, thief!", quick: "Quick-fire!", freeze: "Frozen solid!", challenge: "Room challenge!", sabotage: "Sabotage!" };

const L = new Proxy({}, { get: (_, k) => [...(cur.L[k] || []), ...(SHARED[k] || [])] });

/* ----- speech ----- */
// The host can change the voice style or pin a device voice. Saved on this device only.
const STYLES = [
  { id: "own", t: "Their own voice", d: "Each character sounds different" },
  { id: "grump", t: "Grumpy", d: "Low and grumbly", pitch: .45, rate: .96 },
  { id: "giant", t: "Booming giant", d: "Very deep and slow", pitch: .1, rate: .82 },
  { id: "posh", t: "Posh butler", d: "Plummy and proper", pitch: .85, rate: .9 },
  { id: "spooky", t: "Spooky ghost", d: "Slow and creepy", pitch: .6, rate: .72 },
  { id: "squeaky", t: "Squeaky", d: "High and fast", pitch: 1.9, rate: 1.15 }
];
const get = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } };
const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
let all = [];
function load() { try { all = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); } catch { all = []; } }
if ("speechSynthesis" in window) { load(); speechSynthesis.addEventListener?.("voiceschanged", load); }
const cfg = () => ({ style: "own", voice: "", off: false, ...get("qn-voice", {}) });
const styleOf = id => { const s = STYLES.find(x => x.id === id); return !s || s.id === "own" ? cur.me : s; };
function voiceFor(c) {
  if (!all.length) load();
  if (c.voice) { const v = all.find(v => v.name === c.voice); if (v) return v; }
  return all.find(v => /en-GB/i.test(v.lang) && /male|daniel|arthur|oliver/i.test(v.name)) || all.find(v => /en-GB/i.test(v.lang)) || all[0] || null;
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
  if (api.echo) api.echo("say", text);
  const talk = on => document.querySelectorAll(el || ".frost.live").forEach(f => f.classList.toggle("talk", on));
  const muted = document.documentElement.classList.contains("muted"), c = cfg();
  let done = false; const end = () => { if (!done) { done = true; talk(false); } };
  talk(true);
  const fallback = setTimeout(end, Math.min(12000, 600 + text.length * 55));
  if (muted || c.off || !("speechSynthesis" in window)) return;
  speakRaw(text, c, () => { clearTimeout(fallback); end(); });
}
const voice = {
  styles: () => STYLES, voices: () => { load(); return all; }, get: cfg,
  set: c => set("qn-voice", { ...cfg(), ...c }),
  hear: c => speakRaw(`I am ${cur.me.name}, and this is my quiz.`, { ...cfg(), ...c }),
  supported: () => "speechSynthesis" in window
};
function hush() { if (api.echo) api.echo("hush", 1); try { speechSynthesis.cancel(); } catch {} document.querySelectorAll(".frost.talk").forEach(f => f.classList.remove("talk")); }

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

const api = {
  echo: null, use, voice, svg, L, QUIPS, pick, fill, say, hush, unlock, staticBurst,
  get theme() { return cur; }, get me() { return cur.me; },
  get CHALLENGES() { return [...cur.challenges, ...cur.challenges, ...CHALLENGES]; },
  get PHOTOS() { return [...cur.photos, ...PHOTOS]; },
  DRAWINGS,
  get TITLES() { return { ...TITLES, taunt: `${cur.me.short} says…`, taprace: cur.tap.title, gamble: `${cur.me.short}'s gamble` }; }
};
return api;
})();
