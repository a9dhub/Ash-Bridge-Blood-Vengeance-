// COLONEL WARS — game data definitions (pure data, no rendering).
// Costs: cost[i] is the price to reach level i+1 (cost[0] = construction).
// Times are in seconds. Rates are per minute.

export const GAME_TITLE = 'Colonel Wars';
export const TAGLINE = 'Build your homeland. Defend your heritage. Rise as an empire.';
export const SAVE_VERSION = 1;

export const MAP = { cells: 64, half: 32 };            // battle / nav grid: cells -32..31
export const TERRITORY = [20, 26, 32];                 // inner buildable size per expansion tier
export const TERRITORY_COST = [null, { gold: 3000, timber: 2000, stone: 800 }, { gold: 9000, timber: 6000, stone: 3000, ancestral: 60 }];
export const TERRITORY_HALL = [1, 3, 4];               // chief hall level needed

export const RESOURCES = {
  gold:      { name: 'Gold',            color: '#f4c430' },
  timber:    { name: 'Timber',          color: '#a0672e' },
  stone:     { name: 'Stone',           color: '#9ea3a8' },
  grain:     { name: 'Grain',           color: '#e0b84a' },
  bloom:     { name: 'Emerald Bloom',   color: '#c048d8' },
  ancestral: { name: 'Ancestral Stones',color: '#b9c4cf' },
  gems:      { name: 'Royal Gems',      color: '#2fd46b' },
};
export const CAPPED = ['gold', 'timber', 'stone', 'grain', 'bloom', 'ancestral'];

