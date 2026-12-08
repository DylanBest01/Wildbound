'use strict';
/* =========================================================
   WILDBOUND — league.js
   The Ranger Council: four Councillors and the Champion, at
   the top of the Snowy Mountains. Snowy Mountains > Summit
   Track (Jarrah's last battle) > Ranger's Summit > Council
   Hall. Beat all five in a row to enter the Hall of Fame.
   Rematches come back six levels stronger.
   ========================================================= */

/* --- music ----------------------------------------------------------------- */
// the Ranger Council's hall: a slow, solemn A minor processional over a soft didgeridoo drone. The middle rises
// through F, G and C before the opening comes back an octave higher.
const COUNCIL_HALL = 'a4.4 c5.2 e5.2 | d5.4 c5.2 b4.2 | c5.4 e5.2 a5.2 | g#5.6 r.2 | a5.4 g5.2 e5.2 | f5.4 e5.2 d5.2 | e5.2 d5.2 c5.2 b4.2 | a4.6 r.2';
TRACKS.council = buildTrack({ bpm: 84, mv: 0.05, av: 0.018,
  chords: 'Am Dm Am E Am Dm E Am' + ' F G C Am F Dm E E' + ' Am Dm Am E Am Dm E Am',
  mel: COUNCIL_HALL + '|' + 'a4.4 c5.2 f5.2 | g5.4 b4.2 d5.2 | e5.4 g5.2 c6.2 | c6.4 b5.2 a5.2 | a5.4 g5.2 f5.2 | f5.4 e5.2 d5.2 | e5.4 g#5.2 b5.2 | d6.4 b5.2 g#5.2' +
    '|' + seqOctave(COUNCIL_HALL, 1),
  parts: [{ name: 'Didgeridoo', wave: 'didge', v: 0.035, mel: Array(24).fill('a1.6 c3.1 a1.1').join('|') }] });
/* the Ranger Council's battles: a fierce A minor theme over a didgeridoo, clapsticks and tom drums. It opens on
   the didgeridoo and the drums alone, then the hall's own melody calls out. In the middle that melody comes back
   big and bright over C and G; then everything gathers itself over thundering toms and a snare roll. */
const ELITE_DIDGE = 'a1.1 a1.0.5 a1.0.5 a1.1 a1.1 a1.1 a1.0.5 a1.0.5 c3.1 a1.1', ELITE_DIDGE2 = 'a1.0.5 a1.0.5 a1.0.5 a1.0.5 c3.1 a1.1 a1.0.5 a1.0.5 a1.0.5 a1.0.5 c3.2';
TRACKS.elite = buildTrack({ bpm: 160, mv: 0.07, harmWave: 'p50', hv: 0.03, av: 0.018, dv: 0.05,
  bassPat: [0, 12, 0, 12, 0, 12, 7, 12], arpPat: [0, 2, 4, 2],
  drumPat: 'k.ctk.ct|kcsckcst|kxsxkksx|kxsktttt|k..ck..c|t.t.t.t.|tttttttt|ssssssssssssssss|kcskkcsk',
  drumSeq: '01010103' + '21212123' + '88888883' + '55668837',
  dyn: '1 '.repeat(16) + '1.05 '.repeat(8) + '0.75 0.8 0.88 0.95 1.03 1.1 1.18 1.25',
  intro: { chords: 'Am Am Am E', drumSeq: '4444', mel: 'r.8 | r.8 | a4.4 c5.2 e5.2 | g#5.4 b5.2 e6.2', harm: 'r.8 | r.8 | e4.8 | e4.8' },
  chords: 'Am F G E Am F Dm E F G Em Am Dm E Am E' + ' C G Am F C G F E' + ' Am Am F F G G E E',
  mel: 'a5.2 c6.1 e6.1 a6.2 g6.1 e6.1 | f6.2 e6.1 c6.1 a5.2 c6.2 | g5.1 b5.1 d6.1 g6.1 f6.2 d6.2 | e6.1 g#6.1 b6.2 g#6.1 e6.1 b5.2 |' +
    'a5.2 c6.1 e6.1 a6.2 b6.1 c7.1 | a6.2 g6.1 f6.1 c6.2 f6.2 | d6.1 f6.1 a6.2 g6.1 f6.1 d6.2 | e6.0.5 f6.0.5 e6.0.5 d6.0.5 c6.0.5 b5.0.5 a5.0.5 g#5.0.5 e5.4 |' +
    'c6.2 a5.1 f5.1 c6.2 f6.2 | d6.2 b5.1 g5.1 d6.2 g6.2 | e6.1 g6.1 b6.2 a6.1 g6.1 e6.2 | c6.1 e6.1 a6.2 g6.1 e6.1 c6.2 |' +
    'f6.1 e6.1 d6.1 c6.1 d6.2 a5.2 | b5.1 c6.1 d6.1 e6.1 g#6.2 b6.2 | c7.2 b6.1 a6.1 e6.2 c6.2 | b5.0.5 c6.0.5 d6.0.5 e6.0.5 f6.0.5 g#6.0.5 a6.0.5 b6.0.5 g#6.4 |' +
    'e5.4 g5.2 c6.2 | d6.4 b5.2 g5.2 | c6.4 e6.2 a6.2 | a6.4 g6.2 f6.2 | e6.4 g6.2 c7.2 | b6.4 a6.2 g6.2 | a6.2 g6.1 f6.1 c6.2 a5.2 | g#5.2 b5.2 e6.2 d6.2 |' +
    'a4.1 c5.1 e5.1 a4.1 c5.1 e5.1 a5.2 | a4.1 c5.1 e5.1 a4.1 c5.1 e5.1 c6.2 | f4.1 a4.1 c5.1 f4.1 a4.1 c5.1 a5.2 | f4.1 a4.1 c5.1 f4.1 a4.1 c5.1 f5.2 |' +
    'g4.1 b4.1 d5.1 g4.1 b4.1 d5.1 b5.2 | g5.1 b5.1 d6.1 g5.1 b5.1 d6.1 g6.2 | e5.1 g#5.1 b5.1 e6.1 g#6.1 b6.1 e7.2 | d7.1 b6.1 g#6.1 e6.1 d6.1 b5.1 g#5.1 e5.1',
  harm: 'c5.8 | a4.8 | b4.8 | g#4.8 | e5.8 | c5.8 | f5.8 | e5.4 g#4.4 |' +
    'a4.8 | b4.8 | b4.8 | e5.8 | f5.8 | g#4.8 | e5.8 | b4.4 d5.4 |' +
    'g4.8 | b4.8 | c5.8 | c5.8 | g4.8 | d5.8 | c5.8 | b4.4 d5.4 |' +
    'e4.8 | e4.8 | f4.8 | f4.8 | g4.8 | g4.8 | g#4.8 | b4.8',
  parts: [{ name: 'Didgeridoo', wave: 'didge', v: 0.07, intro: Array(4).fill(ELITE_DIDGE).join('|'), mel: Array(24).fill(ELITE_DIDGE).join('|') + '|' + Array(8).fill(ELITE_DIDGE2).join('|') }] });
// some bars of rest, for parts that sit out a section
const musRest = n => Array(n).fill('r.8').join('|');
/* the Champion: a fast, upbeat, epic C minor theme, about two minutes long.
   1. Intro: a distorted guitar gallops on its own, then horns blast and the drums crash in under the lead's run.
   2. The theme: scale runs race up and wind back down between its phrases, a plucked counter-melody answers it,
      the guitar gallops underneath, and it lifts into C major at the end.
   3. The bridge: a bright Eb major section where a fuzz guitar takes an upbeat solo, horns stab between its licks
      and the plucked guitar bounces through the chords.
   4. The clash: a dotted marching tune over a marching snare, the horns doubling it, marching up to G.
   5. The charge: lead and counter race through sixteenth-note runs in unison, then the fuzz joins and horns stab
      as it swings onto an A major chord...
   6. ...and the whole theme comes back a whole step higher in D minor, with the horns doubling its second half.
   7. The fanfare: the lead steps aside and the horns blaze a D major fanfare with the bells.
   8. The stand: a slow, heroic half-time section in G minor, long notes over a brass chorale and ringing bells.
   9. The build: everything drops to a lone kick, then climbs through Fm, Gm, Ab and Bb as the guitar pulses, the
      drums gather and the volume swells, and rolls on the snare up a G7 run.
   10. The finale: the theme slams back in, louder, with the fuzz doubling the melody, horns holding the chords,
      bells ringing above and a C major finish with a tom fill back to the top. */
