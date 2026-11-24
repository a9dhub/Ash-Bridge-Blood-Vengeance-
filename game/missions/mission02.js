window.MISSIONS = window.MISSIONS || {};
// Mission 2: Iron Rain. Units: metres, x = east, z = south.
window.MISSIONS[2] = {
  // ---- [name, x1,z1,x2,z2, colour] ----
  floors: [
    ['Harbour Water', -34,-62, 34,-36, 0x0b1a26],
    ['Jetty',          -3,-48,  3,-36, 0x4a3a2c],
    ['Pier 9 Arena',  -20,-36, 20, -6, 0x2a2b2e],
    ['Container Stacks',-20,-6, 20, 10, 0x232427],
    ['Chop-Shop Bay',  -4, 10, 10, 26, 0x3a3a38],
    ['Office',         10, 18, 16, 26, 0x4a4036],
    ['Paint Booth',    10, 10, 16, 18, 0x5a2a2a],
    ['Alley',          -8, 10, -4, 26, 0x1e1f22],
    ['East Lot',       16, 10, 20, 26, 0x1e1f22],
    ['Shop Yard',      -8, 26, 20, 32, 0x26272a],
    ['Rail Spur',     -20, 10, -8, 46, 0x2a2522],
    ['Access Road',    -8, 32,  8, 46, 0x1b1c1f],
    ['Truck Lot',       8, 32, 20, 46, 0x1f2a1e],
  ],
  // ---- [x1,z1,x2,z2, gaps, colour?] axis-aligned ----
  walls: [
    [-20, 32, 20, 32, [[-17,-11],[-3,3]], 0x6b7076],   // perimeter fence: rail-spur hole + main gate
    [ -4, 26, 16, 26, [[8,9.5]]],                      // shop south wall, front personnel door
    [ -4, 10, 16, 10, [[2,8]]],                        // shop north wall, ROLLER SHUTTER (opens at T3)
    [ -4, 10, -4, 26, [[20,21.5]]],                    // shop west wall, side door from the alley
    [ 16, 10, 16, 26, []],
    [ 10, 18, 10, 26, [[21,22.5]]],                    // office door
    [ 10, 10, 10, 18, [[12,14.5]]],                    // paint booth door
    [ 10, 18, 16, 18, []],
    [-20,-36, 20,-36, [[-3,3]], 0x55524c],             // seawall, opening onto the jetty
  ],
  // ---- [name, x,z, w,d,h, colour, rotY, showLabel] ----
  props: [
    // approach
    ['Gate booth',         4.5,38, 2.5,2.5,2.6, 0x5c5f64, 0, true],
    ['Barrier arm (half up)', 1.6,32.4, 2.8,0.2,1.0, 0xd0b020, 0, false],
    ['Boxcar (rusted)',  -14,40, 3.0,14,3.6, 0x5a2e22, 0, true],
    ['Boxcar (blue)',    -14,19, 3.0,14,3.6, 0x3b4a5a, 0, false],
    ['Semi trailer',      13,40, 2.6,12,3.8, 0x6a6a6a, 0, false],
    ['Car hulk',          -1,29, 4.4,2.0,1.2, 0x4a2a22, 0.2, false],
    ['Tyre stacks',       14,29, 2.0,1.2,1.0, 0x151515, 0, false],
    ['Dumpster',          -6,24, 1.6,2.2,1.4, 0x2f4a2f, 0, false],
    // chop-shop
    ["KANE'S CAR (broken tail light)", 2,21, 2.0,4.8,1.3, 0x0d0d0d, 0, true],
    ['Car on lift',      6.5,15, 2.2,4.6,2.0, 0x6a1e1e, 0, true],
    ['Stripped car',      -1,14, 2.0,4.4,1.2, 0x3d3d44, 0, false],
    ['Workbench',       -3.4,17, 0.8,4.0,0.95,0x4a3b2c, 0, false],
    ['Parts shelving',     5,25.4,6.0,0.6,2.0, 0x3a3a3a, 0, false],
    ['Roller door (chained)',4,26.1,6.0,0.3,1.3,0x553333,0, false],
    ['Office desk',       13,22, 1.6,0.8,0.75,0x3a2a1c, 0, false],
    ['Filing cabinets',  15.5,25,0.6,1.8,1.4, 0x555, 0, false],
    ['Car in paint booth',13,14.5,2.0,4.4,1.3, 0x8a8a8a, 0, false],
    ['Paint drums (explosive)',15,11.2,1.2,1.2,1.0,0xd2452b,0,true],
    // container stacks
    ['Container',  -16, 5, 2.4,6.1,2.6, 0x8a3a2a, 0, false],
    ['Container',  -11, 1, 6.1,2.4,2.6, 0x2a5a8a, 0, false],
    ['Container stack (sniper)', -5,6, 6.1,2.4,5.2, 0x3a6a3a, 0, true],
    ['Container',    4, 7, 6.1,2.4,2.6, 0x8a6a2a, 0, false],
    ['Container stack (sniper)', 10,2, 2.4,6.1,5.2, 0x7a2a5a, 0, true],
    ['Container',   16, 6, 2.4,6.1,2.6, 0x2a7a7a, 0, false],
    ['Open container (ambush)', -1,2, 2.4,6.1,2.6, 0x9a4a1a, 0, true],
    ['Container',    6,-2.5,6.1,2.4,2.6, 0x4a4a8a, 0, false],
    ['Container',  -14,-3.5,6.1,2.4,2.6, 0x6a2a2a, 0, false],
    ['Container',   15,-3.5,6.1,2.4,2.6, 0x2a6a4a, 0, false],
    ['Forklift (explosive fuel)', -7,-1, 1.4,2.6,2.2, 0xd8a820, 0.3, true],
    // Pier 9 arena (matches design/BOSSES.md)
    ['Container x2', -16,-31, 2.4,6.1,5.2, 0x8a3a2a, 0, false],
    ['Container x2', -16,-12, 2.4,6.1,5.2, 0x2a5a8a, 0, false],
    ['Container x2',  16,-31, 2.4,6.1,5.2, 0x3a6a3a, 0, false],
    ['Container x2',  16,-12, 2.4,6.1,5.2, 0x8a6a2a, 0, false],
    ['Container',    -9,-31, 6.1,2.4,2.6, 0x5a5a5a, 0, false],
    ['Container',     9,-17, 6.1,2.4,2.6, 0x6a2a2a, 0, false],
    ['Crates (breakable)', -10,-25, 2.0,2.0,1.4, 0x7a5a3a, 0, true],
    ['Crates (breakable)',   8,-27, 2.0,2.0,1.4, 0x7a5a3a, 0, false],
    ['Crates (breakable)',  -7,-17, 2.0,2.0,1.4, 0x7a5a3a, 0, false],
    ['Crates (breakable)',  11,-23, 2.0,2.0,1.4, 0x7a5a3a, 0, false],
    ['Crates (breakable)',  -3,-31, 2.0,2.0,1.4, 0x7a5a3a, 0, false],
    ['Fuel drums (explosive)', 0,-12, 1.4,1.4,1.0, 0xd2452b, 0, true],
    ['Fuel drums (explosive)',-12,-21,1.4,1.4,1.0, 0xd2452b, 0, false],
    ['Fuel drums (explosive)', 13,-29,1.4,1.4,1.0, 0xd2452b, 0, false],
    ['Crane leg W',  -18.5,-24, 1.0,1.0,12, 0xc8a020, 0, false],
    ['Crane leg E',   18.5,-24, 1.0,1.0,12, 0xc8a020, 0, true],
    ['Crane cab',      0,-24, 3.0,2.4,1.6, 0xc8a020, 0, false],
    ['Bollards',      -10,-35.4,6.0,0.5,0.6, 0x333, 0, false],
    ['Bollards',       10,-35.4,6.0,0.5,0.6, 0x333, 0, false],
    ['SPEEDBOAT',      0,-43, 2.4,6.0,1.2, 0xe8e6e0, 0, true],
  ],
  // ---- [x1,z1,x2,z2, colour] painted lines / rails ----
  markings: [
    [-15.5,10,-15.5,46, 0x7a6a5a], [-12.5,10,-12.5,46, 0x7a6a5a],     // rail spur tracks
    [-18.5,-35,-18.5,-7, 0xc8a020], [18.5,-35,18.5,-7, 0xc8a020],     // crane rails (crane rolls N-S)
    [-18.5,-24, 18.5,-24, 0xc8a020],                                    // crane beam (current position)
    [0,34,0,46, 0xd8c070],                                              // road centre line
  ],
  ash:   { name:'ASH START', x:0, z:44 },
  story: [],
  enemies: [ // [id, type, x,z, zone, note]
    ['G1','pistol',   4.5,36.4, 1, 'Gate booth; reaches the radio in 4 s if alerted'],
    ['G2','pistol', -12.5,34,   1, 'Flashlight patrol on the rail spur'],
    ['G3','uzi',     -1.5,34,   1, 'Behind the barrier'],
    ['G4','rifle',    -14,44,   1, 'On the boxcar roof; laser sight'],
    ['Y1','pistol',     -1,27.4, 2, 'Behind car hulk'],
    ['C1','pistol',   -2.2,16,  2, 'At the workbench'],
    ['C2','uzi',       6.5,12.2, 2, 'Under the car lift (shoot the lift to drop the car)'],
    ['C3','shotgun',   7.5,23.5, 2, 'Ambush from shelving when Ash checks the car'],
    ['C4','pistol',     13,23.5, 2, 'Office; drops OFFICE KEY (paint booth shortcut)'],
    ['C5','uzi',        12,12,   2, 'Paint booth; drums go up if shot'],
    ['A1','armored',     5,11.2, 2, 'FIRST ARMORED THUG at the shutter'],
    ['S1','rifle',      -5,6,    3, 'Sniper, container top'],
    ['S2','rifle',      10,2,    3, 'Sniper, container top'],
    ['S3','shotgun',    -1,4.6,  3, 'Bursts out of the open container'],
    ['S4','uzi',       -12,-5.4, 3, 'West flanker'],
    ['S5','uzi',        14,-5.6, 3, 'East flanker'],
    ['A2','armored',     4,-4.6, 3, 'Armored; forklift fuel kill'],
    ['KANE','boss',      0,-20.5, 4, 'The Ferryman: 3,000 HP, 4 armour plates'],
    ['SP-W','spawn',   -12,-8,   4, '"Whistle Up" add spawn (3 thugs / 25 s)'],
    ['SP-E','spawn',    12,-8,   4, '"Whistle Up" add spawn; Rifleman in phase 2'],
  ],
  pickups: [
    ['Ammo crate', 3.2,38.6], ["Daughter's ribbon", 2.6,19.4], ['First aid kit', 18,28], ['Ferry schedule (intel)', 13.6,21.6],
    ['Ammo + shells', -9,4], ['First aid kit', 14,0], ['Ammo crate', -18,-20], ['First aid kit', 18,-20], ['Shells', -6,-33],
  ],
  triggers: [ // [id, x1,z1,x2,z2, description]
    ['T1', -8, 42, 8, 46,   'Start: choose the loud gate or the quiet rail spur'],
    ['T2', -4, 18,10, 24,   "Kane's car: ribbon story beat, C3 ambush"],
    ['T3',  2,  8, 8, 12,   'Shutter opens: alarm, music layer 2, stacks wave'],
    ['T4', -6, -2, 8,  4,   'Snipers activate, S3 bursts out of the container'],
    ['T5', -5,-10, 5, -6,   'Arena: Kane intro, boss HP bar, exits lock'],
  ],
  hazards: [ // phase-2 crane container drop zones [x,z,w,d]
    [-8,-27.5, 6.1,2.4], [3,-19, 6.1,2.4], [8,-31, 6.1,2.4], [-11,-14, 2.4,6.1], [11,-12, 2.4,6.1],
  ],
  lights: [ // [name, x,y,z, colour, intensity, distance, kind]
    ['Gate sodium',       0,6,34, 0xffa040, 40, 16, 'amber'],
    ['Booth fluorescent', 4.5,2.4,38, 0xbfffe8, 6, 6, 'flicker'],
    ['Patrol flashlight', -12.5,1.4,33, 0xffffff, 8, 8, 'cold'],
    ['Shop tube',         3,4,14, 0xe8fff0, 14, 10, 'flicker'],
    ['Shop tube',         3,4,22, 0xe8fff0, 14, 10, 'warm'],
    ['Paint booth',       13,3,14, 0xff3020, 12, 8, 'warm'],
    ['Office lamp',       13,1.2,22, 0xffc070, 5, 5, 'warm'],
    ['Stack flood',       0,9,2, 0xffa040, 50, 20, 'amber'],
    ['Crane flood W',    -10,11,-24, 0xffa040, 70, 24, 'amber'],
    ['Crane flood E',     10,11,-24, 0xffa040, 70, 24, 'amber'],
    ['Crane beacon',      0,13,-24, 0xff2010, 40, 30, 'police'],
    ['Harbour fog',       0,6,-46, 0x4060ff, 30, 30, 'cold'],
    ['Ship port light',  -25,4,-55, 0xff2020, 20, 20, 'warm'],
    ['Ship starboard',    25,4,-55, 0x20ff60, 20, 20, 'warm'],
  ],
  path:    [[0,44],[0,33],[-5,29],[-6,21],[-4,20.7],[1,22],[4,15],[5,10],[5,8.5],[1,-0.5],[0,-6],[0,-13]],
  altPath: [[0,44],[-8,43],[-10.5,38],[-11,30],[-7,24],[-6,21]],
  bossPath:[[0,-20.5],[3,-21.5],[3,-27],[0,-33],[0,-38],[0,-43]],
};;

