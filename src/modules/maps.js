'use strict';
/* =========================================================
   WILDBOUND — maps.js
   Map grids, buildings, warps, NPCs and the story scripts.
   Legend (outdoors): . grass  , tall grass  = path  d red dirt
     T tree  ~ water  * flowers  o boulder  L ledge  R red cliff  S sign
   Legend (indoors): w wall  W window  _ wood floor  g lodge floor
     B shelf  Z bed  D table  O starter table  c counter  H healer
     P computer  p plant  M exit mat  r rug  G statue  X pillar
     K stove  F fridge  V tv  b bench
   ========================================================= */
const MAPS = {
  /* ---------------- Wattle Creek ---------------- */
  home: {
    name: 'Home', indoor: true, music: 'indoor', bg: 'indoor',
    rows: [
      'wwWwwwwWww',
      'KF__V___BB',
      '__________',
      'Z___rrr___',
      '____rDr___',
      '____rrr__p',
      'p_________',
      '____M_____'
    ],
    warps: [{ x: 4, y: 7, to: 'wattle', tx: 5, ty: 13, dir: 'down' }],
    npcs: [{ id: 'mum', x: 7, y: 4, dir: 'left', look: 'mum', talk: () => mumTalk() }],
    signs: { '4,1': 'A nature documentary is on. A Platypup is nosing through the mud of a billabong.' },
    interact: { '0,3': () => say('Your bed. Still warm.'), '0,1': () => say('The stove. Something smells delicious.'), '1,1': () => say('The fridge is full of snacks for the road.'), '8,1': () => say('Shelves of Wildling field guides.'), '9,1': () => say('Shelves of Wildling field guides.') }
  },
  rivalh: {
    name: "Jarrah's House", indoor: true, music: 'indoor', bg: 'indoor',
    rows: [
      'wwWwwwwWww',
      'BB___V__KF',
      '__________',
      '___rrr___Z',
      'p__rDr____',
      '___rrr____',
      '_________p',
      '_____M____'
    ],
    warps: [{ x: 5, y: 7, to: 'wattle', tx: 15, ty: 13, dir: 'down' }],
    npcs: [{ id: 'jdad', x: 7, y: 4, dir: 'left', look: 'man', text: () => G.flags.rival1
      ? ['Jarrah\'s Dad: Jarrah tore out of here like a startled Joeling. Keep an eye on him for me, would you?']
      : ['Jarrah\'s Dad: Jarrah left for the Sanctuary before sunrise. Couldn\'t sleep a wink, that one.'] }]
  },
  lab: {
    name: 'Wildbound Sanctuary', indoor: true, music: 'indoor', bg: 'indoor',
    rows: [
      'wBBwWwWwBBw',
      '___________',
      '___________',
      '___________',
      '___DOOOD___',
      '___________',
      'P_________p',
      'B_________B',
      'p_________p',
      '_____M_____'
    ],
    warps: [{ x: 5, y: 9, to: 'wattle', tx: 16, ty: 7, dir: 'down' }],
    npcs: [
      { id: 'banksia', x: 5, y: 2, dir: 'down', look: 'banksia', talk: () => banksiaTalk() },
      { id: 'jarrah', x: 8, y: 5, dir: 'left', look: 'rival', cond: () => !G.flags.rival1, text: ['Jarrah: Hurry up and pick one! I\'ve been waiting all morning!'] },
      { id: 'aide2', x: 9, y: 7, dir: 'left', look: 'aide', text: () => G.flags.starter
        ? ['Aide: Weaken a wild Wildling before throwing a Bond Charm. It\'s much more likely to bond with you.']
        : ['Aide: Ranger Banksia raised those three Wildlings from tiny babies. Choose carefully!'] }
    ],
    interact: {
      '4,4': () => starterTable('koalip'), '5,4': () => starterTable('frillit'), '6,4': () => starterTable('platypup'),
      '0,6': () => say('The computer shows a map of the Southern Reach, dotted with Wildling sightings.'),
      '1,0': () => say('Books about caring for orphaned Wildlings.'), '2,0': () => say('Books about caring for orphaned Wildlings.'),
      '8,0': () => say('A thick binder labelled SNARE GANG REPORTS.'), '9,0': () => say('A thick binder labelled SNARE GANG REPORTS.'),
      '0,7': () => say('Rows of Field Journals, ready for new rangers.'), '10,7': () => say('Rows of Field Journals, ready for new rangers.')
    },
    onEnter: async () => { if (!G.flags.labIntro) await labIntro(); }
  },
  wattle: {
    name: 'Wattle Creek', music: 'town', theme: 'lush', bg: 'grass', border: 'T',
    rows: [
      'TTTTTTTTTT==TTTTTTTTTT',
      'TTTTTTTTTT==TTTTTTTTTT',
      'TT*.......==........TT',
      'TT.....*.S==........TT',
      'TT........==........TT',
      'TT..*.....==........TT',
      'TT........==S.......TT',
      'TT........=======...TT',
      'TT*.......==......*.TT',
      'TT........==........TT',
      'TT........==........TT',
      'TT........==........TT',
      'TT......S.==......S.TT',
      'TT...===========....TT',
      'TT.*..........*.....TT',
      'TT~~~~~~.....*......TT',
      'TT~~~~~~............TT',
      'TTTTTTTTTTTTTTTTTTTTTT'
    ],
    buildings: [
      { type: 'lab', x: 13, y: 2, to: ['lab', 5, 8] },
      { type: 'house', x: 3, y: 9, roof: '#c8503a', to: ['home', 4, 6] },
      { type: 'house', x: 13, y: 9, roof: '#4a78b8', to: ['rivalh', 5, 6] }
    ],
    warps: [{ x: 10, y: 0, to: 'route1', tx: 9, ty: 32 }, { x: 11, y: 0, to: 'route1', tx: 10, ty: 32 }],
    signs: {
      '9,3': 'WATTLE CREEK\nWhere every big journey starts small.',
      '12,6': 'WILDBOUND SANCTUARY\nRanger Banksia, Head Ranger',
      '8,12': '{P}\'s House', '18,12': 'Jarrah\'s House'
    },
    npcs: [
      { id: 'aide', x: 12, y: 3, dir: 'left', look: 'aide', text: () => G.flags.starter
        ? ['Aide: Bushwalk Track is straight north. Tall grass means wild Wildlings, so stay sharp!']
        : ['Aide: The bush is full of wild Wildlings. Visit Ranger Banksia before you head out!'] },
      { id: 'lady', x: 16, y: 15, dir: 'down', look: 'oldlady', wander: true, text: ['The wattle\'s blooming early this year. Makes the whole creek smell like honey.'] },
      { id: 'kid', x: 8, y: 15, dir: 'left', look: 'kid', wander: true, text: ['I saw a Platypup in the creek once! Or maybe it was a stick...'] }
    ],
    triggers: [{ x: 10, y: 3, w: 2, h: 1, cond: () => !G.flags.starter, run: () => aideBlock() }]
  },

  /* ---------------- Bushwalk Track ---------------- */
  route1: {
    name: 'Bushwalk Track', music: 'route', theme: 'lush', bg: 'grass', border: 'T',
    rows: [
      'TTTTTTTTT==TTTTTTTTT',
      'TTTTTTTTT==TTTTTTTTT',
      'TT.......==.......TT',
      'TT.,,,,,.==.,,,,,.TT',
      'TT.,,,,,.==.,,,,,.TT',
      'TT.,,,,,.==.,,,,,.TT',
      'TT.......==.......TT',
      'TTLLLLLLL==LLLLLLLTT',
      'TT.*.....==.....*.TT',
      'TT....=====.......TT',
      'TT....==..,,,,,,..TT',
      'TT.TT.==..,,,,,,..TT',
      'TT.TT.==..,,,,,,..TT',
      'TT....==..,,,,,,..TT',
      'TT.*..==..,,,,,,.*TT',
      'TT....==..........TT',
      'TTooo.=========...TT',
      'TT.........==.....TT',
      'TT~~~~.....==.,,,.TT',
      'TT~~~~.....==.,,,.TT',
      'TT~~~~..*..==.,,,.TT',
      'TT.........==.....TT',
      'TTLLLLLLLLL==LLLLLTT',
      'TT.........==.....TT',
      'TT.,,,,,,..==.....TT',
      'TT.,,,,,,..==..*..TT',
      'TT.,,,,,,..==.....TT',
      'TT.,,,,,,..==.....TT',
      'TT.......====.....TT',
      'TT.......==.......TT',
      'TT..*....==...S...TT',
      'TT.......==.......TT',
      'TT.......==.......TT',
      'TTTTTTTTT==TTTTTTTTT'
    ],
    warps: [
      { x: 9, y: 33, to: 'wattle', tx: 10, ty: 1 }, { x: 10, y: 33, to: 'wattle', tx: 11, ty: 1 },
      { x: 9, y: 0, to: 'billabong', tx: 11, ty: 18 }, { x: 10, y: 0, to: 'billabong', tx: 12, ty: 18 }
    ],
    signs: { '14,30': 'BUSHWALK TRACK\nNorth: Billabong Bend\nSouth: Wattle Creek' },
    encounters: [{ sp: 'quokkit', min: 2, max: 4, p: 40 }, { sp: 'swooplet', min: 2, max: 4, p: 30 }, { sp: 'spikidna', min: 3, max: 4, p: 20 }, { sp: 'joeling', min: 3, max: 5, p: 10 }],
    npcs: [
      { id: 'kai', x: 6, y: 11, dir: 'down', look: 'hiker', trainer: 'r1a', sight: 4 },
      { id: 'elle', x: 17, y: 19, dir: 'left', look: 'birder', trainer: 'r1b', sight: 6 },
      { id: 'walker', x: 13, y: 29, dir: 'down', look: 'man', wander: true, text: ['You can hop down ledges for a shortcut home, but you can\'t climb back up them.', 'Wild Wildlings hide in the tall grass. Weaken one first, then throw a Bond Charm!'] }
    ],
    items: [{ id: 'a', x: 17, y: 5, item: 'tonic' }, { id: 'b', x: 3, y: 15, item: 'charm', n: 2 }]
  },

  /* ---------------- Billabong Bend ---------------- */
  billabong: {
    name: 'Billabong Bend', music: 'town', theme: 'lush', bg: 'grass', border: 'T',
    rows: [
      'TTTTTTTTTTT==TTTTTTTTTTT',
      'TTTTTTTTTTT==TTTTTTTTTTT',
      'TT.......S.==.........TT',
      'TT.........==.........TT',
      'TT.........==.........TT',
      'TT.........==.........TT',
      'TT.........==.........TT',
      'TT...=.....==.........TT',
      'TT...===========......TT',
      'TT*........==.....*...TT',
      'TT.........==.........TT',
      'TT.........==..~~~~~~.TT',
      'TT.........==.~~~~~~~.TT',
      'TT.........==.~~~~~~~.TT',
      'TT.........==..~~~~~..TT',
      'TT...========..*......TT',
      'TT.*.......==.......*.TT',
      'TT........S==.........TT',
      'TT.........==.........TT',
      'TTTTTTTTTTT==TTTTTTTTTTT'
    ],
    buildings: [
      { type: 'house', x: 3, y: 3, roof: '#5a86c0', to: ['bbhouse', 4, 5] },
      { type: 'station', x: 13, y: 3, to: ['stationB', 5, 7] },
      { type: 'house', x: 3, y: 11, roof: '#8a6a9a', to: ['bbhouse2', 4, 5] }
    ],
    warps: [
      { x: 11, y: 19, to: 'route1', tx: 9, ty: 1 }, { x: 12, y: 19, to: 'route1', tx: 10, ty: 1 },
      { x: 11, y: 0, to: 'woods', tx: 10, ty: 28 }, { x: 12, y: 0, to: 'woods', tx: 11, ty: 28 }
    ],
    signs: { '9,2': 'NORTH: Ironbark Woods\nthen Galah Heights', '10,17': 'BILLABONG BEND\nRest a while by the water.' },
    npcs: [
      { id: 'warnkid', x: 13, y: 2, dir: 'down', look: 'kid', text: () => G.flags.grunt
        ? ['You chased the Snare Gang out of the woods? Legend!']
        : ['Some blokes in black beanies went into Ironbark Woods carrying sacks.', 'They called themselves the Snare Gang. They\'re catching Wildlings to sell!'] },
      { id: 'pondlady', x: 21, y: 10, dir: 'left', look: 'oldlady', text: ['Toxoads love the billabong. Their poison stings, so carry some Tea Tree Balm.'] },
      { id: 'bbman', x: 8, y: 10, dir: 'down', look: 'man', wander: true, text: ['The Ranger Station heals your Wildlings for free. Rangers look after everyone.'] },
      { id: 'bbgirl', x: 19, y: 16, dir: 'left', look: 'girl', wander: true, text: ['Reef moves soak Blaze types. Bush moves tangle Reef types. And Blaze burns Bush. Easy!'] }
    ]
  },
  bbhouse: {
    name: 'House', indoor: true, music: 'indoor', bg: 'indoor',
    rows: ['wwWwwwWww', 'B___V___B', '_________', '__rrr____', 'p_rDr___p', '__rrr____', '____M____'],
    warps: [{ x: 4, y: 6, to: 'billabong', tx: 5, ty: 7, dir: 'down' }],
    npcs: [{ id: 'oldman', x: 6, y: 3, dir: 'left', look: 'old', talk: async () => {
      if (!G.flags.giftBB) {
        await say('Old Timer: A new ranger, eh? Back in my day we bonded with Wildlings using nothing but patience.');
        await say('Old Timer: These days you lot have charms. Here, take a few of mine.');
        G.flags.giftBB = true; addItem('charm', 3); await Sound.jingle('j_item'); await say('{P} got 3 Bond Charms!');
      } else await say('Old Timer: A Wildling with a status problem is easier to bond with. Poisoned, burned, paralysed... it all helps.');
    } }]
  },
  bbhouse2: {
    name: 'House', indoor: true, music: 'indoor', bg: 'indoor',
    rows: ['wwWwwwWww', 'B___V___B', '_________', '__rrr____', 'p_rDr___p', '__rrr____', '____M____'],
    warps: [{ x: 4, y: 6, to: 'billabong', tx: 5, ty: 15, dir: 'down' }],
    npcs: [{ id: 'bbmum', x: 6, y: 3, dir: 'left', look: 'girl', text: ['When a Wildling grows strong enough, it can evolve into a new form.', 'My Quokkit evolved into a Grinokka. Now it never stops smiling!'] }]
  },
  stationB: {
    name: 'Ranger Station', indoor: true, music: 'station', bg: 'indoor',
    rows: ['wwWwwwwwWww', 'B_________B', '_Hcccccccc_', '___________', 'p_________p', '___________', '_bb_____bb_', '___________', '_____M_____'],
    warps: [{ x: 5, y: 8, to: 'billabong', tx: 15, ty: 8, dir: 'down' }],
    npcs: [
      { id: 'nurse', x: 3, y: 1, dir: 'down', look: 'ranger', talk: () => nurseTalk() },
      { id: 'clerk', x: 7, y: 1, dir: 'down', look: 'clerk', talk: () => clerkTalk(['charm', 'tonic', 'balm', 'tea', 'biscuit']) },
      { id: 'visitor', x: 3, y: 5, dir: 'right', look: 'hiker2', text: ['Each Wildling only knows four moves. When it learns a fifth, it has to forget one.'] }
    ]
  },

  /* ---------------- Ironbark Woods ---------------- */
  woods: {
    name: 'Ironbark Woods', music: 'forest', theme: 'forest', bg: 'forest', border: 'T',
    rows: [
      'TTTTTTTTTT==TTTTTTTTTT',
      'TTTTTTTTTT==TTTTTTTTTT',
      'TTTTTTT...==...TTTTTTT',
      'TTTTTTT...==...TTTTTTT',
      'TTTTTTT...==...TTTTTTT',
      'TTTTTTTTT.==.TTTTTTTTT',
      'TT.,,,,...==...,,,,.TT',
      'TT.,,,,...==...,,,,.TT',
      'TT.,,,,..====..,,,,.TT',
      'TT.......=..=.......TT',
      'TT..TT...=..=...TT..TT',
      'TT..TT...=..=...TT..TT',
      'TT.......=..=====...TT',
      'TTTTTTTTTTTTTTTT=TTTTT',
      'TT,,,,,.........=...TT',
      'TT,,,,,..========...TT',
      'TT,,,,,..=.......,,,TT',
      'TT.......=..TTT..,,,TT',
      'TT..TT...=..TTT..,,,TT',
      'TT..TT====..........TT',
      'TT....=.............TT',
      'TTTTTT=TTTTTTTTTTTTTTT',
      'TT....=....,,,,,,...TT',
      'TT.,,.=....,,,,,,...TT',
      'TT.,,.=========,,,..TT',
      'TT.,,.....,,..=.....TT',
      'TT.......,,,..=..*..TT',
      'TT..*.....=====.....TT',
      'TT........==........TT',
      'TTTTTTTTTT==TTTTTTTTTT'
    ],
    warps: [
      { x: 10, y: 29, to: 'billabong', tx: 11, ty: 1 }, { x: 11, y: 29, to: 'billabong', tx: 12, ty: 1 },
      { x: 10, y: 0, to: 'galah', tx: 10, ty: 20 }, { x: 11, y: 0, to: 'galah', tx: 11, ty: 20 }
    ],
    encounters: [{ sp: 'redbit', min: 5, max: 7, p: 28 }, { sp: 'kookit', min: 5, max: 7, p: 20 }, { sp: 'spikidna', min: 5, max: 7, p: 20 }, { sp: 'sugaspark', min: 6, max: 8, p: 17 }, { sp: 'toxoad', min: 6, max: 7, p: 10 }, { sp: 'quokkit', min: 6, max: 7, p: 5 }],
    npcs: [
      { id: 'sam', x: 18, y: 24, dir: 'left', look: 'kid', trainer: 'w1', sight: 6 },
      { id: 'jo', x: 7, y: 15, dir: 'right', look: 'hiker2', trainer: 'w2', sight: 5 },
      { id: 'grunt', x: 10, y: 3, dir: 'down', look: 'grunt', cond: () => !G.flags.grunt, text: ['Grunt: Clear off, kid!'] },
      { id: 'wranger', x: 16, y: 27, dir: 'left', look: 'ranger', text: ['Ranger: Ironbark Woods is a maze. Look for the gaps in the tree walls.', 'Ranger: Sugasparks live up north in these woods. Their Volt moves are great against Sky types.'] }
    ],
    items: [{ id: 'a', x: 19, y: 6, item: 'charm', n: 2 }, { id: 'b', x: 3, y: 9, item: 'tonic' }, { id: 'c', x: 19, y: 26, item: 'balm' }],
    triggers: [{ x: 9, y: 5, w: 4, h: 1, cond: () => !G.flags.grunt, run: () => gruntEvent() }]
  },

  /* ---------------- Galah Heights ---------------- */
  galah: {
    name: 'Galah Heights', music: 'town', theme: 'dry', bg: 'dry', border: 'R',
    rows: [
      'RRRRRRRRRRRRRRRRRRRRRRRR',
      'RR....................RR',
      'RR....................RR',
      'RR....................RR',
      'RR....................RR',
      'RR....................RR',
      'RR....................RR',
      'RR...d.......S........RR',
      'RR...ddddddddddddd....RR',
      'RR*.......dd.S.....*..RR',
      'RR........dd..........RR',
      'RR........dd..oo......RR',
      'RR........dd..........RR',
      'RR........dd...RRRR...RR',
      'RR........dd...RRRR...RR',
      'RR...ddddddddddddddddddd',
      'RR*.......dd.......*....',
      'RR........dd..........RR',
      'RR..o.....dd.....o....RR',
      'RR........dd..........RR',
      'RR........dd..........RR',
      'RRRRRRRRRRddRRRRRRRRRRRR'
    ],
    buildings: [
      { type: 'station', x: 3, y: 2, to: ['stationG', 5, 7] },
      { type: 'lodge', x: 14, y: 2, roof: '#5a8a3a', emblem: 'leaf', to: ['lodge', 5, 14] },
      { type: 'house', x: 3, y: 11, roof: '#b85a3a', to: ['ghouse', 4, 5] }
    ],
    warps: [
      { x: 10, y: 21, to: 'woods', tx: 10, ty: 1 }, { x: 11, y: 21, to: 'woods', tx: 11, ty: 1 },
      { x: 23, y: 15, to: 'route3', tx: 1, ty: 8 }, { x: 23, y: 16, to: 'route3', tx: 1, ty: 9 }
    ],
    signs: { '13,7': 'GALAH HEIGHTS LODGE\nLeader: Myrtle\nThe heart of the bush!', '13,9': 'GALAH HEIGHTS\nWhere the red cliffs meet the sky.' },
    npcs: [
      { id: 'jarrah2', x: 11, y: 12, dir: 'down', look: 'rival', cond: () => !G.flags.rival2 },
      { id: 'gold', x: 7, y: 10, dir: 'down', look: 'old', text: ['Bush Wildlings wilt under Blaze, Sky and Venom moves. Reef and Earth moves hardly touch them, though.'] },
      { id: 'ghiker', x: 19, y: 17, dir: 'left', look: 'hiker', wander: true, text: ['The galahs here are so loud I can hear them in my sleep.'] },
      { id: 'gkid', x: 16, y: 10, dir: 'down', look: 'kid', wander: true, text: () => G.flags.badge1 ? ['You beat Myrtle?! You\'re my hero!'] : ['Leader Myrtle\'s Cassowlet kicks harder than a Boxaroo!'] },
      { id: 'eastranger', x: 21, y: 17, dir: 'up', look: 'ranger', text: () => G.flags.badge1
        ? ['Ranger: The Saltbush Trail runs east along the coast to Coral Cove. Safe travels!']
        : ['Ranger: The coast road east is for badge holders only. Rockfalls, Snare Gang... it\'s rough out there.'] }
    ],
    triggers: [
      { x: 2, y: 17, w: 19, h: 1, cond: () => !G.flags.rival2, run: () => rival2Event() },
      { x: 21, y: 15, w: 1, h: 2, cond: () => !G.flags.badge1, run: () => eastGate() }
    ]
  },
  stationG: {
    name: 'Ranger Station', indoor: true, music: 'station', bg: 'indoor',
    rows: ['wwWwwwwwWww', 'B_________B', '_Hcccccccc_', '___________', 'p_________p', '___________', '_bb_____bb_', '___________', '_____M_____'],
    warps: [{ x: 5, y: 8, to: 'galah', tx: 5, ty: 7, dir: 'down' }],
    npcs: [
      { id: 'nurse', x: 3, y: 1, dir: 'down', look: 'ranger', talk: () => nurseTalk() },
      { id: 'clerk', x: 7, y: 1, dir: 'down', look: 'clerk', talk: () => clerkTalk(['charm', 'swift', 'tonic', 'super', 'balm', 'spray', 'tea', 'biscuit', 'damper']) },
      { id: 'gvis', x: 8, y: 5, dir: 'left', look: 'birder', text: ['Swift Charms bond more easily than Bond Charms. Worth the extra coin!'] }
    ]
  },
  ghouse: {
    name: 'House', indoor: true, music: 'indoor', bg: 'indoor',
    rows: ['wwWwwwWww', 'B___V___B', '_________', '__rrr____', 'p_rDr___p', '__rrr____', '____M____'],
    warps: [{ x: 4, y: 6, to: 'galah', tx: 5, ty: 15, dir: 'down' }],
    npcs: [{ id: 'gnan', x: 6, y: 3, dir: 'left', look: 'oldlady', talk: async () => {
      if (!G.flags.giftGH) {
        await say('Nan: Off to face Myrtle? You\'ll want something stronger than a Gum Tonic.');
        G.flags.giftGH = true; addItem('super', 2); await Sound.jingle('j_item'); await say('{P} got 2 Super Tonics!');
      } else await say('Nan: Myrtle\'s my granddaughter, you know. Don\'t tell her I helped you!');
    } }]
  },
  lodge: {
    // Lodge 1 is the Bush Lodge: timber floor, rows of potted scrub, and a scrubby green battle backdrop
    name: 'Galah Heights Lodge', indoor: true, music: 'lodge', bg: 'scrub',
    rows: [
      'wwwWwwwWwww',
      'p____p____p',
      '___________',
      'p_________p',
      '___________',
      'p_________p',
      '___________',
      'p_________p',
      '___________',
      'p_________p',
      '___________',
      'p_________p',
      '___________',
      '_p_______p_',
      '___________',
      '_____M_____'
    ],
    warps: [{ x: 5, y: 15, to: 'galah', tx: 17, ty: 8, dir: 'down' }],
    npcs: [
      { id: 'myrtle', x: 5, y: 2, dir: 'down', look: 'myrtle', talk: () => myrtleTalk() },
      { id: 'pip', x: 2, y: 10, dir: 'right', look: 'gymA', trainer: 'g1', sight: 7 },
      { id: 'tess', x: 8, y: 6, dir: 'left', look: 'gymB', trainer: 'g2', sight: 7 },
      { id: 'guide', x: 7, y: 14, dir: 'left', look: 'guide', text: () => G.flags.badge1
        ? ['Guide: You did it! That Leaf Badge looks good on you, champ.']
        : ['Guide: G\'day, challenger! Myrtle\'s Bush Wildlings are tough, and they drain your health to patch up their own.', 'Guide: Blaze, Sky and Venom moves cut right through them. Reef and Earth Wildlings will struggle in here.'] }
    ],
    interact: { '1,13': () => say('A potted saltbush. A little plaque reads: MYRTLE, LODGE LEADER.'), '9,13': () => say('A potted saltbush. A little plaque reads: MYRTLE, LODGE LEADER.'), '5,1': () => say('An old wattle in a great clay pot, covered in golden blossom.') }
  }
};