const CHAMP_THEME = 'c6.3 g5.1 eb5.2 g5.2 | ab5.2 c6.1 eb6.1 c6.2 ab5.2 | bb5.1 d6.1 f6.2 d6.1 bb5.1 f5.2 | g5.0.5 a5.0.5 b5.0.5 c6.0.5 d6.0.5 eb6.0.5 f6.0.5 g6.0.5 f6.1 d6.1 b5.2 |' +
  'eb6.3 d6.1 c6.2 g5.2 | c6.2 ab5.1 eb5.1 ab5.2 c6.2 | ab5.1 c6.1 f6.2 g6.1 f6.1 d6.2 | c6.4 g5.0.5 ab5.0.5 b5.0.5 c6.0.5 d6.0.5 eb6.0.5 f6.0.5 g6.0.5 |' +
  'g5.1 bb5.1 eb6.2 bb5.1 g5.1 eb5.2 | f5.1 bb5.1 d6.2 f6.2 d6.2 | eb6.2 c6.1 ab5.1 eb6.2 ab6.2 | g6.1 f6.0.5 eb6.0.5 d6.1 c6.0.5 b5.0.5 c6.1 d6.1 b5.2 |' +
  'c6.1 ab5.1 f5.2 ab5.1 c6.1 f6.2 | f6.2 d6.1 bb5.1 d6.2 f6.2 | eb6.1 c6.1 ab5.2 d6.1 bb5.1 f5.2 | c5.0.5 e5.0.5 g5.0.5 c6.0.5 e6.0.5 g6.0.5 c7.1 g6.1 e6.1 c6.2';
const CHAMP_BUILD = 'f5.4 ab5.2 c6.2 | c6.3 bb5.1 ab5.2 f5.2 | g5.4 bb5.2 d6.2 | d6.3 c6.1 bb5.2 g5.2 |' +
  'ab5.4 c6.2 eb6.2 | eb6.3 d6.1 c6.2 ab5.2 | bb5.0.5 c6.0.5 d6.0.5 eb6.0.5 f6.1 d6.1 ab6.2 f6.2 | b4.1 d5.1 f5.1 g5.1 b5.1 d6.1 f6.1 g6.1';
const CHAMP_PEAK = seqBars(CHAMP_THEME, 0, 7) + '| e6.2 d6.1 e6.1 g6.4';
const CHAMP_SOLO = 'eb5.0.5 f5.0.5 g5.0.5 bb5.0.5 c6.1 bb5.1 g5.1 bb5.1 eb6.2 | d6.1 c6.1 bb5.1 f5.1 d5.0.5 f5.0.5 bb5.1 d6.2 |' +
  'c6.0.5 d6.0.5 eb6.1 g6.1 eb6.1 c6.0.5 bb5.0.5 g5.1 c6.2 | ab5.1 c6.1 eb6.1 f6.1 eb6.0.5 c6.0.5 ab5.1 eb5.2 |' +
  'g6.2 f6.0.5 eb6.0.5 f6.1 g6.2 bb6.2 | bb6.1 ab6.1 f6.1 d6.1 f6.1 d6.1 bb5.2 | c6.0.5 eb6.0.5 ab6.0.5 c7.0.5 bb6.1 ab6.1 eb6.1 c6.1 ab5.2 | bb5.0.5 d6.0.5 f6.0.5 ab6.0.5 bb6.4 r.2';
const CHAMP_COUNTER_A = 'r.4 g5.1 eb5.1 c5.1 g4.1 | r.4 ab5.1 eb5.1 c5.1 ab4.1 | r.4 bb5.1 f5.1 d5.1 bb4.1 | f5.2 d5.2 b4.2 g4.2 |' +
  'r.4 g5.1 eb5.1 c5.1 g4.1 | r.4 ab5.1 eb5.1 c5.1 ab4.1 | f5.1 c5.1 ab4.1 c5.1 b4.1 d5.1 f5.1 g5.1 | g5.4 r.4 |' +
  'r.4 bb5.1 g5.1 eb5.1 bb4.1 | r.4 f5.1 d5.1 bb4.1 f4.1 | r.4 c6.1 ab5.1 eb5.1 c5.1 | b4.2 d5.2 g5.2 f5.2 |' +
  'r.4 ab5.1 f5.1 c5.1 ab4.1 | r.4 d6.1 bb5.1 f5.1 d5.1 | c5.1 eb5.1 ab5.1 c6.1 d6.1 bb5.1 f5.1 d5.1 | e5.2 g5.2 c6.4';
const CHAMP_BOUNCE = { Eb: 'eb5.1 g5.1 bb5.1 eb6.1 bb5.1 g5.1 eb5.1 g5.1', Bb: 'd5.1 f5.1 bb5.1 d6.1 bb5.1 f5.1 d5.1 f5.1', Cm: 'eb5.1 g5.1 c6.1 eb6.1 c6.1 g5.1 eb5.1 g5.1', Ab: 'eb5.1 ab5.1 c6.1 eb6.1 c6.1 ab5.1 eb5.1 ab5.1' };
const CHAMP_COUNTER = CHAMP_COUNTER_A + '|' + ['Eb', 'Bb', 'Cm', 'Ab', 'Eb', 'Bb', 'Ab', 'Bb'].map(c => CHAMP_BOUNCE[c]).join('|') + '| r.8 | r.8 | r.8 | r.8 |' +
  'ab4.1 c5.1 eb5.1 ab5.1 eb5.1 c5.1 ab4.1 c5.1 | ab4.1 c5.1 eb5.1 ab5.1 c6.1 ab5.1 eb5.1 c5.1 | bb4.1 d5.1 f5.1 bb5.1 d6.1 bb5.1 f5.1 d5.1 |' +
  'g5.0.5 f5.0.5 d5.0.5 b4.0.5 g4.0.5 b4.0.5 d5.0.5 f5.0.5 g5.4 |' + seqBars(CHAMP_COUNTER_A, 0, 7) + '| c5.2 e5.2 g5.4';
const CHAMP_HARM = 'g4.4 eb5.4 | ab4.4 c5.4 | bb4.4 d5.4 | b4.4 d5.4 | c5.8 | eb5.8 | f5.4 d5.4 | eb5.8 |' +
  'eb5.8 | d5.8 | c5.8 | b4.8 | ab4.8 | bb4.8 | c5.4 d5.4 | e5.4 g5.4 |' +
  'g4.8 | f4.8 | g4.8 | ab4.8 | bb4.8 | d5.8 | c5.8 | d5.8 |' +
  'c5.8 | ab4.8 | d5.8 | bb4.8 | eb5.8 | c5.8 | d5.4 f5.4 | g4.4 b4.4 |' + seqOctave(CHAMP_PEAK, -1);
const CHAMP_HORNS = Array(16).fill('r.8').join('|') + '|' +
  'g5.1 r.2 g5.1 r.1 bb5.1 r.2 | f5.1 r.2 f5.1 r.1 d5.1 r.2 | g5.1 r.2 g5.1 r.1 eb5.1 r.2 | ab5.1 r.2 ab5.1 r.1 c6.1 r.2 |' +
  'bb5.1 r.2 bb5.1 r.1 g5.1 r.2 | d6.1 r.2 d6.1 r.1 f5.1 r.2 | eb6.1 r.2 eb6.1 r.1 c6.1 r.2 | d6.1 r.1 d6.1 r.1 f6.4 |' +
  Array(8).fill('r.8').join('|') + '|' +
  'eb5.4 g5.4 | c5.4 eb5.4 | d5.4 f5.4 | d5.4 b4.4 | eb5.4 g5.4 | c5.4 eb5.4 | c5.4 d5.4 | e5.4 g5.4';
const CHAMP_BELLS = Array(15).fill('r.8').join('|') + '| r.4 g6.2 c7.2 |' + Array(12).fill('r.8').join('|') +
  '| c6.2 eb6.2 ab6.2 c7.2 | eb7.4 c7.4 | d6.2 f6.2 bb6.2 d7.2 | g6.1 b6.1 d7.1 f7.1 g7.4 |' +
  'c7.4 g6.4 | ab6.4 eb6.4 | bb6.4 f6.4 | g6.4 b6.4 | eb7.4 c7.4 | c7.4 ab6.4 | ab6.4 g6.4 | c7.2 e7.2 g7.4';
const CHAMP_CHORDS = { A: 'Cm Ab Bb G Cm Ab Fm/G Cm Eb Bb Ab G Fm Bb Ab/Bb C', bridge: 'Eb Bb Cm Ab Eb Bb Ab Bb', build: 'Fm Fm Gm Gm Ab Ab Bb G', peak: 'Cm Ab Bb G Cm Ab Fm/G C',
  clash: 'Ab Bb Cm Cm Ab Bb G G', charge: 'Cm G Cm G Ab Fm Bb A', fanfare: 'D G D A Bb C D D', stand: 'Gm Eb Bb F Gm Eb Ab C' };
CHAMP_CHORDS.A2 = chordShift(CHAMP_CHORDS.A, 2);
const CHAMP_RIFF = { gallop: 'R.0.5 R.0.5 O.1 R.0.5 R.0.5 O.1 R.0.5 R.0.5 O.1 R.0.5 O.0.5 R.1', skip: 'R.1 R.1 r.0.5 R.0.5 R.1 O.1 R.1 r.0.5 R.0.5 R.1', pulse: 'R.2 R.2 R.2 R.2' };
// the clash: a dotted march, doubled by the horns
const CHAMP_CLASH = 'c6.1.5 c6.0.5 eb6.1 c6.1 ab5.2 eb6.2 | d6.1.5 d6.0.5 f6.1 d6.1 bb5.2 f6.2 | eb6.1.5 eb6.0.5 g6.1 eb6.1 c6.2 g6.2 | g6.1 f6.1 eb6.1 d6.1 c6.2 g5.2 |' +
  'ab6.1.5 ab6.0.5 g6.1 f6.1 eb6.2 c6.2 | bb6.1.5 bb6.0.5 ab6.1 g6.1 f6.2 d6.2 | g6.1 b6.1 d7.2 b6.1 g6.1 d6.2 | f6.0.5 eb6.0.5 d6.0.5 c6.0.5 b5.0.5 c6.0.5 d6.0.5 f6.0.5 g6.4';
