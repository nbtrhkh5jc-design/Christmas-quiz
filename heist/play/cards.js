/* All the words in the game. Edit freely.
   Questions: "question|right answer|wrong|wrong|wrong|optional fact". Answers are shuffled when shown. */
"use strict";
const lines = s => s.trim().split("\n").map(x => x.trim()).filter(Boolean);

const QUESTIONS = {
kid: lines(`
How many legs does a spider have?|Eight|Six|Ten|Twelve
Which planet is known as the Red Planet?|Mars|Venus|Jupiter|Mercury|It looks red because of rusty iron in its soil.
What is a baby kangaroo called?|A joey|A cub|A kit|A pup
How many minutes are there in two hours?|120|100|140|90
Which animal is the tallest in the world?|Giraffe|Elephant|Ostrich|Camel
What do caterpillars turn into?|Butterflies or moths|Beetles|Worms|Bees
In Harry Potter, what is the name of Harry's owl?|Hedwig|Errol|Scabbers|Crookshanks
What is the largest ocean on Earth?|Pacific|Atlantic|Indian|Arctic
How many sides does a hexagon have?|Six|Five|Seven|Eight
What gas do plants take in from the air to make food?|Carbon dioxide|Oxygen|Helium|Hydrogen
Who wrote Matilda?|Roald Dahl|David Walliams|Jacqueline Wilson|J.K. Rowling
Which country is famous for the Great Pyramid of Giza?|Egypt|Mexico|Greece|India
What is the capital of France?|Paris|Lyon|Rome|Nice
In Minecraft, what do you need to mine obsidian?|A diamond or netherite pickaxe|A wooden pickaxe|A shovel|Shears
How many players from one football team are on the pitch at kick-off?|11|10|9|12
What colour do you get if you mix blue and yellow paint?|Green|Purple|Orange|Brown
Which bird cannot fly but is a brilliant swimmer?|Penguin|Puffin|Pelican|Swan
What is frozen water called?|Ice|Steam|Fog|Dew
In Frozen, what is the name of the snowman?|Olaf|Sven|Kristoff|Hans
What is 9 times 7?|63|56|72|54
Which is the fastest land animal?|Cheetah|Lion|Horse|Greyhound
What is the name of the toy cowboy in Toy Story?|Woody|Buzz|Rex|Jessie
How many continents are there usually said to be?|Seven|Five|Six|Eight
What do bees make?|Honey|Jam|Syrup|Silk
Which Pokémon is number 25 in the Pokédex?|Pikachu|Eevee|Charmander|Snorlax
How many wives did King Henry VIII have?|Six|Four|Eight|Two
What is the biggest planet in our solar system?|Jupiter|Saturn|Neptune|Earth
Which part of your body has a pupil and an iris?|Eye|Ear|Nose|Heart
How many strings does a normal violin have?|Four|Five|Six|Three
What was Tutankhamun's job?|Pharaoh|Gladiator|Knight|Samurai
In which city would you find the Statue of Liberty?|New York|Paris|Los Angeles|Chicago
What is the opposite of 'ancient'?|Modern|Broken|Quiet|Huge
What kind of animal is Peter Rabbit's enemy Mr. Tod?|A fox|A badger|A cat|A dog
How many days are there in a leap year?|366|365|364|360
What is a group of lions called?|A pride|A pack|A herd|A flock
What does a thermometer measure?|Temperature|Weight|Speed|Time
What is half of 250?|125|120|150|115
Which insects light up at night?|Fireflies|Ladybirds|Crickets|Ants
Which Mario character is green and is Mario's brother?|Luigi|Toad|Bowser|Wario
What are the Roman numerals for 10?|X|V|L|I
Which season comes after winter?|Spring|Summer|Autumn|Monsoon
How many teeth does a full set of adult teeth have, counting wisdom teeth?|32|28|24|40
Which metal is attracted to a magnet?|Iron|Gold|Silver|Copper
What is the name for an animal that eats only plants?|Herbivore|Carnivore|Omnivore|Insectivore
In which country is Mount Fuji?|Japan|China|Nepal|South Korea
How many hearts does an octopus have?|Three|One|Two|Eight|Two pump blood to the gills and one to the rest of the body.
What is a polar bear's skin colour under its fur?|Black|White|Pink|Brown
Which British queen's reign lasted more than 70 years?|Elizabeth II|Victoria|Anne|Mary I
`),
teen: lines(`
What is the chemical symbol for gold?|Au|Ag|Go|Gd|It comes from the Latin word aurum.
Which country gave the Statue of Liberty to the USA?|France|Britain|Spain|Italy
In The Hunger Games, which district is Katniss from?|District 12|District 1|District 7|District 13
What is the square root of 144?|12|14|11|16
Which part of the cell contains most of its DNA?|Nucleus|Membrane|Cytoplasm|Vacuole
What is the capital of Australia?|Canberra|Sydney|Melbourne|Perth
Who painted the Mona Lisa?|Leonardo da Vinci|Michelangelo|Van Gogh|Picasso
What is the main ingredient in guacamole?|Avocado|Cucumber|Peas|Lime
What year did the Second World War end?|1945|1918|1939|1950
In Stranger Things, what is the name of the town?|Hawkins|Riverdale|Sunnydale|Springfield
Which planet has the most confirmed moons?|Saturn|Jupiter|Uranus|Neptune
In Shakespeare's play, which family does Romeo belong to?|Montague|Capulet|Macbeth|Lear
What does 'www' stand for?|World Wide Web|Web World Wide|World Web Window|Wide World Web
Which element has the atomic number 1?|Hydrogen|Helium|Oxygen|Carbon
How many cards are in a standard pack, without jokers?|52|48|54|50
Which artist released the album 1989?|Taylor Swift|Katy Perry|Adele|Ariana Grande
What is the longest bone in the human body?|Femur|Tibia|Humerus|Spine
What is 15% of 200?|30|20|35|15
Which country has the largest area in the world?|Russia|Canada|China|USA
What is the name of Miles Morales' superhero alter ego?|Spider-Man|Iron Man|Ant-Man|Black Panther
In a right-angled triangle, what is the longest side called?|Hypotenuse|Adjacent|Opposite|Radius
Who wrote A Christmas Carol?|Charles Dickens|Jane Austen|Thomas Hardy|Mark Twain
In An Inspector Calls, what is the name of the dead girl?|Eva Smith|Sheila Birling|Edna Jones|Daisy Miller|She also used the name Daisy Renton.
Which sport uses the terms 'love' and 'deuce'?|Tennis|Golf|Cricket|Hockey
What is the process by which water vapour becomes liquid?|Condensation|Evaporation|Sublimation|Melting
Which company makes the PlayStation?|Sony|Nintendo|Microsoft|Sega
What is the currency of Japan?|Yen|Won|Yuan|Ringgit
Which blood cells help fight infection?|White blood cells|Red blood cells|Platelets|Plasma cells only
What is the smallest prime number?|2|1|3|0|1 is not a prime number, and 2 is the only even one.
Which wizard is the headmaster when Harry Potter starts at Hogwarts?|Albus Dumbledore|Severus Snape|Gandalf|Rubeus Hagrid
Which layer of the Earth do we live on?|Crust|Mantle|Outer core|Inner core
What language has the most native speakers?|Mandarin Chinese|English|Hindi|French
In Monopoly's London edition, what colour set is Mayfair?|Dark blue|Green|Red|Yellow
What do you call a word that is spelled the same forwards and backwards?|Palindrome|Anagram|Acronym|Synonym
How many points is a try worth in rugby union?|Five|Three|Six|Seven
Which scientist is famous for three laws of motion?|Isaac Newton|Albert Einstein|Charles Darwin|Galileo Galilei
What is the capital of Canada?|Ottawa|Toronto|Vancouver|Montreal
In The Simpsons, what instrument does Lisa play?|Saxophone|Trumpet|Violin|Clarinet
Which ocean lies between Africa and Australia?|Indian|Pacific|Atlantic|Southern
Which animal is the largest ever known to have lived?|Blue whale|Megalodon|Diplodocus|African elephant
What is the name of the fictional country Black Panther rules?|Wakanda|Genovia|Zamunda|Latveria
Which vitamin does your skin make in sunlight?|Vitamin D|Vitamin C|Vitamin A|Vitamin B12
What number does the Roman numeral C stand for?|100|50|500|1,000
How many semitones are in an octave?|12|8|10|7
What is the term for animals that are active at night?|Nocturnal|Diurnal|Hibernating|Migratory
In computing, how many bits are in a byte?|8|4|10|16
`),
adult: lines(`
Which band released the album Parklife in 1994?|Blur|Oasis|Pulp|Suede
What is the capital of New Zealand?|Wellington|Auckland|Christchurch|Hamilton
In Only Fools and Horses, what is Del Boy's surname?|Trotter|Boyce|Slater|Fletcher
Which country invented the sauna?|Finland|Sweden|Norway|Iceland
Which spice is the most expensive by weight?|Saffron|Vanilla|Cardamom|Cinnamon
In which year did the Berlin Wall fall?|1989|1987|1991|1985
Who wrote Pride and Prejudice?|Jane Austen|Charlotte Brontë|George Eliot|Mary Shelley
What was the first name of Fawlty Towers' waiter from Barcelona?|Manuel|Miguel|Carlos|Pedro
Which Shakespeare play features the line 'If music be the food of love, play on'?|Twelfth Night|Hamlet|Romeo and Juliet|As You Like It
Which Italian city has the Rialto Bridge?|Venice|Florence|Rome|Verona
How many spots are there in total on a standard six-sided dice?|21|18|24|20
What is the longest river entirely in England?|Thames|Severn|Trent|Great Ouse|The Severn is longer overall, but it starts in Wales.
Which film won the top picture prize at the very first Oscars?|Wings|Metropolis|The Jazz Singer|Sunrise
Which gemstone is the hardest?|Diamond|Quartz|Topaz|Granite
In Friends, what is the name of the coffee shop?|Central Perk|Monk's|Cafe Nervosa|The Drip
Which singer was born Farrokh Bulsara?|Freddie Mercury|Elton John|George Michael|David Bowie
What is the smallest country in the world by area?|Vatican City|Monaco|San Marino|Malta
Which year did Channel 4 launch in the UK?|1982|1978|1985|1990
What is the main spirit in a mojito?|Rum|Vodka|Gin|Tequila
What do the letters in the car brand BMW stand for in English?|Bavarian Motor Works|British Motor Works|Berlin Motor Wagons|Bremen Metal Works
Which London Tube line is coloured brown on the map?|Bakerloo|Metropolitan|District|Jubilee
What does a sommelier specialise in?|Wine|Cheese|Chocolate|Perfume
Which country has won the most men's football World Cups?|Brazil|Germany|Italy|Argentina
Who was the first woman to fly solo across the Atlantic?|Amelia Earhart|Amy Johnson|Bessie Coleman|Valentina Tereshkova
In The Vicar of Dibley, what is the vicar's first name?|Geraldine|Alice|Margaret|Letitia
What is the only letter that does not appear in any US state name?|Q|Z|X|J
Which composer wrote The Four Seasons?|Vivaldi|Mozart|Bach|Handel
Which sea lies between Italy and Croatia?|Adriatic|Aegean|Ionian|Black
What did the Romans call Scotland?|Caledonia|Hibernia|Cambria|Albion
Which UK band had a hit with Don't You Want Me in 1981?|The Human League|Soft Cell|Duran Duran|Spandau Ballet
Who was Prime Minister at the start of 1997?|John Major|Tony Blair|Margaret Thatcher|Gordon Brown
What is the national animal of Scotland?|Unicorn|Red deer|Golden eagle|Lion
What is the Italian word for 'pepper' that gives pepperoni its name?|Peperone|Salame|Piccante|Paprica
Which chess piece can only move diagonally?|Bishop|Rook|Knight|King
What was the first single by the Spice Girls?|Wannabe|Say You'll Be There|2 Become 1|Spice Up Your Life
Which gas makes up about 78% of the air we breathe?|Nitrogen|Oxygen|Argon|Carbon dioxide
In which decade was the first text message sent?|1990s|1980s|1970s|2000s|It was sent in December 1992 and said 'Merry Christmas'.
What are the small pieces of paper from a hole punch called?|Chads|Tags|Dots|Nibs
Which artist cut off part of an ear?|Vincent van Gogh|Claude Monet|Salvador Dalí|Paul Cézanne
Which country is the port wine region, the Douro Valley, in?|Portugal|Spain|France|Italy
What is a baby hare called?|A leveret|A kit|A kid|A fawn
In Gavin & Stacey, which Welsh town does Stacey come from?|Barry|Cardiff|Swansea|Newport
How many squares are on a standard chessboard, counting only the small ones?|64|81|100|49
Which British city has a famous statue called the Angel of the North nearby?|Newcastle|Leeds|Glasgow|Sheffield|It stands in Gateshead, just across the Tyne.
Which fruit is dried to make a prune?|Plum|Grape|Fig|Date
What is the name of the clock tower that houses Big Ben?|Elizabeth Tower|Victoria Tower|Westminster Tower|St Stephen's Spire
`),
year: lines(`
Who won the men's football World Cup in 2026?|Spain|Argentina|France|England|Spain beat Argentina 1-0 after extra time.
Which three countries hosted the 2026 men's World Cup?|USA, Canada and Mexico|USA, Brazil and Mexico|Canada, USA and Cuba|Mexico, Chile and Peru
Which country won Eurovision 2026?|Bulgaria|Israel|Austria|Sweden|Dara won with the song Bangaranga.
What was the name of Bulgaria's winning Eurovision song in 2026?|Bangaranga|Shum|Tattoo|Boom Bang|Dara sang it in Vienna.
In April 2026, Artemis II took astronauts around what?|The Moon|Mars|The Sun|Venus|Four astronauts flew round the Moon and splashed down in the Pacific.
What kind of animal were Tina and Milo, the 2026 Winter Olympics mascots?|Stoats|Polar bears|Foxes|Marmots
Which country hosted the 2026 Winter Olympics?|Italy|France|Norway|Canada
Which was the first 2026 film to take a billion dollars at the box office?|The Super Mario Galaxy Movie|Toy Story 5|Moana|Supergirl
What kind of winners took the Britain's Got Talent crown in 2026?|A farmers' choir|A dancing dog|A magician|A street dance crew|The Hawkstone Farmers Choir won.
Who won the World Darts Championship in January 2026?|Luke Littler|Gian van Veen|Luke Humphries|Michael van Gerwen
Who scored Spain's winning goal in the 2026 World Cup final?|Ferran Torres|Lamine Yamal|Rodri|Pedri
Which country played at a men's World Cup in 2026 for the first time since 1998?|Scotland|England|Portugal|Uruguay
`),
newyear: lines(`
In Spain, what do people eat 12 of at midnight on New Year's Eve?|Grapes|Olives|Chocolates|Churros|One for every bong of the clock.
What is New Year's Eve called in Scotland?|Hogmanay|Burns Night|Beltane|Samhain
Who wrote down the words to Auld Lang Syne?|Robert Burns|Walter Scott|William Wordsworth|Robert Louis Stevenson
What does 'auld lang syne' roughly mean?|Old times past|Happy new day|Goodbye forever|Long live the king
In Denmark, what do people smash on friends' doorsteps for luck?|Plates|Eggs|Pumpkins|Light bulbs
Which Pacific nation is among the very first to reach New Year?|Kiribati|Hawaii|Jamaica|Iceland
What drops in Times Square, New York, at midnight?|A giant ball|A giant apple|A giant star|A giant clock
Which big wheel is at the centre of London's New Year fireworks?|The London Eye|The Shard|The Big Dipper|The Wiener Riesenrad
Which month is named after Janus, a Roman god with two faces?|January|June|July|March|One face looks back at the past and one looks to the future.
How many times does Big Ben bong at midnight?|12|10|13|24
In Scotland, what is the first visitor after midnight called?|A first-footer|A midnight caller|A new-yearer|A bell-ringer
Which animal's year began at Chinese New Year in February 2026?|Horse|Dragon|Tiger|Rabbit
In Brazil, what colour do many people wear on New Year's Eve?|White|Black|Orange|Blue
What do Japanese temples ring 108 times around New Year?|A bell|A gong made of ice|A telephone|A triangle
In Italy, which small round pulses are eaten at New Year for wealth?|Lentils|Chickpeas|Peas|Kidney beans|They look a bit like tiny coins.
How many seconds are there in one minute to midnight?|60|100|50|59
What day of the year is 31 December in a normal year?|The 365th|The 364th|The 360th|The 356th
What is a promise to change something in the new year called?|A resolution|A revolution|A constitution|A solution
`)
};

