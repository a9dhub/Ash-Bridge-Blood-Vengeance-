window.MISSIONS = window.MISSIONS || {};
// Mission 5: The Midnight Freight. Units: metres, x = east, z = south. The level runs west -> east.
window.MISSIONS[5] = {
  floors: [ // [name, x1,z1,x2,z2, colour]
    ['Yard gate',            0,-15,  25, 15, 0x23242a],
    ['Signal box',          10,-14,  18, -6, 0x3a3430],
    ['Loading platform',    25,-15,  60, 15, 0x2e2c2a],
    ['Switching yard',      60,-20, 110, 20, 0x1f2024],
    ['Train lane (moving freight)', 60,-1.6, 110, 1.6, 0x3a2626],
  ],
  walls: [ // [x1,z1,x2,z2, gaps, colour?]
    [0,-15, 25,-15, [], 0x5a5e64], [0, 15, 25, 15, [], 0x5a5e64], [0,-15, 0, 15, [], 0x5a5e64],
    [25,-15, 25, 15, [[-3,3]], 0x5a5e64],                         // yard fence, gate onto the platform
    [10,-14, 18,-14, []], [10,-14, 10, -6, []], [18,-14, 18, -6, []], [10, -6, 18, -6, [[13,15]]],   // signal box
    [25,-15, 60,-15, [], 0x5a5e64], [25, 15, 60, 15, [], 0x5a5e64],
    [60,-20, 60, 20, [[-9,-6],[6,9]], 0x55524c],                 // switching-yard wall, two gaps
    [60,-20,110,-20, [], 0x55524c], [60, 20,110, 20, [], 0x55524c], [110,-20,110, 20, [], 0x55524c],
  ],
  props: [ // [name, x,z, w,d,h, colour, rotY, showLabel]
    ["Danny's car",          2,-11,  2.0,4.4,1.3, 0x2d3440, 0, true],
    ['Tool shed',            5,10,   3.0,2.5,2.4, 0x4a4036, 0, false],
    ['Oil drums (explosive)',20,6,   1.2,1.2,1.0, 0xd2452b, 0, true],
    ['Signal levers',        14,-12.6,2.0,0.6,1.2, 0x8a2a2a, 0, false],
    ['Rail bumper',          23,-12, 1.0,2.0,1.0, 0xc8a020, 0, false],
    ['CAR 9 (the transfer)', 42,-10, 14,3.0,3.6, 0x5a2e22, 0, true],
    ['Loading ramp',         42,-7.6, 4.0,1.2,0.4, 0x555555, 0, false],
    ['Cargo crates',         32,6,   2.0,2.0,1.4, 0x7a5a3a, 0, false],
    ['Cargo crates',         38,9,   2.0,2.0,1.4, 0x7a5a3a, 0, false],
    ['Cargo crates',         50,5.6, 2.0,2.0,1.4, 0x7a5a3a, 0, false],
    ['Forklift (explosive fuel)', 46,2, 1.4,2.6,2.2, 0xd8a820, 0, true],
    ['Engine shed',          55,0,  10,8.0,4.5, 0x24262c, 0, true],
    ['Boxcar A1',            70,-12, 14,3.0,3.6, 0x3b4a5a, 0, false],
    ['Boxcar A2',            96,-12, 14,3.0,3.6, 0x6a2a22, 0, false],
    ['Boxcar C1',            78,12,  14,3.0,3.6, 0x4a3a2a, 0, false],
    ['Boxcar C2',           101,12,  14,3.0,3.6, 0x2a4a3a, 0, false],
    ['Rail crates',          66,-5,  1.6,1.6,1.2, 0x6a5030, 0, false],
    ['Rail crates',          72,6,   1.6,1.6,1.2, 0x6a5030, 0, false],
    ['Rail crates',          88,6,   1.6,1.6,1.2, 0x6a5030, 0, false],
    ['Rail crates',         104,-5,  1.6,1.6,1.2, 0x6a5030, 0, false],
    ['Signal post',          85,-6,  0.4,0.4,4.0, 0x333333, 0, false],
  ],
  markings: [ // rails
    [27,-12.6, 59,-12.6, 0x6a5a4a], [27,-11.4, 59,-11.4, 0x6a5a4a],
    [60,-12.6,110,-12.6, 0x6a5a4a], [60,-11.4,110,-11.4, 0x6a5a4a],
    [60, -0.7,110, -0.7, 0x8a7a5a], [60,  0.7,110,  0.7, 0x8a7a5a],
    [60, 11.4,110, 11.4, 0x6a5a4a], [60, 12.6,110, 12.6, 0x6a5a4a],
  ],
  ash: { name: 'ASH START', x: 4, z: -4 },
  story: [],
  enemies: [ // [id, type, x,z, zone, note]
    ['Y1','pistol',  15,-3,   1, 'Outside the signal box'],
    ['Y2','uzi',     20,9,    1, ''],
    ['Y3','pistol',  22,-9,   1, ''],
    ['Y4','shotgun', 14,-10,  1, 'Inside the signal box'],
    ['P1','pistol',  32,-3,   2, ''],
    ['P2','uzi',     38,3.5,  2, ''],
    ['P3','shotgun', 44,-4,   2, 'Guards Car 9'],
    ['P4','armored', 52,10,   2, ''],
    ['P5','rifle',   42,-10,  2, 'On the roof of Car 9'],
    ['P6','uzi',     56,-10,  2, ''],
    ['P7','pistol',  30,10,   2, ''],
    ['ROOK','twin',  70,-12,  3, 'Long range: sniper laser from the boxcar roofs'],
    ['WREN','twin', 100,6,    3, 'Close range: twin machine pistols, knife fans, dashes'],
  ],
  pickups: [
    ['Ammo crate', 6,6], ['Freight manifest (intel)', 16,-8], ['First aid kit', 28,-12],
    ['Ammo + shells', 54,12], ['First aid kit', 64,17], ['Focus shot (+40 Focus)', 64,-17],
    ['First aid kit', 107,17], ['Ammo crate', 107,-17],
  ],
  triggers: [
    ['T1', 0,-15,25,15,  'Start: Danny on the radio'],
    ['T2', 38,-8.5,46,-6, 'Car 9 is empty: story beat'],
    ['T3', 60,-20,110,20, 'Twins fight; the freight train passes every ~16 s'],
  ],
  hazards: [],
  lights: [ // [name, x,y,z, colour, intensity, distance, kind]
    ['Yard flood',        8,7,0,      0xffa040, 40, 18, 'amber'],
    ['Signal lamp',      14,2.5,-6.2, 0xff2020, 10, 7, 'neon'],
    ['Platform flood',   42,8,2,      0xffa040, 50, 22, 'amber'],
    ['Car 9 bulb',       42,3,-7,     0xffe0b0, 12, 8, 'flicker'],
    ['Yard flood W',     72,9,0,      0xffa040, 50, 22, 'amber'],
    ['Yard flood E',     98,9,0,      0xffa040, 50, 22, 'amber'],
    ['Fog bank',         85,6,-22,    0x4060ff, 30, 30, 'cold'],
    ['Train headlight',  60,1.5,0,    0xfff4d0, 40, 18, 'train'],
  ],
  path: [[4,-4],[14,-3],[25,0],[35,-3],[42,-7],[52,-7],[60,-7.5],[70,-6],[85,-6],[100,0]],
  altPath: [[25,0],[35,8],[55,8],[60,7.5]],
  bossPath: [],
};

