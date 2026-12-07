// The Lighthouse Letter: the screenshot scenes behind ?shot=start|play|
// fishing|end. Each one plays the real rules forward from a fresh world —
// the same clicks and the same updateWorld a player makes — with the walk
// fast-forwarded and the clock frozen, so the frame is what a short game
// really looks like and the same seed always gives the same frame.
import {
  clickHotspot, clickInventory, finishDialogue, resetWorld, updateWorld,
} from './world.js';

/** Step the world until Wren has arrived and her action has landed. */
function driveUntilIdle(state) {
  for (let i = 0; i < 600; i += 1) {
    updateWorld(state, 0.05);
    if (!state.wren.walking && state.pending === null && state.fishing === null) return;
  }
}

/** Step the world until Wren has cast her line (the walk is done and the
 *  tide-pool interaction has started the fishing wait). */
function driveUntilFishing(state) {
  for (let i = 0; i < 600; i += 1) {
    updateWorld(state, 0.05);
    if (state.fishing !== null) return;
  }
}

/** The rod, taken from the rowboat. */
function takeRod(state) {
  clickHotspot(state, 'rowboat');
  driveUntilIdle(state);
}

/** The fish, caught with the rod at the tide pool. */
function catchFish(state) {
  clickInventory(state, 'rod');
  clickHotspot(state, 'tidepool');
  driveUntilIdle(state);
}

/** Moss, fed, and the brass key in the pack. */
function feedCat(state) {
  clickInventory(state, 'fish');
  clickHotspot(state, 'cat');
  driveUntilIdle(state);
}

/** The door, unlocked, and the letter delivered. */
function unlockDoor(state) {
  clickInventory(state, 'key');
  clickHotspot(state, 'door');
  driveUntilIdle(state);
}

/** Freeze the clock and show the dialogue whole, so the shot is exact. */
function freezeFrame(state) {
  state.frozenTime = 8;
  finishDialogue(state);
}

/**
 * Set `state` to the named scene (start, play, fishing or end; any other
 * name is start) and return the scene's name.
 */
export function stageShot(name, state) {
  resetWorld(state);
  if (name === 'play') {
    takeRod(state);
    catchFish(state);
    clickHotspot(state, 'cat');
    driveUntilIdle(state);
    state.hovered = 'cat';
    freezeFrame(state);
    return 'play';
  }
  if (name === 'fishing') {
    takeRod(state);
    clickInventory(state, 'rod');
    clickHotspot(state, 'tidepool');
    driveUntilFishing(state);
    for (let i = 0; i < 16; i += 1) updateWorld(state, 0.05);
    state.hovered = 'tidepool';
    freezeFrame(state);
    return 'fishing';
  }
  if (name === 'end') {
    takeRod(state);
    catchFish(state);
    feedCat(state);
    unlockDoor(state);
    state.hovered = 'door';
    freezeFrame(state);
    return 'end';
  }
  state.hovered = 'door';
  freezeFrame(state);
  return 'start';
}