const CHAMP_CLASH_HORNS = seqOctave(seqBars(CHAMP_CLASH, 0, 4), -1) + '| f5.1.5 f5.0.5 eb5.1 d5.1 c5.2 ab4.2 | g5.1.5 g5.0.5 f5.1 eb5.1 d5.2 bb4.2 | d5.1 g5.1 b5.2 g5.1 d5.1 b4.2 | b4.4 d5.4';
// the charge: sixteenth-note runs, ending on A major to lift the theme into D minor
const CHAMP_CHARGE = 'c6.0.5 d6.0.5 eb6.0.5 f6.0.5 g6.0.5 f6.0.5 eb6.0.5 d6.0.5 c6.1 g5.1 eb5.1 g5.1 | b5.0.5 c6.0.5 d6.0.5 eb6.0.5 f6.0.5 eb6.0.5 d6.0.5 c6.0.5 b5.1 g5.1 d5.1 g5.1 |' +
  'eb6.0.5 f6.0.5 g6.0.5 ab6.0.5 bb6.0.5 ab6.0.5 g6.0.5 f6.0.5 eb6.1 c6.1 g5.1 c6.1 | d6.0.5 eb6.0.5 f6.0.5 g6.0.5 ab6.0.5 g6.0.5 f6.0.5 eb6.0.5 d6.1 b5.1 g5.1 b5.1 |' +
  'c6.1 eb6.1 ab6.1 c7.1 bb6.0.5 ab6.0.5 g6.0.5 f6.0.5 eb6.1 c6.1 | c6.1 f6.1 ab6.1 c7.1 bb6.0.5 ab6.0.5 g6.0.5 f6.0.5 ab6.1 f6.1 |' +
  'bb5.0.5 c6.0.5 d6.0.5 eb6.0.5 f6.0.5 g6.0.5 ab6.0.5 bb6.0.5 d7.2 bb6.2 | a6.0.5 g6.0.5 e6.0.5 c#6.0.5 a5.0.5 c#6.0.5 e6.0.5 g6.0.5 a6.4';
const CHAMP_CHARGE_COUNTER = seqOctave(seqBars(CHAMP_CHARGE, 0, 4), -1) + '| ab4.1 c5.1 eb5.1 ab5.1 eb5.1 c5.1 ab4.1 c5.1 | f4.1 ab4.1 c5.1 f5.1 c5.1 ab4.1 f4.1 ab4.1 |' +
  'bb4.1 d5.1 f5.1 bb5.1 f5.1 d5.1 bb4.1 d5.1 | a4.1 c#5.1 e5.1 a5.1 g5.1 e5.1 c#5.1 a4.1';
const CHAMP_CHARGE_HORNS = musRest(4) + '| c5.1 r.2 c5.1 r.1 eb5.1 r.2 | c5.1 r.2 c5.1 r.1 f5.1 r.2 | d5.1 r.2 d5.1 r.1 f5.1 r.2 | e5.1 r.1 e5.1 r.1 c#5.4';
// the fanfare: horns and bells in D major
const CHAMP_FANFARE_HORNS = 'd5.1 d5.1 d5.1 a4.1 d5.2 f#5.2 | g5.1 g5.1 g5.1 d5.1 g5.2 b5.2 | a5.2 f#5.1 d5.1 a5.2 d6.2 | c#6.2 a5.1 e5.1 a5.4 |' +
  'bb5.1 bb5.1 bb5.1 f5.1 bb5.2 d6.2 | c6.1 c6.1 c6.1 g5.1 c6.2 e6.2 | f#6.2 d6.1 a5.1 f#6.2 a6.2 | d6.4 a5.2 f#5.2';
// the stand: slow and heroic in G minor
const CHAMP_STAND = 'd6.4 bb5.2 g5.2 | g6.4 eb6.2 bb5.2 | f6.4 d6.2 bb5.2 | a6.4 c7.2 f6.2 | bb6.4 a6.2 g6.2 | g6.4 bb6.2 eb7.2 | c7.4 ab6.2 eb6.2 | e6.2 g6.2 c7.4';
const CHAMP_BOUNCE2 = Object.assign({}, CHAMP_BOUNCE, { G: 'd5.1 g5.1 b5.1 d6.1 b5.1 g5.1 d5.1 g5.1', D: 'd5.1 f#5.1 a5.1 d6.1 a5.1 f#5.1 d5.1 f#5.1',
  A: 'e5.1 a5.1 c#6.1 e6.1 c#6.1 a5.1 e5.1 a5.1', C: 'e5.1 g5.1 c6.1 e6.1 c6.1 g5.1 e5.1 g5.1' });
TRACKS.champion = buildTrack({ bpm: 184, mv: 0.075, harmWave: 'p50', hv: 0.035, av: 0.03, drive: true, arpPat: [0, 1, 2, 3, 4, 3, 2, 1],
  drumPat: 'kxsxkxsx|kxsxkksx|kxsxkxsx|kkskssss|k.......|k...k...|k.k.k.k.|kxkxsxsx|kkssksks|ssssssssssssssss|kxskkxsk|kxsktttt|........|kxskxxsk|k.ssk.ssk.ssksss|k...s...',
  drumSeq: '0123012b0123012b' + 'ddddddd3' + 'eeeeeeeb' + 'aaaaaaa9' + '0123012b0123012b' + '7777777b' + 'fffffffb' + '45566789' + 'a1a1a1ab',
  dyn: '1 '.repeat(16) + '1.05 '.repeat(8) + '1.1 '.repeat(16) + '1.15 '.repeat(16) + '1.1 '.repeat(8) + '1.05 '.repeat(8) + '0.55 0.62 0.7 0.78 0.87 0.96 1.06 1.16 ' + '1.25 '.repeat(8),
  intro: { chords: 'Cm Ab G G', drumSeq: 'cc69',
    mel: 'r.8 | r.8 | g4.1 g4.1 g4.1 r.1 g5.1 g5.1 g5.1 r.1 | b5.0.5 c6.0.5 d6.1 f6.2 g6.4', harm: 'r.8 | r.8 | r.8 | r.4 b4.4' },
  chords: ['A', 'bridge', 'clash', 'charge', 'A2', 'fanfare', 'stand', 'build', 'peak'].map(k => CHAMP_CHORDS[k]).join(' '),
  mel: [CHAMP_THEME, musRest(8), CHAMP_CLASH, CHAMP_CHARGE, seqShift(CHAMP_THEME, 2), musRest(8), CHAMP_STAND, CHAMP_BUILD, CHAMP_PEAK].join('|'),
  harm: [seqBars(CHAMP_HARM, 0, 24), 'eb5.8 | f5.8 | g5.8 | g5.8 | c5.8 | d5.8 | b4.8 | d5.8', 'g4.4 eb5.4 | g4.4 d5.4 | g4.4 eb5.4 | b4.4 d5.4 | c5.8 | c5.8 | d5.8 | c#5.8',
    seqShift(seqBars(CHAMP_HARM, 0, 16), 2), 'f#4.8 | g4.8 | f#4.8 | e4.8 | f4.8 | g4.8 | a4.8 | f#4.8', 'bb4.8 | bb4.8 | d5.8 | c5.8 | d5.8 | bb4.8 | c5.8 | g4.8',
    seqBars(CHAMP_HARM, 24, 40)].join('|'),
  parts: [
    { name: 'Guitar', wave: 'drive', v: 0.026, intro: chordRiff('Cm Ab', CHAMP_RIFF.gallop, 2) + '|' + chordRiff('G G', CHAMP_RIFF.pulse, 2),
      mel: [chordRiff(CHAMP_CHORDS.A, CHAMP_RIFF.gallop, 2), chordRiff(CHAMP_CHORDS.bridge, CHAMP_RIFF.skip, 2), chordRiff(CHAMP_CHORDS.clash, CHAMP_RIFF.skip, 2),
        chordRiff(CHAMP_CHORDS.charge, CHAMP_RIFF.gallop, 2), chordRiff(CHAMP_CHORDS.A2, CHAMP_RIFF.gallop, 2), chordRiff(CHAMP_CHORDS.fanfare, CHAMP_RIFF.skip, 2),
        chordRiff(CHAMP_CHORDS.stand, CHAMP_RIFF.pulse, 2), musRest(4), chordRiff('Ab Ab Bb G', CHAMP_RIFF.pulse, 2), chordRiff(CHAMP_CHORDS.peak, CHAMP_RIFF.gallop, 2)].join('|') },
    { name: 'Counter', wave: 'pluck', v: 0.055,
      mel: [seqBars(CHAMP_COUNTER, 0, 24), CHAMP_CHORDS.clash.split(' ').map(c => CHAMP_BOUNCE2[c]).join('|'), CHAMP_CHARGE_COUNTER, seqShift(CHAMP_COUNTER_A, 2),
        CHAMP_CHORDS.fanfare.split(' ').map(c => CHAMP_BOUNCE2[c]).join('|'),
        'g4.2 bb4.2 d5.2 g5.2 | eb4.2 g4.2 bb4.2 eb5.2 | bb3.2 d4.2 f4.2 bb4.2 | f4.2 a4.2 c5.2 f5.2 | g4.2 bb4.2 d5.2 g5.2 | eb4.2 g4.2 bb4.2 eb5.2 | ab4.2 c5.2 eb5.2 ab5.2 | c5.2 e5.2 g5.2 c6.2',
        seqBars(CHAMP_COUNTER, 24, 40)].join('|') },
    { name: 'Horns', wave: 'brass', v: 0.04, intro: 'r.8 | r.8 | g5.2 r.1 g5.1 b5.4 | d6.2 r.1 d6.1 f6.4',
      mel: [seqBars(CHAMP_HORNS, 0, 24), CHAMP_CLASH_HORNS, CHAMP_CHARGE_HORNS, musRest(8), seqShift(seqOctave(seqBars(CHAMP_THEME, 8, 16), -1), 2), CHAMP_FANFARE_HORNS,
        'g4.4 bb4.4 | g4.4 bb4.4 | f4.4 bb4.4 | f4.4 a4.4 | g4.4 d5.4 | eb5.4 g4.4 | eb5.4 ab4.4 | e4.4 g4.4', seqBars(CHAMP_HORNS, 24, 40)].join('|') },
    { name: 'Fuzz', wave: 'fuzz', v: 0.028,
      mel: [musRest(16), CHAMP_SOLO, musRest(12), seqOctave(seqBars(CHAMP_CHARGE, 4, 8), -1), musRest(40), seqOctave(CHAMP_PEAK, -1)].join('|') },
    { name: 'Bells', wave: 'bell', v: 0.04,
      mel: [seqBars(CHAMP_BELLS, 0, 24), musRest(7), 'g6.2 b6.2 d7.2 g7.2', musRest(7), 'a6.2 c#7.2 e7.2 a7.2', seqShift(seqBars(CHAMP_BELLS, 0, 16), 2),
        'd7.4 a6.4 | b6.4 g6.4 | f#6.4 a6.4 | c#7.4 e7.4 | d7.4 bb6.4 | e7.4 c7.4 | f#7.4 d7.4 | d7.8',
        'd7.4 bb6.4 | eb7.4 bb6.4 | d7.4 f6.4 | f7.4 c7.4 | r.8 | r.8 | eb7.4 c7.4 | e7.4 g7.4', seqBars(CHAMP_BELLS, 24, 40)].join('|') }] });