/* text | seconds (optional) | who (optional: kid, teen, adult) */
const DARES = lines(`
Do your best impression of {left}. Everyone has to guess what they're doing.|30
Dance like a robot whose battery is running out.|20
Balance a cushion on your head and walk across the room and back.
Do a TV weather forecast for the weather inside this house.|40
Sing the chorus of any song as an opera star.|30
Tell the family a joke. If nobody laughs, you only had a go.|40
Say 'Red lorry, yellow lorry' five times, fast, with no mistakes.|20
Do ten star jumps while saying the months of the year.|30
Speak for 40 seconds about potatoes without stopping or saying 'um'.|40
Do a catwalk walk with whatever {right} hands you as your outfit.|40
Make {left} laugh without touching them.|40
Act out a film with no words. Someone has to guess it.|60
Name 10 animals in 15 seconds.|15
Hold a plank until the clock runs out.|25
Be a sports commentator describing {right} sitting there.|30
Walk around the room like you're on the Moon.|20
Draw a portrait of {rand} with your eyes closed, then show everyone.|40
Recite the alphabet backwards from M to A.|40
Do a dramatic slow-motion replay of someone scoring a World Cup goal.|30
Pretend the floor is lava. Get from one side of the room to the other.|40
Do your best evil laugh. The Count will be judging.|15
Name 8 things you did this year that made you happy.|40
Stand on one leg with your eyes closed.|20
Sell the family the nearest object as if it costs a million pounds.|40
Hum a song. Someone has to name it.|40
Do an impression of a famous person until somebody guesses who.|45
Spell your full name backwards out loud.|30
Make a hat out of anything within reach and wear it until your next turn.|40
Give {left} the most over-the-top compliment ever.|20
Tell a 30-second story that includes a penguin, a trumpet and {right}.|30
Moonwalk. Or try to.|20
Name five things you'd find in a wizard's fridge.|20
Do your best 'I've just won an Oscar' speech, and thank everyone in the room.|40
Throw a sock into a bowl or shoe from three big steps away. You get three tries.|40
Make five different animal noises. The family has to guess all five.|40
Say something nice about every person playing.|40
Freeze in the silliest pose you can and don't laugh.|25
Do the best dance move from ten years ago.|20
Whistle or hum Happy Birthday while pulling the saddest face you can.|30
Teach everyone a new handshake.|40
Read the next thing you can find with writing on it as a scary film trailer.|30
Touch something red, something round and something soft, then get back to your seat.|15
Do the news headlines for the funniest thing that happened in this family in 2026.|45
Name a country for each letter in the word MIDNIGHT. You can use each country once.|60|teen
Explain how the internet works to a medieval knight.|40|teen
Teach the family one move or dance from social media.|45|teen
Say the seven times table in a posh voice up to 84.|40|teen
Show us your best goalkeeper dive onto a sofa or cushion.|20|kid
Be a dinosaur ordering dinner in a posh restaurant.|30|kid
Do three different superhero landings.|25|kid
Make up a secret password for the family and explain why it's perfect.|30|kid
Do an impression of your child asking for something in a shop.|30|adult
Use as much teenage slang as you can in 30 seconds. The kids mark you.|30|adult
Show us a dance you used to do at school discos.|30|adult
Explain your favourite video game as if you've played it for years. You haven't.|40|adult
Sing the theme tune to a TV show from your childhood.|30|adult
`);

