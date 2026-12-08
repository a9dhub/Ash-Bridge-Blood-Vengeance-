window.MISSIONS = window.MISSIONS || {};
// Mission 1: Blood on the Welcome Mat. Units: metres, x = east, z = south.
window.MISSIONS[1] = {
  floors: [ // [name, x1,z1,x2,z2, colour]
    ['Living Room',  -8,-12,  2, -4, 0x6b5a48],
    ['Hallway',       2,-12,4.5, -4, 0x5e5a54],
    ['Kitchen',     4.5,-12,  8, -5, 0x7a7a74],
    ['Study',       4.5, -5,  8,  0, 0x5a4636],
    ['Foyer',        -2, -4,4.5,  0, 0x5e5a54],
    ["Daughter's Room",-8,-4, -2,  0, 0x6a5d6e],
    ['Porch',        -2,  0,  5,2.5, 0x4a3a2c],
    ['Front Yard', -12,2.5,  6,  9, 0x1f2a1e],
    ['Driveway',      6,  0, 10,  9, 0x2a2b2e],
    ['Back Yard',   -12,-17,  8,-12, 0x1f2a1e],
    ['Sidewalk',    -16,  9, 20, 11, 0x3a3b3e],
    ['Street',      -16, 11, 20, 20, 0x17181b],
  ],
  // walls: [x1,z1,x2,z2, [[gapStart,gapEnd],...]] axis-aligned; gaps along the wall's own axis
  walls: [
    [-8,-12, 8,-12, [[-5.5,-2.5]]],        // back wall, patio door (blocked by collapsed awning)
    [-8,-12,-8,  0, []],                   // west
    [ 8,-12, 8,  0, [[-11,-10]]],          // east, kitchen side door (flanker entry)
    [-8,  0, 8,  0, [[0.5,2]]],            // front, shattered front door
    [ 2,-12, 2, -4, [[-8,-6.5]]],          // living -> hall door
    [-8, -4, 2, -4, []],                   // living / foyer+bedroom (solid)
    [4.5,-12,4.5,-5, [[-9,-7.5]]],         // hall -> kitchen door
    [4.5,-5, 8, -5, []],                   // kitchen / study
    [4.5,-5,4.5, 0, [[-3.5,-2.3]]],        // foyer -> study door (breach moment)
    [-2, -4,-2,  0, [[-3.5,-2.5]]],        // foyer -> daughter's room
  ],
  props: [ // [name, x,z, w,d,h, colour, rotY]
    ['Sofa (overturned)', -5,-7, 2.2,0.9,0.8, 0x3b2f2a, 0.2],
    ['Coffee table',      -5,-8.6,1.2,0.6,0.45,0x4a3b2c, 0],
    ['Armchair',        -1.2,-6, 0.9,0.9,0.9, 0x3b2f2a, 0.6],
    ['TV unit',         -7.6,-8, 0.5,2.2,0.6, 0x222, 0],
    ['Collapsed awning',  -4,-12.3, 3.4,0.7,0.9, 0x3a2a20, 0],
    ['Bookshelf (fallen)',-3.8,-11.4,2.4,0.5,0.4,0x4a3b2c,0.1],
    ['Console table',    4.1,-6.0, 0.4,1.2,0.8, 0x4a3b2c, 0],
    ['Coat rack',        2.4,-1.0, 0.4,0.4,1.8, 0x333, 0],
    ['Shoe bench',      -1.6,-0.4, 1.2,0.4,0.5, 0x4a3b2c, 0],
    ['Kitchen counter',  7.6,-8.5, 0.7,6.5,0.95, 0x8a8a84, 0],
    ['Island',           6.0,-9.0, 1.0,2.0,0.95, 0x9a9a94, 0],
    ['Fridge',           5.0,-11.6,0.8,0.7,1.9, 0xbbbbbb, 0],
    ['Gas stove (explosive)',7.6,-11.3,0.7,0.7,0.95,0xd2452b,0],
    ['Desk',             6.3,-2.6, 1.6,0.8,0.75, 0x3a2a1c, 0],
    ['Study bookshelf',  7.7,-3.0, 0.4,2.6,2.0, 0x3a2a1c, 0],
    ['Wall safe',        7.7,-0.6, 0.3,0.6,0.6, 0x555, 0],
    ['Kid bed',         -6.8,-2.6, 1.0,2.0,0.5, 0x8c6fa0, 0],
    ['Toy chest',       -3.0,-0.6, 0.8,0.5,0.5, 0xa0785a, 0],
    ['Porch pillar L',  -1.6, 2.2, 0.3,0.3,2.6, 0x777, 0],
    ['Porch pillar R',   4.6, 2.2, 0.3,0.3,2.6, 0x777, 0],
    ['Porch steps',      1.25,3.0, 2.0,0.9,0.25, 0x555, 0],
    ['Hedge W',         -7.5, 8.5, 9.0,0.8,1.1, 0x23401f, 0],
    ['Hedge E',          4.0, 8.5, 4.0,0.8,1.1, 0x23401f, 0],
    ['Mailbox',          2.6, 8.8, 0.3,0.3,1.2, 0x333, 0],
    ["Ash's sedan",      8.0, 4.8, 2.0,4.4,1.4, 0x2d3440, 0],
    ['Parked car W',    -9.0,12.6, 4.4,2.0,1.4, 0x3d2a2a, 0],
    ['Delivery van',     4.5,12.8, 5.0,2.2,2.2, 0x6a6a6a, 0],
    ['Parked car E',    13.0,18.2, 4.4,2.0,1.4, 0x2a3a3d, 0],
    ['GETAWAY CAR',     -3.0,15.6, 4.8,2.0,1.3, 0x111111, 0],
    ['Fire hydrant',    -4.5, 9.6, 0.3,0.3,0.7, 0xb02020, 0],
    ['Trash cans',      11.0, 9.6, 1.4,0.6,1.0, 0x2f3a2f, 0],
  ],
  ash:   { name:'ASH START', x:-4, z:-9.8 },
  story: [ // non-combat characters & beats
    ['Wife (wounded, story)', -3.0,-9.4, 0xd8a0a0],
    ['Daughter (scripted)',   -1.6,15.2, 0xffd0f0],
  ],
  enemies: [ // [id, type, x,z, zone, note]
    ['L1','pistol', -1.6,-10.2, 1, 'Breacher; turns from looting the TV, first target'],
    ['L2','uzi',    -6.2,-5.6,  1, 'Behind sofa; drops TWIN UZIS'],
    ['L3','pistol', -4.0,-13.5, 1, 'Enters via patio after 6 s; Bullet Time tutorial'],
    ['H1','pistol',  3.2,-5.0,  2, 'Pushes up the hall'],
    ['H2','pistol',  3.4,-3.0,  2, 'Pushes up the hall, uses console table as cover'],
    ['K1','uzi',     9.0,-10.5, 2, 'Flanker: side door -> kitchen -> hall'],
    ['S1','shotgun', 6.2,-1.2,  2, 'Kicks study door at trigger T3; drops SHOTGUN'],
    ['F1','pistol', -0.5,-1.5,  2, 'Foyer, crouched behind shoe bench'],
    ['Y1','pistol', -5.0, 7.6,  3, 'Behind west hedge'],
    ['Y2','uzi',     6.6, 7.0,  3, "Using Ash's sedan as cover"],
    ['R1','rifle',   4.5,14.4,  3, 'Behind van; drops ASSAULT RIFLE'],
    ['R2','pistol', -9.0,14.2,  3, 'Behind parked car W'],
    ['R3','uzi',    12.0,16.6,  3, 'Flanks from the east'],
    ['KANE','boss', -1.0,14.2,  3, 'Shoves daughter in car; suppressing SMG burst; leaves at T5+20 s'],
  ],
  pickups: [ // [name, x,z]
    ['Pistol ammo', -7.0,-11.0], ['First aid kit', 6.0,-11.5], ['Ammo box', 3.0,-11.5],
    ["Brother's IOU (intel)", 7.6,-0.6], ['Music box (collectible)', -7.2,-1.0], ['First aid kit', 9.5,1.0],
  ],
  triggers: [ // [id, x1,z1,x2,z2, description]
    ['T1', -8,-12, 2,-4,  'Level start: in-engine intro, control in 3 s'],
    ['T2',  2,-8.5,4.5,-6,'Enter hall: combat music layer 2, H1/H2 advance'],
    ['T3', 2.5,-4,4.5,-2, 'Study breach: door kicked, auto Bullet Time prompt'],
    ['T4',  0, -0.5,3,1.5,'Front door: porch slow-mo, Kane loads daughter'],
    ['T5', -2,  8.5,5,11, 'Street: Multi-Target Mark tutorial, 20 s getaway timer'],
  ],
  lights: [ // [name, x,y,z, colour, intensity, distance, kind]
    ['Fallen floor lamp', -1.2,0.4,-10.6, 0xffb066, 9, 7, 'warm'],
    ['Moonlight (patio)', -4,2.5,-13, 0x6f8fff, 8, 9, 'cold'],
    ['Hall fixture (flicker)', 3.2,2.4,-8, 0xfff0d0, 6, 6, 'flicker'],
    ['Hall fixture (flicker)', 3.2,2.4,-4.5, 0xfff0d0, 6, 6, 'flicker'],
    ['Kitchen fridge glow', 5,1,-11, 0xbfe0ff, 3, 4, 'cold'],
    ['Desk lamp', 6.3,1.1,-2.6, 0xffc070, 4, 4, 'warm'],
    ['Porch light', 1.2,2.6,1.6, 0xffc880, 7, 7, 'warm'],
    ['Streetlamp', -9,5,10, 0xffa040, 30, 14, 'amber'],
    ['Streetlamp',  3,5,10, 0xffa040, 30, 14, 'amber'],
    ['Streetlamp', 14,5,10, 0xffa040, 30, 14, 'amber'],
    ['Getaway headlights', -6,0.8,15.6, 0xfff4d0, 12, 10, 'head'],
    ['Police wash (distant)', 18,4,18, 0x3050ff, 15, 18, 'police'],
  ],
  path: [[-4,-9.8],[0.5,-7.2],[3.2,-7.2],[3.2,-2.5],[1.25,-1],[1.25,1],[1.25,4],[0.5,9],[0,12.5]],
};;

