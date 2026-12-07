// Emberwick Light — puzzles: what happens when Mira reaches a hotspot.
// Every puzzle is solved from the story, never by combining everything with
// everything: the dialogue tells you what belongs where, and a wrong use says why.
import { DIALOGUE } from './dialogue.js';

/**
 * Run the story action for `hotspotId` on the world `state`.
 * `api` is the world's helpers ({ hasItem, addItem, removeItem, solve, say }).
 * Mira has already walked to the hotspot when this runs: using answers at once.
 */
export function interact(state, hotspotId, api) {
  const f = state.flags;
  switch (hotspotId) {
    case 'lantern': {
      const sel = state.selected;
      if (sel === 'oil' && !f.oiled) {
        f.oiled = true;
        api.removeItem('oil');
        api.say('Mira', DIALOGUE.lantern.oiled);
        return;
      }
      if (sel === 'prism' && !f.prismSet && api.hasItem('prism')) {
        f.prismSet = true;
        api.removeItem('prism');
        api.solve('prism');
        api.say('Mira', DIALOGUE.lantern.prism);
        return;
      }
      if (sel) {
        api.say('Mira', DIALOGUE.useWrong);
        return;
      }
      if (!f.oiled) {
        api.say('Mira', DIALOGUE.lantern.noOil);
        return;
      }
      if (!f.prismSet) {
        api.say('Mira', DIALOGUE.lantern.oiled);
        return;
      }
      if (!f.crankWound) {
        api.say('Mira', DIALOGUE.lantern.ready);
        return;
      }
      // Oil, prism, crank wound: strike the light.
      f.lit = true;
      return;
    }
    case 'chest': {
      if (!f.chestOpen) {
        if (state.selected === 'key' || api.hasItem('key')) {
          f.chestOpen = true;
          api.addItem('fish');
          api.addItem('prism');
          api.solve('chest');
          api.say('Mira', DIALOGUE.chest.opened);
          return;
        }
        api.say('Mira', DIALOGUE.chest.locked);
        return;
      }
      api.say('Mira', DIALOGUE.chest.empty);
      return;
    }
    case 'gull': {
      if (state.selected === 'fish' && api.hasItem('fish') && !f.gullFed) {
        f.gullFed = true;
        state.gullState = 'fed';
        api.removeItem('fish');
        api.solve('feed');
        api.say('Captain Beak', DIALOGUE.gull.fed);
        state.log.push('Beak remembers a kindness. He told me about the third floorboard.');
        return;
      }
      if (state.selected) {
        api.say('Mira', DIALOGUE.useWrong);
        return;
      }
      state.gullTalked += 1;
      if (state.gullState === 'lit') {
        api.say('Captain Beak', DIALOGUE.gull.lit);
      } else if (state.gullState === 'fed') {
        state.gullState = 'helped';
        api.say('Captain Beak', DIALOGUE.gull.fed);
      } else if (state.gullState === 'helped') {
        api.say('Captain Beak', DIALOGUE.gull.helped);
      } else if (state.gullTalked > 1) {
        api.say('Captain Beak', DIALOGUE.gull.hungryAgain);
      } else {
        api.say('Captain Beak', DIALOGUE.gull.hungry);
      }
      return;
    }
    case 'crank': {
      if (state.selected === 'crank' && api.hasItem('crank') && !f.crankWound) {
        f.crankWound = true;
        api.removeItem('crank');
        api.say('Mira', DIALOGUE.crank.hasHandle);
        return;
      }
      if (!f.crankWound) {
        api.say('Mira', f.handleFound ? DIALOGUE.crank.noHandle : DIALOGUE.crank.noHandle);
        return;
      }
      api.say('Mira', DIALOGUE.crank.wound);
      return;
    }
    case 'door': {
      if ((state.gullState === 'fed' || state.gullState === 'helped') && !f.handleFound) {
        f.handleFound = true;
        api.addItem('crank');
        api.solve('crank-handle');
        api.say('Mira', DIALOGUE.door.board);
        state.log.push('Found the crank handle under the third floorboard, just as Beak said.');
        return;
      }
      api.say('Mira', DIALOGUE.door.knock);
      return;
    }
    case 'window': {
      api.say('Mira', DIALOGUE.window.look);
      return;
    }
    default:
      return;
  }
}