/* =========================================================
   STORY SCRIPTS
   ========================================================= */
async function mumTalk() {
  if (!G.flags.starter) {
    await say('Mum: Morning, love! Ranger Banksia is expecting you at the Sanctuary today.');
    await say('Mum: It\'s the big green-roofed building up the path. Don\'t keep her waiting!');
    return;
  }
  if (!G.flags.mumGift) {
    G.flags.mumGift = true;
    await say('Mum: Oh, you\'ve got a Wildling partner! Aren\'t you two a pair.');
    addItem('tonic', 2); await Sound.jingle('j_item'); await say('{P} got 2 Gum Tonics!');
  }
  await say('Mum: You look worn out. Have a quick rest, love.');
  await fadeOut(16); healParty(); await Sound.jingle('j_heal'); await fadeIn(16);
  G.lastHeal = { map: 'home', x: 6, y: 4, dir: 'right' };
  await say('Mum: There you go, good as new. Be safe out there!');
}

async function aideBlock() {
  const a = World.ent('aide'), p = World.player;
  a.dir = 'left'; await emote(a);
  await say('Aide: Hold up, {P}! The bush is full of wild Wildlings.');
  await say('Aide: You can\'t head out there without a partner. Ranger Banksia is waiting for you at the Sanctuary!');
  await moveEnt(p, 'down');
}