/* text | label shown beside the name until that player's next turn (optional) */
const FORFEITS = lines(`
Speak only in a whisper until your next turn.|whispering
Speak in a posh royal voice until your next turn.|being posh
Talk like a pirate until your next turn.|pirate
Add 'said the Count' to the end of everything you say until your next turn.|said the Count
Keep one hand on your head until your next turn.|hand on head
Sit on the floor until your next turn.|on the floor
You can't say 'yes' or 'no' until your next turn.|no yes or no
Wear something of {left}'s until your next turn.|wearing it
Call everyone 'Your Majesty' until your next turn.|Your Majesty
Sing instead of speaking until your next turn.|singing
Keep your arms crossed until your next turn.|arms crossed
Refer to yourself by your full name, never 'I', until your next turn.|no saying I
Be {right}'s butler until your next turn. Fetch politely.|butler
Wear a sock on one hand until your next turn. It's your new friend.|sock puppet
Bow or curtsey whenever someone says your name, until your next turn.|bowing
Do five squats while singing Happy Birthday.
Eat a mystery mouthful chosen by {left}. Sensible food only, and check for allergies.
Let {right} style your hair. It stays that way until the next Count visit.
Do a lap of the house and shout 'Happy New Year!' from the furthest room.
Do a slow-motion run on the spot for 20 seconds.
Let everyone take a silly photo of you.
Top up everyone's drinks and bring the snacks round.
Act like a chicken for 15 seconds. Full commitment.
Tell everyone about an embarrassing moment. Your choice how embarrassing.
Do ten press-ups, or twenty wall press-ups.
Apologise to a piece of furniture, sincerely.
Let {left} make up a nickname for you. It sticks for the rest of the game.
Do your worst dance for 20 seconds, with no music.
Kiss the back of your own hand and call yourself marvellous. Loudly.
Give {rand} a 20-second shoulder massage or a really good high five.
Make up a two-line poem about losing.
Pretend to be a statue while everyone tries to make you laugh for 20 seconds.
Say the alphabet as a very sad person.
Name three things {right} is better at than you.
Do an impression of a kettle coming to the boil.
Balance a spoon on your nose for five seconds. Keep trying until you do.
Promise one small chore for tomorrow. Everyone is a witness.
Spin round five times, then walk in a straight line. Clear some space first.
`);