/* Crake's battles: his own furious C# minor theme, about two minutes long. A distorted guitar chugs a riff that
   grinds up a half step at the end of every bar, the melody leans on the dark Phrygian D, and the drums hammer away.
   1. It opens on the guitar alone before the drums crash in under a rising run, then the theme.
   2. The breakdown: a slow, crushing half-time riff with an out-of-tune music box tinkling over the top; the lead
      creeps back in a half step at a time and a snare roll gathers it all up.
   3. The chase: double-time drums and a racing sixteenth-note melody down the C#m-B-A-G# steps.
   4. The duel: the lead and a fuzz guitar trade two-bar phrases, then lock together in harmony.
   5. The taunt: everything drops to a creeping half-time crawl, the lead mutters down low and the music box sings
      Crake's mocking little tune high above it.
   6. The theme again, a half step higher, as if the whole song had ground up like its riff, with the fuzz doubling
      the second half.
   7. The climax: the kick drum doubles up and the fuzzed lead roars the melody an octave down.
   8. Crake's last laugh: the opening notes of the theme blown up huge and slow over the crushing riff, the music box
      ringing out, and a chromatic slide back down to the top. */
const CRAKE_A = 'c#5.1 c#5.1 e5.1 g#5.1 c#6.2 b5.1 g#5.1 | a5.2 f#5.1 d5.1 a5.2 d6.2 | g#5.1 e5.1 c#5.1 e5.1 g#5.1 b5.1 c#6.2 | d6.3 c#6.1 a5.2 f#5.2 |' +
  'e5.1 a5.1 c#6.1 e6.1 d6.2 c#6.2 | c6.2 g#5.1 d#5.1 c6.2 d#6.2 | f#5.1 a5.1 c#6.1 f#6.1 e6.2 c#6.2 | d#6.0.5 c6.0.5 g#5.0.5 f#5.0.5 d#5.0.5 c5.0.5 g#4.1 g#5.4 |' +
  'c#6.2 e6.1 c#6.1 a5.2 e6.2 | d#6.2 f#6.1 d#6.1 b5.2 f#6.2 | g#6.3 f#6.1 e6.2 c#6.2 | e6.1 d#6.1 c#6.1 b5.1 c#6.4 |' +
  'a5.1 c#6.1 e6.1 a6.1 g#6.2 e6.2 | f#6.1 d#6.1 b5.1 d#6.1 f#6.2 a6.2 | g#6.2 f#6.1 d#6.1 c6.2 g#5.2 | c6.0.5 d6.0.5 d#6.0.5 f#6.0.5 g#6.4 r.2';
const CRAKE_B = 'r.8 | r.8 | c#5.4 d5.4 | c#5.4 g#4.4 | d5.4 f#5.4 | a5.4 g#5.2 f#5.2 | g#5.4 c6.4 | d#6.2 d6.2 c#6.2 c6.2';
const CRAKE_C = 'a6.2 f#6.1 c#6.1 f#6.2 a6.2 | g#6.2 d#6.1 c6.1 d#6.2 g#6.2 | e6.1 g#6.1 c#7.2 b6.1 g#6.1 e6.2 | c#7.2 a6.1 e6.1 a6.2 c#7.2 |' +
  'c#7.1 b6.1 a6.1 f#6.1 a6.2 c#7.2 | d7.2 a6.1 f#6.1 d6.2 f#6.2 | d#6.1 f#6.1 g#6.1 c7.1 d#7.2 c7.2 | g#6.0.5 f#6.0.5 d#6.0.5 d6.0.5 c#6.0.5 c6.0.5 g#5.0.5 g5.0.5 g#5.4';
// the chase: racing sixteenths down C#m, B, A and G#
const CRAKE_D = 'c#6.0.5 b5.0.5 g#5.0.5 e5.0.5 c#5.1 e5.1 g#5.1 c#6.1 b5.1 g#5.1 | b5.0.5 a5.0.5 f#5.0.5 d#5.0.5 b4.1 d#5.1 f#5.1 b5.1 a5.1 f#5.1 |' +
  'a5.0.5 g#5.0.5 e5.0.5 c#5.0.5 a4.1 c#5.1 e5.1 a5.1 g#5.1 e5.1 | g#5.1 c6.1 d#6.1 g#6.1 f#6.0.5 d#6.0.5 c6.0.5 g#5.0.5 c6.2 |' +
  'e6.2 d#6.1 c#6.1 g#5.2 c#6.2 | d#6.2 c#6.1 b5.1 f#5.2 b5.2 | c#6.1 e6.1 a6.2 g#6.1 e6.1 c#6.2 | c7.1 a#6.1 g#6.1 f#6.1 d#6.1 c6.1 g#5.2';
// the duel: the lead and the fuzz guitar trade phrases (each rests while the other plays), then play together a third apart
const CRAKE_DUEL_LEAD = 'f#5.1 a5.1 c#6.1 f#6.1 e6.0.5 c#6.0.5 a5.1 c#6.2 | a6.2 g#6.1 f#6.1 c#6.2 a5.2 | r.8 | r.8 |' +
  'a5.0.5 c#6.0.5 e6.0.5 a6.0.5 g#6.1 e6.1 c#6.1 e6.1 a6.2 | r.8 | d#6.0.5 f#6.0.5 b6.0.5 f#6.0.5 d#6.0.5 b5.0.5 f#5.0.5 d#5.0.5 b5.4 | b5.1 d#6.1 f#6.1 a6.1 b6.4';
const CRAKE_DUEL_FUZZ = 'r.8 | r.8 | g#5.1 b5.1 d#6.1 g#6.1 f#6.0.5 d#6.0.5 b5.1 d#6.2 | b6.2 a#6.1 g#6.1 d#6.2 b5.2 |' +
  'r.8 | a5.0.5 c#6.0.5 e6.0.5 a6.0.5 b6.1 a6.1 e6.1 c#6.1 a5.2 | b5.0.5 d#6.0.5 f#6.0.5 d#6.0.5 b5.0.5 f#5.0.5 d#5.0.5 b4.0.5 f#5.4 | f#5.1 b5.1 d#6.1 f#6.1 d#6.4';
