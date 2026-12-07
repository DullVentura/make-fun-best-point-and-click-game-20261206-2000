// Emberwick Light — the screenshot scenes behind ?shot=start|play|talk|end.
// Each one plays the real rules forward from a fresh world (click, walk, act), so
// the frame is what a short game really looks like and the same seed always gives
// the same frame. The cover (start) shows the whole first criterion at once: the
// painted scene, Mira, three glowing hotspots, a dialogue line, and two objects
// in the inventory strip.
import { STEP } from './config.js';
import { DIALOGUE } from './dialogue.js';
import { SCREEN_END, SCREEN_PLAY } from './render.js';

function runTo(world, x, y) {
  world.clickAt(x, y);
  for (let i = 0; i < 900; i += 1) {
    world.step(STEP);
    if (world.state.mira.targetX === null && !world.state.pendingAction) break;
  }
}

function walkTo(world, x) {
  world.clickAt(x, 560);
  for (let i = 0; i < 900; i += 1) {
    world.step(STEP);
    if (world.state.mira.targetX === null) break;
  }
}

/**
 * Set `world` to the named scene and return the screen to draw over it and the
 * best time to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'play') {
    // Chest opened with the brass key: fish and prism join the pack.
    runTo(world, 865, 520);
    walkTo(world, 760);
    world.say('Mira', DIALOGUE.chest.opened);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'talk') {
    // Fed the gull: Beak remembers, and tells you about the third floorboard.
    runTo(world, 865, 520);
    world.selectItem('fish');
    runTo(world, 220, 400);
    walkTo(world, 520);
    world.say('Captain Beak', DIALOGUE.gull.fed);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'end') {
    // The whole story, played through: chest, fish for Beak, handle, crank, oil,
    // prism, and the light itself.
    runTo(world, 865, 520);
    world.selectItem('fish');
    runTo(world, 220, 400);
    runTo(world, 662, 480);
    world.selectItem('crank');
    runTo(world, 1098, 490);
    world.selectItem('oil');
    runTo(world, 1000, 160);
    world.selectItem('prism');
    runTo(world, 1000, 160);
    runTo(world, 1000, 160);
    for (let i = 0; i < 240; i += 1) world.step(STEP);
    walkTo(world, 760);
    world.say('Mira', DIALOGUE.win);
    return { screen: SCREEN_END, best: world.state.winTime };
  }
  // start (default): talk to Beak first — hungry, memorable, and the dialogue
  // line is on screen with the full scene behind it.
  runTo(world, 220, 400);
  walkTo(world, 430);
  world.say('Captain Beak', DIALOGUE.gull.hungry);
  return { screen: SCREEN_PLAY, best: 0 };
}
