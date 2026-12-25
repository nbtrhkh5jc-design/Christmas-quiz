# Quiz Night

The year-round version of the family Christmas quiz. One screen hosts (a TV, laptop or iPad) and everyone plays on their own phone. No app or account needed.

**Play here:** https://nbtrhkh5jc-design.github.io/Christmas-quiz/quiz-night/

## Before the first game (one minute, once)

On the iPad, open the link in Safari, tap **Share**, then **Add to Home Screen**, and always host from that icon. It gives the quiz its own memory, so the league and the list of played questions are much safer between games.

## How to host

1. Open Quiz Night on the big screen and tap **Host a game on this screen**.
2. Everyone scans the QR code, or opens the link and types the 4-letter code and their name. **Use the same name every time**, because the league goes by name.
3. Pick **Tonight's quiz**: classic, birthday, Easter, summer or Halloween. The right one for the time of year is already chosen.
4. Tap **Start the quiz**. The standard game is about 50 questions. For a shorter one, choose 3 questions per round or untick some rounds.
5. Tap **Start round**, then **Next question** after each answer. When the grumpy host interrupts, tap **Carry on**.
6. After the winner is revealed, tap **Family league** to see the running table, then **Share and save the league** to send it to the family chat.

## The five nights

| Night | Your host | Chosen automatically |
|---|---|---|
| Classic | Baron von Buzzkill, a game-show villain | The rest of the year |
| Birthday | Crumbs, a birthday cake with a short fuse | Never, so pick it yourself and type whose birthday it is |
| Easter | General Scramble, a bad egg | The four weeks up to Easter |
| Summer | Captain Pinch, a crab | June to August |
| Halloween | Old Rotgourd, a scarecrow | October |

Each themed night has its own big round of questions, and leaves out the sport, geography and tunes rounds unless you tick them.

## The family league

- Points for each game: 10 for first, then 7, 5, 4, 3 and 2, and 1 for everyone else who plays. A game needs at least two players to count.
- Untick **Count this game in the family league** for a practice game.
- Tap **Family league** in the lobby to fix a misspelt name, join two names together, remove a game, or crown the champion and start a new season.
- **If the iPad ever forgets the league:** open the last link you shared and tap **Use this league here**. If you host from the Home Screen icon, copy that link and paste it under **Family league**, **Bring back a saved league**. Players' phones also keep a copy: if one still has it when they join, the lobby offers to bring it back.

## Questions

There are 750, enough for 12 standard games a year (including the themed nights) without a repeat. Each game picks questions you haven't played first. Add your own under **Family questions** and **Photo round**.

The buzzer round, teams, hidden prize, forfeits, voices and reactions all work as they do in the [Christmas quiz](../README.md).

## For whoever edits this next

Plain HTML, CSS and JavaScript with no build step. It shares `../vendor/` with the Christmas quiz and nothing else.

- `questions.js`, `questions2.js`: the questions. **Only add to the end of a round.** League links remember played questions by position.
- `themes.js`: the five nights, their characters and lines. Only add new nights to the end, because league links store them by position too.
- `league.js`: the league and its links. `music.js`: tunes. `relay.js`: backup connection for phones that can't link directly.
- A league link holds player names and scores. They sit after the `#`, so they aren't sent to the web server, but anyone with the link can read them.