// the taunt: the lead mutters down low while the music box sings above
const CRAKE_E = 'c#4.2 r.2 c#4.2 d4.2 | c#4.4 g#3.4 | d4.2 r.2 d4.2 d#4.2 | d4.4 a3.4 | e4.2 r.2 e4.2 f4.2 | e4.4 c#4.4 | d#4.2 r.2 d#4.2 e4.2 | d#4.2 d4.2 c#4.2 c4.2';
const CRAKE_E_BOX = 'c#7.2 g#6.2 e6.2 g#6.2 | c#7.2 d7.2 c#7.4 | d7.2 a6.2 f#6.2 a6.2 | d7.2 d#7.2 d7.4 | e7.2 c#7.2 g#6.2 e6.2 | g#6.2 a6.2 g#6.4 | g#6.2 c7.2 d#7.2 c7.2 | d#7.2 d7.2 c#7.2 c7.2';
// Crake's last laugh: the theme's opening blown up huge and slow
const CRAKE_O = 'c#6.4 e6.4 | d6.4 f#6.4 | g#6.4 e6.4 | a6.4 f#6.2 d6.2 | e6.2 c#6.2 a5.2 c#6.2 | d#6.2 c6.2 g#5.2 c6.2 | e6.2 a6.2 c#7.4 | c7.4 g#6.0.5 g6.0.5 f#6.0.5 f6.0.5 e6.0.5 d#6.0.5 d6.0.5 c6.0.5';
const CRAKE_BOX_B = 'c#7.2 e7.2 g#6.2 e7.2 | c#7.4 r.4 | g#6.2 c#7.2 e7.2 d#7.2 | c#7.4 r.4 | d7.2 f#7.2 a6.2 f#7.2 | d7.4 r.4 | c7.2 d#7.2 g#6.2 d#7.2 | c7.4 r.4';
const CRAKE_HARM = { A: 'e5.8 | f#5.8 | e5.8 | f#5.8 | c#5.8 | c5.8 | a4.8 | c5.8 | e5.8 | f#5.8 | g#5.8 | e5.8 | e5.8 | d#5.8 | d#5.8 | c5.8',
  B: 'r.8 | r.8 | g#4.8 | g#4.8 | a4.8 | a4.8 | c5.8 | d#5.8', C: 'f#5.8 | g#5.8 | g#5.8 | e5.8 | f#5.8 | f#5.8 | g#5.8 | c5.8',
  D: 'e5.4 g#5.4 | d#5.4 f#5.4 | c#5.4 e5.4 | c5.4 d#5.4 | e5.4 g#5.4 | d#5.4 f#5.4 | c#5.4 e5.4 | c5.4 d#5.4',
  duel: 'c#5.8 | c#5.8 | d#5.8 | d#5.8 | e5.8 | e5.8 | d#5.8 | d#5.8', E: 'g#4.8 | g#4.8 | a4.8 | a4.8 | g#4.8 | g#4.8 | c5.8 | c5.8',
  O: 'g#4.8 | a4.8 | g#4.8 | a4.8 | c#5.8 | c5.8 | c#5.8 | c5.4 d#5.4' };
const CRAKE_CHORDS_A = 'C#m D C#m D A G# F#m G# A B C#m C#m A B G# G#', CRAKE_CHORDS_B = 'C#m C#m C#m C#m D D G# G#', CRAKE_CHORDS_C = 'F#m G# C#m A F#m D G# G#';
const CRAKE_CHORDS_D = 'C#m B A G# C#m B A G#', CRAKE_CHORDS_DUEL = 'F#m F#m G#m G#m A A B B', CRAKE_CHORDS_E = 'C#m C#m D D C#m C#m G# G#', CRAKE_CHORDS_O = 'C#m D C#m D A G# A G#';
const CRAKE_CHORDS_A2 = chordShift(CRAKE_CHORDS_A, 1);
const CRAKE_RIFF = { chug: 'R.0.5 R.0.5 R.0.5 r.0.5 R.0.5 R.0.5 R.0.5 r.0.5 R.0.5 R.0.5 R.0.5 r.0.5 H.1 R.1', crush: 'R.2 r.1 R.1 H.2 R.2', drive: 'R.0.5 R.0.5 R.1 R.0.5 R.0.5 R.1 R.0.5 R.0.5 R.1 H.1 R.1' };
TRACKS.crake = buildTrack({ bpm: 180, mv: 0.07, harmWave: 'p25', hv: 0.03, av: 0.015, dv: 0.055,
  bassPat: [0, 0, 12, 0, 0, 12, 1, 0], arpPat: [5, 4, 3, 2, 1, 0, 1, 2],
  drumPat: 'kxskkxsx|kxskkxst|kxskktss|k...s...|k..ks..t|ssssssssssssssss|kkskkksk|tttttttt|........|k.k.k.k.',
  drumSeq: '0001000200010002' + '33443345' + '66666667' + '00010007' + '34343435' + '6666666266666665' + '66666667' + '33331115',
  dyn: '1 '.repeat(16) + '0.85 0.85 0.9 0.9 0.95 1 1.05 1.12 ' + '1.1 '.repeat(8) + '1.05 '.repeat(8) + '0.8 0.8 0.82 0.85 0.88 0.92 0.97 1.05 ' +
    '1.1 '.repeat(16) + '1.2 '.repeat(8) + '1.15 '.repeat(8),
  intro: { chords: 'C#m C#m D C#m', drumSeq: '8895',
    mel: 'r.8 | r.8 | r.8 | c#5.0.5 d5.0.5 e5.0.5 f#5.0.5 g#5.0.5 a5.0.5 b5.0.5 c6.0.5 c#6.4', harm: 'r.8 | r.8 | r.8 | r.8' },
  chords: [CRAKE_CHORDS_A, CRAKE_CHORDS_B, CRAKE_CHORDS_D, CRAKE_CHORDS_DUEL, CRAKE_CHORDS_E, CRAKE_CHORDS_A2, CRAKE_CHORDS_C, CRAKE_CHORDS_O].join(' '),
  mel: [CRAKE_A, CRAKE_B, CRAKE_D, CRAKE_DUEL_LEAD, CRAKE_E, seqShift(CRAKE_A, 1), CRAKE_C, CRAKE_O].join('|'),
  harm: [CRAKE_HARM.A, CRAKE_HARM.B, CRAKE_HARM.D, CRAKE_HARM.duel, CRAKE_HARM.E, seqShift(CRAKE_HARM.A, 1), CRAKE_HARM.C, CRAKE_HARM.O].join('|'),
  parts: [
    { name: 'Guitar', wave: 'drive', v: 0.03, intro: chordRiff('C#m C#m D', CRAKE_RIFF.chug, 2) + '|' + chordRiff('C#m', 'R.2 r.6', 2),
      mel: [chordRiff(CRAKE_CHORDS_A, CRAKE_RIFF.chug, 2), chordRiff(CRAKE_CHORDS_B, CRAKE_RIFF.crush, 2), chordRiff(CRAKE_CHORDS_D, CRAKE_RIFF.drive, 2),
        chordRiff(CRAKE_CHORDS_DUEL, CRAKE_RIFF.chug, 2), chordRiff(CRAKE_CHORDS_E, CRAKE_RIFF.crush, 2), chordRiff(CRAKE_CHORDS_A2, CRAKE_RIFF.chug, 2),
        chordRiff(CRAKE_CHORDS_C, CRAKE_RIFF.drive, 2), chordRiff(CRAKE_CHORDS_O, CRAKE_RIFF.crush, 2)].join('|') },
    { name: 'Music Box', wave: 'musicbox', v: 0.045, echo: [0.25, 0.3, 2],
      mel: [musRest(16), CRAKE_BOX_B, musRest(16), CRAKE_E_BOX, musRest(24), musRest(4), 'e7.2 c#7.2 a6.2 c#7.2 | d#7.2 c7.2 g#6.2 c7.2 | e7.4 c#7.4 | c7.8'].join('|') },
    { name: 'Fuzz', wave: 'fuzz', v: 0.028,
      mel: [musRest(28), seqOctave(seqBars(CRAKE_D, 4, 8), -1), CRAKE_DUEL_FUZZ, musRest(16), seqOctave(seqShift(seqBars(CRAKE_A, 8, 16), 1), -1),
        seqOctave(CRAKE_C, -1), seqOctave(CRAKE_O, -1)].join('|') }] });

