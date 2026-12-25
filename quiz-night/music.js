/* Tunes for the "Name that tune" round and the background music. All are
   traditional or by composers long out of copyright. Each tune is
   "note:beats" pairs (R is a rest), played with the Web Audio API. */
window.TUNES = {
  twinkle: { bpm: 150, notes: "C4:1 C4:1 G4:1 G4:1 A4:1 A4:1 G4:2 F4:1 F4:1 E4:1 E4:1 D4:1 D4:1 C4:2" },
  birthday: { bpm: 140, notes: "G4:.75 G4:.25 A4:1 G4:1 C5:1 B4:2 G4:.75 G4:.25 A4:1 G4:1 D5:1 C5:2 G4:.75 G4:.25 G5:1 E5:1 C5:1 B4:1 A4:2 F5:.75 F5:.25 E5:1 C5:1 D5:1 C5:2" },
  row: { bpm: 110, notes: "C4:1 C4:1 C4:.67 D4:.33 E4:1 E4:.67 D4:.33 E4:.67 F4:.33 G4:2 C5:.33 C5:.33 C5:.34 G4:.33 G4:.33 G4:.34 E4:.33 E4:.33 E4:.34 C4:.33 C4:.33 C4:.34 G4:.67 F4:.33 E4:.67 D4:.33 C4:2" },
  macdonald: { bpm: 180, notes: "G4:1 G4:1 G4:1 D4:1 E4:1 E4:1 D4:2 B4:1 B4:1 A4:1 A4:1 G4:3" },
  mary: { bpm: 170, notes: "E4:1 D4:1 C4:1 D4:1 E4:1 E4:1 E4:2 D4:1 D4:1 D4:2 E4:1 G4:1 G4:2" },
  london: { bpm: 170, notes: "G4:1.5 A4:.5 G4:1 F4:1 E4:1 F4:1 G4:2 D4:1 E4:1 F4:2 E4:1 F4:1 G4:2 G4:1.5 A4:.5 G4:1 F4:1 E4:1 F4:1 G4:2 D4:2 G4:2 E4:1 C4:3" },
  jacques: { bpm: 170, notes: "C4:1 D4:1 E4:1 C4:1 C4:1 D4:1 E4:1 C4:1 E4:1 F4:1 G4:2 E4:1 F4:1 G4:2" },
  weasel: { bpm: 330, notes: "C4:2 C4:1 D4:2 D4:1 E4:1 G4:1 E4:1 C4:3 C4:2 C4:1 D4:2 D4:1 E4:3 C4:3 C4:2 C4:1 D4:2 D4:1 E4:1 G4:1 E4:1 C4:3 A4:3 D4:2 F4:1 E4:3 C4:3" },
  incy: { bpm: 330, notes: "G4:1 C5:2 C5:1 C5:2 D5:1 E5:3 E5:2 E5:1 D5:2 C5:1 D5:2 E5:1 C5:3" },
  happyknow: { bpm: 170, notes: "C4:.5 C4:.5 F4:.75 F4:.25 F4:.75 F4:.25 F4:.75 F4:.25 E4:.75 F4:.25 G4:1 R:1.5 C4:.5 C4:.5 G4:.75 G4:.25 G4:.75 G4:.25 G4:.75 G4:.25 F4:.75 G4:.25 A4:1" },
  ode: { bpm: 170, notes: "E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 E4:1.5 D4:.5 D4:2" },
  saints: { bpm: 180, notes: "C4:1 E4:1 F4:1 G4:4 R:1 C4:1 E4:1 F4:1 G4:4 R:1 C4:1 E4:1 F4:1 G4:2 E4:2 C4:2 E4:2 D4:4" },
  yankee: { bpm: 220, notes: "C5:1 C5:1 D5:1 E5:1 C5:1 E5:1 D5:1 G4:1 C5:1 C5:1 D5:1 E5:1 C5:2 B4:2 C5:1 C5:1 D5:1 E5:1 F5:1 E5:1 D5:1 C5:1 B4:1 G4:1 A4:1 B4:1 C5:2 C5:2" },
  amazing: { bpm: 110, notes: "D4:1 G4:2 B4:.5 G4:.5 B4:2 A4:1 G4:2 E4:1 D4:2 D4:1 G4:2 B4:.5 G4:.5 B4:2 A4:1 D5:4" },
  auld: { bpm: 130, notes: "C4:1 F4:1.5 F4:.5 F4:1 A4:1 G4:1.5 F4:.5 G4:1 A4:1 F4:1.5 F4:.5 A4:1 C5:1 D5:3 D5:1 C5:1.5 A4:.5 A4:1 F4:1 G4:1.5 F4:.5 G4:1 A4:1 F4:1.5 D4:.5 D4:1 C4:1 F4:3" },
  king: { bpm: 110, notes: "G4:1 G4:1 A4:1 F#4:1.5 G4:.5 A4:1 B4:1 B4:1 C5:1 B4:1.5 A4:.5 G4:1 A4:1 G4:1 F#4:1 G4:3" },
  mountain: { bpm: 200, notes: "D4:.5 E4:.5 G4:1 G4:1 G4:1 G4:1 E4:1 D4:1 B3:1 D4:1 G4:4 R:1 G4:.5 A4:.5 B4:1 B4:1 B4:1 B4:1 D5:1 B4:1 A4:1 G4:1 A4:4" },
  fifth: { bpm: 200, notes: "G4:.5 G4:.5 G4:.5 D#4:3.5 F4:.5 F4:.5 F4:.5 D4:4" },
  bridal: { bpm: 100, notes: "C4:1 F4:.75 F4:.25 F4:2 C4:1 G4:.75 E4:.25 F4:2 C4:1 F4:.75 A#4:.25 A#4:1 A4:.75 G4:.25 F4:1 E4:.75 F4:.25 G4:2" },
  cancan: { bpm: 170, notes: "C4:2 D4:.5 F4:.5 E4:.5 D4:.5 G4:1 G4:1 G4:.5 A4:.5 E4:.5 F4:.5 D4:1 D4:1 D4:.5 F4:.5 E4:.5 D4:.5 C4:.5 C5:.5 B4:.5 A4:.5 G4:.5 F4:.5 E4:.5 D4:.5 C4:1" },
  tell: { bpm: 140, notes: "B4:.25 B4:.25 B4:.5 B4:.25 B4:.25 B4:.5 B4:.25 B4:.25 E5:.5 F#5:.5 G#5:.5 B4:.25 B4:.25 B4:.5 B4:.25 B4:.25 E5:.5 G#5:.25 G#5:.25 F#5:.5 D#5:.5 B4:.5 B4:.25 B4:.25 B4:.5 B4:.25 B4:.25 B4:.5 B4:.25 B4:.25 E5:.5 F#5:.5 G#5:.5 E5:.25 G#5:.25 B5:1 A5:.25 G#5:.25 F#5:.25 E5:.5 G#5:.5 E5:.5" },
  elise: { bpm: 140, notes: "E5:.5 D#5:.5 E5:.5 D#5:.5 E5:.5 B4:.5 D5:.5 C5:.5 A4:1.5 C4:.5 E4:.5 A4:.5 B4:1.5 E4:.5 G#4:.5 B4:.5 C5:1.5" },
  hall: { bpm: 150, notes: "B3:.5 C#4:.5 D4:.5 E4:.5 F#4:.5 D4:.5 F#4:1 F4:.5 C#4:.5 F4:1 E4:.5 C4:.5 E4:1 B3:.5 C#4:.5 D4:.5 E4:.5 F#4:.5 D4:.5 F#4:.5 B4:.5 A4:.5 F#4:.5 D4:.5 F#4:.5 A4:2" },
  lullaby: { bpm: 100, notes: "E4:.5 E4:.5 G4:2 E4:.5 E4:.5 G4:2 E4:.5 G4:.5 C5:1 B4:1 A4:1 A4:1 G4:1" },
  nacht: { bpm: 280, notes: "G4:2 R:1 D4:1 G4:2 R:1 D4:1 G4:1 D4:1 G4:1 B4:1 D5:2 R:2 C5:2 R:1 A4:1 C5:2 R:1 A4:1 C5:1 A4:1 F#4:1 A4:1 D4:2" },
  danube: { bpm: 170, notes: "D4:1 D4:1 F#4:1 A4:1 A4:2 A5:1 A5:2 F#5:1 F#5:2 D4:1 D4:1 F#4:1 A4:1 A4:2 A5:1 A5:2 G5:1 G5:2" },
  entertainer: { bpm: 150, notes: "D4:.5 D#4:.5 E4:.5 C5:1 E4:.5 C5:1 E4:.5 C5:2.5 C5:.5 D5:.5 D#5:.5 E5:.5 C5:.5 D5:.5 E5:1 B4:.5 D5:1 C5:2" },
  swan: { bpm: 140, notes: "F#5:4 B4:1 C#5:1 D5:1 E5:1 F#5:3 D5:1 F#5:3 D5:1 F#5:3 B4:1 D5:1 B4:1 G4:1 D5:1 B4:4" },
  spring: { bpm: 160, notes: "E4:1 G#4:1 G#4:1 G#4:1 F#4:.5 E4:.5 B4:3 B4:.5 A4:.5 G#4:1 G#4:1 G#4:1 F#4:.5 E4:.5 B4:3" },
  greensleeves: { bpm: 170, notes: "A4:1 C5:2 D5:1 E5:1.5 F#5:.5 E5:1 D5:2 B4:1 G4:1.5 A4:.5 B4:1 C5:2 A4:1 A4:1.5 G#4:.5 A4:1 B4:2 G#4:1 E4:2" },
  toccata: { bpm: 110, notes: "A4:.25 G4:.25 A4:2.5 R:.5 G4:.25 F4:.25 E4:.25 D4:.25 C#4:1 D4:2.5" },
  march: { bpm: 90, notes: "A3:1 A3:.75 A3:.25 A3:1 C4:.75 B3:.25 B3:.75 A3:.25 A3:.75 G#3:.25 A3:2" },
  cucaracha: { bpm: 190, notes: "C4:.5 C4:.5 C4:.5 F4:1.5 A4:1 C4:.5 C4:.5 C4:.5 F4:1.5 A4:2 F4:1 F4:.5 E4:.5 E4:.5 D4:.5 D4:.5 C4:2" }
};
/* background music for each kind of night */
window.BGM = {
  everyday: ["entertainer", "cancan", "nacht", "danube", "spring"],
  birthday: ["birthday", "saints", "cancan", "entertainer"],
  easter: ["spring", "nacht", "ode", "danube"],
  summer: ["cucaracha", "saints", "danube", "entertainer"],
  halloween: ["toccata", "march", "hall", "swan"]
};
