// Cutscenes for Ash Bridge: Ledger of Blood.
// COMICS: full-screen story stills with slow pans. focus: 'x% y%' keeps that point in frame when a phone crops the sides. Put images in game/cutscenes/ with the file names below
//   (prompts in art/CUTSCENE_PROMPTS.md). Until an image exists, the panel shows as a noir title card.
// SHOTS (in-engine): the game camera leaves top-down for scripted shots using the real 3D models.
//   type 'orbit': circle the anchor (a0 -> a1 radians, relative to the side Ash is on), r radius, h0 -> h1 height, look = target height
//   type 'crane': same maths, used for rising/pulling-back moves;  type 'ots': over Ash's shoulder looking at the anchor
//   anchors: 'ash', 'boss', 'lastBoss', 'heli', or part of a story character's name ('maya'/'daughter', 'danny', 'wife')
window.CUTSCENES = {
  intro: { panels: [
    { img: 'intro-1.jpg', who: '', text: 'Calloway Street. Midnight. Rain.', d: 6 },
    { img: 'intro-2.jpg', card: 'They came for my brother\'s debt.', text: 'The door came off its hinges before the second knock.', d: 5.5 },
    { img: 'intro-3.jpg', card: 'They shot Sarah. They took Maya.', text: 'A black car. A big man\'s hand on her shoulder. She didn\'t even scream.', d: 6 },
    { img: 'intro-4.jpg', card: 'They should have made sure I was dead.', who: 'ASH', text: 'Four pistols. Two holsters. One red cap.', d: 6 },
  ] },
  'm4-confession': { panels: [
    { img: 'm4-1.jpg', card: 'Danny.', text: 'Barricaded behind a fridge, bleeding, gun shaking in his hand.', d: 5 },
    { img: 'm4-2.jpg', who: 'DANNY', card: '"I stole his ledger."', text: '"Every judge. Every cop he owns. I thought it would make us even."', d: 6 },
    { img: 'm4-3.jpg', who: 'ASH', card: '"We get her back."', text: '"We get her back. Together."', d: 5.5 },
  ] },
  'm6-window': { panels: [
    { img: 'm6-1.jpg', focus: '35% 50%', card: 'Maya.', text: 'A small face pressed to the glass as the helicopter climbs into the storm.', d: 6 },
    { img: 'm6-2.jpg', card: 'So close.', text: 'Ash on the helipad in the rain, watching her lights vanish into the storm.', d: 5.5 },
    { img: 'm6-3.jpg', who: 'ASH', card: '"Together this time."', text: '"Vane Hall. Together this time. One more night."', d: 6 },
  ] },
  'm7-reunion': { panels: [
    { img: 'm7-1.jpg', card: 'It\'s over.', text: 'Ash on his knees in the wet grass, holding Maya like he\'ll never let go.', d: 6 },
    { img: 'm7-2.jpg', card: 'Sarah.', text: 'A hospital room at dawn. She opens her eyes.', d: 5.5 },
    { img: 'm7-3.jpg', card: 'Brothers.', text: 'Two men walking out into the sunrise. No debts left.', d: 5.5 },
    { img: 'm7-4.jpg', card: 'ASH BRIDGE\nLEDGER OF BLOOD', title: true, focus: '74% 50%', text: 'The End', d: 7 },
  ] },
};
const M = window.MISSIONS;
// Mission 1: the opening comic; the car speeding into the rain
M[1].game.comicIn = 'intro';
M[1].game.cutOut = [
  { type: 'crane', at: 'ash', r0: 2.2, r1: 6, h0: 1.4, h1: 5, a0: 2.6, a1: 3.0, look: 1.3, d: 4, text: 'The rain swallows the tail lights. One of them is broken.' },
  { type: 'orbit', at: 'ash', r: 2.4, h0: 1.7, h1: 1.6, a0: 0.5, a1: -0.4, look: 1.6, d: 3.5, who: 'ASH', text: '"Hold on, baby girl."' },
];
// Mission 2: Kane on his knees at Pier 9
M[2].game.cutZone = { 4: [
  { type: 'crane', at: 'boss', r0: 9, r1: 4.5, h0: 7, h1: 2.2, a0: 0.4, a1: 0.1, look: 1.5, d: 4, text: 'Pier 9. The Ferryman is moving cargo tonight.' },
  { type: 'ots', from: 'ash', to: 'boss', push: 0.9, look: 1.6, d: 3.5, who: 'KANE', text: '"Nothing personal, Bridge. I just move the cargo."' },
] };
M[2].game.cutOut = [
  { type: 'orbit', at: 'boss', r0: 3.2, r1: 2.6, h0: 2.4, h1: 2.9, a0: 2.3, a1: 3.4, look: 0.1, d: 4, text: 'The Ferryman, flat on his back in the rain.' },
];
// Mission 3: Brutus fills the counting-room doorway
M[3].game.cutZone = { 5: [
  { type: 'orbit', at: 'boss', r0: 2.2, r1: 3.4, h0: 0.6, h1: 1.8, a0: 0.8, a1: 0.1, look: 1.9, d: 4, who: 'BRUTUS', text: '"Mr. Pike is not taking visitors."' },
] };
// Mission 4: Danny's confession (comic, before the scene) and the rooftop
M[4].game.bossScene.comic = 'm4-confession';
M[4].game.cutZone = { 6: [
  { type: 'crane', at: 'ash', r0: 3, r1: 12, h0: 1.8, h1: 9, a0: 0.3, a1: 0.9, look: 1, d: 4.5, text: 'The Halvorsen roof. Searchlights. Rain. Nowhere left to run.' },
] };
// Mission 5: the twins on the train yard, and the last one falling
M[5].game.cutZone = { 3: [
  { type: 'crane', at: 'boss', r0: 10, r1: 5, h0: 6, h1: 3, a0: 0.6, a1: 0.2, look: 2, d: 4, who: 'WREN', text: '"You ran last time, Bridge."' },
  { type: 'ots', from: 'ash', to: 'boss', push: 0.6, look: 2, d: 3, who: 'ROOK', text: '"Nowhere to run on a train."' },
] };
M[5].game.cutOut = [
  { type: 'orbit', at: 'lastBoss', r: 2.4, h0: 0.8, h1: 1.5, a0: -0.6, a1: 0.4, look: 0.6, d: 4, text: 'The Hollow Twins. Same night. Same train.' },
];
// Mission 6: the gunship rises; Maya at the window (comic, after the finale)
M[6].game.cutZone = { 5: [
  { type: 'crane', at: 'heli', r0: 9, r1: 6, h0: 2, h1: 6, a0: 0.5, a1: -0.2, look: 0, d: 4, text: 'Rotor wash and rain. Vane\'s gunship rises over the edge of the roof.' },
] };
M[6].game.comicOut = 'm6-window';
// Mission 7: Vane and Maya in the garden; the reunion comic after the choice
M[7].game.cutZone = { 4: [
  { type: 'ots', from: 'ash', to: 'boss', push: 1.0, look: 1.6, d: 3.5, who: 'VANE', text: '"Everything has a price, Mr. Bridge. What\'s hers?"' },
  { type: 'orbit', at: 'daughter', r: 1.6, h0: 0.9, h1: 1.0, a0: 0.3, a1: -0.3, look: 0.75, d: 3, who: 'MAYA', text: '"...Dad?"' },
] };
M[7].game.comicOut = 'm7-reunion';
// The "Cutscenes" menu on the title screen: every scene in story order, watchable without playing.
//   comic: a picture comic id;  zone: the in-engine scene for entering that zone;  out: the mission's ending shots
window.CUT_THEATRE = [
  { m: 1, title: 'The Night They Came', comic: 'intro' },
  { m: 1, title: 'Tail Lights', out: true },
  { m: 2, title: 'The Ferryman', zone: 4 },
  { m: 2, title: 'Down in the Rain', out: true },
  { m: 3, title: 'Brutus', zone: 5 },
  { m: 4, title: 'The Confession', comic: 'm4-confession' },
  { m: 4, title: 'The Halvorsen Roof', zone: 6 },
  { m: 5, title: 'The Hollow Twins', zone: 3 },
  { m: 5, title: 'Same Night, Same Train', out: true },
  { m: 6, title: 'The Gunship', zone: 5 },
  { m: 6, title: 'Maya at the Window', comic: 'm6-window' },
  { m: 7, title: 'The Ledger King', zone: 4 },
  { m: 7, title: 'Home', comic: 'm7-reunion' },
];
