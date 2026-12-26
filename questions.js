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
      { q: "In Gremlins, which of these is NOT one of the rules for looking after a mogwai?", a: ["Never let it get cold", "Never get it wet", "Keep it away from bright light", "Never feed it after midnight"], c: 0, d: 3 },
      { q: "In The Holiday, what do Cameron Diaz's and Kate Winslet's characters swap for Christmas?", a: ["Houses", "Cars", "Jobs", "Dogs"], c: 0, d: 1 },
      { q: "What is the name of George Bailey's home town in It's a Wonderful Life?", a: ["Bedford Falls", "Whoville", "Pottersville Springs", "Hawkins"], c: 0, d: 3, fact: "In the nightmare version without George, it becomes Pottersville." },
      { q: "In Jingle All the Way, which toy is Arnold Schwarzenegger's character desperate to buy?", a: ["Turbo Man", "Buzz Lightyear", "Robo Ranger", "Captain Comet"], c: 0, d: 2 }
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
      { q: "Good King Wenceslas looked out on the Feast of Stephen. On what date is that feast?", a: ["26 December", "6 January", "24 December", "1 January"], c: 0, d: 3, fact: "St Stephen's Day is Boxing Day." },
      { q: "Who had a 1973 Christmas hit with Step into Christmas?", a: ["Elton John", "David Bowie", "Rod Stewart", "Cliff Richard"], c: 0, d: 2 },
      { q: "I Wish It Could Be Christmas Everyday was a 1973 hit for which band?", a: ["Wizzard", "Slade", "Mud", "Showaddywaddy"], c: 0, d: 2 },
      { q: "Finish the song title: Have Yourself a Merry Little...", a: ["Christmas", "Holiday", "Snow Day", "Winter"], c: 0, d: 1 }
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
      { q: "Spain's enormous Christmas lottery, drawn on 22 December, has what nickname?", a: ["El Gordo (The Fat One)", "El Rey (The King)", "La Bomba (The Bomb)", "El Toro (The Bull)"], c: 0, d: 3 },
      { q: "In Germany, children leave out their shoes on the night of 5 December, hoping which saint will fill them?", a: ["St Nicholas", "St Stephen", "St Lucia", "St Martin"], c: 0, d: 2 },
      { q: "In the Czech Republic, which fish is traditionally kept alive in the bathtub before Christmas dinner?", a: ["Carp", "Salmon", "Cod", "Trout"], c: 0, d: 2 },
      { q: "In Mexico, the poinsettia is called flor de Nochebuena. What does Nochebuena mean?", a: ["Christmas Eve", "Good morning", "New Year", "Red star"], c: 0, d: 3 }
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
      { q: "Stir-up Sunday, when families traditionally make their Christmas pudding, falls just before which season?", a: ["Advent", "Lent", "Epiphany", "Easter"], c: 0, d: 3 },
      { q: "Marzipan is mainly made from which nut?", a: ["Almonds", "Hazelnuts", "Walnuts", "Peanuts"], c: 0, d: 1 },
      { q: "Lebkuchen, sold at German Christmas markets, is a kind of what?", a: ["Gingerbread", "Sausage", "Mulled wine", "Cheese"], c: 0, d: 2 },
      { q: "Plum pudding and figgy pudding are old names for what?", a: ["Christmas pudding", "Trifle", "Bread and butter pudding", "Mince pies"], c: 0, d: 2, fact: "Despite the name, plum pudding usually has no plums. 'Plum' once meant raisins." }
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
      { q: "'Joyeux Noël' means Merry Christmas in which language?", a: ["French", "Spanish", "Italian", "Portuguese"], c: 0, d: 1 },
      { q: "The famous Christmas Eve Festival of Nine Lessons and Carols comes from King's College in which city?", a: ["Cambridge", "Oxford", "London", "Edinburgh"], c: 0, d: 2 },
      { q: "The word Noël comes from a Latin word meaning what?", a: ["Birth", "Snow", "Gift", "Star"], c: 0, d: 3 },
      { q: "Which flowering plant is often called the Christmas rose?", a: ["Hellebore", "Poinsettia", "Amaryllis", "Camellia"], c: 0, d: 3 }
    ]
  },
  {
    id: "truefalse",
    title: "True or false",
    blurb: "Two buttons. How hard can it be?",
    questions: [
      { type: "tf", q: "Rudolph was one of the reindeer in the 1823 poem A Visit from St. Nicholas.", a: ["True", "False"], c: 1, d: 2, fact: "Rudolph joined the team in 1939." },
      { type: "tf", q: "In that 1823 poem, Donner and Blitzen were originally called Dunder and Blixem.", a: ["True", "False"], c: 0, d: 3 },
      { type: "tf", q: "Christmas Day is a public holiday in mainland China.", a: ["True", "False"], c: 1, d: 2 },
      { type: "tf", q: "White Christmas was written by Irving Berlin.", a: ["True", "False"], c: 0, d: 2 },
      { type: "tf", q: "Holly berries are poisonous to people.", a: ["True", "False"], c: 0, d: 1 },
      { type: "tf", q: "In Australia, Christmas falls in winter.", a: ["True", "False"], c: 1, d: 1, fact: "It's summer there, so beach barbecues are popular." },
      { type: "tf", q: "In How the Grinch Stole Christmas, the Grinch's heart grows ten sizes.", a: ["True", "False"], c: 1, d: 1, fact: "It grew three sizes that day." },
      { type: "tf", q: "Home Alone was filmed mostly in London.", a: ["True", "False"], c: 1, d: 1, fact: "It was filmed around Chicago." },
      { type: "tf", q: "The first tinsel was made from real silver.", a: ["True", "False"], c: 0, d: 2 },
      { type: "tf", q: "Reindeer and caribou are the same species.", a: ["True", "False"], c: 0, d: 2 },
      { type: "tf", q: "Female reindeer keep their antlers through the winter, but most adult males lose theirs.", a: ["True", "False"], c: 0, d: 3, fact: "So Santa's antlered reindeer may well be girls!" },
      { type: "tf", q: "In the song, Frosty the Snowman has a carrot nose.", a: ["True", "False"], c: 1, d: 2, fact: "He has a button nose and two eyes made out of coal." },
      { type: "tf", q: "Christmas was once banned in England.", a: ["True", "False"], c: 0, d: 2, fact: "Parliament banned it in 1647. It came back in 1660." },
      { type: "tf", q: "The Nutcracker ballet was first performed in Paris.", a: ["True", "False"], c: 1, d: 2, fact: "It premiered in St Petersburg in 1892." },
      { type: "tf", q: "Some of the first artificial Christmas trees were made from dyed goose feathers.", a: ["True", "False"], c: 0, d: 3 },
      { type: "tf", q: "Bing Crosby first sang White Christmas in the 1954 film White Christmas.", a: ["True", "False"], c: 1, d: 3, fact: "He first sang it in Holiday Inn (1942)." }
    ]
  },
  {
    id: "numbers",
    title: "Closest wins",
    blurb: "Type a number. Nearest guess scores the most.",
    questions: [
      { type: "num", q: "In what year was Home Alone released?", n: 1990, d: 1 },
      { type: "num", q: "In what year was It's a Wonderful Life released?", n: 1946, d: 3 },
      { type: "num", q: "How many reindeer pull Santa's sleigh, counting Rudolph?", n: 9, d: 1 },
      { type: "num", q: "In what year did Mariah Carey release All I Want for Christmas Is You?", n: 1994, d: 2 },
      { type: "num", q: "In what year was Jingle Bells first published?", n: 1857, d: 3 },
      { type: "num", q: "In what year was Elf released?", n: 2003, d: 2 },
      { type: "num", q: "In what year was The Nutcracker ballet first performed?", n: 1892, d: 3 },
      { type: "num", q: "In what year did the Coca-Cola 'Holidays Are Coming' lorry advert first air?", n: 1995, d: 3 },
      { type: "num", q: "Wham!'s Last Christmas came out in 1984. In what year did it finally reach number one in the UK?", n: 2021, d: 3 },
      { type: "num", q: "How many ghosts visit Scrooge in A Christmas Carol, counting Marley?", n: 4, d: 2 },
      { type: "num", q: "In what year was The Polar Express film released?", n: 2004, d: 2 },
      { type: "num", q: "In The Twelve Days of Christmas, how many drummers are drumming?", n: 12, d: 1 }
    ]
  },
  {
    id: "music",
    title: "Name that carol",
    blurb: "Listen to Frostbite's tune and name the carol.",
    questions: [
      { type: "music", tune: "jingle", q: "Name that carol!", a: ["Jingle Bells", "Deck the Halls", "Good King Wenceslas", "We Wish You a Merry Christmas"], c: 0, d: 1 },
      { type: "music", tune: "silent", q: "Name that carol!", a: ["Silent Night", "The First Noel", "O Come, All Ye Faithful", "Joy to the World"], c: 0, d: 1 },
      { type: "music", tune: "wish", q: "Name that carol!", a: ["We Wish You a Merry Christmas", "Jingle Bells", "Deck the Halls", "Hark! The Herald Angels Sing"], c: 0, d: 1 },
      { type: "music", tune: "deck", q: "Name that carol!", a: ["Deck the Halls", "God Rest Ye Merry, Gentlemen", "We Wish You a Merry Christmas", "O Christmas Tree"], c: 0, d: 1 },
      { type: "music", tune: "joy", q: "Name that carol!", a: ["Joy to the World", "Hark! The Herald Angels Sing", "O Come, All Ye Faithful", "Silent Night"], c: 0, d: 2 },
      { type: "music", tune: "tree", q: "Name that carol!", a: ["O Christmas Tree", "We Three Kings", "The First Noel", "Good King Wenceslas"], c: 0, d: 2 },
      { type: "music", tune: "wenceslas", q: "Name that carol!", a: ["Good King Wenceslas", "God Rest Ye Merry, Gentlemen", "Hark! The Herald Angels Sing", "We Three Kings"], c: 0, d: 2 },
      { type: "music", tune: "hark", q: "Name that carol!", a: ["Hark! The Herald Angels Sing", "O Come, All Ye Faithful", "Joy to the World", "The First Noel"], c: 0, d: 2 },
      { type: "music", tune: "faithful", q: "Name that carol!", a: ["O Come, All Ye Faithful", "Hark! The Herald Angels Sing", "Silent Night", "O Christmas Tree"], c: 0, d: 3 },
      { type: "music", tune: "noel", q: "Name that carol!", a: ["The First Noel", "Silent Night", "We Three Kings", "God Rest Ye Merry, Gentlemen"], c: 0, d: 3 },
      { type: "music", tune: "godrest", q: "Name that carol!", a: ["God Rest Ye Merry, Gentlemen", "We Three Kings", "Good King Wenceslas", "Deck the Halls"], c: 0, d: 3 },
      { type: "music", tune: "kings", q: "Name that carol!", a: ["We Three Kings", "God Rest Ye Merry, Gentlemen", "The First Noel", "O Christmas Tree"], c: 0, d: 3 }
    ]
  },
  {
    id: "buzzer",
    title: "Buzzer round",
    blurb: "First to buzz answers out loud. Get it wrong and the others can steal it!",
    questions: [
      { type: "buzz", q: "What is the name of the snowman in Frozen?", answer: "Olaf", d: 1 },
      { type: "buzz", q: "What colour is the Grinch?", answer: "Green", d: 1 },
      { type: "buzz", q: "What do you call a baby reindeer?", answer: "A calf", d: 2 },
      { type: "buzz", q: "What was the name of Ebenezer Scrooge's dead business partner?", answer: "Jacob Marley", d: 2 },
      { type: "buzz", q: "How do you say Merry Christmas in Spanish?", answer: "Feliz Navidad", d: 1 },
      { type: "buzz", q: "Who wrote A Christmas Carol?", answer: "Charles Dickens", d: 1 },
      { type: "buzz", q: "What is the name of the elf played by Will Ferrell in Elf?", answer: "Buddy", d: 1 },
      { type: "buzz", q: "On the first day of Christmas, what did my true love give to me?", answer: "A partridge in a pear tree", d: 1 },
      { type: "buzz", q: "What is the day after Christmas Day called in the UK?", answer: "Boxing Day", d: 1 },
      { type: "buzz", q: "Name the three gifts the Wise Men brought.", answer: "Gold, frankincense and myrrh", d: 2 },
      { type: "buzz", q: "What is the name of the boy left behind in Home Alone?", answer: "Kevin", d: 1 },
      { type: "buzz", q: "Which Christmas ballet features the Sugar Plum Fairy?", answer: "The Nutcracker", d: 2 },
      { type: "buzz", q: "What is the name of the Grinch's town?", answer: "Whoville", d: 2 }
    ]
  }
];