// ---- gameplay (read by game/play.html; ignored by the blockout viewer)
window.MISSIONS[1].zones = [ // [zone, x1,z1,x2,z2, objective, subtitle]
  [1, -8,-12, 2,-4, 'Get up. Fight back.', 'ASH: "Sarah, stay with me... They took Maya. They TOOK her."'],
  [2,  2,-12,4.5,-4, 'Get to the front door', 'They\'re coming up the hall.'],
  [2, 4.5,-12, 8, 0, 'Get to the front door', ''],
  [2, -2, -4,4.5, 0, 'Get to the front door', ''],
  [2, -8, -4, -2, 0, 'Get to the front door', ''],
  [3,-16,  0, 20,20, 'Stop the car', 'Kane is loading her into the car.'],
];
window.MISSIONS[1].game = {
  title: 'Blood on the Welcome Mat', act: 'Act I · Mission 1',
  brief: 'They kicked the door in over your brother\'s debt. Your wife is hurt. Your daughter is in the hands of a man in a black car. Get up, and get to the street.',
  lightScale: 1/28,
  bosses: { KANE: { kind: 'kane_scripted', name: 'KANE' } },
  events: [
    { rect: [2.5,-4,4.5,-2], bt: 1.6, toast: 'BREACH', sub: 'The study door bursts open.' },
    { rect: [0,-0.5,3,1.5],  bt: 2.0, sub: 'MAYA: "DAAAD!"' },
    { rect: [-2,8.5,5,11],   focus: 100, toast: 'DEAD-EYE READY', sub: 'Full Focus. Mark them all: E or DEAD-EYE.' },
  ],
  delayed: { L3: { after: 6, at: [-4,-11.2] } },
  end: { kind: 'street', zone: 3, car: 'GETAWAY CAR', timer: 20 },
  collectibles: {
    "Brother's IOU (intel)": 'IOU: "Owe V. $380,000. Due in blood if not in cash."',
    'Music box (collectible)': 'A lullaby plays. For a few seconds the house is quiet.',
  },
  dialogue: [
    ['ASH', '"Black car. Broken tail light."'],
    ['POLICE RADIO', '"...shots fired on Calloway Street... all units..."'],
    ['ASH', '"Hold on, baby girl. I\'m coming."'],
  ],
  next: 'Iron Rain: the broken tail light leads to Pier 9.',
};
window.MISSIONS[1].game.signs = [['CALLOWAY ST', '#ffb14a', 0.8, 2, 0.3, 10.2]];
