/* All the words in The Ghost of Gloam Hall. Change them here. In speeches, {n} is a player's name, {r} a room and {c} a card. */
"use strict";
const WORDS = {
  suspects: [
    { n: "Madame Zelda Fitzwarble", s: "Madame Zelda", j: "Opera singer", why: ["He asked for his money back after her last concert. In front of everyone.", "He wore earplugs to her birthday recital, and they were the big orange kind."] },
    { n: "Captain Barnacle Briggs", s: "Captain Briggs", j: "Retired sea captain", why: ["Lord Gloam told everyone the Captain gets seasick in the bath.", "He bet his ship on a game of snap, and Lord Gloam shouted \"snap\" first."] },
    { n: "Dr Ignatius Fizz", s: "Dr Fizz", j: "Inventor of things that explode", why: ["Lord Gloam called the self-buttering toaster \"a bit silly\".", "Lord Gloam sold his best invention, the hover-slipper, and kept the money."] },
    { n: "Dotty Crumpet", s: "Dotty Crumpet", j: "The cook", why: ["He put ketchup on her seven-course dinner. All seven courses.", "He'd been feeding her famous stew to the plants, and the plants had died."] },
    { n: "Viscount Percival Swish", s: "Viscount Swish", j: "Nephew and snail racer", why: ["He owed Lord Gloam ten thousand pounds from the snail racing.", "Lord Gloam trod on Lightning, his fastest snail."] },
    { n: "Ivy Nettleship", s: "Ivy Nettleship", j: "Gardener of dangerous plants", why: ["He mowed her prize-winning thistles. On purpose. Whistling.", "He was going to turn her poison garden into a crazy golf course."] },
    { n: "The Great Fandango", s: "The Great Fandango", j: "Magician", why: ["Lord Gloam shouted \"it's up your sleeve!\" at every single show.", "Lord Gloam wouldn't give the rabbit back."] },
    { n: "Beatrix Quill", s: "Beatrix Quill", j: "Crime writer with no ideas left", why: ["She'd run out of ideas for her next murder mystery, and then she had one.", "He told everybody the ending of her new book."] }
  ],
  weapons: [
    { n: "Frozen trout", e: "🐟", how: "one tremendous whack with a frozen trout" },
    { n: "Exploding teapot", e: "🫖", how: "an exploding teapot, with two sugars" },
    { n: "Poisoned trifle", e: "🍮", how: "a large helping of poisoned trifle" },
    { n: "Cursed trombone", e: "🎺", how: "one deadly note on a cursed trombone" },
    { n: "Stuffed badger", e: "🦡", how: "a stuffed badger, dropped from a height" },
    { n: "Croquet mallet", e: "🔨", how: "a croquet mallet, and no, it wasn't an accident" },
    { n: "Rusty harpoon", e: "🔱", how: "a rusty harpoon that was meant to be on the wall" },
    { n: "Bowling ball", e: "🎳", how: "a bowling ball at the top of a flight of stairs" }
  ],
  rooms: ["Observatory", "Attic", "Music Room", "Trophy Room", "Grand Staircase", "Greenhouse", "Pantry", "Crypt", "Boathouse"],

  open: "Good evening, detectives. I am Lord Mortimer Gloam. This is my house, and that was my murder. I know exactly who did it, and I'm not telling. If you solve it, I have to leave, and I've only just got comfortable.",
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
  winEnd: "Fine! You got me. {n} has solved my murder, so off I go into the light. It's very bright. Has anyone seen my sunglasses?",
  loseEnd: "Nobody got it! I'm staying forever! I'll be in the walls. I'll be in the fridge. Goodnight, detectives!",

  /* what he says as each haunting starts */
  haunt: {
    lock: { t: "Locked!", s: ["I've locked the {r}. I've swallowed the key, and it fell straight out, so now I've lost it as well."], d: "Nobody can go into the {r} for a round." },
    dark: { t: "Lights out", s: ["Who needs notebooks? Not you! Let's see what you can remember."], d: "Everyone's notebook is dark until the round is over. You'll have to remember." },
    swap: { t: "All change", s: ["{n}, {m}, you were both standing in the wrong place. I've fixed it."], d: "{n} and {m} have swapped places." },
    scatter: { t: "A sudden wind", s: ["Hold on to your hats! I do love a good draught."], d: "Everyone has been blown into a different room. You can ask a question there on your next turn without rolling." },
    slow: { t: "Sticky slippers", s: ["{n} is doing far too well. I've put treacle in their slippers."], d: "{n}'s next roll is cut in half." },
    whisper: { t: "Whispers", s: ["Psst. I've told each of you a secret. I may have fibbed."], d: "Look at your phone. Everyone has a different whisper, and at least one of them is a lie. Share yours, or keep it to yourself." },
    pass: { t: "Pass it on", s: ["I'm bored of who's got what. Everyone, hand one over!"], d: "Everyone secretly chooses one card to pass to the next detective." },
    smudge: { t: "Inky fingers", s: ["Oops. I've sneezed on {n}'s notebook. Ghost sneezes are mostly ink."], d: "Two of the crosses in {n}'s notebook have disappeared. A candle will bring them back." },
    pocket: { t: "Pickpocket", s: ["What's this in {n}'s hand? Mine now. Finders keepers."], d: "Lord Gloam has taken one of {n}'s cards and put it in his own pocket." },
    possess: { t: "Possessed", s: ["One of you isn't yourself. I've borrowed them. I won't say who."], d: "For one round, one of you is possessed. When it's their turn to show a card, they're allowed to lie and say they haven't got one." },
    puff: { t: "Puff!", s: ["Many happy returns, {n}! I've blown out your candles."], d: "{n} loses two candles." },
    time: { t: "Time flies", s: ["I've been fiddling with the clocks. You weren't using that half an hour, were you?"], d: "The night has jumped forward by 30 minutes." },
    reverse: { t: "Back to front", s: ["Let's go the other way round. I like watching you all get confused."], d: "Turns now go the other way round the table." },
    law: { t: "House rules", s: ["My house, my rules. And I've just made up a new one."], d: "{law} If you catch someone breaking it, tap the button on your phone. You win one of their candles." }
  },
  /* the same haunting, before the player has decided whether to use a candle */
  threat: { slow: "He wants to cut {n}'s next roll in half.", smudge: "He wants to rub two crosses out of {n}'s notebook.", pocket: "He wants to steal one of {n}'s cards for his own pocket.", puff: "He wants to blow out two of {n}'s candles." },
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
  }
};
if (typeof module !== "undefined") module.exports = WORDS;
