/* All the words in The Ghost of Gloam Hall. Change them here. In speeches, {n} is a player's name, {r} a room and {c} a card. */
"use strict";
const WORDS = {
  idle: [
    "{n}, I've been dead for a week and I'm still quicker than you.", "Is {n} thinking, or did the batteries run out?", "I once waited forty years for a bus. It was quicker than this.",
    "Take your time, {n}. I've got eternity. You've got until six o'clock.", "Someone poke {n}. I would, but my hand goes straight through."
  ],
  taunt: [
    "{n} is looking at the ceiling for clues. There aren't any. It's a ceiling.", "I do like {n}. Hopeless detective, lovely shoes.", "Did you hear that creak? That wasn't me. That was {n}'s brain.",
    "I've read {n}'s notebook. I laughed so much I fell through the floor.", "In my day, detectives had moustaches. {n} hasn't even tried.", "I walked straight through {n} just now. Very draughty in there.",
    "{n} is getting warm. Oh no, wait. That's just the radiator.", "I'm not saying {n} is wrong. I'm just laughing for no reason.", "You're all doing terribly well. That was a lie. I do that.",
    "Whoever did it had two eyes and a nose. That's all you're getting.", "I haunted a caravan once. Never again.", "I can see all your cards, you know. I'm behind you. All of you."
  ],
  nobody: ["Nobody can show you a card, {n}. Either you're brilliant, or it's in my pocket.", "Silence! How delicious. Have you cracked it, {n}, or am I sitting on the evidence?", "Not one of them can help you, {n}. I might be able to. I won't."],
  mood: { cross: "It's midnight. I was being nice before. That's finished now.", furious: "Three in the morning! The witching hour! No more Mister Nice Ghost.", late: "Nearly dawn. If nobody has solved it by six o'clock, I win. I've already practised my dance." },
  wrong: ["Wrong! Wonderfully, gloriously wrong! {n} loses every candle and the next turn.", "Oh, {n}. No. Not even slightly. Hand over your candles and sit out a turn."],
  become: "Wrong again, {n}! That's twice. You're one of us now. Welcome to the ghosts. We have biscuits, but we can't eat them.",
  hush: "Oh. Oh dear. {n} may have actually done it. Quick, everybody else, lock in your final answers before I faint.",
  dawn: "Six o'clock! The sun's coming up. Pens down, detectives. Everyone make your final accusation.",

  /* grudges. {why} is what he's cross about */
  grudge: { again: "{n}. You solved it last time. I've been thinking about that every single night.", heard: "{v} told me all about {n}. Solved it last time, did we? We'll see about that.", smug: "Not one of you solved it last time. I slept beautifully.", why: "This is for {why}, {n}. ", start: ["I'm keeping a list, {n}. You're on it.", "I'm not one to hold a grudge, {n}. That was a lie. I'm holding one now."] },
  joke: ["\"{x}\" Which one of you always says that? I've been listening through the wall.", "I tried saying \"{x}\" to the other ghosts. Nobody laughed.", "\"{x}\", you say. That's all very well, but who did the murder?"],
  someone: ["I bet {x} would've solved this by now.", "I went to haunt {x} last night. Lovely company. Terrible snoring."],
  mole: { found: "Three in the morning, so I'll tell you a secret. One of you has been helping me all night. No, I shan't say who.", won: "Bravo, {n}! My faithful accomplice, and nobody caught you!", caught: "You caught my accomplice! Oh, {n}. You had one job." },

  /* what he says as each haunting starts */
  haunt: {
    lock: { t: "Locked!", s: ["I've locked {r}. I've swallowed the key, and it fell straight out, so now I've lost it as well."], d: "Nobody can go into {r} for a round." },
    dark: { t: "Lights out", s: ["Who needs notebooks? Not you! Let's see what you can remember."], d: "Everyone's notebook is dark until the round is over. You'll have to remember." },
    swap: { t: "All change", s: ["{n}, {m}, you were both standing in the wrong place. I've fixed it."], d: "{n} and {m} have swapped places." },
    scatter: { t: "A sudden wind", s: ["Hold on to your hats! I do love a good draught."], d: "Everyone has been blown into a different room. You can ask a question there on your next turn without rolling." },
    slow: { t: "Sticky slippers", s: ["{n} is doing far too well. I've put treacle in their slippers."], d: "{n}'s next roll is cut in half." },
    whisper: { t: "Whispers", s: ["Psst. I've told each of you a secret. I may have fibbed."], d: "Look at your phone. Everyone has a different whisper, and at least one of them is a lie. Share yours, or keep it to yourself." },
    pass: { t: "Pass it on", s: ["I'm bored of who's got what. Everyone, hand one over!"], d: "Everyone secretly chooses one card to pass to the next detective." },
    smudge: { t: "Inky fingers", s: ["Oops. I've sneezed on {n}'s notebook. Ghost sneezes are mostly ink."], d: "Two of the crosses in {n}'s notebook have disappeared. A candle will bring them back." },
    pocket: { t: "Pickpocket", s: ["What's this in {n}'s hand? Mine now. Finders keepers."], d: "Lord Gloam has taken one of {n}'s cards and put it in his own pocket." },
    possess: { t: "Possessed", s: ["One of you isn't yourself. I've borrowed them. I won't say who."], d: "For one round, one of you is possessed. When it's their turn to show a card, they're allowed to lie and say they haven't got one." },
    revenge: { t: "Revenge", s: ["I never forget, {n}. Off you go, and mind the cobwebs."], d: "{n} has been thrown into {r}, and their next roll is cut in half." },
    puff: { t: "Puff!", s: ["Many happy returns, {n}! I've blown out your candles."], d: "{n} loses two candles." },
    time: { t: "Time flies", s: ["I've been fiddling with the clocks. You weren't using that half an hour, were you?"], d: "The night has jumped forward by 30 minutes." },
    reverse: { t: "Back to front", s: ["Let's go the other way round. I like watching you all get confused."], d: "Turns now go the other way round the table." },
    law: { t: "House rules", s: ["My house, my rules. And I've just made up a new one."], d: "{law} If you catch someone breaking it, tap the button on your phone. You win one of their candles." }
  },
  /* the same haunting, before the player has decided whether to use a candle */
  threat: { revenge: "He wants to throw {n} into {r} and cut their next roll in half.", slow: "He wants to cut {n}'s next roll in half.", smudge: "He wants to rub two crosses out of {n}'s notebook.", pocket: "He wants to steal one of {n}'s cards for his own pocket.", puff: "He wants to blow out two of {n}'s candles." },
  laws: ["Nobody may say the word \"card\".", "Nobody may say the name of a room. Point, or describe it.", "Everyone must whisper.", "Nobody may say anybody's name.", "Nobody may say \"yes\" or \"no\".", "Nobody may cross their arms or their legs.", "Everyone must call the others \"Detective\".", "Nobody may laugh. At all.", "Everyone must finish every sentence with \"your lordship\".", "Nobody may touch their own face."],

  /* side games */
  games: {
    swat: { t: "Swat the spooks", d: "Tap the little ghosts on your phone. Don't tap the candles! You've got 15 seconds.", s: "I've let my nephews out. There are hundreds of them. Good luck." },
    missing: { t: "What did I take?", d: "Study the shelf on the big screen. Then one thing disappears. Tap what's gone on your phone.", s: "Have a good look at my treasures. I'm going to pinch one." },
    candle: { t: "Hold the candle", d: "Press and hold the candle for exactly ten seconds, counting in your head. Let go when you think it's time.", s: "Can any of you count to ten? Let's find out." },
    bells: { t: "Ring the bells", d: "Watch the bells light up on your phone, then ring them in the same order.", s: "That's how I call the servants. They've all run away, so you'll have to do." },
    cipher: { t: "Ghost writing", d: "Lord Gloam has scrambled a word on each phone. Work out yours. Everyone has a different one.", s: "I've written you each a note. My handwriting went downhill when I died." },
    riddle: { t: "Riddle me this", d: "Everyone has their own question. Get it right to win a candle.", s: "Clever clogs, are you? Answer me this." },
    stare: { t: "Don't wake him", d: "Lord Gloam is asleep on your phone. Tap the moment he opens his eyes, but not before!", s: "I'm just going to close my eyes for a moment. Don't touch anything." },
    safe: { t: "Crack the safe", d: "Guess the secret number. Your phone says higher or lower. You've got seven goes.", s: "My safe has a very clever number. Even I've forgotten it." },
    act: { t: "Act it out", d: "{n} has something to act out, with no talking. If anyone guesses it before the time runs out, everybody wins a candle.", s: "Entertain me, {n}! It's been a very quiet week." },
    vote: { t: "Finger of suspicion", d: "Vote on your phone. If you agree with the biggest group, you win a candle.", s: "Let's see what you really think of each other." },
    draw: { t: "Portrait of a mystery", d: "{n} draws on their phone and it shows on the big screen. If anyone guesses it in time, everybody wins a candle.", s: "My portrait's been stolen, {n}. Draw me something nice to hang up." }
  },
  beat: ["You beat me? I wasn't even trying. I was. I was trying very hard.", "Bah! One of my cards has fallen out of my pocket. Don't look at it!", "I demand a rematch. And a sandwich."],
  lost: ["Ha! I win. I'll help myself to half an hour of your night.", "Dreadful. Truly dreadful. I'm moving the clock on so I can stop watching."],
  shelf: ["🕯️", "💀", "🗝️", "🧦", "🪞", "🎩", "🕰️", "🧀", "🪶", "🏺", "🎻", "🧲", "🧸", "🥄", "🌂", "📖", "🔔", "🦷", "🍐", "🎲", "🪴", "🧤", "🍪", "⚓"],
  act: ["A cat stuck in a tree", "Putting up a tent in the wind", "A penguin who's late for work", "Eating a very hot pizza", "A robot running out of battery", "Walking a dog that won't walk", "A vampire at the dentist", "Changing a smelly nappy", "Riding a rollercoaster", "A chicken laying an egg", "Someone stuck in a jumper", "A snake charmer", "Baking a cake that goes wrong", "A mummy whose bandages are coming off", "Finding a spider in the bath", "A goalkeeper missing the ball"],
  draw: ["Haunted house", "Spider's web", "Teapot", "Pirate ship", "Vampire", "Umbrella", "Dragon", "Snowman", "Magnifying glass", "Octopus", "Castle", "Cactus", "Owl", "Skeleton", "Rocket", "Treasure chest", "Bat", "Lighthouse", "Mermaid", "Crown"],
  vote: ["Who would scream first in a haunted house?", "Who would be best at hiding the evidence?", "Who's the worst at keeping a secret?", "Who would accidentally solve the case?", "Who would stop to eat a snack at the crime scene?", "Who would make the scariest ghost?", "Who would get lost in their own house?", "Who would blame the dog?", "Who's lying about something right now?", "Who would make friends with Lord Gloam?", "Who would fall asleep during the investigation?", "Who would crack first under questioning?"],
  cipher: { kid: ["GHOST", "SPOOK", "CLOCK", "WITCH", "CANDLE", "SPIDER", "SHADOW", "CASTLE", "SECRET", "PIRATE", "MONSTER", "TROUSERS"], teen: ["FOOTPRINT", "SKELETON", "SUSPECT", "MIDNIGHT", "GRAVEYARD", "VAMPIRE", "COBWEBS", "DETECTIVE", "WEREWOLF", "TREASURE", "HAUNTING"], adult: ["FINGERPRINT", "CHANDELIER", "POLTERGEIST", "ACCOMPLICE", "INHERITANCE", "CANDLESTICK", "CONFESSION", "MAGNIFYING", "SUPERNATURAL", "SUSPICIOUS", "CONSPIRACY"] },
  /* questions: q, right answer, three wrong ones */
  quiz: {
    kid: [
      ["What has hands but can't clap?", "A clock", "A glove", "A chair", "A fish"], ["What gets wetter the more it dries?", "A towel", "A sponge cake", "The sun", "An umbrella"], ["What has lots of teeth but can't bite?", "A comb", "A shark", "A zip bag", "A pencil"],
      ["What do you call a baby owl?", "An owlet", "A cub", "A chick-chick", "A kit"], ["How many legs does a spider have?", "8", "6", "10", "12"], ["Which animal sleeps hanging upside down?", "A bat", "An owl", "A hedgehog", "A fox"],
      ["What has to be broken before you can use it?", "An egg", "A phone", "A shoe", "A spoon"], ["I'm full of holes but I can still hold water. What am I?", "A sponge", "A net", "A sieve", "A sock"], ["What goes up but never comes down?", "Your age", "A kite", "A lift", "A ball"],
      ["🌙🐺 What monster is this?", "Werewolf", "Vampire", "Mummy", "Zombie"], ["🧛 What does a vampire hate?", "Garlic", "Bats", "Night-time", "Capes"], ["What is the biggest planet in our solar system?", "Jupiter", "Mars", "Earth", "Saturn"],
      ["What do bees make?", "Honey", "Milk", "Jam", "Butter"], ["What has a neck but no head?", "A bottle", "A giraffe", "A snake", "A button"], ["What kind of room has no doors or windows?", "A mushroom", "A bathroom", "A classroom", "A bedroom"],
      ["How many sides does a hexagon have?", "6", "5", "7", "8"], ["What has one eye but can't see?", "A needle", "A pirate", "A potato peeler", "A cat"], ["Ann's mum has three children: Snap, Crackle and who?", "Ann", "Pop", "Fred", "Pip"],
      ["What colour do you get if you mix blue and yellow?", "Green", "Purple", "Orange", "Brown"], ["What can you catch but never throw?", "A cold", "A ball", "A frisbee", "A fish"], ["Which of these can fly?", "A puffin", "A penguin", "An ostrich", "An emu"],
      ["How many minutes are there in two hours?", "120", "100", "60", "200"], ["What is a young kangaroo called?", "A joey", "A pup", "A calf", "A foal"], ["What gets bigger the more you take away?", "A hole", "A cake", "A bag", "A balloon"]
    ],
    teen: [
      ["What can travel round the world while staying in a corner?", "A stamp", "A compass", "A spider", "A map"], ["The more you take, the more you leave behind. What are they?", "Footsteps", "Photos", "Sweets", "Breaths"], ["Which blood-sucking count did Bram Stoker write about?", "Dracula", "Orlok", "Frankenstein", "Jekyll"],
      ["How many bones does an adult human have?", "206", "106", "306", "412"], ["What is the chemical symbol for gold?", "Au", "Ag", "Go", "Gd"], ["Who wrote \"Frankenstein\"?", "Mary Shelley", "Emily Brontë", "Bram Stoker", "Jane Austen"],
      ["I speak without a mouth and hear without ears. What am I?", "An echo", "A shadow", "A mirror", "A ghost"], ["A farmer has 17 sheep. All but 9 run away. How many are left?", "9", "8", "17", "0"], ["What comes next: 1, 1, 2, 3, 5, 8, ...?", "13", "11", "12", "16"],
      ["Which part of a plant does photosynthesis mostly happen in?", "The leaves", "The roots", "The flowers", "The seeds"], ["Sherlock Holmes lived on which street?", "Baker Street", "Fleet Street", "Downing Street", "Oxford Street"], ["What does a phasmophobe fear?", "Ghosts", "Spiders", "Clowns", "The dark"],
      ["Which planet has the shortest day?", "Jupiter", "Mercury", "Mars", "Venus"], ["If you're running a race and pass the person in second, what place are you in?", "Second", "First", "Third", "Fourth"], ["What is a group of crows called?", "A murder", "A gang", "A pack", "A riot"],
      ["What word becomes shorter when you add two letters to it?", "Short", "Long", "Tiny", "Little"], ["Which country is Transylvania in?", "Romania", "Hungary", "Bulgaria", "Poland"], ["What is 15% of 200?", "30", "15", "35", "45"],
      ["What has cities but no houses, and rivers but no water?", "A map", "A desert", "A dream", "A film"], ["Who painted the Mona Lisa?", "Leonardo da Vinci", "Michelangelo", "Vincent van Gogh", "Raphael"], ["Which gas do we breathe in most of?", "Nitrogen", "Oxygen", "Carbon dioxide", "Helium"],
      ["Some months have 31 days. How many have 28?", "All 12", "1", "4", "0"], ["What is the smallest prime number?", "2", "1", "3", "0"]
    ],
    adult: [
      ["Which poison is said to smell of bitter almonds?", "Cyanide", "Arsenic", "Strychnine", "Hemlock"], ["Who created the detective Hercule Poirot?", "Agatha Christie", "Dorothy L. Sayers", "Arthur Conan Doyle", "Ngaio Marsh"], ["In which year was the first Sherlock Holmes story published?", "1887", "1837", "1901", "1922"],
      ["What did Agatha Christie do in December 1926?", "She vanished for 11 days", "She was arrested", "She won an Olympic medal", "She retired"], ["What does the \"C\" stand for in CSI?", "Crime", "Criminal", "Case", "Clue"], ["What is the capital of Australia?", "Canberra", "Sydney", "Melbourne", "Perth"],
      ["Which Shakespeare play has the ghost of Banquo?", "Macbeth", "Hamlet", "Othello", "King Lear"], ["Forward I am heavy, but backward I am not. What am I?", "Ton", "Won", "Lead", "Stone"], ["What is the study of fingerprints called?", "Dactyloscopy", "Graphology", "Phrenology", "Ballistics"],
      ["What colour is an aircraft's \"black box\" recorder?", "Orange", "Black", "Silver", "Blue"], ["Which metal is liquid at room temperature?", "Mercury", "Lead", "Tin", "Sodium"], ["A man points at a portrait: \"Brothers and sisters I have none, but that man's father is my father's son.\" Who's in the portrait?", "His son", "Himself", "His father", "His uncle"],
      ["How many squares are there on a chessboard, counting only the small ones?", "64", "49", "81", "100"], ["Who is the detective in \"The Name of the Rose\"?", "William of Baskerville", "Brother Cadfael", "Father Brown", "Adam Dalgliesh"], ["Which country did the word \"poltergeist\" come from?", "Germany", "Sweden", "France", "Hungary"],
      ["What is the longest river in the UK?", "The Severn", "The Thames", "The Trent", "The Tay"], ["In which city was Jack the Ripper active?", "London", "Manchester", "Edinburgh", "Liverpool"], ["Which year did the Great Fire of London happen?", "1666", "1566", "1766", "1606"],
      ["What number is a \"baker's dozen\"?", "13", "12", "11", "14"], ["Which Dickens ghost is wrapped in chains?", "Jacob Marley", "Christmas Past", "Bob Cratchit", "Miss Havisham"], ["What does \"habeas corpus\" literally mean?", "You shall have the body", "Beyond all doubt", "The guilty mind", "Let the buyer beware"],
      ["If 5 machines make 5 widgets in 5 minutes, how long do 100 machines take to make 100?", "5 minutes", "100 minutes", "20 minutes", "1 minute"], ["What was the name of Dr Watson's future wife in \"The Sign of the Four\"?", "Mary Morstan", "Irene Adler", "Violet Hunter", "Helen Stoner"]
    ]
  },
  /* secret errands, to pull off without anyone noticing. {m} is another player */
  errands: {
    kid: ["Get {m} to say the word \"ghost\".", "Make {m} laugh.", "Get {m} to look behind them.", "Copy whatever {m} does with their hands for a whole minute.", "Hum a tune until someone else joins in or asks what it is.", "Get {m} to tell you what time it is.", "Get {m} to say your name three times.", "Swap seats with somebody.", "Get {m} to pull a silly face.", "Give {m} a compliment and get one back."],
    teen: ["Get {m} to say the word \"cheese\".", "Blame {m} for something, and get them to argue about it.", "Get {m} to do an impression.", "Fit the word \"badger\" into three different sentences.", "Get {m} to stand up without asking them to.", "Make {m} say \"I don't know\" twice.", "Convince {m} you've nearly solved it.", "Get {m} to sing, even just one line.", "Yawn until someone else yawns.", "Get two people to agree with something ridiculous."],
    adult: ["Get {m} to say the word \"suspicious\".", "Tell a made-up fact about Gloam Hall and have {m} believe it.", "Get {m} to ask \"why?\" three times.", "Fit the word \"marmalade\" into two different sentences.", "Get {m} to fetch you something.", "Convince somebody that you know what {m} is hiding.", "Get {m} to tell a story from before today.", "Get two people arguing about who did it.", "Say something in a terrible accent and get {m} to answer in one.", "Get {m} to high-five you."]
  },
  finds: {
    candle: "You find a candle down the back of a sofa.", candles: "A whole box of candles! Take two.", puzzle: "There's a riddle scratched into the wall. Solve it to win two candles.", door: "A bookcase swings open. You can come out in any room you like.",
    peek: "There's a hole in the wall. You can peek at one card in someone's hand.", web: "You walk face first into a cobweb. Your next roll is cut in half.", draught: "A cold draught blows out one of your candles.", letter: "You find a torn letter. It proves that one of the cards is innocent."
  },
  /* another murder, when they solve one early. at: when each one happened */
  twist: {
    at: ["at eleven o'clock", "at midnight", "at one o'clock"], lose: "You solved some of my murders, but not the last one. So I'm staying! I'll be in the walls. Goodnight, detectives!", solved: "Oh, bravo, {n}. Yes. That's exactly how I was murdered. The first time.",
    say: ["Did I not mention it? I was murdered twice that night. It was a very busy evening. New murderer, new weapon, new room. Off you go!", "All right, all right. Three times. I was murdered three times. I'm not proud of it. This really is the last one."],
    log: ["He was murdered twice! There's a second mystery to solve.", "He was murdered three times! There's one more mystery to solve."]
  },
  /* real-life clues. things: an object for each letter, with an easy riddle and a harder one. words are spelled by first letters, one letter for each player (or two each for two players) */
  hunt: {
    words: { 3: ["WEB", "FOG", "BUG", "MUG"], 4: ["TOMB", "CROW", "LOCK", "FROG", "MOTH", "HOWL", "CLUE"], 5: ["GHOST", "TORCH", "MOUTH"], 6: ["BUTLER", "GROUCH"] },
    safe: "Walk, don't run. Stay inside, and leave anything hot, sharp or breakable where it is.", hint: "Oh, this is painful to watch. Fine. The word starts with {l}.", right: "Yes, yes, very clever. But I'll believe it when I see it. Fetch me one!",
    win: ["How did you find that? I hid it extremely well!", "That's evidence, that is. Put it back. No? Bother.", "You got off the sofa for that? I've badly underestimated you."], lose: ["Time's up! I've eaten the evidence. It was chewy.", "Too slow. The evidence has gone for a walk, and so should you."],
    why: { s: ["There are fingerprints all over it, and they aren't {n}'s. {n} is innocent.", "It gives {n} a perfect alibi. {n} is innocent."], w: ["It proves that nobody has touched {the} for years. That isn't the weapon."], r: ["It proves that {the} was locked all night. It didn't happen there."] },
    things: { t: "The evidence bag", d: "Everyone has a riddle on their phone. Find the thing it describes, somewhere in your home, and bring it here. The first letters of all your things spell a password.", s: "I've hidden the evidence in YOUR house. You'll never find it. You can't even find the remote." ,
      B: [["BOOK", "I'm full of pages, and I love being read.", "I have a spine but no bones."], ["BELT", "I go round your middle and stop your trousers falling down.", "I spend all day going around with a waist."]],
      C: [["COMB", "I have lots of teeth, but I only use them on your hair.", "I have teeth but never bite, and I'm best at partings."], ["CUSHION", "I'm soft and square, and I live on the sofa.", "People sit on me, hug me and throw me, and I never leave the sofa."]],
      E: [["ENVELOPE", "A letter goes inside me before it goes in the post.", "I start with an E, end with an E, and usually contain one letter."]],
      F: [["FLANNEL", "I'm a little square towel for washing your face.", "I get in hot water every day, and all I ever do is face things."]],
      G: [["GLOVE", "I have four fingers and a thumb, but I'm not a hand.", "I have a palm but no tree, and I'm lost without my twin."]],
      H: [["HAIRBRUSH", "I get the tangles out of your hair.", "I'm covered in bristles, and I'm often used as a microphone."], ["HAT", "I sit on top of your head.", "I go on ahead while you follow on foot."]],
      K: [["KEY", "You need me to open the front door.", "I'm small, I'm jagged, and without me you're sleeping outside."]],
      L: [["LEFT SHOE", "You wear me on one foot. Not the right foot, the other one!", "I have a tongue and a sole, and I'm never right."]],
      M: [["MAGNET", "I stick to the fridge all by myself.", "I'm very attractive, but only to some metals."], ["MITTEN", "I'm like a glove, but all your fingers share one room.", "Four share a room, and the thumb gets its own."]],
      O: [["ODD SOCK", "I had a twin, but the washing machine ate it.", "I went into the wash as half of a couple."], ["OVEN GLOVE", "Put your hand in me to take a hot tray out.", "I'm thick, I'm padded, and I hold things that are too hot to handle."]],
      R: [["REMOTE CONTROL", "I change the channel, and I hide down the sofa.", "I have lots of buttons but no shirt, and everyone fights over me."], ["RULER", "I'm long and straight, and I measure things.", "I have no crown and no country, but I do have twelve inches."]],
      S: [["SPOON", "You eat your cereal with me.", "Look into one side of me and you'll be upside down."], ["SCARF", "I'm long and warm, and I wrap around your neck.", "I hang around necks, but only when it's cold."], ["SLIPPER", "I keep your foot cosy indoors.", "I sound as if I'd make you fall over, but I'm very comfortable."]],
      T: [["TOWEL", "I dry you after your bath.", "The more I dry, the wetter I get."], ["TOOTHBRUSH", "You use me twice a day, with minty paste.", "I'm the only brush that goes where the words come out."]],
      U: [["UMBRELLA", "I keep you dry when it rains.", "I go up when the rain comes down."], ["UNDERPANTS", "I'm the first thing you put on, and nobody should see me. Clean ones, please!", "I'm always beneath you, and I'm usually kept in a drawer. Clean ones, please!"]],
      W: [["WOOLLY HAT", "I keep your head warm in the snow, and I might have a bobble.", "I was once on a sheep, and now I'm on your head."], ["WOODEN SPOON", "I stir the cake mix.", "I cause a stir, and I'm given to whoever comes last."]] },
    torn: { l: ["PILLOW", "SLIPPER", "UMBRELLA", "BLANKET", "SAUCEPAN", "TOOTHBRUSH"], t: "The torn note", d: "He's ripped up a note, and you've each got a piece. Lay your phones side by side, and swap them round until you can read it.", s: "Somebody left a note about the murder. So I tore it up. Good luck, I'm terribly thorough." },
    mirror: { l: [
      { q: "The more I dry the wetter I get so find me after your bath", a: ["TOWEL", "ATOWEL", "TOWELS"] }, { q: "I have a tongue but cannot talk and I go wherever you walk", a: ["SHOE", "ASHOE", "SHOES", "TRAINER", "TRAINERS", "BOOT", "BOOTS"] },
      { q: "I have teeth but never bite and I tidy up your hair at night", a: ["COMB", "ACOMB", "HAIRCOMB"] }, { q: "I am full of holes from top to toe but I still hold water you know", a: ["SPONGE", "ASPONGE"] },
      { q: "I have a neck and two long arms but I have no head at all", a: ["JUMPER", "AJUMPER", "SHIRT", "ASHIRT", "TSHIRT", "TOP", "COAT", "HOODIE", "CARDIGAN", "SWEATER"] }, { q: "I have a spine but have no bones and I sit on shelves in people's homes", a: ["BOOK", "ABOOK", "BOOKS"] }
    ], t: "The mirror message", d: "A ghost has been writing on the mirrors, backwards. Take your phones to a real mirror and read out your pieces. Together they make a riddle.", s: "I wrote this one myself. Backwards. It's how I write everything, I'm standing on the other side." }
  }
};
if (typeof module !== "undefined") module.exports = WORDS;