/* --- looks, emblem, tiles, battle backdrops -------------------------------- */
Object.assign(LOOKS, {
  sleet: { skin: '#f0d0b8', hair: '#e8f0f8', shirt: '#6aa8d8', pants: '#2a3a5a', shoes: '#f2f2f2', scarf: '#ffffff', long: true },
  vesper: { skin: '#d8b098', hair: '#4a2a6a', shirt: '#3a2a5a', pants: '#2a2040', shoes: '#1a1428', hat: '#2a2040', band: '#9ae8ff' },
  pearl: { skin: '#c88a60', hair: '#f0d070', shirt: '#3ab0c8', pants: '#1a5a7a', shoes: '#f0e8d0', long: true },
  ridge: { skin: '#b87a50', hair: '#6a6a6a', shirt: '#8a4a2a', pants: '#4a4a3a', shoes: '#3a2a1a', hat: '#a87a4a', band: '#3a2a1a' }
});
LODGE_EMBLEMS.council = pp => {
  for (const [x, y, a] of [[7, 14, -0.9], [10, 8, -0.4], [14, 4, 0], [33, 14, 0.9], [30, 8, 0.4], [26, 4, 0]]) pp.e(x, y, 2.2, 4.5, '#5aa05a', a);
  pp.star(20, 10, 9, '#f8e070'); pp.ci(20, 10, 2.5, '#ffffff');
};
Object.assign(TILE, { Q: { walk: 1 }, J: {}, A: {}, E: {} });
const LEAGUE_TILES = {
  Q(R) { R(0, 0, 16, 16, '#2a2440'); R(0, 0, 16, 1, '#3a3458'); R(0, 0, 1, 16, '#3a3458'); R(4, 5, 1, 1, '#8a7ac8'); R(11, 10, 1, 1, '#8a7ac8'); R(13, 3, 1, 1, '#f8e070'); },
  J(R) { LEAGUE_TILES.Q(R); R(4, 2, 8, 14, '#4a3a6a'); R(4, 2, 2, 14, '#6a5a9a'); R(5, 0, 6, 2, '#4a3a6a'); R(7, 6, 2, 4, '#9ae8ff'); R(7, 5, 2, 1, '#e0fcff'); },
  A(R, g) {
    R(0, 0, 16, 16, '#d6eef2'); R(0, 0, 16, 1, '#b4d6e0'); R(0, 8, 16, 1, '#b4d6e0');
    const pp = new Painter(16); pp.ln([8, 16, 8, 6], 2, '#e8706a'); pp.ln([8, 10, 3, 4], 1.6, '#e8706a'); pp.ln([8, 9, 13, 3], 1.6, '#e8706a');
    pp.ci(3, 4, 1.6, '#f8a890'); pp.ci(13, 3, 1.6, '#f8a890'); pp.ci(8, 5, 1.8, '#f8a890'); g.drawImage(pp.done(true), 0, 0);
  },
  E(R) {
    R(0, 0, 16, 16, '#ecebe4'); R(0, 0, 8, 8, '#dedcd2'); R(8, 8, 8, 8, '#dedcd2');
    R(3, 0, 10, 16, '#f4f0e6'); R(3, 0, 2, 16, '#ffffff'); R(11, 0, 2, 16, '#d6d0c2'); R(2, 0, 12, 2, '#e8c860'); R(2, 14, 12, 2, '#e8c860');
  }
};
const _baseTileImg = tileImg;
tileImg = function (ch, theme, frame = 0, variant = 0) {
  if (!LEAGUE_TILES[ch]) return _baseTileImg(ch, theme, frame, variant);
  const key = 'league' + ch;
  if (TILE_CACHE[key]) return TILE_CACHE[key];
  const c = mkCanvas(16, 16), g = c.getContext('2d');
  LEAGUE_TILES[ch]((x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); }, g);
  return TILE_CACHE[key] = c;
};
Object.assign(BG_EXTRA, {
  night: { sky: ['#14102a', '#3a2a5a'], far: '#2a2044', ground: '#3a3058', stripe: '#342a50', plat: '#4a3e70', rim: '#2a2244', hi: '#6a5a98',
    deco(R, g) { for (let i = 0; i < 60; i++) R((i * 89) % W, (i * 37) % 64, 1, 1, i % 7 ? '#c8c0f0' : '#f8e070'); g.fillStyle = '#f0ecd8'; g.beginPath(); g.arc(202, 18, 8, 0, 7); g.fill(); g.fillStyle = '#1a1532'; g.beginPath(); g.arc(207, 15, 7, 0, 7); g.fill(); } },
  council: { sky: ['#e8dcc0', '#f6f0e2'], far: '#a8946a', ground: '#ecebe4', stripe: '#dedcd2', plat: '#d6c8a8', rim: '#b4a27c', hi: '#f4ecd8',
    deco(R) { for (let x = 6; x < W; x += 50) { R(x, 0, 12, 72, '#f4f0e6'); R(x, 0, 3, 72, '#ffffff'); R(x - 2, 0, 16, 4, '#e8c860'); } for (let x = 28; x < W; x += 100) { R(x, 4, 18, 30, '#3a4a7a'); R(x + 7, 12, 4, 4, '#f8e070'); R(x, 34, 9, 4, '#3a4a7a'); R(x + 9, 34, 9, 4, '#3a4a7a'); } } }
});

/* --- the Council ----------------------------------------------------------- */
// a team entry with some signature moves, topped up from the species' own learnset
function mv(sp, lvl, ...extra) {
  const learned = [];
  for (const [l, id] of SPECIES[sp].learn) if (l <= lvl && !extra.includes(id) && !learned.includes(id)) learned.push(id);
  return [sp, lvl, extra.length >= 4 ? extra.slice(0, 4) : extra.concat(learned.slice(-(4 - extra.length)))];
}
const rematch = () => G.flags.champion ? 6 : 0;
const COUNCIL = [
  { id: 'sleet', name: 'Sleet', look: 'sleet', floor: 'g', pillar: 'X', bg: 'snow', title: 'Councillor of the High Country',
    team: b => [mv('frostbark', 53 + b, 'icicledrop'), mv('coolabox', 53 + b, 'icicledrop'), mv('bergalith', 54 + b), mv('wombolith', 54 + b, 'blizzard'), mv('hibernox', 56 + b, 'blizzard', 'icicledrop')],
    intro: ['Sleet: Welcome to the Ranger Council. I\'m Sleet, Councillor of the High Country.', 'Sleet: Up here the cold tests everything. Patience. Endurance. Nerve.', 'Sleet: Let\'s see if your team can survive a mountain winter.'],
    rematch: ['Sleet: Back again, Champion? The snow has been waiting for you.'],
    win: 'Sleet: You thawed my whole team. Impressive.',
    won: ['Sleet: Go on through. Vesper is next, and Vesper is nothing like me.'],
    after: 'Sleet: The next chamber is through that door. Stay warm.' },
  { id: 'vesper', name: 'Vesper', look: 'vesper', floor: 'Q', pillar: 'J', bg: 'night', title: 'Councillor of the Old Stories',
    team: b => [mv('minmirage', 54 + b, 'eerieglow'), mv('wraithgum', 54 + b, 'wraithwail'), mv('dreadrop', 55 + b, 'spiritgrip'), mv('yowrath', 56 + b), mv('willywraith', 57 + b, 'ancientecho', 'wraithwail')],
    intro: ['Vesper: Ahh, a new face by candlelight. I am Vesper, Councillor of the Old Stories.', 'Vesper: Every Wildling carries a story older than the hills. Mine carry the oldest of all.', 'Vesper: Shall we tell one together? Do mind it doesn\'t end with you.'],
    rematch: ['Vesper: The Champion returns! Every legend deserves a sequel.'],
    win: 'Vesper: Bravo! What a tale that was.',
    won: ['Vesper: Pearl awaits you in the next chamber. Do bring a towel.'],
    after: 'Vesper: Every great story needs a next chapter. Yours is through that door.' },
  { id: 'pearl', name: 'Pearl', look: 'pearl', floor: 'q', pillar: 'A', bg: 'tide', title: 'Councillor of the Reef',
    team: b => [mv('tidemane', 55 + b), mv('mantaurora', 55 + b), mv('octavenom', 56 + b), mv('crocodread', 56 + b), mv('breachorus', 57 + b)],
    intro: ['Pearl: G\'day! I\'m Pearl, Councillor of the Reef. I spend more time underwater than on dry land!', 'Pearl: The reef is the most beautiful place in the Reach, and the most dangerous.', 'Pearl: Let\'s dive in!'],
    rematch: ['Pearl: Champion! The swell\'s up today. Paddle out with me!'],
    win: 'Pearl: Wow! Swept clean away.',
    won: ['Pearl: You\'re the real deal. Only Ridge stands between you and the Champion now!'],
    after: 'Pearl: Ridge is next. Don\'t let the gruff act fool you. ...Actually, it\'s not an act.' },
  { id: 'ridge', name: 'Ridge', look: 'ridge', floor: 'u', pillar: 'k', bg: 'dry', title: 'Councillor of the Outback',
    team: b => [mv('dromornox', 56 + b), mv('cathedrite', 56 + b), mv('ochrelith', 57 + b), mv('boomeroo', 57 + b), mv('aeonox', 58 + b)],
    intro: ['Ridge: Hmph. So you\'re the one carving through my Council.', 'Ridge: Name\'s Ridge. I run cattle on a station the size of a small country, and my Wildlings are as tough as the land.', 'Ridge: Nobody gets past me without earning it. Come on, then!'],
    rematch: ['Ridge: You again. Good. I\'ve been training.'],
    win: 'Ridge: ...Well, I\'ll be.',
    won: ['Ridge: You earned that. The Champion\'s waiting in the last chamber.', 'Ridge: Reckon you\'ll be surprised.'],
    after: 'Ridge: Through the door. Don\'t keep the Champion waiting.' }
];
COUNCIL.forEach(C => {
  TRAINERS[C.id] = { cls: 'Councillor', name: C.name, look: C.look, money: 160, leader: true, music: 'elite', items: ['super', 'super'], team: () => C.team(rematch()), win: C.win };
});
// the last battle of the story, and the hardest: the highest levels in the game and every Wildling fully grown.
// His Dinglet from the Saltbush Trail is a Moonhowl now; Aquilarch (his pseudo-legendary) leads the way home
TRAINERS.kestrelC = { cls: 'Champion', name: 'Kestrel', look: 'kestrel', money: 250, leader: true, music: 'champion', items: ['super', 'super', 'super', 'super'],
  team: () => { const b = rematch(); return [mv('starmaw', 57 + b), mv('thylaspectre', 58 + b), mv('australis', 58 + b), mv('moonhowl', 59 + b), mv('megalanox', 59 + b), mv('aquilarch', 61 + b)]; },
  win: 'Kestrel: ...That\'s it. That\'s the one.' };