async function labIntro() {
  G.flags.labIntro = true;
  await wait(12);
  const j = World.ent('jarrah'), b = World.ent('banksia');
  await say('Banksia: There you are, {P}! Jarrah\'s been here since sunrise. Come on over!');
  await walkPlayerTo(5, 5, 'up');    // up to the starter table, across from Banksia
  if (j) { faceTo(j, World.player); await say('Jarrah: Took your time! I\'ve been waiting forever.'); }
  await say('Banksia: Right then. On the table are three young Wildlings raised here at the Sanctuary.');
  await say('Banksia: Koalip the Bush type, Frillit the Blaze type, and Platypup the Reef type.');
  await say('Banksia: {P}, you go first. Have a look and choose your partner.');
  b.dir = 'down';
}

async function starterTable(sp) {
  if (G.taken[sp]) {
    if (G.starter === sp) return say('An empty charm stand.');
    return say(G.rivalStarter === sp ? 'An empty charm stand.' : 'That one\'s staying at the Sanctuary to help with the young Wildlings.');
  }
  if (G.flags.starter) return say('That one\'s staying at the Sanctuary to help with the young Wildlings.');
  if (!G.flags.labIntro) return;
  const card = monCard(sp);
  cry(sp);
  const S_ = SPECIES[sp];
  const r = await ask(`${S_.name}, the ${S_.types[0]} type! Will you choose ${S_.name}?`);
  removeUI(card);
  if (r !== 0) return;
  await pickStarter(sp);
}