export const BUILDINGS = {
  chief_hall: {
    name: "Chief's Hall", cat: 'leadership', size: 4, max: [1, 1, 1, 1], unlock: 1,
    desc: 'Heart of your kingdom. Its level unlocks new buildings, stronger walls, warriors and territory.',
    perks: ['Higher levels unlock new buildings and more of each', 'Unlocks stronger walls and bigger territory', 'Losing it in an invasion costs you more resources'],
    hp: [1600, 2400, 3400, 4800],
    cost: [{}, { gold: 500, timber: 500 }, { gold: 1800, timber: 1400, stone: 700 }, { gold: 4500, timber: 3500, stone: 2200, ancestral: 40 }],
    time: [0, 30, 75, 150],
  },
  house: {
    name: 'Village House', cat: 'economy', size: 2, max: [3, 5, 7, 9], unlock: 1,
    desc: 'Homes for your people. Families pay a small tribute of gold and add to army capacity.',
    perks: ['Produces gold from family tribute', 'More homes make your village grow and look alive'],
    hp: [300, 420, 560, 720],
    cost: [{ timber: 60 }, { gold: 80, timber: 120 }, { gold: 250, timber: 250, stone: 120 }, { gold: 600, timber: 500, stone: 350 }],
    time: [4, 10, 25, 45],
    prod: { res: 'gold', rate: [10, 16, 24, 34], store: [120, 220, 360, 520] },
  },
  gold_mine: {
    name: 'Gold Mine', cat: 'economy', size: 3, max: [1, 2, 3, 4], unlock: 1,
    desc: 'Miners work the reef for gold, used for construction, trade and training.',
    perks: ['Main source of gold', 'Gold pays for buildings, upgrades and training'],
    hp: [450, 620, 820, 1050],
    cost: [{ timber: 150 }, { gold: 150, timber: 250 }, { gold: 450, timber: 500, stone: 250 }, { gold: 1100, timber: 900, stone: 600 }],
    time: [6, 15, 35, 70], prod: { res: 'gold', rate: [45, 70, 105, 150], store: [450, 800, 1300, 2000] },
  },
  farm: {
    name: 'Grain Farm', cat: 'economy', size: 3, max: [2, 3, 4, 5], unlock: 1,
    desc: 'Sorghum and millet fields. Grain feeds and trains your warriors.',
    perks: ['Produces grain', 'Grain is needed to train every warrior'],
    hp: [350, 480, 640, 820],
    cost: [{ gold: 100, timber: 80 }, { gold: 200, timber: 200 }, { gold: 450, timber: 400, stone: 150 }, { gold: 1000, timber: 800, stone: 400 }],
    time: [6, 15, 35, 70], prod: { res: 'grain', rate: [40, 65, 95, 140], store: [400, 750, 1200, 1800] },
  },
  timber_yard: {
    name: 'Timber Yard', cat: 'economy', size: 3, max: [1, 2, 3, 4], unlock: 1,
    desc: 'Woodcutters bring timber for buildings, weapons and palisades.',
    perks: ['Produces timber', 'Timber is used in almost every building and palisade'],
    hp: [380, 520, 700, 900],
    cost: [{ gold: 120 }, { gold: 250, timber: 100 }, { gold: 550, timber: 300, stone: 200 }, { gold: 1200, timber: 600, stone: 500 }],
    time: [6, 15, 35, 70], prod: { res: 'timber', rate: [45, 70, 105, 150], store: [450, 800, 1300, 2000] },
  },
  quarry: {
    name: 'Stone Quarry', cat: 'economy', size: 3, max: [1, 1, 2, 3], unlock: 1,
    desc: 'Granite is split and dressed into blocks for advanced buildings and walls.',
    perks: ['Produces stone', 'Stone is needed for level 3+ upgrades, stone walls and towers'],
    hp: [500, 700, 950, 1250],
    cost: [{ gold: 200, timber: 200 }, { gold: 400, timber: 400 }, { gold: 900, timber: 700, stone: 200 }, { gold: 1800, timber: 1300, stone: 600 }],
    time: [8, 20, 45, 90], prod: { res: 'stone', rate: [22, 36, 55, 80], store: [250, 450, 750, 1200] },
  },
  bloom_garden: {
    name: 'Emerald Bloom Garden', cat: 'spiritual', size: 3, max: [0, 1, 2, 2], unlock: 2,
    desc: 'Cultivates the Emerald Bloom, a fictional sacred flower used for healing and advanced upgrades.',
    perks: ['Produces Emerald Bloom', 'Bloom powers Emerald Healing and high-level upgrades'],
    hp: [400, 560, 760, 1000],
    cost: [{ gold: 600, timber: 400 }, { gold: 900, timber: 700, stone: 300 }, { gold: 1800, timber: 1200, stone: 700 }, { gold: 3500, timber: 2200, stone: 1400, ancestral: 20 }],
    time: [15, 30, 60, 120], prod: { res: 'bloom', rate: [10, 16, 24, 34], store: [120, 220, 360, 520] },
  },
  shrine: {
    name: 'Ancestral Shrine', cat: 'spiritual', size: 3, max: [0, 1, 1, 1], unlock: 2,
    desc: 'Gathers Ancestral Stones and unlocks fictional Ancestral Abilities for battle.',
    perks: ['Produces Ancestral Stones', 'Unlocks Ancestral Abilities in battle'],
    hp: [700, 950, 1250, 1600],
    cost: [{ gold: 800, timber: 600, stone: 300 }, { gold: 1500, stone: 800, bloom: 100 }, { gold: 3000, stone: 1600, bloom: 250 }, { gold: 6000, stone: 3000, bloom: 500, ancestral: 40 }],
    time: [20, 45, 90, 160], prod: { res: 'ancestral', rate: [1, 1.8, 2.8, 4], store: [15, 30, 50, 80] },
  },
  storehouse: {
    name: 'Storehouse', cat: 'economy', size: 3, max: [1, 2, 2, 3], unlock: 1,
    desc: 'Raised granaries that protect your resources and raise storage limits.',
    perks: ['Raises the storage limit of every resource', 'Upgrade it when your resource bars are full'],
    hp: [600, 820, 1100, 1450],
    cost: [{ gold: 250, timber: 250 }, { gold: 500, timber: 500 }, { gold: 1100, timber: 1000, stone: 400 }, { gold: 2400, timber: 2000, stone: 1000 }],
    time: [8, 20, 45, 90], capacity: [3000, 6000, 11000, 18000],
  },
  marketplace: {
    name: 'Marketplace', cat: 'economy', size: 3, max: [0, 1, 1, 1], unlock: 2,
    desc: 'Traders exchange goods. Better markets give better rates.',
    perks: ['Trade surplus resources for the ones you lack', 'Better rates at higher levels'],
    hp: [500, 700, 900, 1200],
    cost: [{ gold: 500, timber: 500 }, { gold: 900, timber: 900, stone: 300 }, { gold: 1800, timber: 1500, stone: 800 }, { gold: 3500, timber: 2800, stone: 1600 }],
    time: [12, 30, 60, 120], rate: [0.4, 0.5, 0.6, 0.7],
  },
  barracks: {
    name: 'Warrior Barracks', cat: 'military', size: 3, max: [1, 2, 2, 3], unlock: 1,
    desc: 'Trains warriors. Each level unlocks new warrior classes and raises army capacity.',
    perks: ['Trains warriors and raises army capacity', 'Each level unlocks new warrior classes', 'Defenders come out of here during invasions'],
    hp: [550, 760, 1000, 1300],
    cost: [{ gold: 200, timber: 200 }, { gold: 450, timber: 450 }, { gold: 1100, timber: 900, stone: 500 }, { gold: 2600, timber: 2000, stone: 1200, bloom: 150 }],
    time: [8, 20, 50, 100], army: [12, 20, 30, 42],
  },
  watchtower: {
    name: 'Watchtower', cat: 'defence', size: 2, max: [2, 3, 4, 6], unlock: 1,
    desc: 'A lookout tower that defends your village on its own. Its weapon gets heavier as you upgrade it.',
    perks: ['Fires automatically at attackers in range', 'Levels 1–2: archers · Level 3: cannon (hits groups) · Level 4: Gatling gun (rapid fire)', 'Place near the gate and walls'],
    hp: [450, 650, 900, 1200],
    cost: [{ gold: 150, timber: 200 }, { gold: 350, timber: 350 }, { gold: 800, timber: 600, stone: 400 }, { gold: 1800, timber: 1200, stone: 1000 }],
    time: [6, 15, 40, 80], defense: { range: [8, 8.5, 9, 10], dmg: [13, 13, 34, 9], cd: [1.0, 0.5, 2.2, 0.16], proj: ['arrow', 'arrow', 'cannon', 'bullet'], splash: [0, 0, 1.7, 0], weapon: ['Archer', 'Two archers', 'Cannon', 'Gatling gun'] },
  },
  healing_hut: {
    name: 'Healing Hut', cat: 'spiritual', size: 2, max: [0, 1, 1, 2], unlock: 2,
    desc: 'Herbalists restore nearby defenders during invasions.',
    perks: ['Heals your warriors standing nearby during battles', 'Keep it close to the walls where fighting happens'],
    hp: [350, 480, 640, 820],
    cost: [{ gold: 400, timber: 300, bloom: 30 }, { gold: 700, timber: 600, bloom: 80 }, { gold: 1500, stone: 500, bloom: 160 }, { gold: 3000, stone: 1200, bloom: 300 }],
    time: [10, 25, 55, 110], aura: { range: [6, 6.5, 7, 8], hps: [5, 8, 12, 17] },
  },
};
export const BUILD_ORDER = ['house', 'gold_mine', 'farm', 'timber_yard', 'quarry', 'storehouse', 'marketplace', 'barracks', 'watchtower', 'bloom_garden', 'shrine', 'healing_hut'];
export const MAX_LEVEL = 4;