/* who wins: tap the winners */
const EVERYONE = lines(`
Rock, paper, scissors knockout. Play until one champion is left.
Everyone hums at the same time. The last one to run out of breath wins.
Go round in turn naming chocolate bars. Repeat or pause for 3 seconds and you're out. Last one in wins.
Go round in turn naming animals from A to Z. If you're stuck, you're out. Last one in wins.
Everyone draws a cat in 30 seconds without looking at the paper. {me} picks the best.|30
First person to bring back something that starts with the first letter of their own name wins.
Everyone stands on one leg. Last one standing wins.
Whoever has the most items in their pockets right now wins.
Everyone shows their best 'surprised by fireworks' face. {me} picks the winner.
Go round in turn naming things you'd find in a supermarket starting with B. Last one in wins.
Everyone guesses how many steps it takes {me} to cross the room. Then {me} walks it. Closest wins.
First to touch something gold wins.
Everyone closes their eyes and points to where they think the front door is. {me} judges who is closest.
Go round in turn naming Disney or Pixar films. Repeat or pause and you're out. Last one in wins.
Everyone makes a paper aeroplane. The one that flies furthest wins.|60
{me} thinks of a number from 1 to 50. Everyone else has one guess. The closest wins, but if two tie, {me} does.
Everyone does their best firework noise. {me} picks the winner.
Paper, pen, 45 seconds: write as many words as you can using letters from MIDNIGHT. Most words wins.|45
Go round in turn naming foods that are yellow. Last one in wins.
{me} hums a tune. The first to name it wins, and {me} wins too.
Everyone says a fact about themselves and whether it's true. If you fool the room, you win.
Everyone tries to touch their toes. Closest to the floor wins.
First to spot and shout out three round things in this room wins.
Everyone tells their best joke of the year. {me} picks the winner.
`);

const DUELS = lines(`
Staring contest. First to blink or laugh loses.
Thumb war, best of three.
Rock, paper, scissors, best of five.
Arm wrestle, or finger wrestle if it isn't a fair fight.
Take turns naming football teams. First to get stuck loses.
Take turns naming pizza toppings. First to get stuck loses.
Take turns counting up in sevens. First mistake loses.
Coin toss, best of three. The challenger calls.
Pen-flip duel. First to flip a pen or bottle and land it wins. Take turns.
Compliment battle. Take turns to compliment each other. First to laugh or get stuck loses.
Take turns naming singers or bands. First to get stuck loses.
Back to back, then turn round and strike a pose. The others vote for the best one.
Odd one out: both hold up 1 to 5 fingers on three. If the total is odd, the challenger wins.
Stack anything within reach as high as you can in 30 seconds. Tallest wins.
`);