async function pickStarter(sp) {
  const m = makeMon(sp, 5);
  G.taken[sp] = true; G.starter = sp; G.flags.starter = true;
  giveMon(m);
  await Sound.jingle('j_item');
  await say(`{P} received ${SPECIES[sp].name}!`);
  const rsp = COUNTER[sp]; G.rivalStarter = rsp;
  const j = World.ent('jarrah'), b = World.ent('banksia'), p = World.player;
  await say(`Jarrah: Then I'll take ${SPECIES[rsp].name}! It's perfect against yours.`);
  G.taken[rsp] = true;
  await say(`Jarrah received ${SPECIES[rsp].name}!`);
  j.dir = 'left'; p.dir = 'right';
  await say('Jarrah: Come on, {P}! Let\'s see whose partner is tougher!');
  const res = await startBattle({ trainer: 'rival1', noWhiteout: true });
  healParty();
  p.dir = 'up'; j.dir = 'up';
  await say('Banksia: Great effort, both of you! Let me patch them up.');
  await Sound.jingle('j_heal');
  await say('Banksia: {P}, take this Field Journal. It records every Wildling you see and bond with.');
  G.flags.journal = true; await Sound.jingle('j_item'); await say('{P} received the Field Journal!');
  await say('Banksia: And these Bond Charms. Weaken a wild Wildling, then throw one to bond with it.');
  addItem('charm', 5); await say('{P} received 5 Bond Charms!');
  await say('Banksia: One more thing. Every move a Wildling makes spends some of its Grit, and the big moves spend a lot.');
  await say('Banksia: Grit doesn\'t come back on its own in a fight. When it runs low, pick REST so your partner can catch its breath, or brew a cup of Billy Tea.');
  await say('Banksia: A Wildling full of Grit is fired up and hits harder. A winded one hits softer, so don\'t run it ragged!');
  addItem('tea', 2); await say('{P} received 2 Billy Teas!');
  await say('Banksia: Your first real test is at Galah Heights, past Billabong Bend and Ironbark Woods.');
  await say('Banksia: Leader Myrtle runs the Lodge there. Earn her Leaf Badge, then the badges of the two Lodges beyond, and you\'ll be a fully certified ranger!');
  j.dir = 'left';
  await say(res === 'win' ? 'Jarrah: I\'ll get that badge before you, just watch. See ya, slowpoke!' : 'Jarrah: That badge is mine! Try to keep up, slowpoke!');
  await walkPath(j, ['down', 'down', 'down', 'left', 'left', 'left', 'down'], 2);
  sfx('door'); World.removeEnt('jarrah');
  G.flags.rival1 = true;
  b.dir = 'down';
}

async function banksiaTalk() {
  if (!G.flags.starter) { await say('Banksia: Go on, pick whichever Wildling speaks to you. There\'s no wrong choice.'); return; }
  const r = await ask('Banksia: Need me to patch up your Wildlings?');
  if (r === 0) { await fadeOut(12); healParty(); await Sound.jingle('j_heal'); await fadeIn(12); await say('Banksia: All better. Galah Heights is north, past the woods. You\'ve got this!'); }
  else {
    const n = countFlags(G.caught), s = countFlags(G.seen);
    await say(`Banksia: Your Field Journal shows ${s} seen and ${n} bonded. ${n < 4 ? 'Keep exploring the tall grass!' : 'Ripper work, ranger!'}`);
  }
}

// no question asked: talking to the ranger at the counter means you want your Wildlings patched up
async function nurseTalk() {
  await say('Ranger: Welcome to the Ranger Station! Leave your Wildlings with me...');
  await fadeOut(12); healParty(); await Sound.jingle('j_heal'); await fadeIn(12);
  G.lastHeal = { map: World.id, x: 3, y: 3, dir: 'up' };
  await say('Ranger: All done! Your Wildlings are fighting fit. Come back any time!');
}

async function clerkTalk(stock) {
  let q = 'Clerk: G\'day! Ranger supplies, fresh in. Buying or selling?';
  for (;;) {
    const r = await ask(q, ['Buy', 'Sell', 'Done']);
    if (r === 0) await shopScreen(stock);
    else if (r === 1) await shopScreen(stock, true);
    else break;
    q = 'Clerk: Anything else?';
  }
  await say('Clerk: Cheers! Come again.');
}

async function gruntEvent() {
  const g = World.ent('grunt'), p = World.player;
  if (!g) return;
  await emote(g);
  Sound.play('sneak');
  await walkTo(g, p.x, 4);
  g.dir = 'down'; p.dir = 'up';
  await say('Grunt: Oi! Ironbark Woods is Snare Gang turf now. Every Wildling in here belongs to us!');
  await say('Grunt: You want to play ranger? Fine. I\'ll take your Wildlings too!');
  const res = await startBattle({ trainer: 'grunt' });
  if (res !== 'win') return;
  G.flags.grunt = true; G.trainers.grunt = true;
  await say('Grunt: We weren\'t even after the small fry. The boss wants the striped ones. Thylakits.');
  await say('Grunt: He reckons they\'ll lead him to something ancient. Something BIG...');
  await say('Grunt: ...Forget I said that. The boss won\'t like this one bit...');
  await say('Grunt: You haven\'t seen the last of the Snare Gang, ranger!');
  await walkTo(g, 10, 3, 2); await walkPath(g, ['up', 'up', 'up'], 2);
  World.removeEnt('grunt');
  await say('The Wildlings hiding in the trees seem calmer now.');
}