export const WALL = {
  names: ['Wooden Palisade', 'Reinforced Timber', 'Sandstone Wall', 'Royal Fortress Wall'],
  gateNames: ['Wooden Gate', 'Reinforced Gate', 'Sandstone Gatehouse', 'Royal Gatehouse'],
  hp: [320, 650, 1150, 1900],
  gateMult: 2.5,
  cost: [null, { timber: 40 }, { stone: 45, gold: 20 }, { stone: 90, gold: 70 }],
  repairPerHp: { timber: 0.06, stone: 0.04 },
};

// Warriors. lvl multipliers: hp and dmg +18% per level.
export const UNITS = {
  spearman: {
    name: 'Spearman', role: 'Melee infantry', hp: 120, dmg: 14, range: 1.25, speed: 2.4, cd: 1.0, space: 1,
    cost: { grain: 20, gold: 10 }, time: 4, barracks: 1, pref: 'any', anim: 'thrust',
    desc: 'Affordable, reliable infantry with a long iron-tipped spear. The backbone of every army.',
    ability: 'Brace — steady damage against any target.',
  },
  archer: {
    name: 'Royal Archer', role: 'Ranged', hp: 65, dmg: 11, range: 5.5, speed: 2.4, cd: 1.15, space: 1, proj: 'arrow',
    cost: { grain: 25, gold: 20 }, time: 5, barracks: 1, pref: 'any', anim: 'bow',
    desc: 'Keeps a safe distance and fires visible arrows over walls.',
    ability: 'Volley — attacks from range, never charges into melee.',
  },
  scout: {
    name: 'Shadow Scout', role: 'Raider', hp: 75, dmg: 11, range: 1.1, speed: 4.2, cd: 0.7, space: 1,
    cost: { grain: 30, gold: 15 }, time: 5, barracks: 2, pref: 'resource', anim: 'slash', resMult: 2,
    desc: 'Fast and agile. Hunts mines, farms and stores to steal resources.',
    ability: 'Plunder — double damage to resource buildings.',
  },
  guardian: {
    name: 'Imperial Shield Guardian', role: 'Tank', hp: 420, dmg: 16, range: 1.35, speed: 1.8, cd: 1.3, space: 3, armor: 0.25,
    cost: { grain: 60, gold: 60, timber: 20 }, time: 9, barracks: 2, pref: 'any', anim: 'bash', taunt: true,
    desc: 'A towering warrior behind a great hide shield. Leads the front line and draws enemy fire.',
    ability: 'Shield Wall — takes 25% less damage and draws enemy attention.',
  },
  wallbreaker: {
    name: 'Wall Breaker', role: 'Siege infantry', hp: 170, dmg: 18, range: 1.3, speed: 2.6, cd: 1.2, space: 2, wallMult: 4,
    cost: { grain: 45, gold: 40, timber: 30 }, time: 8, barracks: 2, pref: 'wall', anim: 'hammer',
    desc: 'Carries a heavy stone maul. Targets walls and gates first.',
    ability: 'Breach — 4x damage to walls and gates.',
  },
  healer: {
    name: 'Ancestral Healer', role: 'Support', hp: 80, heal: 14, range: 3.8, speed: 2.2, cd: 1.0, space: 2, support: true,
    cost: { grain: 40, gold: 30, bloom: 15 }, time: 9, barracks: 3, pref: 'heal', anim: 'heal',
    desc: 'Stays behind the line and restores health with herbal remedies (fictional game ability).',
    ability: 'Herbal Restoration — heals the most wounded ally in range.',
  },
  spiritcaller: {
    name: 'Spirit Caller', role: 'Ranged mystic', hp: 95, dmg: 20, range: 5, speed: 2.2, cd: 1.6, space: 2, proj: 'orb', splash: 1.4,
    cost: { grain: 50, gold: 50, bloom: 25 }, time: 10, barracks: 3, pref: 'any', anim: 'cast',
    desc: 'A fictional fantasy mystic who hurls bolts of ancestral light. Not a depiction of a real religious role.',
    ability: 'Ancestral Bolt — ranged splash damage.',
  },
  elephant: {
    name: 'War Elephant', role: 'Heavy siege', hp: 1400, dmg: 42, range: 1.8, speed: 1.6, cd: 1.6, space: 8, armor: 0.2, wallMult: 2.5,
    cost: { grain: 250, gold: 300, bloom: 50 }, time: 20, barracks: 4, pref: 'defense', anim: 'stomp', quad: true,
    desc: 'An armoured elephant carrying a howdah. Tramples towers and smashes fortifications.',
    ability: 'Trample — heavy damage to defences and walls.',
  },
};
export const UNIT_ORDER = ['spearman', 'archer', 'scout', 'guardian', 'wallbreaker', 'healer', 'spiritcaller', 'elephant'];
export const UNIT_UPGRADE = [null, { gold: 400, grain: 300 }, { gold: 1500, grain: 1000, ancestral: 10 }, { gold: 4000, grain: 2500, ancestral: 30, bloom: 200 }];
export const UNIT_UPGRADE_TIME = [0, 20, 45, 90];

