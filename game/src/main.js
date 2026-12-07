// Emberwick Light — boot and the one loop: input is read every frame, the world
// advances in fixed 1/60 s steps, and the renderer paints what is there. The game
// moves between three screens: title, play and end (the light is back).
//
// ?seed=N fixes the sky and the sea. ?shot=start|play|talk|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, PUZZLES, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;
const INVENTORY_TOP = 664;
const SLOT_X0 = 84;
const SLOT_W = 132;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseFloat(window.localStorage.getItem(BEST_KEY) ?? '0') || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best time then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, null);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Click a hotspot — Mira walks there and acts at once.');
  }

  function handleClicks() {
    for (const click of input.takeClicks()) {
      if (screen === SCREEN_TITLE) {
        startGame();
        continue;
      }
      if (screen === SCREEN_END) {
        startGame();
        continue;
      }
      // Inventory strip: pick an item up (click again to put it down).
      if (click.y >= INVENTORY_TOP) {
        const index = Math.floor((click.x - SLOT_X0) / SLOT_W);
        if (index >= 0 && index < world.state.inventory.length) {
          world.selectItem(world.state.inventory[index]);
          const item = world.state.inventory[index];
          announce(world.state.selected ? `${world.itemDef(item).name} selected. Click a hotspot to use it.` : 'Put down.');
        }
        continue;
      }
      world.clickAt(click.x, click.y);
      announce(world.state.dialogue.text);
    }
  }

  function handleKeys() {
    for (const key of input.takeKeys()) {
      if (key === 'enter' || key === ' ') {
        if (screen !== SCREEN_PLAY) startGame();
        continue;
      }
      if (screen !== SCREEN_PLAY) continue;
      if (key === 'escape') {
        world.state.selected = null;
      } else if (key === 'h') {
        const next = PUZZLES.find((p) => !world.state.solved.includes(p.id));
        if (next) world.say('Mira', `Hint — ${next.name}: ${next.hint}`);
      } else if (key >= '1' && key <= '5') {
        const index = Number(key) - 1;
        if (index < world.state.inventory.length) world.selectItem(world.state.inventory[index]);
      }
    }
  }

  function step() {
    const wasWon = world.state.won;
    world.step(STEP);
    if (world.state.won && !wasWon) {
      screen = SCREEN_END;
      if (best === 0 || world.state.winTime < best) {
        best = world.state.winTime;
        saveBest(best);
      }
      announce(`The light is back. ${world.state.solved.length} puzzles in ${world.state.winTime.toFixed(0)} seconds.`);
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleClicks();
    handleKeys();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP) {
        step();
        accumulator -= STEP;
        if (screen !== SCREEN_PLAY) break;
      }
    } else {
      // The title and end screens still breathe: sea, stars, beam.
      world.state.time += Math.min(accumulator, MAX_FRAME);
      world.state.seaPhase += Math.min(accumulator, MAX_FRAME);
      if (world.state.flags.lit) world.state.beamAngle += Math.min(accumulator, MAX_FRAME) * 0.55;
      accumulator = 0;
    }
    // The cursor says what answers back: pointer over a hotspot, default elsewhere.
    const hover = input.hover();
    const spot = world.hotspotAt(hover.x, hover.y);
    canvas.style.cursor = spot ? 'pointer' : 'default';
    renderer.draw(world.state, screen, best, screen === SCREEN_PLAY ? spot : null);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) accumulator = 0;
  });

  announce('Emberwick Light. Click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
