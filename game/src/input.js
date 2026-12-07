// Emberwick Light — input: pointer and keyboard, with no game rules in it.
// Clicks queue up and the loop takes them; hover is live, so the cursor can say
// what answers back before you click. Logical coordinates are 1280x720.
import { VIEW } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

export function createInput(canvas) {
  let clicks = [];
  let keys = [];
  let hover = { x: -1, y: -1 };

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
      y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    hover = toLogical(event);
  });
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    clicks.push(toLogical(event));
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    keys.push(event.key.toLowerCase());
  });

  return {
    takeClicks() {
      const taken = clicks;
      clicks = [];
      return taken;
    },
    takeKeys() {
      const taken = keys;
      keys = [];
      return taken;
    },
    hover() {
      return hover;
    },
  };
}
