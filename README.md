# Christmas Quiz

A live Christmas quiz for the whole family. One screen hosts (a TV, laptop or iPad) and everyone plays on their own phone. No app or account needed.

**Play here:** https://nbtrhkh5jc-design.github.io/Christmas-quiz/

## How to host

1. Open the link on the big screen (or iPad) and tap **Host a game on this screen**.
2. Everyone scans the QR code, or opens the link and types the 4-letter code and their name.
3. Pick your rounds, the time per question and how many questions per round, then tap **Start the quiz**.
4. Tap **Start round**, then **Next question** after each answer reveal. Space or the right arrow key works too on a keyboard.
5. Frostbite the grumpy snowman will interrupt now and then. Tap **Carry on** to get back to the quiz. His surprises:
   - **Double points**, **Quick-fire** (7 seconds), **Frozen** (the leader scores nothing next question) and **Snow thief** (the leader's points go to last place).
   - **Snowball fight:** everyone taps the snowball on their phone for 10 seconds. The top 3 win 300, 200 and 100 points.
   - **Sabotage:** everyone votes on their phone to freeze one player. Tap **Count the votes**, or it counts itself when everyone has voted.
   - **Frostbite's gamble:** players bet 25%, 50% or all their points on the next question. Tap **Lock in the bets**.
   - **Room challenge:** a silly challenge for the room. Tap the winner (or winners) for 250 points, then carry on.

**Drinking forfeits (optional):** tick **Drinking forfeits after each round** in the lobby. After each round, a forfeit screen shows who takes sips: the round's lowest scorer, anyone who missed the last question and one unlucky player Frostbite picks. The round winner gets to hand out sips. Players tick **I'm on soft drinks** when they join, and in the lobby you can tap the 🍺/🧃 button next to anyone's name to switch it. Sips only, and anyone can pass.

After the last question, Frostbite hands out joke awards (Fastest Thumbs, Most Sabotaged, Snowball Champion and more) before the winner is revealed.

Players can also tap emoji reactions on their phones to make them float up the big screen.

## Rounds and options

- Eleven rounds: Christmas films, songs and lyrics, emoji, around the world, picture round (flags), food and drink, festive trivia, true or false, closest wins (type a number, nearest guess scores most), name that carol (the iPad plays a traditional carol tune, tap **Play the tune again** to repeat it) and the buzzer round.
- **Buzzer round:** the first phone to buzz answers out loud. Tap **Show answer** if you need to check, then **Right!** (500 points) or **Wrong** (they're locked out and buzzers reopen for everyone else).
- **Your own rounds:** in the lobby, tap **Family questions** or **Photo round** to add your own questions, with a right answer and one to three wrong ones. For the photo round, choose photos from the iPad. They show on the big screen only. Your questions are saved on the iPad for next time. If a round is empty, it's skipped.
- 177 questions built in. Choose 3, 5, 7, 10 or all questions per round.
- **Teams: Elves vs Reindeer** splits players into two teams. Tap a name in the lobby to swap their team. The team score is the average of its players, so uneven teams are fair.

## Tips

- Host on one device and join from others. Don't host and play on the same phone: switching away from the host page pauses the game.
- Keep the host screen open and in front: if an iPad switches to another app, phones lose the game until you come back.
- Turn the iPad's silent switch off and the volume up to hear the sounds and Frostbite. The speaker button mutes everything.
- If someone's phone drops out, they just open the link again with the same name. Their score is kept.
- Each new game picks questions you haven't played yet. **Forget played questions** in the lobby starts afresh.

## How it works

Plain HTML, CSS and JavaScript, hosted on GitHub Pages. The host's browser runs the game, and phones connect to it directly using [PeerJS](https://peerjs.com/) (MIT licence), which uses the free PeerJS server to find each other. If a phone can't open a direct link (some mobile and public Wi-Fi networks block them), it automatically switches to a backup route through a free public MQTT relay (HiveMQ, with EMQX and Mosquitto as fallbacks) using [MQTT.js](https://github.com/mqttjs/MQTT.js) (MIT licence). Messages on that relay are not private, so the game only sends player names, answers and scores. QR codes are made with [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT licence). Questions are in `questions.js`.