TRAINERS.rival5 = { cls: 'Rival', name: 'Jarrah', look: 'rival', money: 90, items: ['super'],
  team: () => [['grinokka', 50], ['voltglider', 50], [jarrahSixth(), 51], [evolvedFor(jarrahPseudo(), 51), 51], [evolvedFor(jarrahMate(), 51), 51], [evolvedFor(G.rivalStarter || 'koalip', 54), 54]],
  win: 'Jarrah: Every single time! How?!' };

/* --- Council chambers ------------------------------------------------------ */
const ROOM_T = [
  'wwwwwwMwwwwww', 'pppppp_pppppp', 'ffffff_ffffff', 'ffffff_ffffff', 'fpffff_ffffpf', 'ffffff_ffffff', 'ffffff_ffffff', 'fpffff_ffffpf',
  'ffffff_ffffff', 'ffffff_ffffff', 'fpffff_ffffpf', 'ffffff_ffffff', 'ffffff_ffffff', 'fpffff_ffffpf', 'ffffff_ffffff', 'ffffffMffffff'
];
const sealedDoor = { x: 6, y: 15, w: 1, h: 1, run: async () => { await say('The door behind you has sealed shut. The only way is forward!'); await moveEnt(World.player, 'up'); } };
function roomRows(floor, pillar, champ) {
  const rows = ROOM_T.map(r => r.replace(/f/g, floor).replace(/p/g, pillar).replace(/_/g, 'r'));
  if (champ) rows[0] = 'wwwWwwwwwWwww';
  return rows;
}
COUNCIL.forEach((C, k) => {
  const i = k + 1, next = i < 4 ? 'council' + (i + 1) : 'councilC';
  MAPS['council' + i] = {
    name: C.name + '\'s Chamber', indoor: true, music: 'council', bg: C.bg, rows: roomRows(C.floor, C.pillar),
    warps: [{ x: 6, y: 0, to: next, tx: 6, ty: 14, dir: 'up' }],
    npcs: [
      { id: C.id, x: 6, y: 2, dir: 'down', look: C.look, cond: () => (G.flags.council || 0) < i, talk: () => councilTalk(i) },
      { id: C.id + 'X', x: 8, y: 2, dir: 'left', look: C.look, cond: () => (G.flags.council || 0) >= i, text: [C.after] }
    ],
    triggers: [sealedDoor]
  };
});
MAPS.councilC = {
  name: 'Champion\'s Chamber', indoor: true, music: 'council', bg: 'council', rows: roomRows('-', 'E', true),
  warps: [],
  npcs: [{ id: 'kestrelC', x: 6, y: 2, dir: 'down', look: 'kestrel', talk: () => championTalk() }],
  triggers: [sealedDoor]
};
MAPS.councilhall = {
  name: 'Council Hall', indoor: true, music: 'council', bg: 'council',
  rows: ['wwWwwMwwWww', 'B____r____B', '_Hccc_cccc_', '_____r_____', 'p____r____p', '_____r_____', '_bb__r__bb_', '_____r_____', '_____M_____'],
  warps: [{ x: 5, y: 8, to: 'summit', tx: 11, ty: 7, dir: 'down' }, { x: 5, y: 0, to: 'council1', tx: 6, ty: 14, dir: 'up' }],
  npcs: [
    { id: 'nurse', x: 3, y: 1, dir: 'down', look: 'ranger', talk: () => nurseTalk() },
    { id: 'clerk', x: 7, y: 1, dir: 'down', look: 'clerk', talk: () => clerkTalk(LATE_STOCK) },
    { id: 'steward', x: 6, y: 3, dir: 'left', look: 'aide', text: () => G.flags.champion
      ? ['Steward: Welcome back, Champion. The Councillors train harder every time you visit.']
      : ['Steward: Welcome to the Council Hall. Four Councillors and the Champion wait beyond that door.', 'Steward: Beat all five in a row and your name goes in the Hall of Fame. Lose, and you start again from the first chamber.'] }
  ],
  triggers: [{ x: 5, y: 2, w: 1, h: 1, run: async () => {
    if (await ask('Challenge the Ranger Council? There\'s no turning back once you go in.') !== 0) { await moveEnt(World.player, 'down'); return; }
    G.flags.council = 0;
    await say('Steward: Good luck, ranger. The Council is waiting.');
  } }]
};

async function councilTalk(i) {
  const C = COUNCIL[i - 1], e = World.ent(C.id), p = World.player;
  if ((G.flags.council || 0) >= i) { await say(C.after); return; }
  if ((G.flags.council || 0) !== i - 1) { G.flags.council = i - 1; }
  for (const s of G.flags.champion ? C.rematch : C.intro) await say(s);
  const res = await startBattle({ trainer: C.id });
  if (res !== 'win') return;
  G.flags.council = i;
  for (const s of C.won) await say(s);
  if (e) {
    const d = p.x > e.x ? 'left' : 'right';
    await moveEnt(e, d); await moveEnt(e, d); e.dir = d === 'left' ? 'right' : 'left';
  }
  sfx('door');
  await say('The door at the back of the chamber swings open.');
}

async function championTalk() {
  const k = World.ent('kestrelC'), p = World.player, first = !G.flags.champion;
  if (first) {
    await say('Kestrel: Well, well. Took you long enough, {P}.');
    await say('Kestrel: Surprised? Every Chief Ranger spends years out in the field before taking this chair. I just never really stopped.');
    await say('Kestrel: I\'ve watched you since the Saltbush Trail. The Snare Gang, Crake, all of it. You never once took the easy road.');
    if (G.flags.thylarion) await say('Kestrel: And you even calmed the Thylarion. Not even I managed that.');
    await say('Kestrel: I\'m the Chief Ranger of the Southern Reach, and the Champion of the Ranger Council. One more battle, and that title is yours.');
    await say('Kestrel: Don\'t hold back. I certainly won\'t!');
  } else {
    await say('Kestrel: Back to defend your title, Champion? Good. I\'ve been looking forward to this.');
    await say('Kestrel: No holding back. Let\'s fly!');
  }
  const res = await startBattle({ trainer: 'kestrelC' });
  if (res !== 'win') return;
  G.flags.council = 0;
  G.flags.champion = true;
  G.flags.champWins = (G.flags.champWins || 0) + 1;
  G.hof = (G.hof || []).concat([{ party: G.party.map(m => [m.sp, m.lvl]), time: G.time }]);
  if (first) {
    await say('Kestrel: You\'re the new Champion of the Southern Reach, {P}!');
    await say('Kestrel: Don\'t worry about me. I\'ll be out on the tracks again before you know it. That\'s where I\'m happiest anyway.');
    const b = spawnNear('banksiaH', { look: 'banksia', dir: 'up' }, [[-1, 2], [-2, 1], [-1, 1]]);
    const j = spawnNear('jarrahH', { look: 'rival', dir: 'up' }, [[1, 2], [2, 1], [1, 1]]);
    await approach(b); await approach(j);
    await say('Banksia: {P}! We came as fast as we could. Oh, I\'m so proud of you!');
    await say('Jarrah: Champion?! Of course it\'s you. ...Congratulations. I mean it.');
    await say('Jarrah: But I\'m coming for that title one day. Just you wait!');
    if (k) faceTo(k, p);
    await say('Kestrel: Come on, all of you. There\'s one more room. Every Champion\'s name goes up in the Hall of Fame.');
  } else {
    await say('Kestrel: Still the Champion. I\'d expect nothing less.');
  }
  // becoming Champion ends Chapter 3 and the game. The Thylarion always comes first now (the
  // Snowy Mountains only open once it's caught); the check stays for saves from before that
  const last = first && !!G.flags.thylarion;
  await hallOfFame(last);
  World.removeEnt('banksiaH'); World.removeEnt('jarrahH');
  await warpTo('summit', 11, 7, 'down');
  await say(first ? 'Ranger: Champion {P}! The whole Reach is talking about you. Come back and defend your title any time!' : 'Ranger: Another win for the Champion!');
  if (first) {
    // the post-game legend
    sfx('radio'); await wait(30);
    await say('Bzzt... Your Field Radio crackles. It\'s Mum!');
    await say('Mum: Champion! I always knew it, love. Now, folk at Billabong Bend keep hearing something huge booming in the billabong at night. Pop home and have a look when you can!');
  }
  if (last) await say('Thanks for playing Wildbound! Keep exploring the Southern Reach and fill your Field Journal.');
  else if (first) await say(G.flags.gorgeCrake ? 'Far away past the Red Centre, the Thylarion is still waiting for you in Ancient Gorge.'
    : 'One journey is left: Crake is still loose, and he\'s heading for Ancient Gorge and the Thylarion. Take the Red Centre Track north of Harbour Heights!');
}

