# Quiz Night

The year-round version of the family Christmas quiz. One screen hosts (a TV, laptop or iPad) and everyone plays on their own phone, in the same room or in different houses. No app or account needed.

**Play here:** https://nbtrhkh5jc-design.github.io/Christmas-quiz/quiz-night/

## Before the first game (one minute, once)

On the iPad, open the link in Safari, tap **Share**, then **Add to Home Screen**, and always host from that icon. It gives the quiz its own memory, so the league and the list of played questions are much safer between games.

## How to host

1. Open Quiz Night on the big screen and tap **Host a game on this screen**.
2. Everyone scans the QR code, or opens the link and types the 4-letter code and their name. **Use the same name every time**, because the league goes by name.
3. Pick **Tonight's quiz**: classic, birthday, Easter, summer or Halloween. The right one for the time of year is already chosen.
4. Tap **Start the quiz**. The standard game is about 50 questions. For a shorter one, choose 3 questions per round or untick some rounds.
5. Anyone who turns up after the start appears in the corner of your screen. Tap **Let in**.
6. Tap **Start round**, then **Next question** after each answer. When the grumpy host interrupts, tap **Carry on**.
7. After the winner is revealed, tap **Family league** to see the running table, then **Share and save the league** to send it to the family chat.

## Two ways to play

Choose under **How to play** in the lobby.

- **Quiz rounds:** the standard game. Rounds of questions, faster answers score more, highest score wins.
- **Beat the clock:** a board-game night against your grumpy host. A wheel picks one of six categories and everybody answers. A right answer wins a piece, and two pieces fill a colour. Fill all six, then get one final question right to win. If the 30, 45 or 60 minutes run out first, the host wins. The host will also try to steal your time and your pieces. **Pause the clock** is there for snack breaks.

Both count towards the family league.

## Questions from the family

1. In the lobby, tap **Family questions**, then **Ask the family for questions**, and send the link to the group.
2. Each person writes their questions on their own phone. They can add a photo.
3. When that phone joins the game, its questions go to your iPad by themselves. The answers are hidden from you, so you can still play.
4. Whoever wrote a question sits it out and gets points for it.

People should write within a week of the quiz, on the phone they'll play on, because a phone can clear a website's memory after a week. Anyone who writes earlier, or isn't playing, can tap **Send to the host now** and send you the link privately. Copy it and paste it under **Family questions**. You can paste several at once.

Family questions stay on the phones that wrote them and on your iPad. They're never put in the quiz's public files. A question link isn't locked, so someone determined could work out the answers from it.

Each family question is used once before any repeat. A standard game uses up to 12 of them.

## Playing from different houses

1. **You:** run the quiz on the iPad and leave it on the quiz page all evening. If the iPad switches to another app, the game pauses for everybody.
2. **Everyone:** join a group video call on a different device, so you can hear each other laugh.
3. **Send the link:** tap **Send the join link to family** in the lobby. The code stays the same every month, so the same link works each time.
4. **Everyone plays on their phone.** Phones show everything: questions, pictures, tunes, results, the league and whatever the host says. Nobody needs a second screen.
5. **Optional extra screen:** in another house, open the link on a TV, laptop or tablet and tap **Or use this TV, laptop or tablet as a watch-only screen**. It shows a live copy of your screen with no buttons. People in that room should tick **I can see a quiz screen** when they join, so their phone doesn't repeat it all.

If you hear an echo, mute the video call while a tune plays, or tap the speaker button on the quiz.

Do a five-minute trial with one other house before the big night.

## Photos, drawings, voice clips and messages

- Between questions, players tap **Send something to everyone**. It pops up on your screen, the other phones and any watch-only screens. **Delete** takes it off every screen.
- To switch this off, untick **Photos, drawings, voice and messages from phones** in the lobby.
- **Where they go:** from the sender's phone to your iPad, then to the phones and screens in that game. They are encrypted on the way and aren't saved by the quiz. They disappear when the game page closes. To keep one, open **Tonight's photos and drawings** at the end and save it before you close the page. Like any photo you share, other players could take a screenshot.
- Anyone with the code can join, so check the names in the lobby and tap the cross next to any you don't know.

## Party games

These turn up between rounds. Untick any you don't want in the lobby.

- **Everyone votes:** a photo, drawing or voice challenge. The favourite wins 300 points.
- **Draw and guess:** one player draws a secret word and the rest type guesses. Faster guesses score more, and the artist gets 200 points for each correct guess. Up to three people get a turn.
- **Who said that?** (3 or more players): everyone answers a silly question in secret, then guesses who wrote what. A right guess is 300 points, and the writer gets 100 for each person they fool.

## Younger players

Tick **Younger player** when joining, or tap 🌱 next to a name in the lobby. They get 10 extra seconds and one wrong answer crossed out.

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

There are 810, including two film rounds and two emoji rounds, enough for about 13 standard games (including the themed nights) without a repeat. Each game picks questions you haven't played first. Shorter nights make them last longer: 3 questions per round uses about 30. Beat the clock uses about 15 to 30 a night.

The buzzer round, teams, hidden prize, forfeits, voices and reactions all work as they do in the [Christmas quiz](../README.md).

## For whoever edits this next

Plain HTML, CSS and JavaScript with no build step. It shares `../vendor/` with the Christmas quiz and nothing else.

- `questions.js`, `questions2.js`: the questions. **Only add to the end of a round.** League links remember played questions by position.
- `themes.js`: the five nights, their characters and lines. Only add new nights to the end, because league links store them by position too.
- `league.js`: the league and its links. `music.js`: tunes. `relay.js`: encrypted backup connection for phones that can't link directly. `party.js`: words, questions and dares for the party games.
- A league link holds player names and scores. They sit after the `#`, so they aren't sent to the web server, but anyone with the link can read them.
