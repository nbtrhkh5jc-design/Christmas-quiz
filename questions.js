// Christmas quiz questions.
// Each question: q (text), a (4 answers), c (index of the correct answer),
// d (difficulty: 1 easy, 2 medium, 3 hard). Optional: emoji (big emoji clue),
// flag (key into FLAGS in app.js, shown as a picture), fact (shown on reveal).
// Answers are shuffled at game time, so the correct one can sit anywhere here.

window.ROUNDS = [
  {
    id: "films",
    title: "Christmas films",
    blurb: "Lights, camera, tinsel!",
    questions: [
      { q: "In Home Alone, where are the McCallister family flying when they leave Kevin behind?", a: ["Paris", "London", "Rome", "New York"], c: 0, d: 1 },
      { q: "In Elf, which of these is NOT one of Buddy's four main food groups?", a: ["Chocolate", "Candy canes", "Candy corns", "Syrup"], c: 0, d: 2, fact: "Buddy's four food groups are candy, candy canes, candy corns and syrup." },
      { q: "In It's a Wonderful Life, what is the name of the angel who helps George Bailey?", a: ["Clarence", "Gabriel", "Harry", "Joseph"], c: 0, d: 2, fact: "Clarence Odbody, Angel Second Class, finally earns his wings." },
      { q: "In Die Hard, what is the name of the skyscraper where the Christmas party takes place?", a: ["Nakatomi Plaza", "Wayne Tower", "Gruber Centre", "Ellison Building"], c: 0, d: 3 },
      { q: "In The Muppet Christmas Carol, which Muppet plays Bob Cratchit?", a: ["Kermit the Frog", "Fozzie Bear", "Gonzo", "Rizzo the Rat"], c: 0, d: 1, fact: "Gonzo plays Charles Dickens, the narrator." },
      { q: "In The Polar Express, what does the boy choose as the first gift of Christmas?", a: ["A bell from Santa's sleigh", "A golden ticket", "A snow globe", "A toy train"], c: 0, d: 2 },
      { q: "In How the Grinch Stole Christmas, what is the name of the Grinch's dog?", a: ["Max", "Rex", "Buddy", "Spot"], c: 0, d: 1 },
      { q: "In The Nightmare Before Christmas, what is Jack Skellington's title in Halloween Town?", a: ["The Pumpkin King", "The Skeleton Duke", "The Ghost Prince", "The Bat Baron"], c: 0, d: 2 },
      { q: "In Home Alone, what do the two burglars call themselves?", a: ["The Wet Bandits", "The Midnight Bandits", "The Sneaky Bandits", "The Night Bandits"], c: 0, d: 2, fact: "Marv names them after his habit of leaving the taps running." },
      { q: "Which actor plays Buddy in Elf?", a: ["Will Ferrell", "Jim Carrey", "Adam Sandler", "Steve Carell"], c: 0, d: 1 },
      { q: "Which actor turns into Santa in The Santa Clause (1994)?", a: ["Tim Allen", "Steve Martin", "Robin Williams", "Chevy Chase"], c: 0, d: 2 },
      { q: "Miracle on 34th Street begins with Kris Kringle at which famous New York store's parade?", a: ["Macy's", "Bloomingdale's", "Saks", "Gimbels"], c: 0, d: 2 },
      { q: "What is the family's surname in National Lampoon's Christmas Vacation?", a: ["Griswold", "McCallister", "Bailey", "Cratchit"], c: 0, d: 2 },
      { q: "Arthur Christmas was made by the studio behind Wallace and Gromit. What is it called?", a: ["Aardman", "Pixar", "DreamWorks", "Laika"], c: 0, d: 3 },
      { q: "In the animated film The Snowman (1982), where do the boy and the snowman fly to?", a: ["A party at the North Pole", "The Moon", "Santa's toy factory in Lapland", "London"], c: 0, d: 2, fact: "They fly to a snowmen's party and meet Father Christmas." },
      { q: "In Gremlins, which of these is NOT one of the rules for looking after a mogwai?", a: ["Never let it get cold", "Never get it wet", "Keep it away from bright light", "Never feed it after midnight"], c: 0, d: 3 }
    ]
  },
  {
    id: "songs",
    title: "Songs and lyrics",
    blurb: "Warm up those vocal cords.",
    questions: [
      { q: "Which Christmas song was the first ever played in space, by astronauts in 1965?", a: ["Jingle Bells", "Silent Night", "White Christmas", "Deck the Halls"], c: 0, d: 2, fact: "The Gemini 6 crew played it on a smuggled harmonica and bells." },
      { q: "In The Twelve Days of Christmas, what did my true love give to me on the fifth day?", a: ["Five gold rings", "Five calling birds", "Five geese a-laying", "Five swans a-swimming"], c: 0, d: 1 },
      { q: "Add up every gift in all twelve verses of The Twelve Days of Christmas. How many are there?", a: ["364", "78", "144", "365"], c: 0, d: 3, fact: "That's one gift for nearly every day of the year." },
      { q: "Which band released Last Christmas in 1984?", a: ["Wham!", "Duran Duran", "Spandau Ballet", "Culture Club"], c: 0, d: 1 },
      { q: "Finish the lyric: \"Then one foggy Christmas Eve, Santa came to...\"", a: ["say", "stay", "play", "pray"], c: 0, d: 1 },
      { q: "In Frosty the Snowman, what brings Frosty to life?", a: ["An old silk hat", "A magic scarf", "A corncob pipe", "A wish on a star"], c: 0, d: 1 },
      { q: "Silent Night was first performed in 1818 in which country?", a: ["Austria", "Germany", "Switzerland", "England"], c: 0, d: 3, fact: "It was first sung at a church in Oberndorf, near Salzburg." },
      { q: "Finish the lyric: \"Deck the halls with boughs of...\"", a: ["holly", "ivy", "mistletoe", "berries"], c: 0, d: 1 },
      { q: "Which charity supergroup first released Do They Know It's Christmas? in 1984?", a: ["Band Aid", "Live Aid", "USA for Africa", "Comic Relief"], c: 0, d: 1 },
      { q: "Who recorded Rockin' Around the Christmas Tree when she was just 13?", a: ["Brenda Lee", "Doris Day", "Dolly Parton", "Connie Francis"], c: 0, d: 3 },
      { q: "Who wrote and sang Feliz Navidad?", a: ["José Feliciano", "Julio Iglesias", "Ricky Martin", "Enrique Iglesias"], c: 0, d: 2 },
      { q: "Which band had a 1973 hit with Merry Xmas Everybody?", a: ["Slade", "Wizzard", "T. Rex", "Sweet"], c: 0, d: 2 },
      { q: "Who first sang Santa Baby, back in 1953?", a: ["Eartha Kitt", "Marilyn Monroe", "Ella Fitzgerald", "Peggy Lee"], c: 0, d: 3 },
      { q: "Which former Beatle released Wonderful Christmastime in 1979?", a: ["Paul McCartney", "John Lennon", "George Harrison", "Ringo Starr"], c: 0, d: 2 },
      { q: "Finish the lyric: \"Dashing through the snow, in a one-horse open...\"", a: ["sleigh", "sledge", "cart", "carriage"], c: 0, d: 1 },
      { q: "Good King Wenceslas looked out on the Feast of Stephen. On what date is that feast?", a: ["26 December", "6 January", "24 December", "1 January"], c: 0, d: 3, fact: "St Stephen's Day is Boxing Day." }
    ]
  },
  {
    id: "emoji",
    title: "Emoji round",
    blurb: "Name the film or song from the emoji.",
    questions: [
      { emoji: "🏠👦😱", q: "Which Christmas film is this?", a: ["Home Alone", "The Santa Clause", "Jingle All the Way", "Arthur Christmas"], c: 0, d: 1 },
      { emoji: "⛄🎩✨", q: "Which Christmas song is this?", a: ["Frosty the Snowman", "Walking in the Air", "Let It Snow!", "Winter Wonderland"], c: 0, d: 1 },
      { emoji: "🦌🔴👃", q: "Which Christmas song is this?", a: ["Rudolph the Red-Nosed Reindeer", "Grandma Got Run Over by a Reindeer", "Run Rudolph Run", "Here Comes Santa Claus"], c: 0, d: 1 },
      { emoji: "🚂❄️🎅", q: "Which Christmas film is this?", a: ["The Polar Express", "Klaus", "The Snowman", "Fred Claus"], c: 0, d: 1 },
      { emoji: "🧝🍝🗽", q: "Which Christmas film is this?", a: ["Elf", "The Holiday", "Miracle on 34th Street", "Home Alone 2"], c: 0, d: 2, fact: "Buddy the elf eats spaghetti with maple syrup in New York." },
      { emoji: "🔔🔔🛷", q: "Which Christmas song is this?", a: ["Jingle Bells", "Sleigh Ride", "Silver Bells", "Carol of the Bells"], c: 0, d: 2 },
      { emoji: "👻👻👻💰", q: "Which Christmas story is this?", a: ["A Christmas Carol", "The Nutcracker", "The Gift of the Magi", "Little Women"], c: 0, d: 2, fact: "Three ghosts visit the miser Ebenezer Scrooge." },
      { emoji: "🌰🔥", q: "Which Christmas song starts with these?", a: ["The Christmas Song", "Baby, It's Cold Outside", "Have Yourself a Merry Little Christmas", "It's the Most Wonderful Time of the Year"], c: 0, d: 3, fact: "\"Chestnuts roasting on an open fire...\"" },
      { emoji: "🎃💀🎄", q: "Which Christmas film is this?", a: ["The Nightmare Before Christmas", "Corpse Bride", "Coraline", "Frankenweenie"], c: 0, d: 1 },
      { emoji: "🥜🔨💂🐭", q: "Which Christmas ballet is this?", a: ["The Nutcracker", "Swan Lake", "Sleeping Beauty", "Coppélia"], c: 0, d: 2 },
      { emoji: "🐦🍐🌳", q: "Which Christmas song is this?", a: ["The Twelve Days of Christmas", "Deck the Halls", "The Holly and the Ivy", "O Christmas Tree"], c: 0, d: 1 },
      { emoji: "⬜🎄", q: "Which Christmas song is this?", a: ["White Christmas", "Blue Christmas", "O Christmas Tree", "Let It Snow!"], c: 0, d: 1 },
      { emoji: "🔔🪨", q: "Which Christmas song is this?", a: ["Jingle Bell Rock", "Rockin' Around the Christmas Tree", "Carol of the Bells", "Run Rudolph Run"], c: 0, d: 2 },
      { emoji: "👩💋🎅", q: "Which Christmas song is this?", a: ["I Saw Mommy Kissing Santa Claus", "Santa Baby", "All I Want for Christmas Is You", "Last Christmas"], c: 0, d: 2 },
      { emoji: "🌿🍷", q: "Which Christmas song is this?", a: ["Mistletoe and Wine", "The Holly and the Ivy", "Fairytale of New York", "Step into Christmas"], c: 0, d: 2 },
      { emoji: "🐸👻👻👻", q: "Which Christmas film is this?", a: ["The Muppet Christmas Carol", "Scrooged", "Ghosts of Girlfriends Past", "The Princess and the Frog"], c: 0, d: 2 }
    ]
  },
  {
    id: "world",
    title: "Christmas around the world",
    blurb: "A festive trip around the globe.",
    questions: [
      { q: "In Japan, a Christmas meal from which restaurant chain has become a hugely popular tradition?", a: ["KFC", "McDonald's", "Pizza Hut", "Burger King"], c: 0, d: 2, fact: "It took off after a 1970s advert campaign. Many families order weeks ahead." },
      { q: "In Iceland, how many mischievous Yule Lads visit children in the run-up to Christmas?", a: ["13", "3", "7", "12"], c: 0, d: 3 },
      { q: "Iceland's Christmas Eve tradition of Jólabókaflóð involves giving and reading what?", a: ["Books", "Poems", "Letters", "Comics"], c: 0, d: 2 },
      { q: "In Italy, who traditionally brings children gifts on the night before Epiphany, 6 January?", a: ["La Befana, a kindly witch", "A talking reindeer", "The Snow Queen", "Krampus"], c: 0, d: 2 },
      { q: "In the Philippines, what is a parol?", a: ["A star-shaped lantern", "A Christmas cake", "A carol sung in church", "A gift for the priest"], c: 0, d: 3 },
      { q: "In Norway, what do many families hide on Christmas Eve, so witches can't ride them?", a: ["Brooms", "Shoes", "Hats", "Sledges"], c: 0, d: 2 },
      { q: "Las Posadas, celebrated in Mexico, takes place over how many nights before Christmas?", a: ["Nine", "Three", "Seven", "Twelve"], c: 0, d: 3, fact: "From 16 to 24 December, re-enacting Mary and Joseph's search for shelter." },
      { q: "In the Netherlands, Sinterklaas arrives by steamboat from which country?", a: ["Spain", "Turkey", "Finland", "Portugal"], c: 0, d: 2 },
      { q: "In Greek folklore, what are the kallikantzaroi that cause mischief over the twelve days of Christmas?", a: ["Goblins", "Dancing bears", "Ghost ships", "Talking goats"], c: 0, d: 3 },
      { q: "In a well-known Australian Christmas song, what pulls Santa's sleigh instead of reindeer?", a: ["Kangaroos", "Koalas", "Emus", "Camels"], c: 0, d: 2, fact: "The song calls them six white boomers." },
      { q: "The Swedish town of Gävle builds a giant Christmas figure out of straw every year. What animal is it?", a: ["A goat", "A reindeer", "A horse", "A pig"], c: 0, d: 2 },
      { q: "In Catalonia, children feed the Tió de Nadal each night, then tap it with sticks to get sweets. What is it?", a: ["A log with a painted face", "A straw donkey", "A clay pig", "A paper dragon"], c: 0, d: 3 },
      { q: "In Caracas, Venezuela, some people travel to early Christmas morning mass in an unusual way. How?", a: ["On roller skates", "On horseback", "By boat", "On stilts"], c: 0, d: 3 },
      { q: "Many Finnish families visit which hot place on Christmas Eve?", a: ["The sauna", "A hot spring", "The bakery", "A volcano"], c: 0, d: 2 },
      { q: "In Denmark, whoever finds the whole hidden what in the Christmas rice pudding wins a prize?", a: ["Almond", "Coin", "Cherry", "Button"], c: 0, d: 2 },
      { q: "Spain's enormous Christmas lottery, drawn on 22 December, has what nickname?", a: ["El Gordo (The Fat One)", "El Rey (The King)", "La Bomba (The Bomb)", "El Toro (The Bull)"], c: 0, d: 3 }
    ]
  },
  {
    id: "flags",
    title: "Picture round: flags",
    blurb: "Name the country from its flag. The tradition is a hint.",
    questions: [
      { flag: "sweden", q: "St Lucia's Day on 13 December, with candle crowns and saffron buns, is a big celebration here. Which country?", a: ["Sweden", "Norway", "Denmark", "Finland"], c: 0, d: 2 },
      { flag: "japan", q: "Here, Christmas Eve is a romantic date night, a bit like Valentine's Day. Which country?", a: ["Japan", "South Korea", "Bangladesh", "Palau"], c: 0, d: 1 },
      { flag: "germany", q: "Home of Nuremberg's famous Christkindlesmarkt Christmas market. Which country?", a: ["Germany", "Belgium", "Austria", "Netherlands"], c: 0, d: 1 },
      { flag: "italy", q: "St Francis of Assisi created a living nativity scene here in 1223. Which country?", a: ["Italy", "Ireland", "Mexico", "Hungary"], c: 0, d: 2 },
      { flag: "iceland", q: "Legend says the Christmas Cat roams here, looking for anyone without new clothes. Which country?", a: ["Iceland", "Norway", "Finland", "Faroe Islands"], c: 0, d: 3 },
      { flag: "ukraine", q: "Spider web decorations on the Christmas tree are a tradition here. Which country?", a: ["Ukraine", "Sweden", "Colombia", "Kazakhstan"], c: 0, d: 2 },
      { flag: "poland", q: "At the Wigilia Christmas Eve supper here, an empty place is set for an unexpected guest. Which country?", a: ["Poland", "Indonesia", "Monaco", "Austria"], c: 0, d: 3, fact: "Indonesia's and Monaco's flags are red over white, the other way up." },
      { flag: "ireland", q: "Here, a candle is traditionally placed in the window on Christmas Eve to welcome travellers. Which country?", a: ["Ireland", "Ivory Coast", "Italy", "India"], c: 0, d: 3, fact: "Ivory Coast's flag is the same colours in reverse: orange, white, green." },
      { flag: "france", q: "In Provence, in this country, 13 desserts are served after the Christmas Eve feast. Which country?", a: ["France", "Netherlands", "Russia", "Luxembourg"], c: 0, d: 1 },
      { flag: "netherlands", q: "Children here leave a shoe by the fireplace for Sinterklaas on the evening of 5 December. Which country?", a: ["Netherlands", "Luxembourg", "France", "Croatia"], c: 0, d: 2 },
      { flag: "austria", q: "In early December, people dressed as the horned Krampus parade through towns here. Which country?", a: ["Austria", "Latvia", "Peru", "Canada"], c: 0, d: 2 },
      { flag: "finland", q: "Here, Christmas Peace has been declared from the city of Turku on Christmas Eve since the Middle Ages. Which country?", a: ["Finland", "Iceland", "Greece", "Scotland"], c: 0, d: 2 },
      { flag: "philippines", q: "Simbang Gabi, nine dawn masses leading up to Christmas, is a much-loved tradition here. Which country?", a: ["Philippines", "Czech Republic", "Cuba", "Puerto Rico"], c: 0, d: 3 }
    ]
  },
  {
    id: "food",
    title: "Food and drink",
    blurb: "Loosen your belts.",
    questions: [
      { q: "What is traditionally poured over a Christmas pudding and set alight?", a: ["Brandy", "Sherry", "Rum", "Whisky"], c: 0, d: 1 },
      { q: "Stollen, a fruit bread dusted with icing sugar, comes from which country?", a: ["Germany", "France", "Sweden", "Poland"], c: 0, d: 1 },
      { q: "Panettone, the tall fruity Christmas bread, comes from which Italian city?", a: ["Milan", "Rome", "Naples", "Venice"], c: 0, d: 3 },
      { q: "What did mince pies originally contain?", a: ["Minced meat", "Minced apples", "Minced nuts", "Minced carrots"], c: 0, d: 2, fact: "Today's mincemeat is mostly dried fruit and spices, though some recipes still use suet." },
      { q: "The French Bûche de Noël is a cake shaped like what?", a: ["A log", "A star", "A bell", "A snowman"], c: 0, d: 1 },
      { q: "Brussels sprouts are named after a city in which country?", a: ["Belgium", "Netherlands", "France", "Luxembourg"], c: 0, d: 1 },
      { q: "Tourtière, a spiced meat pie often eaten on Christmas Eve, is a tradition from which Canadian province?", a: ["Quebec", "Ontario", "Nova Scotia", "Alberta"], c: 0, d: 3 },
      { q: "In the UK, which vegetable do children traditionally leave out for the reindeer?", a: ["A carrot", "A parsnip", "A potato", "A sprout"], c: 0, d: 1 },
      { q: "Before turkey took over, which bird was the classic English Christmas roast?", a: ["Goose", "Chicken", "Duck", "Pheasant"], c: 0, d: 2 },
      { q: "Gingerbread houses became popular in Germany after which fairy tale was published?", a: ["Hansel and Gretel", "Snow White", "Little Red Riding Hood", "Rapunzel"], c: 0, d: 1 },
      { q: "Glühwein, sold at German Christmas markets, is a kind of what?", a: ["Mulled wine", "Hot chocolate", "Spiced beer", "Apple juice"], c: 0, d: 1 },
      { q: "What lucky item is traditionally hidden in a Christmas pudding?", a: ["A silver coin", "A gold ring", "A dried bean", "A tiny bell"], c: 0, d: 1 },
      { q: "What are pigs in blankets?", a: ["Sausages wrapped in bacon", "Sausage rolls", "Pork pies", "Ham sandwiches"], c: 0, d: 1 },
      { q: "Pandoro, a tall star-shaped golden Christmas cake, comes from which Italian city?", a: ["Verona", "Milan", "Florence", "Turin"], c: 0, d: 3 },
      { q: "Turrón, a favourite Christmas sweet in Spain, is a kind of what?", a: ["Nougat", "Fudge", "Toffee", "Marzipan"], c: 0, d: 2 },
      { q: "Stir-up Sunday, when families traditionally make their Christmas pudding, falls just before which season?", a: ["Advent", "Lent", "Epiphany", "Easter"], c: 0, d: 3 }
    ]
  },
  {
    id: "trivia",
    title: "Festive trivia",
    blurb: "The grand finale.",
    questions: [
      { q: "Which of these is NOT one of Santa's reindeer?", a: ["Twinkle", "Comet", "Cupid", "Vixen"], c: 0, d: 1 },
      { q: "The poinsettia, a popular Christmas plant, is native to which country?", a: ["Mexico", "Brazil", "Spain", "India"], c: 0, d: 2 },
      { q: "London's Trafalgar Square Christmas tree has been a gift from which country every year since 1947?", a: ["Norway", "Sweden", "Canada", "Denmark"], c: 0, d: 2 },
      { q: "Many Orthodox churches still follow the old Julian calendar. On what date do they celebrate Christmas?", a: ["7 January", "6 January", "1 January", "13 December"], c: 0, d: 3 },
      { q: "In A Christmas Carol, what is Scrooge's first name?", a: ["Ebenezer", "Jacob", "Bartholomew", "Tobias"], c: 0, d: 1 },
      { q: "Which city in Finnish Lapland calls itself the official hometown of Santa Claus?", a: ["Rovaniemi", "Helsinki", "Tampere", "Oulu"], c: 0, d: 2 },
      { q: "In the word 'Xmas', where does the X come from?", a: ["The Greek letter chi, the first letter of Christ in Greek", "A kiss, as at the end of a letter", "The Roman number ten", "A cross-shaped Christmas tree"], c: 0, d: 3 },
      { q: "Rudolph the Red-Nosed Reindeer was created in 1939 for a booklet given away by what kind of business?", a: ["A department store", "A soft drinks company", "A newspaper", "A toy factory"], c: 0, d: 3, fact: "Robert L. May wrote it for the Montgomery Ward stores in the US." },
      { q: "Christmas crackers were invented in the 1840s by a sweet maker in which city?", a: ["London", "Paris", "Vienna", "New York"], c: 0, d: 3, fact: "Tom Smith got the idea from French sugared almonds wrapped in twists of paper." },
      { q: "The first commercial Christmas card was made in 1843 in which country?", a: ["United Kingdom", "United States", "Germany", "France"], c: 0, d: 2 },
      { q: "How many points or sides does a snowflake crystal usually have?", a: ["Six", "Four", "Five", "Eight"], c: 0, d: 1 },
      { q: "What colour are mistletoe berries?", a: ["White", "Red", "Green", "Purple"], c: 0, d: 2 },
      { q: "Which monarch gave the first royal Christmas broadcast, by radio in 1932?", a: ["King George V", "Queen Victoria", "King George VI", "Queen Elizabeth II"], c: 0, d: 3 },
      { q: "Christmas Island, named on Christmas Day 1643, belongs to which country?", a: ["Australia", "New Zealand", "Fiji", "United Kingdom"], c: 0, d: 3 },
      { q: "Who composed the music for The Nutcracker ballet?", a: ["Tchaikovsky", "Mozart", "Beethoven", "Vivaldi"], c: 0, d: 2 },
      { q: "'Joyeux Noël' means Merry Christmas in which language?", a: ["French", "Spanish", "Italian", "Portuguese"], c: 0, d: 1 }
    ]
  }
];