export const ENEMIES = {
  raider:          { name: 'Frontier Raider', faction: 'raider', hp: 95, dmg: 10, range: 1.2, speed: 2.6, cd: 1.0, pref: 'any', anim: 'slash' },
  raider_archer:   { name: 'Raider Archer', faction: 'raider', hp: 55, dmg: 9, range: 5, speed: 2.4, cd: 1.3, proj: 'arrow', pref: 'any', anim: 'bow' },
  raider_brute:    { name: 'Raider Brute', faction: 'raider', hp: 320, dmg: 22, range: 1.4, speed: 1.9, cd: 1.4, pref: 'wall', wallMult: 2.5, anim: 'hammer', armor: 0.1 },
  raider_warlord:  { name: 'Raider Warlord', faction: 'raider', hp: 700, dmg: 30, range: 1.4, speed: 2.0, cd: 1.2, pref: 'any', anim: 'slash', armor: 0.15, boss: true },
  col_infantry:    { name: 'Colonial Infantry', faction: 'colonial', hp: 135, dmg: 13, range: 1.3, speed: 2.3, cd: 1.0, pref: 'any', anim: 'thrust' },
  col_marksman:    { name: 'Colonial Marksman', faction: 'colonial', hp: 70, dmg: 16, range: 6.5, speed: 2.2, cd: 2.0, proj: 'bullet', pref: 'any', anim: 'rifle' },
  col_engineer:    { name: 'Siege Engineer', faction: 'colonial', hp: 150, dmg: 12, range: 1.3, speed: 2.2, cd: 1.1, pref: 'wall', wallMult: 5, anim: 'hammer' },
  col_officer:     { name: 'Expeditionary Officer', faction: 'colonial', hp: 600, dmg: 24, range: 1.4, speed: 2.1, cd: 1.0, pref: 'any', anim: 'slash', armor: 0.15, boss: true },
};