// ---- gameplay (read by game/play.html; ignored by the blockout viewer)
window.MISSIONS[2].zones = [
  [1,-20, 32, 20, 46, 'Get past the gate', 'Rain hides your footsteps. The gate, or the rail spur: your call.'],
  [2, -8, 10, 20, 32, "Find Kane's car", 'Pier 9 chop-shop. Somebody stripped a car tonight.'],
  [2,-20, 10, -8, 32, "Find Kane's car", ''],
  [3,-20, -6, 20, 10, 'Cross the container stacks', 'Sirens. Snipers on the stacks.'],
  [4,-20,-36, 20, -6, 'Take down Kane', 'KANE: "Nothing personal, Bridge. I just move the cargo."'],
  [4, -3,-48,  3,-36, 'Take down Kane', ''],
];
window.MISSIONS[2].game = {
  title: 'Iron Rain', act: 'Act I · Mission 2',
  brief: 'The broken tail light leads to Pier 9, a syndicate chop-shop on the harbour. Kane is on the pier tonight, moving cargo. Make him talk.',
  lightScale: 1/48,
  quietZones: [1],
  bosses: { KANE: { kind: 'kane', hp: 1800, name: 'MARCUS "THE FERRYMAN" KANE' } },
  events: [
    { rect: [0,19,4,23], sub: 'Black car. Broken tail light.' },
  ],
  radio: { id: 'G1', secs: 4, loud: ['S4','S5'] },
  end: { kind: 'kane' },
  collectibles: {
    "Daughter's ribbon": 'ASH: "She was here."',
    'Ferry schedule (intel)': 'FERRY SCHEDULE: "Pier 9, 02:30. 1 pkg to the Velvet Room."',
  },
  dialogue: [
    ['KANE', '"Nothing personal, Bridge. I just move the cargo."'],
    ['ASH', '"Where is she?"'],
    ['KANE', '"Already sold up the line. The Velvet Room keeps the ledger. Ask your brother. He knows the books better than anyone."'],
  ],
  choice: { prompt: 'Kane is on his knees.', statLabel: 'Kane', options: [
    { label: 'Spare him', stat: 'Spared', line: ['ASH', '"You\'ll talk again when I need you."'] },
    { label: 'Finish it', stat: 'Finished', line: ['ASH', '"That was for my wife."'] },
  ] },
  escaped: [
    ['ASH', '"He\'s running for the water..."'],
    ['ASH', '"Not over, Ferryman. Not by a long way."'],
  ],
  next: 'Neon & Velvet: the Velvet Room keeps the ledger.',
};
window.MISSIONS[2].game.signs = [['PIER 9', '#ffb14a', 1.4, 0, 3.4, 31.2], ['CHOP SHOP', '#ff3b30', 0.9, 4, 2.6, 26.6]];