async function hallOfFame(last) {
  await fadeOut(40);
  const prev = Game.scene;
  Game.scene = EndScene; EndScene.t = 0; EndScene.chapter = 'hof'; EndScene.last = !!last; Sound.play('ending');
  await fadeIn(40);
  await waitPress();
  await fadeOut(30);
  Game.scene = prev;
  await fadeIn(10);
}
const _endDraw = EndScene.draw;
EndScene.draw = function () {
  if (this.chapter !== 'hof') return _endDraw.call(this);
  for (let y = 0; y < H; y++) { const t = y / H; ctx.fillStyle = rgb2hex(Math.round(lerp(42, 20, t)), Math.round(lerp(34, 22, t)), Math.round(lerp(72, 40, t))); ctx.fillRect(0, y, W, 1); }
  for (let i = 0; i < 40; i++) { const x = (i * 131) % W, y = (i * 71) % 190; if (((this.t >> 3) + i) % 7) { ctx.fillStyle = i % 4 ? '#f8e070' : '#ffffff'; ctx.fillRect(x, y, 1, 1); } }
  drawTextC('HALL OF FAME', 128, 10, '#f8e070', '#2a1418');
  drawTextC('Champion ' + G.name + '!', 128, 30, '#f6e8d0', null, FONT_SM);
  G.party.forEach((m, i) => {
    const cx = 48 + (i % 3) * 80, cy = 40 + Math.floor(i / 3) * 52;
    drawMonNoStage(monArt(m.sp, 'icon'), m.sp, cx - 16, cy + (((this.t >> 4) + i) & 1));
    drawTextC(SPECIES[m.sp].name, cx, cy + 34, '#f6e8d0', null, FONT_SM);
    drawTextC('Lv. ' + m.lvl, cx, cy + 42, '#c8c0e0', null, FONT_SM);
  });
  drawTextC(`Seen ${countFlags(G.seen)}   Bonded ${countFlags(G.caught)}   Time ${fmtTime(G.time)}`, 128, 148, '#c8c0e0', null, FONT_SM);
  const defences = G.flags.champWins > 1;
  drawTextC(defences ? `Title defences: ${G.flags.champWins - 1}` : 'The Southern Reach has a new Champion!', 128, 159, '#f4b840', null, FONT_SM);
  // the end of Chapter 3 and of the game, or a pointer to the legend still waiting
  if (this.last) drawTextC('THE END', 128, 170, '#f4b840', '#2a1418');
  else if (!defences && !G.flags.thylarion) drawTextC('A legend still waits in Ancient Gorge...', 128, 171, '#f6e8d0', null, FONT_SM);
  if ((this.t >> 5) & 1) drawTextC('Press A to keep exploring', 128, 182, '#b8a8c8', null, FONT_SM);
};

/* --- Ranger's Summit --------------------------------------------------------- */
(function buildSummit() {
  const g = [];
  for (let y = 0; y < 16; y++) { const row = []; for (let x = 0; x < 24; x++) row.push(x < 2 || x > 21 || y === 0 || y === 15 ? 'T' : '.'); g.push(row); }
  for (let y = 7; y <= 15; y++) { g[y][11] = '='; g[y][12] = '='; }
  for (let x = 11; x <= 19; x++) g[8][x] = '=';
  g[7][18] = '='; g[7][19] = '=';
  for (const [x, y] of [[3, 3], [20, 13], [6, 9], [16, 12], [4, 7]]) g[y][x] = 'o';
  for (const [x, y] of [[3, 12], [4, 12], [3, 13], [4, 13], [5, 13], [19, 10], [20, 10], [20, 11], [15, 13], [8, 13]]) g[y][x] = 'T';
  g[9][9] = 'S';
  MAPS.summit = {
    name: 'Ranger\'s Summit', music: 'title', theme: 'snow', bg: 'snow', border: 'T', rows: g.map(r => r.join('')),
    warps: [{ x: 11, y: 15, to: 'route12', tx: 10, ty: 1, dir: 'down' }, { x: 12, y: 15, to: 'route12', tx: 11, ty: 1, dir: 'down' }],
    buildings: [
      { type: 'lodge', x: 8, y: 1, roof: '#3a4a7a', emblem: 'council', to: ['councilhall', 5, 7] },
      { type: 'station', x: 16, y: 2, to: ['summitS', 5, 7] }
    ],
    signs: { '9,9': 'RANGER\'S SUMMIT\nHome of the Ranger Council' },
    npcs: [
      { id: 'sumguide', x: 10, y: 7, dir: 'right', look: 'ranger', text: () => G.flags.champion
        ? ['Ranger: Welcome back, Champion! The Council is ready for a rematch whenever you are.']
        : ['Ranger: That\'s the Council Hall, home of the Ranger Council.', 'Ranger: Four Councillors and the Champion. Beat all five in a row and you\'ll be Champion of the Southern Reach.'] },
      { id: 'sumold', x: 6, y: 11, dir: 'down', look: 'old', wander: true, text: ['Only a handful of trainers have ever beaten the whole Council.', 'The last was a young ranger who loved birds of prey. Took the title and went straight back out into the bush, she did.'] },
      { id: 'jarrahS', x: 14, y: 10, dir: 'down', look: 'rival', cond: () => G.flags.rival5 && !G.flags.champion, text: ['Jarrah: I\'ll wait out here. Go and show them what Wattle Creek is made of, {P}!'] },
      { id: 'jarrahS2', x: 14, y: 10, dir: 'down', look: 'rival', cond: () => G.flags.champion, text: ['Jarrah: Champion {P}. Still sounds weird.', 'Jarrah: I\'m training up here until I can beat you. Might take a while. ...Don\'t say it.'] }
    ]
  };
  MAPS.summitS = stationMap('summit', 18, 7, LATE_STOCK, { look: 'skier', text: ['The Council Hall has its own Ranger Station inside. Stock up before you go in!'] });

  // open the top of the Snowy Mountains onto the summit
  const R12 = MAPS.route12;
  R12.rows[0] = setCh(setCh(R12.rows[0], 10, '='), 11, '=');
  R12.warps.push({ x: 10, y: 0, to: 'summit', tx: 11, ty: 14, dir: 'up' }, { x: 11, y: 0, to: 'summit', tx: 12, ty: 14, dir: 'up' });
  const top = R12.npcs.find(n => n.id === 'r12top');
  if (top) Object.assign(top, { x: 13, dir: 'left', text: ['Ranger: This is the roof of the Southern Reach. The track beyond climbs to the Ranger\'s Summit.', 'Ranger: The Ranger Council meets up there. Only the strongest trainers make it to the top.'] });
})();

// Summit Track: a generated route spliced between the Snowy Mountains and the summit, with Jarrah's last battle
async function rival5Event() {
  const j = spawnNear('jarrah5', { look: 'rival' }, [[0, -3], [2, -3], [-2, -3], [3, 0], [-3, 0]]);
  await emote(j); await approach(j);
  await say('Jarrah: {P}! I knew you\'d be heading for the Council. I\'ve got all eight badges too, you know.');
  await say('Jarrah: We started this together in Wattle Creek. Before either of us walks into that hall, let\'s have one last battle.');
  for (const s of jarrahApexLines(51)) await say(s);
  await say('Jarrah: Everything I\'ve got. No holding back!');
  if (!await beatBattle('rival5', ['jarrah5'])) return;
  await say('Jarrah: ...Yeah. I knew it. You\'re the best trainer I know, {P}. Always have been.');
  await say('Jarrah: Go and win it. I\'ll be waiting at the summit to hear all about it.');
  await vanish('jarrah5');
  G.flags.rival5 = true; jarrahApexTold();
}
buildExtraRoute({ id: 'summittrack', name: 'Summit Track', theme: 'snow', bg: 'snow', music: 'route', seed: 1212, lv: [50, 53], from: 'route12', to: 'summit',
  extras: ['dingorra', 'wedgetalon'], items: [['super', 3], ['balm', 2], ['swift', 3]],
  trainers: [
    { cls: 'Ace Ranger', name: 'Bree', look: 'skier', before: 'Bree: The air\'s thin up here. Can you still battle at full strength?', win: 'Bree: Breathless!', post: 'Bree: The Council take on challengers one after another, with no rest between. Bring plenty of tonics.' },
    { cls: 'Ace Ranger', name: 'Lachlan', look: 'hiker2', before: 'Lachlan: Every trainer on this track wants to be Champion. Prove you deserve it more!', win: 'Lachlan: You deserve it more.', post: 'Lachlan: They say the Champion hasn\'t lost in years. Nobody even knows who it is.' }
  ],
  beat: { flag: 'rival5', run: () => rival5Event() } });
// Jarrah has been waiting for you beside the track, just past the trigger row
standFor('summittrack', { id: 'jarrah5', x: 13, y: 13, dir: 'down', look: 'rival', cond: () => !G.flags.rival5, talk: () => rival5Event() });

// small touches: Kestrel's look and lines elsewhere in the Reach
if (TRAINERS.r10c) Object.assign(TRAINERS.r10c, { look: 'kestrel', post: 'Kestrel: Stop Crake and see to the Thylarion first. Then climb the Snowy Mountains. I\'ll be waiting at the top.' });
for (const m of Object.values(MAPS)) for (const n of m.npcs || []) if (n.trainer === 'r10c') n.look = 'kestrel';