export const ABILITIES = {
  healing:    { name: 'Emerald Healing', desc: 'Restores 45% health to all your warriors.', cd: 40, cost: { bloom: 30 }, req: { hall: 1 }, color: '#3ef08a' },
  fury:       { name: "Lion's Fury", desc: '+50% attack and speed for 10 seconds.', cd: 45, cost: {}, req: { hall: 1 }, color: '#ffb020' },
  protection: { name: 'Ancestral Protection', desc: 'Your warriors take 50% less damage for 10 seconds.', cd: 50, cost: { ancestral: 2 }, req: { shrine: 1 }, color: '#7ad7ff' },
  thunder:    { name: 'Thunder of the Ancestors', desc: 'Tap the battlefield to strike an area with lightning.', cd: 35, cost: { ancestral: 3 }, req: { shrine: 2 }, color: '#e8e0ff', target: true },
  earth:      { name: 'Earth Awakening', desc: 'Tap an area: cracks walls and slows enemies for 8 seconds.', cd: 45, cost: { ancestral: 4, bloom: 20 }, req: { shrine: 3 }, color: '#c98a3a', target: true },
};
export const ABILITY_DISCLAIMER = 'Ancestral Abilities are fictional fantasy powers created for this game. They are not depictions of real spiritual or religious practices.';