// Two more rounds added on Boxing Day 2026.
window.ROUNDS.push(
  {
    id: "emojifilms",
    title: "Emoji round 2: Christmas films",
    blurb: "Name the Christmas film from the emoji.",
    questions: [
      { emoji: "👦✈️🗽🏨", q: "Which Christmas film is this?", a: ["Home Alone 2: Lost in New York", "Home Alone", "Elf", "Miracle on 34th Street"], c: 0, d: 1 },
      { emoji: "👼🔔🌉", q: "Which Christmas film is this?", a: ["It's a Wonderful Life", "The Bishop's Wife", "White Christmas", "Holiday Inn"], c: 0, d: 3, fact: "Every time a bell rings, an angel gets his wings." },
      { emoji: "🎅👨‍👦📜", q: "Which Christmas film is this?", a: ["The Santa Clause", "Fred Claus", "Jingle All the Way", "Arthur Christmas"], c: 0, d: 2 },
      { emoji: "🏠💡💡💡🌲🚗", q: "Which Christmas film is this?", a: ["National Lampoon's Christmas Vacation", "Home Alone", "The Grinch", "Jingle All the Way"], c: 0, d: 2 },
      { emoji: "💚😠🐕🎁", q: "Which Christmas film is this?", a: ["How the Grinch Stole Christmas", "Shrek the Halls", "Gremlins", "The Nightmare Before Christmas"], c: 0, d: 1 },
      { emoji: "🎅⚖️🏛️", q: "Which Christmas film is this?", a: ["Miracle on 34th Street", "The Santa Clause", "Elf", "Bad Santa"], c: 0, d: 2, fact: "Kris Kringle goes on trial to prove he's the real Santa." },
      { emoji: "🎅👦🚀🎁", q: "Which Christmas film is this?", a: ["Arthur Christmas", "The Polar Express", "Klaus", "Santa Claus: The Movie"], c: 0, d: 2 },
      { emoji: "📮🪵🧸❄️", q: "Which Christmas film is this?", a: ["Klaus", "Pinocchio", "The Snowman", "Arthur Christmas"], c: 0, d: 3 },
      { emoji: "🏡🔁🇬🇧🇺🇸", q: "Which Christmas film is this?", a: ["The Holiday", "Love Actually", "Last Christmas", "Home Alone"], c: 0, d: 2 },
      { emoji: "⛄👦🌌🎅", q: "Which Christmas film is this?", a: ["The Snowman", "Frosty the Snowman", "Jack Frost", "The Polar Express"], c: 0, d: 1 },
      { emoji: "🎅👬", q: "Which Christmas film is this?", a: ["Fred Claus", "The Santa Clause 2", "Elf", "Arthur Christmas"], c: 0, d: 3, fact: "Vince Vaughn plays Santa's grumpy big brother." },
      { emoji: "🐾💧🍗🌙", q: "Which Christmas film is this?", a: ["Gremlins", "Ghostbusters", "Paddington", "Hook"], c: 0, d: 3, fact: "Don't get them wet, and never feed them after midnight." },
      { emoji: "👦🎯👓🐰", q: "Which Christmas film is this?", a: ["A Christmas Story", "Home Alone", "Jingle All the Way", "The Santa Clause"], c: 0, d: 3, fact: "Ralphie wants a BB gun and gets a pink bunny suit." },
      { emoji: "👨‍👦🦸‍♂️🛒🏃", q: "Which Christmas film is this?", a: ["Jingle All the Way", "The Santa Clause", "Home Alone", "Elf"], c: 0, d: 2, fact: "Arnold Schwarzenegger races round the shops for a Turbo Man toy." }
    ]
  },
  {
    id: "films2",
    title: "Christmas films 2",
    blurb: "More festive film trivia. Popcorn at the ready!",
    questions: [
      { q: "In Elf, what does Buddy pour on his spaghetti?", a: ["Maple syrup", "Chocolate sauce", "Custard", "Ketchup"], c: 0, d: 1 },
      { q: "In Home Alone, what is the name of Kevin's mean older brother?", a: ["Buzz", "Fuller", "Jeff", "Rod"], c: 0, d: 2 },
      { q: "Which actor voices the conductor in The Polar Express?", a: ["Tom Hanks", "Tim Allen", "Robin Williams", "Jim Carrey"], c: 0, d: 2, fact: "Tom Hanks voices several characters, including Santa." },
      { q: "Who plays George Bailey in It's a Wonderful Life?", a: ["James Stewart", "Cary Grant", "Bing Crosby", "Gregory Peck"], c: 0, d: 3 },
      { q: "In Arthur Christmas, what is the name of Santa's high-tech sleigh?", a: ["The S-1", "The Rocket", "The North Star", "The Comet-X"], c: 0, d: 3 },
      { q: "Who plays Kris Kringle in the 1994 film Miracle on 34th Street?", a: ["Richard Attenborough", "Michael Caine", "Ian McKellen", "Sean Connery"], c: 0, d: 3 },
      { q: "Which actor plays Harry, the shorter of the two burglars in Home Alone?", a: ["Joe Pesci", "Danny DeVito", "Daniel Stern", "Robert De Niro"], c: 0, d: 2 },
      { q: "In Elf, what kind of animal is Mr Narwhal?", a: ["A narwhal", "A walrus", "A polar bear", "A penguin"], c: 0, d: 1 },
      { q: "Which actor plays the Prime Minister in Love Actually?", a: ["Hugh Grant", "Colin Firth", "Alan Rickman", "Liam Neeson"], c: 0, d: 2 },
      { q: "In The Santa Clause, what is the name of Scott Calvin's son?", a: ["Charlie", "Kevin", "Tommy", "Ben"], c: 0, d: 3 },
      { q: "In The Nightmare Before Christmas, what is the name of Jack Skellington's ghost dog?", a: ["Zero", "Bones", "Spook", "Casper"], c: 0, d: 2, fact: "Zero's glowing pumpkin nose lights the way for Jack's sleigh." },
      { q: "Who plays Clark Griswold in National Lampoon's Christmas Vacation?", a: ["Chevy Chase", "Steve Martin", "Bill Murray", "John Candy"], c: 0, d: 3 },
      { q: "In Gremlins, what is the name of the cute mogwai?", a: ["Gizmo", "Stripe", "Mogo", "Fuzzy"], c: 0, d: 2 },
      { q: "In The Holiday, which English county is Iris's cosy cottage in?", a: ["Surrey", "Cornwall", "Yorkshire", "Kent"], c: 0, d: 3 }
    ]
  }
);

