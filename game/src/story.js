export const WIDTH = 1280;
export const HEIGHT = 480;
export const SCENE_BOTTOM = 392;

export const ITEMS = {
  can: { name: 'Copper Can', short: 'CAN', color: '#d98a4b' },
  map: { name: 'Folded Map', short: 'MAP', color: '#e8d7a8' },
  vial: { name: 'Rain Vial', short: 'VIAL', color: '#7fe7ff' },
  seed: { name: 'Moonseed', short: 'SEED', color: '#f7e7a1' },
  key: { name: 'Brass Key', short: 'KEY', color: '#ffd166' },
  gear: { name: 'Sun Gear', short: 'GEAR', color: '#ffb703' },
};

export const HOTSPOTS = [
  { id: 'cistern', label: 'Rain Cistern', x: 158, y: 282, walkX: 245, radius: 72 },
  { id: 'planter', label: 'Moonseed Planter', x: 382, y: 326, walkX: 382, radius: 66 },
  { id: 'orchid', label: 'Mechanical Orchid', x: 625, y: 238, walkX: 548, radius: 82 },
  { id: 'cabinet', label: 'Seed Cabinet', x: 878, y: 232, walkX: 812, radius: 78 },
  { id: 'orrery', label: 'Brass Orrery', x: 1092, y: 238, walkX: 1018, radius: 82 },
];

export function createState(shot = '') {
  const state = {
    miraX: 500,
    targetX: 500,
    facing: 1,
    walking: false,
    selected: null,
    inventory: ['can', 'map'],
    flags: {
      vialTaken: false,
      seedTaken: false,
      orchidBloomed: false,
      keyTaken: false,
      cabinetOpen: false,
      gearTaken: false,
      ending: false,
    },
    speaker: 'Mira',
    dialogue: 'The dome seals at moonrise. First, wake the orchid — it guards the cabinet key.',
    objective: 'Wake the mechanical orchid',
    hintUntil: 0,
    sparkleAt: 0,
    lastAction: 'start',
  };
  if (shot === 'bloom') {
    state.miraX = 548;
    state.targetX = 548;
    state.inventory = ['can', 'map', 'seed', 'key'];
    state.flags.vialTaken = true;
    state.flags.seedTaken = true;
    state.flags.orchidBloomed = true;
    state.flags.keyTaken = true;
    state.dialogue = 'It bloomed! And there — a brass key hidden in the petals.';
    state.objective = 'Unlock the seed cabinet';
    state.lastAction = 'bloom';
  }
  if (shot === 'cabinet') {
    state.miraX = 812;
    state.targetX = 812;
    state.inventory = ['can', 'map', 'seed', 'key', 'gear'];
    state.flags.vialTaken = true;
    state.flags.seedTaken = true;
    state.flags.orchidBloomed = true;
    state.flags.keyTaken = true;
    state.flags.cabinetOpen = true;
    state.flags.gearTaken = true;
    state.dialogue = 'The sun gear still turns. One place left for it: the orrery.';
    state.objective = 'Restart the brass orrery';
    state.lastAction = 'cabinet';
  }
  if (shot === 'ending') {
    state.miraX = 1018;
    state.targetX = 1018;
    state.inventory = ['can', 'map', 'seed', 'key'];
    state.flags.vialTaken = true;
    state.flags.seedTaken = true;
    state.flags.orchidBloomed = true;
    state.flags.keyTaken = true;
    state.flags.cabinetOpen = true;
    state.flags.gearTaken = true;
    state.flags.ending = true;
    state.dialogue = 'Dawn through glass. The conservatory breathes again.';
    state.objective = 'The conservatory is saved';
    state.lastAction = 'ending';
  }
  return state;
}

function say(state, dialogue, objective = state.objective) {
  state.dialogue = dialogue;
  state.objective = objective;
}

function addItem(state, item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
}

function removeItem(state, item) {
  state.inventory = state.inventory.filter((entry) => entry !== item);
  if (state.selected === item) state.selected = null;
}

export function applyHotspot(state, id) {
  const selected = state.selected;
  state.lastAction = id;
  state.sparkleAt = performance.now();

  if (id === 'cistern') {
    if (!state.flags.vialTaken) {
      state.flags.vialTaken = true;
      addItem(state, 'vial');
      say(state, 'Rainwater, caught before it touched the roof. The orchid should love this.');
    } else {
      say(state, 'The cistern ticks and sighs, full of silver rain.');
    }
    return 'pickup';
  }

  if (id === 'planter') {
    if (!state.flags.seedTaken) {
      state.flags.seedTaken = true;
      addItem(state, 'seed');
      say(state, 'A moonseed, warm as a coin in sunlight. I will keep it safe.');
    } else if (selected === 'can') {
      say(state, 'I water the seedlings. Tiny leaves applaud in green.');
    } else {
      say(state, 'Rows of sleeping seedlings wait for the dome to open.');
    }
    return 'pickup';
  }

  if (id === 'orchid') {
    if (!state.flags.orchidBloomed && state.inventory.includes('vial')) {
      state.flags.orchidBloomed = true;
      state.flags.keyTaken = true;
      removeItem(state, 'vial');
      addItem(state, 'key');
      say(state, 'It bloomed! And there — a brass key hidden in the petals.', 'Unlock the seed cabinet');
      return 'bloom';
    }
    if (!state.flags.orchidBloomed) {
      say(state, 'Its brass petals are thirsty. Pure rainwater might wake it.');
      return 'locked';
    }
    say(state, 'The orchid hums a soft, metallic lullaby.');
    return 'look';
  }

  if (id === 'cabinet') {
    if (!state.flags.cabinetOpen && state.inventory.includes('key')) {
      state.flags.cabinetOpen = true;
      state.flags.gearTaken = true;
      addItem(state, 'gear');
      say(state, 'Inside: seed packets, cedar shavings, and the missing sun gear.', 'Restart the brass orrery');
      return 'unlock';
    }
    if (!state.flags.cabinetOpen) {
      say(state, 'Locked. Through the glass I can see something golden turning slowly.');
      return 'locked';
    }
    say(state, 'Every drawer is labelled in my grandmother’s careful hand.');
    return 'look';
  }

  if (id === 'orrery') {
    if (!state.flags.ending && state.inventory.includes('gear')) {
      state.flags.ending = true;
      removeItem(state, 'gear');
      say(state, 'Dawn through glass. The conservatory breathes again.', 'The conservatory is saved');
      return 'ending';
    }
    if (!state.flags.ending) {
      say(state, 'Planets wait in a brass spiral. The central sun gear is missing.');
      return 'locked';
    }
    say(state, 'Tiny planets circle, perfectly content with their small sky.');
    return 'look';
  }

  return 'look';
}

export function describeItem(state, item) {
  const lines = {
    can: 'My copper can. Empty, but excellent for dramatic gestures.',
    map: 'Vesper Lane, drawn before the conservatory grew its glass shell.',
    vial: 'Rainwater in a crystal vial. It sparkles even in shadow.',
    seed: 'A moonseed. It pulses once, politely, when I hold it.',
    key: 'A brass key with orchid teeth.',
    gear: 'The sun gear: warm, heavy, and eager to turn.',
  };
  state.speaker = 'Mira';
  state.dialogue = lines[item] ?? 'Useful, probably.';
}
