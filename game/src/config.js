// Gobble Dash — configuration: canvas, physics, stages, palette, scoring.
// One job: every tunable number lives here so the rest of the game reads it.
export const VIEW = { width: 1280, height: 720, groundY: 600 };

export const PHYSICS = {
  gravity: 2600,        // px / s^2 pulling the turkey down
  jumpVelocity: -950,   // px / s at the top of a jump
  doubleJumpVelocity: -820,
  runSpeed: 340,        // base scroll speed, px / s
  maxSpeed: 560,        // fastest scroll once the kitchen heats up
  speedGainPerMetre: 0.55,
  turkeyX: 300,         // the turkey's fixed screen x while running
  farmerCatchDistance: 46, // px behind the turkey at which the farmer grabs it
};

export const LIVES = { start: 3, invulnerableSeconds: 1.6 };

export const SCORE = { corn: 10, goldenCorn: 50, metre: 1, hideBonus: 25 };

// Stages: the escape runs farmyard -> barn -> kitchen -> the forest gate.
// Each stage names its own scenery, obstacles and how fast the farmer hunts.
export const STAGES = [
  {
    id: 'farmyard',
    name: 'THE FARMYARD',
    distanceStart: 0,
    distanceEnd: 500,
    skyTop: '#f7b733',
    skyBottom: '#fde9c8',
    ground: '#8a5a2b',
    grass: '#7fae4c',
    obstacleKinds: ['fence', 'hayBale', 'pumpkin'],
    spawnGap: [560, 800],
    farmerSpeed: 250,
    farmerPatience: 4.0,
  },
  {
    id: 'barn',
    name: 'THE BARN',
    distanceStart: 500,
    distanceEnd: 1100,
    skyTop: '#c96f2e',
    skyBottom: '#f2d3a0',
    ground: '#6e4520',
    grass: '#a8894a',
    obstacleKinds: ['crate', 'pitchfork', 'hayBale', 'fence'],
    spawnGap: [520, 740],
    farmerSpeed: 285,
    farmerPatience: 3.2,
  },
  {
    id: 'kitchen',
    name: 'THE KITCHEN',
    distanceStart: 1100,
    distanceEnd: 1800,
    skyTop: '#8e3b2f',
    skyBottom: '#f6c453',
    ground: '#5d3a1e',
    grass: '#c98a3d',
    obstacleKinds: ['oven', 'knife', 'pot', 'crate'],
    spawnGap: [480, 680],
    farmerSpeed: 315,
    farmerPatience: 2.6,
  },
];

export const ESCAPE_DISTANCE = 1800; // metres to the forest gate: escape!

// Autumn palette shared by every drawing file.
export const PALETTE = {
  turkeyBody: '#8b5a2b',
  turkeyWing: '#6e4520',
  turkeyHead: '#d97b4f',
  turkeyBeak: '#f2a541',
  turkeyWattle: '#c0392b',
  turkeyTail: '#a0522d',
  turkeyFeather: '#e8b04b',
  farmerShirt: '#3e6fb0',
  farmerOveralls: '#2f4d7a',
  farmerSkin: '#f0c08a',
  farmerHat: '#e8d44d',
  farmerBeard: '#e8e0d0',
  corn: '#ffd23f',
  goldenCorn: '#ff9f1c',
  hay: '#e8c85a',
  hayDark: '#c9a227',
  fence: '#9c6b30',
  oven: '#4a4a52',
  ovenFire: '#ff7b24',
  knife: '#dfe6ee',
  knifeHandle: '#5b2d1e',
  hudPanel: 'rgba(43, 24, 8, 0.72)',
  hudText: '#fff3d6',
  accent: '#ff9f1c',
};