async function rival2Event() {
  const j = World.ent('jarrah2'), p = World.player;
  if (!j) return;
  await emote(j);
  await walkTo(j, p.x, p.y - 1, 1, true);
  j.dir = 'down'; p.dir = 'up';
  await say('Jarrah: {P}! You made it through Ironbark Woods too, eh?');
  await say('Jarrah: Before you go anywhere near Myrtle, you\'ve gotta get past me!');
  const res = await startBattle({ trainer: 'rival2' });
  if (res !== 'win') return;
  G.flags.rival2 = true;
  await say('Jarrah: Fine, fine. You\'re not bad. But Myrtle is tough. She sent me packing this morning.');
  await say('Jarrah: Her Bush Wildlings just soak up water moves... Try fire, or something with wings. Or just get lucky like you always do!');
  await say('Jarrah: I\'m heading back to train in the woods. Next time, I win. See ya!');
  const side = p.x >= 11 ? 'left' : 'right';
  await walkPath(j, [side, 'down', 'down', 'down', 'down', 'down'], 2);
  World.removeEnt('jarrah2');
}

async function myrtleTalk() {
  if (G.flags.badge1) { await say('Myrtle: May the bush always shelter you, {P}.'); return; }
  await say('Myrtle: Welcome to the Galah Heights Lodge! I\'m Myrtle, Leader of the Lodge.');
  await say('Myrtle: Out here the scrub has to be tough. My Bush Wildlings put their roots down deep in the red dirt and never let go.');
  await say('Myrtle: Show me your roots run deep!');
  const res = await startBattle({ trainer: 'leader' });
  if (res !== 'win') return;
  G.flags.badge1 = true; G.trainers.leader = true;
  await say('Myrtle: You and your Wildlings move as one. That\'s what a ranger needs.');
  await Sound.jingle('j_badge');
  await say('{P} received the Leaf Badge!');
  await say('Myrtle: The Leaf Badge. Roots and branches, bound together, just like you and your Wildlings.');
  await say('Myrtle: That\'s one Lodge badge down. Two more and you\'ll be a fully certified ranger!');
  await badge1Radio();
}

async function badge1Radio() {
  await wait(30);
  sfx('radio'); await wait(40);
  await say('Bzzt... Your Field Radio crackles to life!');
  await say('Banksia: {P}! Myrtle just told me the news. Your very first Lodge badge. I\'m so proud!');
  await say('Banksia: But there\'s trouble. The Snare Gang has been spotted at Coral Cove on the coast, trapping Wildlings by the dozen.');
  await say('Banksia: Take the Saltbush Trail east out of Galah Heights. Leader Marlin at Coral Cove could use a hand.');
}

/* =========================================================
   CHAPTER 1, PART 2: the coast and the desert
   ========================================================= */
function faceTo(a, b) { const dx = b.x - a.x, dy = b.y - a.y; a.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); }
// someone a story event finds already in place: put on the map ahead of time (usually while the event's flag is
// unset) under the id the event uses, so the event takes them where they stand instead of walking them in (arrivals.js)
function standFor(mapId, n) { const m = MAPS[mapId]; if (m) (m.npcs = m.npcs || []).push(n); return n; }
function stationMap(exit, ex, ey, stock, visitor) {
  return {
    name: 'Ranger Station', indoor: true, music: 'station', bg: 'indoor',
    rows: ['wwWwwwwwWww', 'B_________B', '_Hcccccccc_', '___________', 'p_________p', '___________', '_bb_____bb_', '___________', '_____M_____'],
    warps: [{ x: 5, y: 8, to: exit, tx: ex, ty: ey, dir: 'down' }],
    npcs: [
      { id: 'nurse', x: 3, y: 1, dir: 'down', look: 'ranger', talk: () => nurseTalk() },
      { id: 'clerk', x: 7, y: 1, dir: 'down', look: 'clerk', talk: () => clerkTalk(stock) },
      Object.assign({ id: 'visitor', x: 8, y: 5, dir: 'left' }, visitor)
    ]
  };
}
function houseMap(exit, ex, ey, npc) {
  return {
    name: 'House', indoor: true, music: 'indoor', bg: 'indoor',
    rows: ['wwWwwwWww', 'B___V___B', '_________', '__rrr____', 'p_rDr___p', '__rrr____', '____M____'],
    warps: [{ x: 4, y: 6, to: exit, tx: ex, ty: ey, dir: 'down' }],
    npcs: [Object.assign({ x: 6, y: 3, dir: 'left' }, npc)]
  };
}
function giftTalk(flag, intro, item, n, after) {
  return async () => {
    if (!G.flags[flag]) {
      await say(intro);
      G.flags[flag] = true; addItem(item, n); await Sound.jingle('j_item');
      await say(`{P} got ${n} ${ITEMS[item].name}${n > 1 ? 's' : ''}!`);
    } else await say(after);
  };
}
const FULL_STOCK = ['charm', 'swift', 'tonic', 'super', 'salts', 'balm', 'spray', 'tea', 'biscuit', 'damper'];
// the later towns' stations also stock the strongest tonic and the Opal Charm
const LATE_STOCK = ['charm', 'swift', 'opalc', 'tonic', 'super', 'kakadu', 'salts', 'balm', 'spray', 'tea', 'biscuit', 'damper'];

