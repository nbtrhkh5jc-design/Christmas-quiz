/* Carol tunes for the music round. All are traditional carols whose music is
   long out of copyright. Each tune is "note:beats" pairs, played by the host
   screen with the Web Audio API. */
window.TUNES = {
  jingle: { name: "Jingle Bells", bpm: 200, notes: "E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4" },
  deck: { name: "Deck the Halls", bpm: 190, notes: "G4:1.5 F4:.5 E4:1 D4:1 C4:1 D4:1 E4:1 C4:1 D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5 C4:1 B3:1 C4:2" },
  wish: { name: "We Wish You a Merry Christmas", bpm: 190, notes: "D4:1 G4:1 G4:.5 A4:.5 G4:.5 F#4:.5 E4:1 E4:1 E4:1 A4:1 A4:.5 B4:.5 A4:.5 G4:.5 F#4:1 D4:1 D4:1 B4:1 B4:.5 C5:.5 B4:.5 A4:.5 G4:1 E4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:2" },
  silent: { name: "Silent Night", bpm: 150, notes: "G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3" },
  joy: { name: "Joy to the World", bpm: 150, notes: "D5:2 C#5:1.5 B4:.5 A4:3 G4:1 F#4:2 E4:2 D4:3" },
  tree: { name: "O Christmas Tree", bpm: 150, notes: "D4:1 G4:.75 G4:.25 G4:1.5 A4:.5 B4:.75 B4:.25 B4:1.5 B4:.5 A4:.5 B4:.5 C5:1 F#4:1 A4:1 G4:2" },
  wenceslas: { name: "Good King Wenceslas", bpm: 170, notes: "G4:1 G4:1 G4:1 A4:1 G4:1 G4:1 D4:2 E4:1 D4:1 E4:1 F#4:1 G4:2 G4:2" },
  hark: { name: "Hark! The Herald Angels Sing", bpm: 170, notes: "D4:1 G4:1 G4:1.5 F#4:.5 G4:1 B4:1 B4:1 A4:1 D5:1 D5:1 D5:1.5 C5:.5 B4:1 A4:1 B4:2" },
  faithful: { name: "O Come, All Ye Faithful", bpm: 170, notes: "G4:1 G4:2 D4:1 G4:2 A4:2 D4:4 B4:1 A4:1 B4:1 C5:1 B4:2 A4:2" },
  noel: { name: "The First Noel", bpm: 160, notes: "F#4:.5 E4:.5 D4:1.5 E4:.5 F#4:.5 G4:.5 A4:2 B4:.5 C#5:.5 D5:1 C#5:1 B4:1 A4:2" },
  godrest: { name: "God Rest Ye Merry, Gentlemen", bpm: 180, notes: "E4:1 E4:1 B4:1 B4:1 A4:1 G4:1 F#4:1 E4:1 D4:1 E4:1 F#4:1 G4:1 A4:1 B4:2" },
  jolly: { name: "Jolly Old Saint Nicholas", bpm: 160, notes: "B4:1 B4:1 B4:1 B4:1 A4:1 A4:1 A4:2 G4:1 G4:1 G4:1 G4:1 B4:4" },
  dingdong: { name: "Ding Dong Merrily on High", bpm: 150, notes: "G4:1 G4:1 A4:.5 G4:.5 F#4:.5 E4:.5 D4:3 R:1 G4:1 G4:1 A4:.5 G4:.5 F#4:.5 E4:.5 D4:3" },
  kings: { name: "We Three Kings", bpm: 150, notes: "B4:1 A4:.5 G4:1 E4:.5 F#4:.5 G4:.5 F#4:.5 E4:1.5" }
};