/* Star squares. fx is applied by the game. */
const LUCK = [
  { t: "You find a bag of sparks behind the sofa.", fx: "gain", n: 4 },
  { t: "The Count drops his wallet. It's full of sparks.", fx: "gain", n: 5 },
  { t: "You left the fridge door open. The Count sends you the bill.", fx: "lose", n: 2 },
  { t: "A shield! The next time the Count or a rival tries to take your sparks, nothing happens.", fx: "shield" },
  { t: "A shield! The next time anyone tries to take your sparks, it bounces off.", fx: "shield" },
  { t: "You found an extra pass. Use it to skip any dare or forfeit.", fx: "pass" },
  { t: "It's your lucky night. Take another turn straight away.", fx: "again" },
  { t: "Sticky fingers! Steal 3 sparks from a player you choose.", fx: "steal", n: 3 },
  { t: "Sticky fingers! Creep up on anyone, wherever they are, and try to steal a trinket.", fx: "pinch" },
  { t: "The lights flicker. While nobody's looking, try to steal a trinket from any player.", fx: "pinch" },
  { t: "Caught with your hand in the Count's pocket! You're locked in the clock tower.", fx: "jail" },
  { t: "The Count's guards mistake you for a burglar. Off to the clock tower with you!", fx: "jail" },
  { t: "The Count forgot to lock his cash box. Collect 2 sparks, plus 1 for every square you own.", fx: "rents" },
  { t: "The season of giving isn't over. Give 2 sparks to a player you choose. The Count adds 4 to yours for good manners.", fx: "give", n: 2 },
  { t: "Swap places on the board with any player you choose.", fx: "swap" },
  { t: "Everyone cheers for you. Everyone gets 1 spark, and you get 3.", fx: "party" },
  { t: "You've been invited to midnight. Move straight to the XII square.", fx: "midnight" },
  { t: "Your lucky pants are working. Your next win is worth double.", fx: "boost" },
  { t: "Your lucky pants are working. Your next win is worth double.", fx: "boost" }
];

/* What the Count does when he pops in.
   kind: pick (tap winners), lose (tap losers), coop (all win or not), info (just carry on), or a special the game runs. */
const POPS = [
  { id: "stop", kind: "stopclock", big: 1, t: "Stop my clock", say: "You think you know time? I AM time. Stop my clock at exactly ten seconds. No peeking!" },
  { id: "simon", kind: "simon", big: 1, t: "Crack the midnight safe", say: "I've locked your sparks in my safe. You'll have to work together to open it. I do so hate teamwork." },
  { id: "bomb", kind: "bomb", big: 1, t: "The ticking parcel", say: "I've brought you a parcel. It's ticking. That's probably fine. Mwah ha ha!" },
  { id: "draw", kind: "quickdraw", big: 1, t: "Wait for the bong", say: "Fingers ready! When my bell goes BONG, tap your corner. Too early, and you're out." },
  { id: "tap", kind: "taprace", big: 1, t: "Tap to midnight", say: "Four corners, forty fingers. Tap as fast as you can. The slowest one amuses me most." },
  { id: "quick", kind: "quickfire", big: 1, t: "Quick-fire five", say: "Five questions! First to shout the answer takes a spark. {last}, do try to keep up." },
  { id: "statues", kind: "statues", big: 1, t: "Musical statues", say: "Music! Dance, you fools, dance! But when it stops, not one muscle." },
  { id: "capsule", kind: "capsule", big: 1, t: "The time capsule", say: "I collect predictions. Tell me what will happen next year, and I'll bring them back at midnight to embarrass you." },
  { id: "rule1", kind: "rule", t: "A new law", say: "I have made a new law. I'll be listening. {leader}, I'm listening to you the most." },
  { id: "rule2", kind: "rule", t: "Another new law", say: "It's far too relaxed in here. Time for another law!" },
  { id: "rule3", kind: "rule", t: "The Count's final law", say: "One last law before I steal midnight. Break it and pay me!" },
  { id: "auction", kind: "auction", t: "The Count's auction", say: "Roll up, roll up! Everything must go! Mostly because I stole it, and someone has noticed." },
  { id: "invade", kind: "invade", t: "The Count invades", say: "I've been looking at the board, and I've decided that one of those squares is mine. Guards! Charge!" },
  { id: "tax", kind: "tax", t: "Smugness tax", say: "{leader}, you look very pleased with yourself. There's a tax on that." },
  { id: "shuffle", kind: "shuffle", t: "All change", say: "This board is boring. Let me fix it. Everybody swap!" },
  { id: "bargain", kind: "bargain", t: "The Count's bargain", say: "{last}, my poor little firework. Fancy a deal? My dice are almost completely honest." },
  { id: "count12", kind: "coop", pts: 2, t: "Count to twelve", say: "Can this family count to twelve? I bet you can't.", text: "Count from 1 to 12 out loud. Anyone can say the next number, but if two people speak at once, start again. No planning and no pointing. You have 90 seconds.", secs: 90 },
  { id: "team20", kind: "coop", pts: 2, t: "Twenty things", say: "Your brains look half asleep. Let's shake them.", text: "Together, name 20 things that happened in 2026, to the world or to this family. You have 90 seconds.", secs: 90 },
  { id: "tower", kind: "coop", pts: 2, t: "The leaning tower", say: "Build me a tower. I want to watch it fall.", text: "Together, stack 12 different objects into one tower. It has to stand for 5 seconds.", secs: 90 },
  { id: "silent", kind: "coop", pts: 2, t: "Silence!", say: "SILENCE! I have a headache. Not one sound from any of you.", text: "Total silence for 45 seconds. No talking and no laughing. Pulling faces is allowed.", secs: 45 },
  { id: "photo", kind: "coop", pts: 2, t: "The family portrait", say: "I need a new painting for my castle. You'll have to do.", text: "Take a family photo with everybody pulling a face as if the Count is standing right behind them.", secs: 60 },
  { id: "battle1", kind: "teams", t: "Team battle: charades", say: "Teams! I want to see friends turn on each other.", text: "Each team has 60 seconds. One person acts out films, animals or famous people and the other guesses. Most correct wins.", secs: 60 },
  { id: "battle2", kind: "teams", t: "Team battle: sock basketball", say: "Teams! Fetch your smelliest socks. No, wait. Fetch your cleanest ones.", text: "Roll up some socks. Each team has 45 seconds to throw as many as it can into a bowl or basket from three steps away.", secs: 45 },
  { id: "battle3", kind: "teams", t: "Team battle: say what you see", say: "Teams! Let's find out who actually listens.", text: "One person describes things in the room without naming them, and the other guesses. Each team has 45 seconds. Most correct wins.", secs: 45 },
  { id: "fetch1", kind: "pick", pts: 3, n: 1, t: "Fetch!", say: "I've lost something sparkly. Fetch me a replacement. Run!", text: "First player back with something sparkly wins. No running on the stairs!" },
  { id: "fetch2", kind: "pick", pts: 3, n: 1, t: "The oldest thing", say: "I like old things. I am one.", text: "You have two minutes. Bring back the oldest thing you can find in the house. The oldest wins.", secs: 120 },
  { id: "hide", kind: "lose", pts: 2, t: "Hide!", say: "I'm coming to get you. HIDE!", text: "Everyone hide! When the clock runs out, the player who is easiest to see loses 2 sparks.", secs: 20 },
  { id: "trial", kind: "trial", t: "The Count's court", say: "Order! Order! {leader} is accused of being far too good at this game.", secs: 30 },
  { id: "kind", kind: "coop", pts: 2, t: "Something nice", say: "Ugh. My mother says I have to be nice once a year. Get it over with.", text: "Everyone tells the player on their left one thing they did this year that was brilliant." },
  { id: "likely", kind: "likely", t: "Most likely to", say: "Point fingers! It's my favourite thing to do at parties." },
  { id: "forfeitall", kind: "info", t: "Forfeits for all", say: "I'm bored. Forfeits for everybody! Yes, you too, {rand}.", text: "Everybody has to talk like {rand} until the Count comes back. {rand} has to talk like the Count." }
];