// Extra questions added on Christmas Eve 2026, merged into the rounds above.
(() => {
  const MORE = {
    films: [
      { q: "In Love Actually, what is the name of the ageing rock star played by Bill Nighy?", a: ["Billy Mack", "Danny Mack", "Billy Mason", "Bobby Mack"], c: 0, d: 2 },
      { q: "In Elf, which department store does Buddy get a job in?", a: ["Gimbels", "Macy's", "Harrods", "Bloomingdale's"], c: 0, d: 3 },
      { q: "In Home Alone 2, which city does Kevin end up in?", a: ["New York", "Miami", "Chicago", "Paris"], c: 0, d: 1 },
      { q: "In Frozen, what is the name of Kristoff's reindeer?", a: ["Sven", "Bjorn", "Rudy", "Hans"], c: 0, d: 1 },
      { q: "Which 2019 animated film is about a lazy postman sent to a frozen town in the far north?", a: ["Klaus", "Arthur Christmas", "The Star", "Abominable"], c: 0, d: 3 },
      { q: "In How the Grinch Stole Christmas, what is the name of the little girl who catches the Grinch?", a: ["Cindy Lou Who", "Betty Lou Who", "Mary Lou Who", "Annie Who"], c: 0, d: 2 },
      { q: "Which actor plays the Scrooge-like TV boss in Scrooged (1988)?", a: ["Bill Murray", "Chevy Chase", "Steve Martin", "Dan Aykroyd"], c: 0, d: 3 }
    ],
    songs: [
      { q: "Fairytale of New York was a 1987 hit for The Pogues and which singer?", a: ["Kirsty MacColl", "Sinéad O'Connor", "Kate Bush", "Dolores O'Riordan"], c: 0, d: 2 },
      { q: "Finish the lyric: \"Rudolph the Red-Nosed Reindeer had a very shiny...\"", a: ["nose", "coat", "sleigh", "bell"], c: 0, d: 1 },
      { q: "Who sang Mistletoe and Wine, the UK Christmas number one in 1988?", a: ["Cliff Richard", "Shakin' Stevens", "Elton John", "Chris Rea"], c: 0, d: 2 },
      { q: "Which singer had a 1986 song about Driving Home for Christmas?", a: ["Chris Rea", "Phil Collins", "Rod Stewart", "Mark Knopfler"], c: 0, d: 2 },
      { q: "Merry Christmas Everyone was the UK Christmas number one in 1985 for which singer?", a: ["Shakin' Stevens", "Cliff Richard", "David Essex", "Alvin Stardust"], c: 0, d: 2 },
      { q: "The song Walking in the Air comes from which Christmas film?", a: ["The Snowman", "The Polar Express", "Arthur Christmas", "The Grinch"], c: 0, d: 1 },
      { q: "Finish the lyric: \"Sleigh bells ring, are you listening? In the lane, snow is...\"", a: ["glistening", "falling", "shining", "drifting"], c: 0, d: 1 }
    ],
    emoji: [
      { emoji: "🎄🎸💃", q: "Which Christmas song is this?", a: ["Rockin' Around the Christmas Tree", "Jingle Bell Rock", "Last Christmas", "Step into Christmas"], c: 0, d: 1 },
      { emoji: "🚗🏠🎄", q: "Which Christmas song is this?", a: ["Driving Home for Christmas", "White Christmas", "Stay Another Day", "Merry Xmas Everybody"], c: 0, d: 1 },
      { emoji: "🤫🌙👶", q: "Which carol is this?", a: ["Silent Night", "O Holy Night", "The First Noel", "Hark! The Herald Angels Sing"], c: 0, d: 1 },
      { emoji: "👑👑👑⭐", q: "Which carol is this?", a: ["We Three Kings", "Good King Wenceslas", "The First Noel", "O Come, All Ye Faithful"], c: 0, d: 1 },
      { emoji: "❤️🎁💔", q: "Which Christmas song is this?", a: ["Last Christmas", "Blue Christmas", "Lonely This Christmas", "Stay Another Day"], c: 0, d: 2 }
    ],
    world: [
      { q: "In Poland, the Christmas Eve supper traditionally begins when what appears in the sky?", a: ["The first star", "The moon", "The northern lights", "A shooting star"], c: 0, d: 2 },
      { q: "In Wales, the old Mari Lwyd tradition involves carrying what from house to house?", a: ["A horse's skull on a pole", "A giant leek", "A dragon lantern", "A wooden goat"], c: 0, d: 3 },
      { q: "In Brazil, what is Father Christmas called?", a: ["Papai Noel", "Babbo Natale", "Père Noël", "Weihnachtsmann"], c: 0, d: 2, fact: "Babbo Natale is Italian, Père Noël is French and Weihnachtsmann is German." },
      { q: "In Scotland, what is the big New Year's Eve celebration called?", a: ["Hogmanay", "Burns Night", "Ceilidh", "Up Helly Aa"], c: 0, d: 1 },
      { q: "In Germany, what is an Adventskranz?", a: ["A wreath with four candles", "A Christmas market stall", "A spiced biscuit", "A carol for Advent"], c: 0, d: 2 }
    ],
    food: [
      { q: "Which fruit is made into the sauce traditionally served with roast turkey?", a: ["Cranberries", "Redcurrants", "Cherries", "Raspberries"], c: 0, d: 1 },
      { q: "A Buck's Fizz is orange juice mixed with what?", a: ["Champagne", "Vodka", "Lemonade", "White rum"], c: 0, d: 1 },
      { q: "What flavour are classic red and white candy canes?", a: ["Peppermint", "Strawberry", "Cinnamon", "Aniseed"], c: 0, d: 1 },
      { q: "What are the S-shaped Swedish saffron buns eaten on St Lucia's Day called?", a: ["Lussekatter", "Kanelbullar", "Semlor", "Pepparkakor"], c: 0, d: 3 },
      { q: "Wassail, the hot drink of old English carol singers, is usually made with which fruit?", a: ["Apples", "Plums", "Pears", "Oranges"], c: 0, d: 2 }
    ],
    trivia: [
      { q: "In which country did the custom of the decorated Christmas tree begin?", a: ["Germany", "England", "USA", "Sweden"], c: 0, d: 1 },
      { q: "Which royal couple made Christmas trees popular in Britain, after an 1848 newspaper picture?", a: ["Queen Victoria and Prince Albert", "King George III and Queen Charlotte", "King Edward VII and Queen Alexandra", "King George V and Queen Mary"], c: 0, d: 2 },
      { q: "Frankincense and myrrh, two of the Wise Men's gifts, come from what?", a: ["Tree resin", "Flowers", "Seashells", "Spices from roots"], c: 0, d: 2 },
      { q: "Tradition says Christmas decorations should come down by which night?", a: ["Twelfth Night", "Boxing Night", "New Year's Eve", "Bonfire Night"], c: 0, d: 2 },
      { q: "Why do robins appear on so many Christmas cards?", a: ["Victorian postmen wore red and were nicknamed robins", "Robins only sing in December", "Robins were Queen Victoria's favourite bird", "Robins migrate to Britain at Christmas"], c: 0, d: 3 },
      { q: "Which of these reindeer names means a female fox?", a: ["Vixen", "Comet", "Cupid", "Dancer"], c: 0, d: 2 }
    ],
    truefalse: [
      { type: "tf", q: "Mistletoe is a parasite that grows on trees.", a: ["True", "False"], c: 0, d: 2 },
      { type: "tf", q: "Coca-Cola adverts invented Santa's red suit.", a: ["True", "False"], c: 1, d: 3, fact: "Santa was drawn in red long before Coca-Cola's 1930s adverts." },
      { type: "tf", q: "Rudolph's nose is blue in the original story.", a: ["True", "False"], c: 1, d: 1 },
      { type: "tf", q: "Penguins live at the North Pole.", a: ["True", "False"], c: 1, d: 1, fact: "Wild penguins live in the southern half of the world." },
      { type: "tf", q: "A Christmas Carol was first published in 1843.", a: ["True", "False"], c: 0, d: 3 }
    ],
    numbers: [
      { type: "num", q: "How many doors does a usual Advent calendar have?", n: 24, d: 1 },
      { type: "num", q: "In what year was The Muppet Christmas Carol released?", n: 1992, d: 3 },
      { type: "num", q: "In what year was The Snowman cartoon first shown on British TV?", n: 1982, d: 3 },
      { type: "num", q: "How many legs do three French hens, two turtle doves and a partridge have altogether?", n: 12, d: 2 }
    ],
    buzzer: [
      { type: "buzz", q: "What do people traditionally kiss under at Christmas?", answer: "Mistletoe", d: 1 },
      { type: "buzz", q: "Which character in A Christmas Carol says \"Bah! Humbug!\"?", answer: "Ebenezer Scrooge", d: 1 },
      { type: "buzz", q: "Name the one reindeer of Santa's whose name starts with P.", answer: "Prancer", d: 2 },
      { type: "buzz", q: "Where does Santa live?", answer: "The North Pole", d: 1 },
      { type: "buzz", q: "What do children hang up on Christmas Eve for Santa to fill?", answer: "A stocking", d: 1 },
      { type: "buzz", q: "What colour is Rudolph's nose?", answer: "Red", d: 1 }
    ],
    music: [
      { type: "music", tune: "jolly", q: "Name that carol!", a: ["Jolly Old Saint Nicholas", "Up on the Housetop", "Jingle Bells", "Deck the Halls"], c: 0, d: 3 },
      { type: "music", tune: "dingdong", q: "Name that carol!", a: ["Ding Dong Merrily on High", "Hark! The Herald Angels Sing", "Good King Wenceslas", "The Holly and the Ivy"], c: 0, d: 2 }
    ]
  };
  for (const r of window.ROUNDS) if (MORE[r.id]) r.questions.push(...MORE[r.id]);
})();