Object.assign(MAPS, {
  /* ---------------- Saltbush Trail (Route 3) ---------------- */
  route3: {
    name: 'Saltbush Trail', music: 'coast', theme: 'coast', bg: 'beach', border: 'T', borderBelow: '~',
    rows: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'TTT,,,,,....TTTT...,,,,,,,....TTT..,,,TT',
      'TTT,,,,,....TTTT...,,,,,,,....TTT..,,,TT',
      'TT..,,,.........*........,,,........,,TT',
      'TT.....o...........S..........o.......TT',
      'TT..........................,,,,,.....TT',
      'TT.....,,,,..............*..,,,,,.....TT',
      '========================================',
      '========================================',
      'TT...nnnnnnn....,,,,,...nnnnnnnnn...nnTT',
      'nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn',
      '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
      '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~'
    ],
    warps: [
      { x: 0, y: 8, to: 'galah', tx: 22, ty: 15 }, { x: 0, y: 9, to: 'galah', tx: 22, ty: 16 },
      { x: 39, y: 8, to: 'coral', tx: 1, ty: 8 }, { x: 39, y: 9, to: 'coral', tx: 1, ty: 9 }
    ],
    signs: { '19,5': 'SALTBUSH TRAIL\nWest: Galah Heights\nEast: Coral Cove' },
    encounters: [{ sp: 'pipguin', min: 12, max: 15, p: 26 }, { sp: 'swooplet', min: 12, max: 14, p: 14 }, { sp: 'toxoad', min: 12, max: 15, p: 15 }, { sp: 'quokkit', min: 13, max: 15, p: 15 }, { sp: 'kookit', min: 12, max: 14, p: 15 }, { sp: 'sugaspark', min: 13, max: 15, p: 10 }, { sp: 'joeling', min: 13, max: 15, p: 5 }],
    npcs: [
      { id: 'lani', x: 12, y: 10, dir: 'up', look: 'surfer', trainer: 'r3a', sight: 2 },
      { id: 'hugh', x: 28, y: 11, dir: 'up', look: 'angler', trainer: 'r3b', sight: 3 },
      { id: 'beachgirl', x: 33, y: 10, dir: 'left', look: 'girl', wander: true, text: ['Pipguins are Reef types, but they glow so brightly when they evolve!'] }
    ],
    items: [{ id: 'a', x: 36, y: 3, item: 'tonic', n: 2 }, { id: 'b', x: 3, y: 4, item: 'super' }, { id: 'c', x: 37, y: 6, item: 'swift' }]
  },

  /* ---------------- Coral Cove ---------------- */
  coral: {
    name: 'Coral Cove', music: 'town', theme: 'coast', bg: 'beach', border: 'T', borderBelow: '~',
    rows: [
      'TTTTTTTTTTTTT==TTTTTTTTTTTTT',
      'TT...........==...........TT',
      'TT...........==...........TT',
      'TT...........==...........TT',
      'TT........*..==...........TT',
      'TT...........==...........TT',
      'TT...........==...........TT',
      'TT...==......==.....=.....TT',
      '=========================.TT',
      '=========================.TT',
      'TT...........==...........TT',
      'TT...........==...........TT',
      'TT...........==...........TT',
      'TT...........==...........TT',
      'TT...=.......==......=....TT',
      'TT...=================....TT',
      'TTnnnnnnnnnnnnnnnnnnnnnnnnTT',
      'nnnnnnnnnnnnnnnnnnnnnnnnnnnn',
      '~~~~~~~~~~~~yyyy~~~~~~~~~~~~',
      '~~~~~~~~~~~~yyyy~~~~~~~~~~~~',
      '~~~~~~~~~~~~yyyy~~~~~~~~~~~~',
      '~~~~~~~~~~yyyyyyyy~~~~~~~~~~',
      '~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
      '~~~~~~~~~~~~~~~~~~~~~~~~~~~~'
    ],
    buildings: [
      { type: 'station', x: 3, y: 2, to: ['stationC', 5, 7] },
      { type: 'lodge', x: 17, y: 1, roof: '#3a78b8', emblem: 'wave', to: ['tide', 6, 14] },
      { type: 'house', x: 3, y: 10, roof: '#5a9ab8', to: ['coralh', 4, 5] },
      { type: 'house', x: 19, y: 10, roof: '#d0a040', to: ['coralh2', 4, 5] }
    ],
    warps: [
      { x: 0, y: 8, to: 'route3', tx: 38, ty: 8 }, { x: 0, y: 9, to: 'route3', tx: 38, ty: 9 },
      { x: 13, y: 0, to: 'route4', tx: 10, ty: 30 }, { x: 14, y: 0, to: 'route4', tx: 11, ty: 30 }
    ],
    signs: { '10,4': 'A patch of seaside daisies.' },
    npcs: [
      { id: 'clocal', x: 9, y: 11, dir: 'down', look: 'old', text: () => G.flags.pier
        ? ['You saved the pier! Fish and chips are on me, ranger.']
        : ['The Snare Gang have taken over our pier! They\'re netting the Pipguins that nest under it.', 'Leader Marlin went down there to stop them. Please, go and help!'] },
      { id: 'cfisher', x: 8, y: 17, dir: 'right', look: 'angler', text: ['Pipguins nest under the pier. When they evolve into Faerguin, they glow like the sea at night.'] },
      { id: 'ckid', x: 22, y: 16, dir: 'down', look: 'kid', wander: true, text: () => G.flags.badge2 ? ['You beat Marlin? No way! Marlin never loses at home!'] : ['Marlin\'s Lodge is the big blue one. It\'s got actual pools inside!'] },
      { id: 'nguard', x: 15, y: 2, dir: 'left', look: 'ranger', text: () => G.flags.badge2
        ? ['Ranger: The Red Sand Track heads north into the desert, all the way to Opal Ridge. Carry plenty of tonics!']
        : ['Ranger: The Red Sand Track is no place for a ranger without a Tide Badge.'] },
      { id: 'pgA', x: 12, y: 18, dir: 'right', look: 'grunt', trainer: 'pg1', sight: 3, cond: () => !G.flags.pier },
      { id: 'pgB', x: 15, y: 20, dir: 'left', look: 'grunt', trainer: 'pg2', sight: 3, cond: () => !G.flags.pier },
      { id: 'dusk', x: 13, y: 21, dir: 'up', look: 'admin', cond: () => !G.flags.pier, talk: () => pierAdmin() },
      { id: 'marlinP', x: 16, y: 21, dir: 'left', look: 'marlin', cond: () => !G.flags.pier, text: ['Marlin: Careful! That Admin is no pushover.'] }
    ],
    triggers: [
      { x: 13, y: 2, w: 2, h: 1, cond: () => !G.flags.badge2, run: () => coralNorthGate() },
      { x: 20, y: 7, w: 1, h: 1, cond: () => !G.flags.pier, run: () => tideDoorGate() },
      { x: 10, y: 21, w: 8, h: 1, cond: () => !G.flags.pier, run: () => pierAdmin() }
    ]
  },
  stationC: stationMap('coral', 5, 7, FULL_STOCK, { look: 'surfer', text: ['Volt and Bush moves are great against Reef types. Just saying!'] }),
  coralh: houseMap('coral', 5, 14, { id: 'oldsalt', look: 'angler', talk: giftTalk('giftCC', 'Old Salt: Heading out to catch Pipguins? You\'ll want proper charms for that.', 'swift', 2, 'Old Salt: Pipguins are quick. A weakened one is a lot easier to bond with.') }),
  coralh2: houseMap('coral', 21, 14, { id: 'coralmum', look: 'girl', text: ['Some Wildlings evolve a third time. Boxaroo becomes Boomeroo, and Wombastion becomes Wombolith!', 'Their final forms look almost magical. Like something out of an old campfire story.'] }),
  tide: {
    name: 'Tide Lodge', indoor: true, music: 'lodge', bg: 'tide',
    rows: [
      'wwwWwwwwwWwww',
      'qqqqqqGqqqqqq',
      'qqqqqqqqqqqqq',
      'q~~~~qqq~~~~q',
      'q~~~~qqq~~~~q',
      'qqqqqqqqqqqqq',
      'qq~~~~~~~~~qq',
      'qq~~~~~~~~~qq',
      'qqqqqqqqqqqqq',
      'q~~~qqqqq~~~q',
      'q~~~qqqqq~~~q',
      'qqqqqqqqqqqqq',
      'qqqqqqqqqqqqq',
      'qGqqqqqqqqqGq',
      'qqqqqqqqqqqqq',
      'qqqqqqMqqqqqq'
    ],
    warps: [{ x: 6, y: 15, to: 'coral', tx: 20, ty: 7, dir: 'down' }],
    npcs: [
      { id: 'marlin', x: 6, y: 2, dir: 'down', look: 'marlin', talk: () => marlinTalk() },
      { id: 'kel', x: 6, y: 8, dir: 'down', look: 'swimA', trainer: 't1', sight: 3 },
      { id: 'rae', x: 1, y: 5, dir: 'right', look: 'swimB', trainer: 't2', sight: 10 },
      { id: 'tguide', x: 8, y: 14, dir: 'left', look: 'guide', text: () => G.flags.badge2
        ? ['Guide: The Tide Badge! You\'re making waves, champ.']
        : ['Guide: Marlin\'s Reef Wildlings soak Blaze and Earth types.', 'Guide: Bring Bush or Volt moves and you\'ll stay afloat!'] }
    ]
  },

  /* ---------------- Red Sand Track (Route 4) ---------------- */
  route4: {
    name: 'Red Sand Track', music: 'desert', theme: 'dry', bg: 'dry', border: 'R',
    rows: [
      'RRRRRRRRRRddRRRRRRRRRR',
      'RR........dd........RR',
      'RR.,,,,...dd...,,,,.RR',
      'RR.,,,,...dd...,,,,.RR',
      'RR........dd........RR',
      'RRRRRR....dd....RRRRRR',
      'RR........dd........RR',
      'RR.o......ddddddd...RR',
      'RR..,,,,,.......d...RR',
      'RR..,,,,,.......d.o.RR',
      'RR..,,,,,..RRR..d...RR',
      'RR.........RRR..d...RR',
      'RR..ddddddddddddd...RR',
      'RR..d...............RR',
      'RR..d...,,,,,,,,....RR',
      'RR..d...,,,,,,,,....RR',
      'RR..d...,,,,,,,,..o.RR',
      'RR..dddddddddd......RR',
      'RR...........d......RR',
      'RRRRRRRR.....d...RRRRR',
      'RR...........d......RR',
      'RR.,,,,,.....d..,,,.RR',
      'RR.,,,,,.....d..,,,.RR',
      'RR.,,,,,.....d..,,,.RR',
      'RR...........d......RR',
      'RR..o.....dddd......RR',
      'RR........d.........RR',
      'RR........d...o.....RR',
      'RR..,,,,,.d.,,,,,...RR',
      'RR..,,,,,.d.,,,,,...RR',
      'RR........dd........RR',
      'RRRRRRRRRRddRRRRRRRRRR'
    ],
    warps: [
      { x: 10, y: 31, to: 'coral', tx: 13, ty: 1 }, { x: 11, y: 31, to: 'coral', tx: 14, ty: 1 },
      { x: 10, y: 0, to: 'opal', tx: 12, ty: 18 }, { x: 11, y: 0, to: 'opal', tx: 13, ty: 18 }
    ],
    signs: { '12,30': 'RED SAND TRACK\nNorth: Opal Ridge\nSouth: Coral Cove' },
    encounters: [{ sp: 'thornit', min: 18, max: 21, p: 25 }, { sp: 'bilbit', min: 18, max: 21, p: 20 }, { sp: 'spikidna', min: 18, max: 20, p: 15 }, { sp: 'dropcub', min: 18, max: 21, p: 15 }, { sp: 'joeling', min: 19, max: 21, p: 10 }, { sp: 'redbit', min: 18, max: 20, p: 10 }, { sp: 'boxaroo', min: 21, max: 22, p: 5 }],
    npcs: [
      { id: 'tom', x: 12, y: 26, dir: 'left', look: 'jackaroo', trainer: 'r4a', sight: 2 },
      { id: 'bec', x: 8, y: 13, dir: 'left', look: 'jillaroo', trainer: 'r4b', sight: 4 },
      { id: 'doug', x: 18, y: 7, dir: 'left', look: 'prospector', trainer: 'r4c', sight: 2 },
      { id: 'jarrah3', x: 13, y: 18, dir: 'down', look: 'rival', cond: () => !G.flags.rival3 }
    ],
    items: [{ id: 'a', x: 19, y: 1, item: 'super' }, { id: 'b', x: 3, y: 24, item: 'swift', n: 2 }, { id: 'c', x: 18, y: 21, item: 'balm', n: 2 }],
    triggers: [{ x: 2, y: 20, w: 18, h: 1, cond: () => !G.flags.rival3, run: () => rival3Event() }]
  },

  /* ---------------- Opal Ridge ---------------- */
  opal: {
    name: 'Opal Ridge', music: 'town', theme: 'dry', bg: 'dry', border: 'R',
    rows: [
      'RRRRRRRRRRRRRRRRRRRRRRRRRR',
      'RR......................RR',
      'RR......................RR',
      'RR......................RR',
      'RR......................RR',
      'RR......................RR',
      'RR......................RR',
      'RR...dd.......S....dS...RR',
      'RR...ddddddddddddddd....RR',
      'RR..........dd..........RR',
      'RR..........dd..........RR',
      'RR..........dd....o.....RR',
      'RR..........dd..........RR',
      'RR..........dd..........RR',
      'RR...dddddddddd.........RR',
      'RR..........dd..........RR',
      'RR.*........dd......d*..RR',
      'RR..........ddddddddd...RR',
      'RR..........dd..........RR',
      'RRRRRRRRRRRRddRRRRRRRRRRRR'
    ],
    buildings: [
      { type: 'station', x: 3, y: 2, to: ['stationO', 5, 7] },
      { type: 'lodge', x: 16, y: 1, roof: '#7a5aa8', emblem: 'gem', to: ['opallodge', 6, 14] },
      { type: 'house', x: 3, y: 10, roof: '#c8905a', to: ['opalh', 4, 5] },
      { type: 'house', x: 18, y: 12, roof: '#a86a4a', to: ['opalh2', 4, 5] }
    ],
    warps: [{ x: 12, y: 19, to: 'route4', tx: 10, ty: 1 }, { x: 13, y: 19, to: 'route4', tx: 11, ty: 1 }],
    signs: { '14,7': 'OPAL RIDGE\nDig deep. Shine bright.', '20,7': 'OPAL RIDGE LODGE\nLeader: Jasper\nThe rock-solid ranger!' },
    npcs: [
      { id: 'ominer', x: 9, y: 10, dir: 'down', look: 'miner', text: ['Opals form deep in the red earth. Jasper reckons every one holds a little piece of a rainbow.'] },
      { id: 'okid', x: 15, y: 10, dir: 'down', look: 'kid', wander: true, text: () => G.flags.boss ? ['You chased off the Snare Gang boss! Wait till I tell everyone!'] : ['Jasper\'s Azurascale has scales made of real turquoise. I want one so bad!'] },
      { id: 'olady', x: 22, y: 18, dir: 'left', look: 'oldlady', text: ['The Snare Gang has been sniffing around the opal fields at night. Nasty business.'] }
    ],
    onEnter: async () => { if (G.flags.badge3 && !G.flags.boss) await bossEvent(); }
  },
  stationO: stationMap('opal', 5, 7, FULL_STOCK, { look: 'prospector', text: ['Reef and Bush moves crack Earth types like a dropped geode.'] }),
  opalh: houseMap('opal', 5, 14, { id: 'opalnan', look: 'oldlady', talk: giftTalk('giftOP', 'Nan: Off to face Jasper? Take these. That Thornmoloch of his hits like a landslide.', 'super', 3, 'Nan: Jasper used to dig for opals with his Spikidna when he was your age.') }),
  opalh2: houseMap('opal', 20, 16, { id: 'opalboy', look: 'man', text: ['Final-form Wildlings glow with an aura all their own. Some folk say it\'s starlight soaked up over the years.', 'My grandad dug up a giant skull out here once. Huge jaw, and a thumb claw like a meat hook.', 'The old stories call it the Thylarion, a pouched lion that sleeps under the red country. Some bloke in a black coat bought all of grandad\'s maps last month.'] }),
  opallodge: {
    name: 'Opal Lodge', indoor: true, music: 'lodge', bg: 'mine',
    rows: [
      'wwwWwwwwwWwww',
      'auuuuuGuuuuua',
      'uuuuuuuuuuuuu',
      'ukkkkuuukkkku',
      'uuuuuuuuuuuuu',
      'uuukkkkkkkuuu',
      'uuuuuuuuuuuuu',
      'ukkuuuuuuukku',
      'uuuuuukuuuuuu',
      'uukkkukukkkuu',
      'uuuuuuuuuuuuu',
      'akuuuuuuuuuka',
      'uuuuuuuuuuuuu',
      'uauuuuuuuuuau',
      'uuuuuuuuuuuuu',
      'uuuuuuMuuuuuu'
    ],
    warps: [{ x: 6, y: 15, to: 'opal', tx: 19, ty: 7, dir: 'down' }],
    npcs: [
      { id: 'jasper', x: 6, y: 2, dir: 'down', look: 'jasper', talk: () => jasperTalk() },
      { id: 'gus', x: 9, y: 10, dir: 'left', look: 'miner', trainer: 'o1', sight: 8 },
      { id: 'mai', x: 11, y: 6, dir: 'left', look: 'gemhunter', trainer: 'o2', sight: 10 },
      { id: 'oguide', x: 8, y: 14, dir: 'left', look: 'guide', text: () => G.flags.badge3
        ? ['Guide: Three badges! You\'re a certified ranger now, champ.']
        : ['Guide: Jasper\'s Earth Wildlings are as tough as bedrock.', 'Guide: Reef and Bush moves will wear them down. Volt moves won\'t touch them at all!'] }
    ],
    interact: { '0,1': () => say('A cluster of opals. Colours ripple across it like a rainbow under water.'), '12,1': () => say('A cluster of opals. Colours ripple across it like a rainbow under water.') }
  }
});