const RULES = lines(`
Nobody may say the word 'no'.
Nobody may say anyone's name.
Nobody may point.
Everyone must cheer whenever the dice is rolled. Forget and you pay.
Nobody may touch their own face.
Nobody may say a number out loud.
If anyone yawns, they pay.
Nobody may ask a question.
Everyone must drink with their other hand.
Nobody may say 'what'.
Anyone who stands up must first say 'Permission to rise, Count'.
Nobody may say 'I'.
`);
const BOMB = lines(`
Name an ice cream flavour.
Name something you'd take on holiday.
Name a cartoon character.
Name something that makes you jump.
Name a song with a colour or a number in it.
Name a word that rhymes with 'night'.
Name something you find in a bathroom.
Name an animal with four legs.
Name a capital city.
Name something you'd find at a party.
Name a breakfast food.
Name a famous person with a one-word name.
`);
const LIKELY = lines(`
Who is most likely to be asleep before midnight?
Who is most likely to become famous?
Who is most likely to survive a zombie attack?
Who is most likely to eat the last chocolate and not own up?
Who is most likely to get lost in a supermarket?
Who is most likely to befriend an alien?
Who is most likely to break a New Year's resolution by 2 January?
Who is most likely to laugh at the wrong moment?
Who is most likely to win a cooking show?
Who is most likely to say 'just five more minutes'?
`);

const COUNT = {
  hello: "Good evening, {names}. I am Count Down, and I have stolen midnight. No midnight, no New Year! You want it back? Then win enough sparks to light the fireworks before my clock runs out.",
  half: "Half-time! Even villains need snacks. Off you go. I'll be here, touching all your things.",
  last: "Tick, tock! We are nearly out of time. From now on, every spark you win counts DOUBLE. Panic beautifully.",
  end: "BONG! Time's up, little fireworks. One last question each. Bet your sparks. Bet them all, if you dare.",
  won: "NO! My beautiful stolen midnight! You lit the fireworks. {winner}, I shall remember your face. Happy New Year. Ugh.",
  lost: "Ha! Not enough sparks! Midnight stays mine. Unless... you all shout Happy New Year loudly enough to hurt my ears.",
  start: ["{me}, your turn. Try not to embarrass yourself.", "{me}! Roll my dice. Gently, they're antiques.", "Your move, {me}. I'll pretend to be interested.", "Come along, {me}. I'm three hundred years old and I haven't got all night.", "{me}, I have a good feeling about this. For me, not for you.", "Roll, {me}! My clock is ticking and so is my eyebrow."],
  leader: ["{me}, you're winning. I shall have to do something about that.", "Look at {me}, sitting on all those sparks like a smug dragon."],
  last_: ["{me}, you're in last place. I'd say cheer up, but I'm enjoying it.", "Poor {me}. Even my cat has more sparks, and he's a rug."],
  good: ["Pah! Lucky.", "Correct? Who told you?", "Hmph. My moustache is drooping.", "Fine. Take your sparks.", "I'm not impressed. I'm furious."],
  bad: ["Mwah ha ha! Delicious.", "Wrong! I do love that word.", "Oh dear, oh dear, oh dear.", "That's one more minute for me.", "Splendid. Truly dreadful."],
  chicken: ["Bawk, bawk, bawk!", "I smell a chicken.", "A pass? How very sensible. How very dull."]
};

COUNT.smug = ["{me}, I've already chosen where to hang midnight. Over my fireplace.", "So few sparks, so little time. Roll, {me}. It passes the evening.", "I'm so relaxed I may take a nap, {me}. Wake me when you've lost."];
COUNT.rattled = ["{me}, stop that. Stop winning things. It's rude.", "That's... rather more sparks than I expected, {me}. Not that I'm counting. I am always counting.", "Is it warm in here, {me}? My cape feels tight."];
COUNT.desperate = ["{me}! Please! Let's be reasonable! I'll give you my second-best cape!", "No more sparks, {me}, I beg you. I've told everyone at the castle I'd win!", "I'm not sweating, {me}. Clocks don't sweat. This is oil."];
COUNT.grudge = ["I haven't forgotten, {me}. You {deed}. I wrote it in my little black book.", "{me}. The one who {deed}. We meet again.", "You {deed}, {me}. My moustache still aches about it."];
COUNT.gossip = ["A little bat told me something, {me}. {g}", "I've been reading your diaries. {g} Fascinating.", "Before you roll, {me}, is this true? {g}"];
POPS.push(
  { id: "grudge", kind: "grudge", t: "The little black book", say: "I keep a list of everyone who has annoyed me tonight. Let me see... ah, yes. {bad}." },
  { id: "swapmission", kind: "coop", pts: 2, t: "Human clock", say: "Make me a clock. Out of yourselves.", text: "Everyone lies or stands together to make a clock face showing three o'clock. You have 60 seconds.", secs: 60 },
  { id: "story", kind: "coop", pts: 2, t: "One word each", say: "Tell me a bedtime story. I'm very old.", text: "Tell a story one word at a time, going round the table. It must include a castle, a sausage and {rand}. Keep going for 60 seconds without anyone getting stuck.", secs: 60 }
);