export const NATIONS = [
  { id: 'zimbabwe', name: 'Zimbabwe', kingdom: 'Kingdom of the Stone Houses', clan: 'Zawadi Empire', blurb: 'Inspired by Great Zimbabwe, master builders of mortarless granite walls and lords of the gold trade.' },
  { id: 'south_africa', name: 'South Africa', kingdom: 'Realm of Mapungubwe', clan: 'Limpopo Kingdom', blurb: 'Inspired by Mapungubwe, the gold-working hilltop kingdom above the Limpopo River.' },
  { id: 'ghana', name: 'Ghana', kingdom: 'Asante Kingdom', clan: 'House of the Golden Stool', blurb: 'Inspired by the Asante, keepers of the Golden Stool and weavers of kente cloth.' },
  { id: 'nigeria', name: 'Nigeria', kingdom: 'Kingdom of Benin', clan: 'Bronze Kingdom', blurb: 'Inspired by the Kingdom of Benin, its great earthen walls and famed bronze casters.' },
  { id: 'kenya', name: 'Kenya', kingdom: 'Swahili Coast', clan: 'Rift Valley Clan', blurb: 'Inspired by the coral-stone towns of the Swahili coast and the herders of the Rift Valley.' },
  { id: 'ethiopia', name: 'Ethiopia', kingdom: 'Kingdom of Aksum', clan: 'Highland Empire', blurb: 'Inspired by Aksum, raisers of towering stone stelae and minters of their own coins.' },
  { id: 'egypt', name: 'Egypt', kingdom: 'Land of the Nile', clan: 'Children of the Nile', blurb: 'Inspired by the river kingdoms of the Nile and their monumental builders.' },
  { id: 'senegal', name: 'Senegal', kingdom: 'Jolof Empire', clan: 'Teranga Clan', blurb: 'Inspired by the Jolof Empire of the Senegambian coast.' },
  { id: 'mali', name: 'Mali', kingdom: 'Mali Empire', clan: 'Empire of Gold', blurb: 'Inspired by the empire of Mansa Musa, its gold and the scholars of Timbuktu.' },
  { id: 'uganda', name: 'Uganda', kingdom: 'Kingdom of Buganda', clan: 'Pearl Kingdom', blurb: 'Inspired by Buganda on the green shores of Lake Victoria.' },
  { id: 'zambia', name: 'Zambia', kingdom: 'Lozi Kingdom', clan: 'Zambezi Clan', blurb: 'Inspired by the Lozi of the great Zambezi floodplain.' },
  { id: 'botswana', name: 'Botswana', kingdom: 'Tswana Chiefdoms', clan: 'Okavango Clan', blurb: 'Inspired by the Tswana chiefdoms between the Kalahari and the Okavango.' },
  { id: 'mozambique', name: 'Mozambique', kingdom: 'Sofala Coast', clan: 'Sofala Traders', blurb: 'Inspired by the gold-trading ports of Sofala and the Island of Mozambique.' },
  { id: 'angola', name: 'Angola', kingdom: 'Kingdom of Ndongo', clan: 'Njinga\'s Guard', blurb: 'Inspired by Ndongo and Matamba, the realm of Queen Njinga.' },
  { id: 'drc', name: 'DR Congo', kingdom: 'Kingdom of Kongo', clan: 'River Kingdom', blurb: 'Inspired by the Kingdom of Kongo on the mighty Congo River.' },
  { id: 'morocco', name: 'Morocco', kingdom: 'Realm of the Atlas', clan: 'Atlas Clan', blurb: 'Inspired by the Atlas Mountains and the scholar city of Fez.' },
  { id: 'tanzania', name: 'Tanzania', kingdom: 'Kilwa Sultanate', clan: 'Kilimanjaro Clan', blurb: 'Inspired by Kilwa, the rich Swahili trading city of the Indian Ocean.' },
];
for (const n of NATIONS) n.open = true;
export const EMBLEMS = ['sun', 'lion', 'baobab', 'spears', 'elephant', 'bird'];

