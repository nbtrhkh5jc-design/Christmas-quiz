# Christmas Quiz

A live Christmas quiz for the whole family. One screen hosts (a TV, laptop or iPad) and everyone plays on their own phone. No app or account needed.

**Play here:** https://nbtrhkh5jc-design.github.io/christmas-quiz/

## How to host

1. Open the link on the big screen (or iPad) and tap **Host a game on this screen**.
2. Everyone scans the QR code, or opens the link and types the 4-letter code and their name.
3. Pick your rounds, the time per question and how many questions per round, then tap **Start the quiz**.
4. Tap **Start round**, then **Next question** after each answer reveal. Space or the right arrow key works too on a keyboard.
5. Frostbite the grumpy snowman will interrupt now and then. Tap **Carry on** to get back to the quiz. In room challenges, tap the winner before you carry on.

## Tips

- Keep the host screen open and in front: if an iPad switches to another app, phones lose the game until you come back.
- Turn the iPad's silent switch off and the volume up to hear the sounds and Frostbite. The speaker button mutes everything.
- If someone's phone drops out, they just open the link again with the same name. Their score is kept.
- Each new game picks questions you haven't played yet. **Forget played questions** in the lobby starts afresh.

## How it works

Plain HTML, CSS and JavaScript, hosted on GitHub Pages. The host's browser runs the game, and phones connect to it directly using [PeerJS](https://peerjs.com/) (MIT licence), which uses the free PeerJS server to find each other. QR codes are made with [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT licence). Questions are in `questions.js`.