/* made-up cards for the practice game, so it never spoils a real one */
const PRACTICE = {
  q: lines(`
How many sleeps are there in a week?|Seven|Six|Eight|Twelve|Unless you're a cat.
What noise does the Count's bell make?|Bong|Moo|Quack|Honk|Only on special occasions.
Which of these is a number?|Four|Tuesday|Sock|Gravy
What do you wear on your feet?|Socks|A hat|Gloves|A scarf
What shape is a round clock?|A circle|A square|A triangle|A sausage
Which month comes after November?|December|May|October|Pancake`),
  dares: ["Wave at everyone in the room using only your elbows.|10", "Say your own name in your spookiest voice."],
  forfeits: ["Give the person on your left a round of applause.", "Bow to the Count and say 'Your clockness'."],
  all: ["Everyone touch your nose. The last one to do it loses, and the first one wins."],
  luck: [{ t: "You find a practice spark down the back of the sofa. Here are two.", fx: "gain", n: 2 }],
  rules: ["Nobody may say the word 'practice'."]
};
COUNT.traitor = "Before you go anywhere near my vault, I have a confession. Since half-time, one of you has been working for ME. Right here in this room! And you never even noticed. Mwah ha ha!";

/* Emoji puzzles: "level|emoji|what it is|right answer|wrong|wrong|wrong". Levels: k child, t teen, a adult */
const EMOJI = lines(`
k|🐠🔍👨‍👦|film|Finding Nemo|Shark Tale|The Little Mermaid|Moana
k|🦁👑🌅|film|The Lion King|Madagascar|The Jungle Book|Zootropolis
k|👸🐸💋|fairy tale|The Frog Prince|Sleeping Beauty|Rapunzel|Thumbelina
k|👧🔴🧺🐺|fairy tale|Little Red Riding Hood|Hansel and Gretel|Rumpelstiltskin|The Snow Queen
k|👸🍎😴|fairy tale|Snow White|Beauty and the Beast|Thumbelina|The Little Match Girl
k|👸💇‍♀️🏰|fairy tale|Rapunzel|The Snow Queen|Puss in Boots|The Frog Prince
k|🐻🥪🧳|film|Paddington|Winnie-the-Pooh|Brother Bear|Yogi Bear
k|🐉👦✈️|film|How to Train Your Dragon|Pete's Dragon|Raya and the Last Dragon|Mulan
k|🐼🥋|film|Kung Fu Panda|Turning Red|The Karate Kid|Ice Age
k|☁️🍝🍔|film|Cloudy with a Chance of Meatballs|Ratatouille|Up|Chicken Little
k|🧞‍♂️🪔🐒|film|Aladdin|Tarzan|Mulan|Hercules
k|🥚🧱🤕|nursery rhyme|Humpty Dumpty|Jack and Jill|Hickory Dickory Dock|Little Miss Muffet
k|🕷️🚿🌧️|nursery rhyme|Incy Wincy Spider|Little Miss Muffet|Rain, Rain, Go Away|Ladybird, Ladybird
k|⚫🐑🧶|nursery rhyme|Baa, Baa, Black Sheep|Mary Had a Little Lamb|Little Bo-Peep|Three Blind Mice
k|🐭🌳👹|book|The Gruffalo|Stick Man|Where the Wild Things Are|The Tiger Who Came to Tea
k|⛏️🟩🐷🧟|video game|Minecraft|Pokémon|Fortnite|Animal Crossing
k|🍄👨‍🔧👸🐢|video game|Super Mario|Sonic the Hedgehog|The Legend of Zelda|Pac-Man
k|😡😢😨🤢😄|film|Inside Out|The Emoji Movie|Encanto|Elemental
k|🧜‍♀️🦀🎶|film|The Little Mermaid|Moana|Finding Dory|Luca
k|🦊🎩🐔🚜|book|Fantastic Mr Fox|The Twits|Chicken Licken|George's Marvellous Medicine
k|🍑🐛🕷️👦|book|James and the Giant Peach|The Very Hungry Caterpillar|Matilda|Danny the Champion of the World
k|1️⃣0️⃣1️⃣🐶|film|101 Dalmatians|Lady and the Tramp|Beethoven|Bolt
k|🧽🍍🌊|TV show|SpongeBob SquarePants|Octonauts|Fireman Sam|Peppa Pig
k|🐷💦👢|TV show|Peppa Pig|Shaun the Sheep|Pinky and Perky|In the Night Garden
k|🌙🦹‍♂️👧👧👧|film|Despicable Me|Megamind|The Bad Guys|Frozen
k|🐰👮🦊|film|Zootropolis|Peter Rabbit|Watership Down|The Secret Life of Pets
k|🦸‍♂️🦸‍♀️👧👦👶|film|The Incredibles|Big Hero 6|The Croods|Spy Kids
k|🐱🐶🌧️|saying|It's raining cats and dogs|Fighting like cat and dog|Every cloud has a silver lining|Let sleeping dogs lie
k|🐷✈️|saying|Pigs might fly|Making a pig's ear of it|Time flies|Flying the nest
k|🐟🍟|food|Fish and chips|Fish pie|Prawn crackers|Scampi
t|🤖❤️🌱|film|WALL-E|Big Hero 6|The Iron Giant|Robots
t|🥷🐢🍕|film|Teenage Mutant Ninja Turtles|Kung Fu Panda|Finding Nemo|The Tortoise and the Hare
t|👨‍🔬🐜|film|Ant-Man|A Bug's Life|Antz|The Fly
t|🐆👑🌍|film|Black Panther|The Lion King|Tarzan|Aquaman
t|🧙‍♀️💚🫧👗|film|Wicked|Hocus Pocus|Maleficent|The Witches
t|🎪🎩🎤|film|The Greatest Showman|Dumbo|Wonka|Sing
t|⛵👦🐅|film|Life of Pi|Jumanji|The Jungle Book|Moana
t|👰🎶🇬🇷|film|Mamma Mia!|My Big Fat Greek Wedding|Hercules|Bridesmaids
t|🐘🛋️🚪|saying|The elephant in the room|An elephant never forgets|A bull in a china shop|Couch potato
t|🦵💥🍀|saying|Break a leg|Pull the other one|Cost an arm and a leg|Best foot forward
t|1️⃣🪨🐦🐦|saying|Killing two birds with one stone|A bird in the hand|The early bird catches the worm|Birds of a feather
t|🐝🦵🦵|saying|The bee's knees|Busy as a bee|A bee in your bonnet|Weak at the knees
t|🐜👖|saying|Ants in your pants|Caught with your trousers down|Too big for your boots|Smarty pants
t|🥶🦶🦶|saying|Getting cold feet|Skating on thin ice|Two left feet|Giving the cold shoulder
t|🐱👜🏃|saying|Let the cat out of the bag|Cat got your tongue|Curiosity killed the cat|Like herding cats
t|🥒😎|saying|Cool as a cucumber|In a pickle|Chill out|Green with envy
t|⏰✈️|saying|Time flies|Better late than never|In the nick of time|Killing time
t|☁️9️⃣|saying|On cloud nine|Head in the clouds|Every cloud has a silver lining|Dressed to the nines
t|🛋️🥔|saying|Couch potato|Hot potato|Small potatoes|The elephant in the room
t|🧊🔨|saying|Break the ice|The tip of the iceberg|Skating on thin ice|Hit the nail on the head
t|🐟🚱|saying|A fish out of water|Drink like a fish|Plenty more fish in the sea|A cold fish
t|🐺🐑🧥|saying|A wolf in sheep's clothing|The boy who cried wolf|Counting sheep|The black sheep
t|🎡🫖☎️|city|London|Edinburgh|Dublin|Manchester
t|🗼🥐🎨|city|Paris|Brussels|Rome|Madrid
t|🛶🍕🎭|city|Venice|Amsterdam|Barcelona|Athens
t|🍣🗼🚅|city|Tokyo|Beijing|Seoul|Bangkok
t|🦘🏄🎭|city|Sydney|Cape Town|Honolulu|Auckland
t|🐸🕳️|food|Toad in the hole|Bubble and squeak|Spotted dick|Welsh rarebit
t|🍌✂️🍨|food|Banana split|Banoffee pie|Fruit salad|Knickerbocker glory
t|👨‍🌾🐑🥧|food|Shepherd's pie|Ploughman's lunch|Steak pie|Lancashire hotpot
a|😈👠👗|film|The Devil Wears Prada|Cruella|Kinky Boots|Pretty Woman
a|🥊🥚🏃‍♂️🏛️|film|Rocky|Raging Bull|Million Dollar Baby|Chicken Run
a|🚌💣|film|Speed|Mission: Impossible|The Italian Job|Die Hard
a|🤵🔫🍸|film series|James Bond|Mission: Impossible|The Pink Panther|Kingsman
a|🧑‍🚀🌽📚🕳️|film|Interstellar|Gravity|Apollo 13|The Martian
a|🧑‍🚀🔴🥔|film|The Martian|Total Recall|Armageddon|Gravity
a|👨‍⚕️❓📦|TV show|Doctor Who|Casualty|House|Holby City
a|🔎🎻🎩|TV show|Sherlock|Poirot|Peaky Blinders|Downton Abbey
a|👑🇬🇧📺|TV show|The Crown|Bridgerton|Blackadder|Downton Abbey
a|9️⃣9️⃣🔴🎈|song|99 Red Balloons|Up, Up and Away|Lady in Red|Ruby Tuesday
a|5️⃣0️⃣0️⃣🚶‍♂️🏴󠁧󠁢󠁳󠁣󠁴󠁿|song|I'm Gonna Be (500 Miles)|A Thousand Miles|Walk the Line|Loch Lomond
a|💍👩👩👩💃|song|Single Ladies|White Wedding|Diamonds|Independent Women
a|🌞➡️🎸|song|Here Comes the Sun|Walking on Sunshine|Waterloo Sunset|Sunny Afternoon
a|👋🟡🧱🛣️|song|Goodbye Yellow Brick Road|Another Brick in the Wall|Yellow|Road to Nowhere
a|🕯️💨|song|Candle in the Wind|Blowin' in the Wind|Light My Fire|Dust in the Wind
a|🏃‍♀️⛰️|song|Running Up That Hill|Ain't No Mountain High Enough|Run to You|Climb Ev'ry Mountain
a|🧊🧊👶|song|Ice Ice Baby|Cold as Ice|Baby Love|Frozen
a|🐦🐦🐦🇯🇲|song|Three Little Birds|Free Bird|Blackbird|Buffalo Soldier
a|🕛🚂🍑|song|Midnight Train to Georgia|Last Train to Clarksville|Midnight in Moscow|Sweet Home Alabama
a|🍎👁️|saying|The apple of my eye|An eye for an eye|One bad apple|A sight for sore eyes
a|🐴👄|saying|Straight from the horse's mouth|Don't look a gift horse in the mouth|Hold your horses|Flogging a dead horse
a|🔴✋🚓|saying|Caught red-handed|Living on the edge|In the red|Up to your neck in it
a|🌉🌁🦀|city|San Francisco|New York|Sydney|Bristol
a|🎰🎲🌵|city|Las Vegas|Monte Carlo|Phoenix|Atlantic City
a|🤝🎶🕛🥂|song|Auld Lang Syne|Happy Birthday|With a Little Help from My Friends|In the Midnight Hour
`);

