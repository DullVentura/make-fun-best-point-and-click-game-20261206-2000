// Emberwick Light — configuration: canvas, scene layout, hotspot geometry, items.
// One painted cliff-top scene, 1280x720 logical pixels, scaled to the window.
export const VIEW = { width: 1280, height: 720 };
export const STEP = 1 / 60;
export const BEST_KEY = 'emberwick-light-best';

// The ground line Mira walks on (the cliff path in front of the cottage).
export const WALK_Y = 560;
export const WALK_MIN_X = 90;
export const WALK_MAX_X = 1190;

// Hotspots: id, label, walk-to point, click rect, verb shown in the cursor tooltip.
// The scene: lighthouse right (lamp room up top, crank at its base), cottage centre
// (door, storm window), sea chest on the path, gull on the fence post, left.
export const HOTSPOTS = [
  { id: 'lantern', label: 'Brass Lantern', verb: 'Light the lantern', x: 944, y: 104, w: 112, h: 112, walkX: 1000 },
  { id: 'chest', label: 'Sea Chest', verb: 'Open the sea chest', x: 800, y: 470, w: 130, h: 96, walkX: 865 },
  { id: 'gull', label: 'Captain Beak', verb: 'Talk to Captain Beak', x: 160, y: 340, w: 120, h: 140, walkX: 240 },
  { id: 'crank', label: 'Winding Crank', verb: 'Turn the crank', x: 1052, y: 420, w: 92, h: 140, walkX: 1100 },
  { id: 'door', label: 'Cottage Door', verb: 'Knock on the door', x: 616, y: 396, w: 92, h: 164, walkX: 662 },
  { id: 'window', label: 'Storm Window', verb: 'Look through the window', x: 448, y: 398, w: 112, h: 104, walkX: 504 },
];

// Inventory items: id, name, short label, colour used to draw the icon.
export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', short: 'Key', color: '#e8b64c' },
  oil: { id: 'oil', name: 'Oil Can', short: 'Oil', color: '#7fb069' },
  fish: { id: 'fish', name: 'Silver Fish', short: 'Fish', color: '#9fc5e8' },
  prism: { id: 'prism', name: 'Lens Prism', short: 'Prism', color: '#b388eb' },
  crank: { id: 'crank', name: 'Crank Handle', short: 'Crank', color: '#d97b4f' },
};

// The five puzzles, in story order. Each one is solved from the story, never by
// combining everything with everything: the dialogue tells you what is needed.
export const PUZZLES = [
  { id: 'chest', name: 'Open the sea chest', hint: 'The chest is locked. The brass key hangs from your belt.' },
  { id: 'feed', name: 'Feed Captain Beak', hint: 'Beak is hungry. A gull never forgets a kindness — or a slight.' },
  { id: 'crank-handle', name: 'Find the crank handle', hint: 'Beak saw the old keeper hide it under the third floorboard by the door.' },
  { id: 'prism', name: 'Set the lens prism', hint: 'The lantern needs its prism before it can throw a beam.' },
  { id: 'light', name: 'Light the lamp', hint: 'Oil in the lamp, prism in place, crank wound — then strike the light.' },
];