/* ---------------- part 2 story scripts ---------------- */
async function eastGate() {
  const r = World.ent('eastranger'), p = World.player;
  if (r) { r.dir = 'up'; await emote(r); }
  await say('Ranger: Hold up! The coast road is only open to rangers who hold a Lodge badge.');
  await moveEnt(p, 'left');
}
async function coralNorthGate() {
  const g = World.ent('nguard'), p = World.player;
  if (g) { g.dir = 'left'; await emote(g); }
  await say('Ranger: Whoa there! The Red Sand Track is no place for a ranger without a Tide Badge.');
  await say('Ranger: Leader Marlin\'s Lodge is right here in town. Go and earn it first!');
  await moveEnt(p, 'down');
}
async function tideDoorGate() {
  await say('The Lodge door is locked. A note is pinned to it:');
  await say('"Gone to sort out the Snare Gang at the pier. Back soon! - Marlin"');
  await moveEnt(World.player, 'down');
}
async function pierAdmin() {
  const d = World.ent('dusk'), m = World.ent('marlinP'), p = World.player;
  if (!d) return;
  await emote(d);
  faceTo(d, p); faceTo(p, d);
  await say('Dusk: Well, well. The kid from Ironbark Woods. My grunts never stop whining about you.');
  await say('Dusk: I\'m Dusk, an Admin of the Snare Gang. These Pipguins are going to make us rich.');
  await say('Dusk: Expeditions into the old red country don\'t pay for themselves. The boss is hunting something far bigger than penguins.');
  await say('Dusk: Marlin couldn\'t stop me. What makes you think you can?');
  const res = await startBattle({ trainer: 'dusk' });
  if (res !== 'win') return;
  G.flags.pier = true; G.trainers.dusk = true; G.trainers.pg1 = true; G.trainers.pg2 = true;
  await say('Dusk: Bah! Snare Gang, pull out! We regroup at Opal Ridge!');
  await fadeOut(16);
  World.removeEnt('dusk'); World.removeEnt('pgA'); World.removeEnt('pgB');
  await fadeIn(16);
  await say('The Snare Gang scrambled into a dinghy and rowed away! The trapped Pipguins slip out of the nets.');
  if (m) {
    await emote(m); await approach(m);
    await say('Marlin: Mate, that was incredible! You set every one of those Pipguins free.');
    await say('Marlin: I\'m Marlin, Leader of the Tide Lodge. Come and see me there and we\'ll have a proper battle!');
    await fadeOut(12); World.removeEnt('marlinP'); await fadeIn(12);
  }
}
async function marlinTalk() {
  if (G.flags.badge2) { await say('Marlin: The tide always turns, {P}. Good luck out at Opal Ridge!'); return; }
  await say('Marlin: Welcome to the Tide Lodge! Thanks again for chasing the Snare Gang off my pier.');
  await say('Marlin: But a Lodge battle is a Lodge battle. My Reef Wildlings won\'t go easy on you!');
  const res = await startBattle({ trainer: 'marlin' });
  if (res !== 'win') return;
  G.flags.badge2 = true; G.trainers.marlin = true;
  await say('Marlin: You and your team flow together like the tide. You\'ve earned this.');
  await Sound.jingle('j_badge');
  await say('{P} received the Tide Badge!');
  await say('Marlin: The Snare Gang fled north up the Red Sand Track, towards Opal Ridge.');
  await say('Marlin: Leader Jasper guards the opal fields up there. Off you go, and watch your back in the desert!');
}
async function rival3Event() {
  const j = World.ent('jarrah3'), p = World.player;
  if (!j) return;
  await emote(j);
  await walkTo(j, p.x, p.y - 1, 1);
  faceTo(j, p); faceTo(p, j);
  await say('Jarrah: {P}! I\'ve been tracking the Snare Gang across the desert.');
  await say('Jarrah: Their boss is called Crake. He\'s after the opal fields at Opal Ridge, and every Wildling that lives there.');
  // his new mate (apexspawn.js changes this if you've already caught your own hidden Apex Wildling)
  for (const s of jarrahMateLines()) await say(s);
  await say('Jarrah: But first... I\'ve been training non-stop. Let\'s see who\'s stronger now!');
  const res = await startBattle({ trainer: 'rival3' });
  if (res !== 'win') return;
  G.flags.rival3 = true; jarrahApexTold();
  await say('Jarrah: ...OK. You\'re the real deal, {P}.');
  await say('Jarrah: Go and get that last badge. I\'ll watch the track in case Crake tries to slip past.');
  await walkPath(j, [p.x >= 13 ? 'left' : 'right', 'up', 'up', 'up'], 2);
  World.removeEnt('jarrah3');
}
async function jasperTalk() {
  if (G.flags.badge3) { await say('Jasper: Keep shining, {P}. The Southern Reach needs rangers like you.'); return; }
  await say('Jasper: G\'day! I\'m Jasper, Leader of the Opal Lodge.');
  await say('Jasper: Opals take millions of years of pressure to form. Let\'s see how you shine under pressure!');
  const res = await startBattle({ trainer: 'jasper' });
  if (res !== 'win') return;
  G.flags.badge3 = true; G.trainers.jasper = true;
  await say('Jasper: Rock solid. You\'ve earned the Opal Badge.');
  await Sound.jingle('j_badge');
  await say('{P} received the Opal Badge!');
  await say('Jasper: Three badges! That makes you a fully certified ranger of the Southern Reach.');
  await say('Jasper: Here, let me patch up your team. They gave it everything.');
  await fadeOut(12); healParty(); await Sound.jingle('j_heal'); await fadeIn(12);
  await wait(20); Game.shake = 30; sfx('super'); await wait(30);
  await say('Jasper: Whoa! What was that? It came from outside... the opal fields!');
  await warpTo('opal', 19, 7, 'down');
}
async function bossEvent() {
  const p = World.player;
  let spot = null;
  for (const [dx, dy] of [[0, 3], [0, 2], [3, 0], [-3, 0], [2, 0], [-2, 0], [0, -2], [0, 1], [1, 0], [-1, 0]]) {
    if (World.passable(p.x + dx, p.y + dy, null)) { spot = [p.x + dx, p.y + dy]; break; }
  }
  if (!spot) spot = [p.x, p.y + 1];
  const c = World.addEnt({ id: 'crake', x: spot[0], y: spot[1], dir: 'up', look: 'boss' });
  // his two minders flank the spot he's walking to (he may still be on his way in from out of sight, see arrivals.js)
  for (const [id, dx, look] of [['bg1', -1, 'grunt'], ['bg2', 1, 'admin']]) if (World.passable(spot[0] + dx, spot[1] + 1, null)) World.addEnt({ id, x: spot[0] + dx, y: spot[1] + 1, dir: 'up', look });
  faceTo(p, c);
  Sound.play('boss');
  await wait(30);
  await say('???: So YOU\'RE the junior ranger who keeps wrecking my plans.');
  let guard = 8;
  while (Math.abs(c.x - p.x) + Math.abs(c.y - p.y) > 1 && guard--) {
    const d = c.y !== p.y ? (p.y > c.y ? 'down' : 'up') : (p.x > c.x ? 'right' : 'left');
    if (!await moveEnt(c, d)) break;
  }
  faceTo(c, p); faceTo(p, c);
  await say('Crake: Ironbark Woods. Coral Cove. And now you\'ve gone and won Jasper\'s badge too.');
  await say('Crake: I\'m Crake, boss of the Snare Gang. You think I care about opals? Under these fields lie the bones of its ancestors.');
  await say('Crake: A lion with a pouch. The greatest hunter the Reach ever knew. The old stories say it never died. It only sleeps.');
  await say('Crake: And its blood still runs in the Thylakits! Snare enough stripes and they\'ll lead me straight to its den.');
  await say('Crake: With the Thylarion on a leash, every Wildling in the Reach will bow to me. Nobody gets in my way. Least of all a kid in a bush hat!');
  const res = await startBattle({ trainer: 'crake' });
  if (res !== 'win') return;
  G.flags.boss = true; G.trainers.crake = true;
  await say('Crake: This isn\'t over, ranger. Once the Thylarion is mine, nothing in the Reach will stand against me!');
  await say('Snare Gang: Boss! The rangers are coming!');
  await say('Crake: Scatter!');
  await fadeOut(20);
  World.removeEnt('crake'); World.removeEnt('bg1'); World.removeEnt('bg2');
  Sound.play(MAPS.opal.music);
  await fadeIn(20);
  await finalEnding();
}
async function finalEnding() {
  await wait(30);
  sfx('radio'); await wait(40);
  await say('Bzzt... Your Field Radio crackles to life!');
  await say('Banksia: {P}! Jasper told me everything. You drove off Crake himself!');
  await say('Banksia: Three Lodge badges and the Snare Gang on the run. You\'re a true ranger of the Southern Reach now.');
  await say('Banksia: Jasper found Crake\'s dig maps. He\'s hunting the Thylarion, the marsupial lion from the oldest campfire stories.');
  await say('Banksia: He\'s snaring Thylakits because he thinks they\'re its descendants. I\'m not so sure he\'s right. I\'ll dig through the old records.');
  await say('Banksia: Crake is still out there somewhere. But tonight, the bush is a little safer thanks to you. Well done.');
  await fadeOut(40);
  const prev = Game.scene;
  Game.scene = EndScene; EndScene.t = 0; EndScene.chapter = 1; Sound.play('ending');
  await fadeIn(40);
  await waitPress();
  await fadeOut(30);
  Game.scene = prev; Sound.play(MAPS[World.id].music);
  await fadeIn(30);
  await say('Banksia: One more thing. The road north of Opal Ridge is open again. Five more Lodges lie beyond it, and Crake is still out there.');
  await say('Banksia: Earn all eight badges and you\'ll be a Grand Ranger. Rest up, then head north!');
}