/* everyone answers in secret, then the family guesses who wrote what */
const SAID = lines(`
You're invisible for one hour. What do you do first?
What's the first thing you'd buy if you won a million pounds?
What's the worst thing you've ever eaten?
What would your pop star name be?
What do you secretly do when nobody is watching?
Which job would you be terrible at?
What would you change about our house?
What's the silliest thing you've ever been scared of?
What would you do if you were Prime Minister for a day?
What's the best excuse for not doing the washing-up?
Which animal would you be, and why?
What's your most useless talent?
What would the Count's favourite food be?
What should our family's motto be?
`);
POPS.push(
  { id: "snow", kind: "snow", big: 1, t: "Snowball fight!", say: "Ha! You can't hit me. I've been dodging snowballs since 1726. Oh no. Put that down. PUT THAT DOWN!" },
  { id: "creep", kind: "creep", big: 1, t: "Creep past the Count", say: "I'm just going to rest my eyes for a moment. Nobody creep past me and steal my sparks." },
  { id: "rockets", kind: "rockets", big: 1, t: "Catch the rockets", say: "My fireworks have escaped! Catch them. But don't touch the bombs. They're not mine. All right, they're mine." },
  { id: "tug", kind: "tug", big: 1, t: "Tug of war", say: "Two teams! One rope! Pull until somebody falls over. I do hope somebody falls over." },
  { id: "emoji1", kind: "emoji", big: 1, t: "The Count's text messages", say: "I've learned to use a telephone. I send only tiny pictures. Work out what I mean." },
  { id: "emoji2", kind: "emoji", big: 1, t: "More tiny pictures", say: "I've been texting again. My thumbs are exhausted. What am I saying?" },
  { id: "drawit", kind: "draw", big: 1, t: "Draw and guess", say: "I need new paintings for my castle. The last artist drew me without a moustache. We don't speak of him." },
  { id: "said", kind: "said", big: 1, t: "Who said that?", say: "Tell me a secret, each of you. I shan't tell a soul. I'll just read them all out loud." }
);