// ---- gameplay (read by game/play.html; ignored by the blockout viewer)
window.MISSIONS[5].zones = [
  [1,  0,-15, 25, 15, 'Find Lot 9', 'DANNY (radio): "The ledger says the Thursday freight loads at Lot 9. I can\'t walk on this leg. I\'ll keep the engine running."'],
  [2, 25,-15, 60, 15, 'Search the transfer car', 'Lot 9. Car 9\'s door is already open.'],
  [3, 60,-20,110, 20, 'Take down the Hollow Twins', 'WREN: "You ran last time, Bridge."   ROOK: "Nowhere to run on a train."'],
];
window.MISSIONS[5].game = {
  title: 'The Midnight Freight', act: 'Act II · Mission 5',
  brief: 'Danny\'s stolen ledger points to the Thursday freight at Lot 9. Danny is hurt and waiting in the car. The twins who missed you on the roof are waiting in the switching yard.',
  lightScale: 1/32, quietZones: [1], loadout: ['shotgun'],
  bosses: {
    ROOK: { kind: 'twin', role: 'sniper',  hp: 900, name: 'ROOK', color: 0x3fff7a },
    WREN: { kind: 'twin', role: 'flanker', hp: 900, name: 'WREN', color: 0xf4f4f4 },
  },
  bossBarName: 'THE HOLLOW TWINS',
  perches: ['Boxcar A1', 'Boxcar A2', 'Boxcar C1', 'Boxcar C2'],
  train: { x1: 60, x2: 110, z: 0, width: 3.0, h: 3.8, cars: [9, 11, 11, 11], gap: 1.4, speed: 7.5, loopGap: 45 },
  signs: [['LOT 9', '#ffb14a', 1.3, 42, 4.6, -11.6], ['SWITCHING YARD', '#ff7a3a', 1.0, 60, 3.4, -10]],
  events: [
    { rect: [38,-8.5,46,-6], toast: 'TOO LATE', sub: 'Car 9 is empty. A child\'s shoe on the floor. She was moved hours ago.' },
    { rect: [58,-9.5,62,-5.5], sub: 'A horn in the fog. The freight runs through the yard every few seconds. Don\'t stand on the middle track.' },
    { rect: [58,5.5,62,9.5],   sub: 'A horn in the fog. The freight runs through the yard every few seconds. Don\'t stand on the middle track.' },
  ],
  end: { kind: 'boss' },
  collectibles: { 'Freight manifest (intel)': 'MANIFEST: "Lot 9. 1 pkg. Pickup cancelled. Signed: V."' },
  dialogueBy: {
    WREN: [
      ['WREN', '"...Rook?"'],
      ['ASH', '"Where is she?"'],
      ['WREN', '"He keeps the girl in the tower... top floor... where he counts his money."'],
      ['DANNY (radio)', '"Vane Tower. Ash, that place is a fortress."'],
      ['ASH', '"Then I\'ll need more bullets."'],
    ],
    ROOK: [
      ['ROOK', '"...Wren?"'],
      ['ASH', '"Where is she?"'],
      ['ROOK', '"The tower. Top floor. Where he counts his money. You\'ll never reach her."'],
      ['DANNY (radio)', '"Vane Tower. Ash, that place is a fortress."'],
      ['ASH', '"Then I\'ll need more bullets."'],
    ],
  },
  next: 'Glass & Concrete: Vane Tower, and Vane has taken Danny.',
};