// Campaign stages: d = difficulty 0..n. Generated by raid.js from these seeds.
export const CAMPAIGN = [
  { name: 'The Abandoned Outpost', faction: 'raider', d: 0, text: 'Raiders left a small camp unguarded. Take back what they stole.' },
  { name: 'Raider Watchfire', faction: 'raider', d: 1, text: 'A lookout camp spies on your fields. Burn their watchfire.' },
  { name: 'Thornfence Camp', faction: 'raider', d: 2, text: 'The raiders have built a thorn fence. Bring warriors who can break it.' },
  { name: 'Expedition Landing', faction: 'colonial', d: 3, text: 'A colonial expedition has set up a supply landing on your river. Drive them out.' },
  { name: 'The Stockade', faction: 'colonial', d: 4, text: 'The expedition fortified its camp with a stockade and rifle towers.' },
  { name: "Warlord's Den", faction: 'raider', d: 5, text: 'The Raider Warlord gathers his strongest brutes. End his reign.' },
  { name: 'Fort on the Hill', faction: 'colonial', d: 6, text: 'A fortified hill post commands the valley. Tear down its walls.' },
  { name: 'Expedition Headquarters', faction: 'colonial', d: 8, text: "The expedition's command fort. Free the valley for good." },
];

export const MISSIONS = [
  { id: 'collect', text: 'Collect 300 gold from your mines and houses', check: s => s.stats.goldCollected >= 300, reward: { gems: 10, timber: 200 } },
  { id: 'train3', text: 'Train 3 more Spearmen', check: s => (s.stats.trained.spearman || 0) >= 3, reward: { gold: 200, grain: 200 } },
  { id: 'raid1', text: 'Win campaign raid 1: The Abandoned Outpost', check: s => (s.campaign.stars[0] || 0) >= 1, reward: { gems: 15 } },
  { id: 'quarry', text: 'Build a Stone Quarry', check: s => s.buildings.some(b => b.type === 'quarry' && b.level >= 1), reward: { gold: 300, stone: 150 } },
  { id: 'hall2', text: "Upgrade the Chief's Hall to level 2", check: s => hallLevel(s) >= 2, reward: { gems: 20, gold: 500 } },
  { id: 'defend', text: 'Defend your village against an invasion', check: s => s.stats.defencesWon >= 1, reward: { gems: 20, timber: 400 } },
  { id: 'walls', text: 'Upgrade 10 wall sections', check: s => s.stats.wallsUpgraded >= 10, reward: { stone: 300, gold: 300 } },
  { id: 'bloom', text: 'Build an Emerald Bloom Garden', check: s => s.buildings.some(b => b.type === 'bloom_garden' && b.level >= 1), reward: { bloom: 100 } },
  { id: 'raid3', text: 'Earn 3 stars on Thornfence Camp', check: s => (s.campaign.stars[2] || 0) >= 3, reward: { gems: 25 } },
  { id: 'breaker', text: 'Train a Wall Breaker', check: s => (s.stats.trained.wallbreaker || 0) >= 1, reward: { gold: 600 } },
  { id: 'archer2', text: 'Upgrade the Royal Archer to level 2', check: s => (s.unitLevels.archer || 1) >= 2, reward: { ancestral: 10 } },
  { id: 'hall3', text: "Upgrade the Chief's Hall to level 3", check: s => hallLevel(s) >= 3, reward: { gems: 30, stone: 600 } },
  { id: 'expand', text: 'Expand your territory', check: s => s.territoryTier >= 1, reward: { gems: 30 } },
  { id: 'raid6', text: "Conquer the Warlord's Den", check: s => (s.campaign.stars[5] || 0) >= 1, reward: { gems: 40, ancestral: 20 } },
  { id: 'hall4', text: "Raise a Royal Chief's Hall (level 4)", check: s => hallLevel(s) >= 4, reward: { gems: 50 } },
  { id: 'elephant', text: 'Train a War Elephant', check: s => (s.stats.trained.elephant || 0) >= 1, reward: { gems: 50 } },
  { id: 'raid8', text: 'Defeat the Expedition Headquarters', check: s => (s.campaign.stars[7] || 0) >= 1, reward: { gems: 100 } },
];

export function hallLevel(s) {
  const h = s.buildings.find(b => b.type === 'chief_hall');
  return h ? Math.max(1, h.level) : 1;
}

export const INVASION = { first: 150, interval: 300 }; // seconds
