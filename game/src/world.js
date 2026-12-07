// Emberwick Light — world: the game's state and its rules, with no drawing and no
// browser in it. Mira walks where you click; hotspots answer at once when she arrives.
// Captain Beak remembers what you did (see dialogue.js); the journal keeps the story.
import { HOTSPOTS, ITEMS, PUZZLES, WALK_MAX_X, WALK_MIN_X, WALK_Y } from './config.js';
import { DIALOGUE } from './dialogue.js';
import { interact } from './puzzles.js';

export const EVENT_WIN = 1;

/** Mira walks at 260 logical pixels a second: quick, never leaving you waiting. */
const WALK_SPEED = 260;

export function createWorld(random) {
  const state = {
    random,
    time: 0,
    clicks: 0,
    mira: { x: 640, targetX: null, face: -1, bob: 0 },
    inventory: ['key', 'oil'],
    selected: null,
    flags: { chestOpen: false, gullFed: false, handleFound: false, prismSet: false, oiled: false, crankWound: false, lit: false },
    gullState: 'hungry',
    gullTalked: 0,
    dialogue: { who: 'Mira', text: DIALOGUE.intro },
    solved: [],
    log: ['The lamp has been dark for three nights. Tonight the storm brings the ships home.'],
    won: false,
    winTime: 0,
    beamAngle: 0,
    seaPhase: 0,
  };

  function reset() {
    state.time = 0;
    state.clicks = 0;
    state.mira = { x: 640, targetX: null, face: -1, bob: 0 };
    state.inventory = ['key', 'oil'];
    state.selected = null;
    state.flags = { chestOpen: false, gullFed: false, handleFound: false, prismSet: false, oiled: false, crankWound: false, lit: false };
    state.gullState = 'hungry';
    state.gullTalked = 0;
    state.dialogue = { who: 'Mira', text: DIALOGUE.intro };
    state.solved = [];
    state.log = ['The lamp has been dark for three nights. Tonight the storm brings the ships home.'];
    state.won = false;
    state.winTime = 0;
    state.beamAngle = 0;
  }

  function hasItem(id) {
    return state.inventory.includes(id);
  }

  function addItem(id) {
    if (!hasItem(id)) state.inventory.push(id);
  }

  function removeItem(id) {
    state.inventory = state.inventory.filter((item) => item !== id);
    if (state.selected === id) state.selected = null;
  }

  function solve(id) {
    if (!state.solved.includes(id)) {
      state.solved.push(id);
      const puzzle = PUZZLES.find((p) => p.id === id);
      if (puzzle) state.log.push(`Solved: ${puzzle.name}.`);
    }
  }

  function say(who, text) {
    state.dialogue = { who, text };
  }

  function hotspotAt(x, y) {
    for (const spot of HOTSPOTS) {
      if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot;
    }
    return null;
  }

  function walkTo(x) {
    state.mira.targetX = Math.max(WALK_MIN_X, Math.min(WALK_MAX_X, x));
  }

  /** A click in logical coordinates. Returns true when it did something. */
  function clickAt(x, y) {
    state.clicks += 1;
    // Clicking an inventory slot is handled by the caller through selectItem; here
    // the scene itself is clicked: a hotspot (walk there, then act) or open ground.
    const spot = hotspotAt(x, y);
    if (spot) {
      walkTo(spot.walkX);
      state.mira.face = spot.walkX >= state.mira.x ? 1 : -1;
      state.pendingAction = spot.id;
      return true;
    }
    if (y > WALK_Y - 40 && y < WALK_Y + 60) {
      walkTo(x);
      state.mira.face = x >= state.mira.x ? 1 : -1;
      state.pendingAction = null;
      say('Mira', DIALOGUE.walkThought);
      return true;
    }
    state.selected = null;
    return false;
  }

  function selectItem(id) {
    if (!hasItem(id)) return;
    state.selected = state.selected === id ? null : id;
    state.clicks += 1;
  }

  function step(dt) {
    state.time += dt;
    state.seaPhase += dt;
    const mira = state.mira;
    if (mira.targetX !== null) {
      const dx = mira.targetX - mira.x;
      const stepPx = WALK_SPEED * dt;
      if (Math.abs(dx) <= stepPx) {
        mira.x = mira.targetX;
        mira.targetX = null;
        mira.bob = 0;
        if (state.pendingAction) {
          const action = state.pendingAction;
          state.pendingAction = null;
          interact(state, action, { hasItem, addItem, removeItem, solve, say });
        }
      } else {
        mira.x += Math.sign(dx) * stepPx;
        mira.face = Math.sign(dx);
        mira.bob += dt * 14;
      }
    }
    if (state.flags.lit) state.beamAngle += dt * 0.55;
    if (state.flags.lit && !state.won) {
      state.won = true;
      state.winTime = state.time;
      solve('light');
      state.gullState = 'lit';
      say('Mira', DIALOGUE.win);
      state.log.push('The light is back. The ships turn for home.');
    }
  }

  return {
    state,
    reset,
    hasItem,
    addItem,
    removeItem,
    solve,
    say,
    hotspotAt,
    walkTo,
    clickAt,
    selectItem,
    step,
    itemDef: (id) => ITEMS[id],
  };
}
