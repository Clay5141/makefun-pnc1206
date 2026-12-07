// The Lighthouse Letter: the game's state and its rules.
// This file knows nothing about the canvas or the DOM, so the puzzle can be
// played headlessly: create a world, click hotspots, and watch the flags,
// the pack and the dialogue change. The renderer only draws this state.
import {
  GROUND_Y, HOTSPOTS, ITEMS, OBJECTIVES, WALK_SPEED,
} from './config.js';

export { HOTSPOTS, ITEMS };

// How fast the dialogue types itself out, in characters per second.
const TYPE_SPEED = 48;
// How long the line stays taut before the fish bites, in seconds.
const FISHING_WAIT = 1.6;

/** A fresh world: Wren on the shore path, the letter in her pack, dusk falling. */
export function createWorld() {
  return {
    wren: { x: 180, y: GROUND_Y, facing: 1, walking: false, targetX: null },
    flags: {
      metCat: false,
      hasRod: false,
      hasFish: false,
      fedCat: false,
      hasKey: false,
      doorOpen: false,
      won: false,
    },
    inventory: ['letter'],
    selected: null,
    dialogue: { speaker: '', text: '', shown: 0 },
    hovered: null,
    pending: null,
    fishing: null,
    fishLeap: 0,
    time: 0,
    frozenTime: null,
    pendingSound: null,
    restarted: false,
  };
}

/** Put a line in the dialogue box and start typing it. */
export function setDialogue(state, speaker, text) {
  state.dialogue = { speaker, text, shown: 0 };
}

/** Finish the current line at once (used by the screenshot scenes). */
export function finishDialogue(state) {
  state.dialogue.shown = state.dialogue.text.length;
}

/** The objective line for the story beat the player is on. */
export function currentObjective(state) {
  if (state.flags.won) return OBJECTIVES.done;
  if (state.flags.hasKey) return OBJECTIVES.key;
  if (state.flags.hasFish) return OBJECTIVES.fish;
  if (state.flags.hasRod) return OBJECTIVES.rod;
  return OBJECTIVES.start;
}

/** The hotspot with this id, or null. */
export function hotspotById(id) {
  return HOTSPOTS.find((spot) => spot.id === id) ?? null;
}

/** Is the hotspot's rectangle holding this point? */
export function hotspotAt(x, y) {
  return HOTSPOTS.find(
    (spot) => x >= spot.x && x <= spot.x + spot.width && y >= spot.y && y <= spot.y + spot.height,
  ) ?? null;
}

// ------------------------------------------------------------------ acting

/** Wren walks to the hotspot and uses it when she arrives. */
export function clickHotspot(state, id) {
  const spot = hotspotById(id);
  if (spot === null || state.flags.won) return;
  state.pending = id;
  state.wren.targetX = spot.standX;
  state.wren.walking = true;
  state.wren.facing = spot.standX >= state.wren.x ? 1 : -1;
}

/** Use the selected pack item on a hotspot, walking there first if needed. */
export function useSelectedOn(state, id) {
  if (state.selected === null) {
    clickHotspot(state, id);
    return;
  }
  clickHotspot(state, id);
}

/** Pick up or put down a pack item; clicking the letter reads it. */
export function clickInventory(state, itemId) {
  if (!state.inventory.includes(itemId)) return;
  if (itemId === 'letter') {
    setDialogue(state, 'Wren', ITEMS.letter.blurb);
    state.pendingSound = 'paper';
    return;
  }
  state.selected = state.selected === itemId ? null : itemId;
  if (state.selected !== null) {
    const item = ITEMS[itemId];
    setDialogue(state, 'Wren', `${item.name} — in hand. Now click where to use it.`);
  }
}

/** The real interaction: what happens when Wren reaches a hotspot. */
export function interact(state, id) {
  const flags = state.flags;
  if (id === 'rowboat') {
    if (flags.hasRod) {
      setDialogue(state, 'Wren', 'The old rowboat. Its rod is mine now — the rest can wait for the tide.');
      return;
    }
    flags.hasRod = true;
    state.inventory.push('rod');
    state.pendingSound = 'pickup';
    setDialogue(state, 'Wren', 'An old fishing rod, still sturdy. The line is knotted but true — and something silver is flashing in the tide pool.');
    return;
  }
  if (id === 'tidepool') {
    if (flags.hasFish) {
      setDialogue(state, 'Wren', 'The pool is quiet now. One fish was all the tide owed me.');
      return;
    }
    if (!flags.hasRod) {
      setDialogue(state, 'Wren', 'Something silver flashes beneath the water — a sand-eel, quick as a thought. I need a rod to catch it.');
      return;
    }
    if (state.selected !== 'rod') {
      setDialogue(state, 'Wren', 'The sand-eel is down there. Select the fishing rod in my pack, then click the pool.');
      return;
    }
    state.fishing = { t: 0 };
    state.selected = null;
    setDialogue(state, 'Wren', 'Line out… steady… something is nosing at the hook…');
    return;
  }
  if (id === 'cat') {
    if (flags.fedCat) {
      setDialogue(state, 'Moss', 'Purrr. Moss is washing her paws, very pleased with herself. The key is yours, human.');
      return;
    }
    if (state.selected === 'fish') {
      flags.fedCat = true;
      flags.hasFish = false;
      flags.hasKey = true;
      state.inventory = state.inventory.filter((item) => item !== 'fish');
      state.inventory.push('key');
      state.selected = null;
      state.pendingSound = 'purr';
      setDialogue(state, 'Moss', 'Mrrp! *gobble gobble* …Purrr. Fair trade, human. Moss bats a brass key out from under her crate. The door, then. Maren is waiting.');
      return;
    }
    if (flags.hasFish) {
      setDialogue(state, 'Moss', 'Mrrp! Moss sniffs the air, tail straight up. “Fish. I can smell fish.” (Select the fish in your pack, then click Moss.)');
      return;
    }
    if (!flags.metCat) {
      flags.metCat = true;
      setDialogue(state, 'Moss', '“Mrrp. No fish, no key.” The cat flicks her tail toward the tide pool, where something silver is flashing.');
      return;
    }
    setDialogue(state, 'Moss', '“Fish first, human.” Moss flicks her tail toward the tide pool. She remembers you — cats always do.');
    return;
  }
  if (id === 'door') {
    if (flags.doorOpen) {
      setDialogue(state, 'Wren', 'The door stands open, lamplight spilling onto the stones. Maren is inside, waving me in.');
      return;
    }
    if (state.selected === 'key') {
      flags.doorOpen = true;
      flags.won = true;
      state.selected = null;
      state.pendingSound = 'unlock';
      setDialogue(state, 'Wren', 'The brass key turns — click — and the door swings open. Warm lamplight, the smell of tea, and Maren waving me in. Letter delivered.');
      return;
    }
    if (flags.hasKey) {
      setDialogue(state, 'Wren', 'Locked. The brass keyhole glints — the key is in my pack. Select it, then click the door.');
      return;
    }
    setDialogue(state, 'Wren', 'Locked tight. A brass keyhole, and no keeper in sight. Someone on this rock must have the key…');
    return;
  }
}

// ------------------------------------------------------------------ ticking

/** Advance the world by dt seconds: walking, the fishing line, the typewriter. */
export function updateWorld(state, dt) {
  state.time += dt;
  const wren = state.wren;
  if (wren.walking && wren.targetX !== null) {
    const step = WALK_SPEED * dt;
    const distance = wren.targetX - wren.x;
    if (Math.abs(distance) <= step) {
      wren.x = wren.targetX;
      wren.walking = false;
      wren.targetX = null;
      if (state.pending !== null) {
        const id = state.pending;
        state.pending = null;
        interact(state, id);
      }
    } else {
      wren.x += Math.sign(distance) * step;
      wren.facing = Math.sign(distance);
    }
  }
  if (state.fishing !== null) {
    state.fishing.t += dt;
    if (state.fishing.t >= FISHING_WAIT) {
      state.fishing = null;
      state.flags.hasFish = true;
      state.inventory.push('fish');
      state.fishLeap = 1.6;
      state.pendingSound = 'splash';
      setDialogue(state, 'Wren', 'Got one! A silvery sand-eel, still wriggling. Moss is going to love this.');
    }
  }
  if (state.fishLeap > 0) state.fishLeap = Math.max(0, state.fishLeap - dt);
  const dialogue = state.dialogue;
  if (dialogue.shown < dialogue.text.length) {
    dialogue.shown = Math.min(dialogue.text.length, dialogue.shown + TYPE_SPEED * dt);
  }
}

/** Start over from the shore, keeping nothing but the letter. */
export function resetWorld(state) {
  const fresh = createWorld();
  fresh.restarted = true;
  Object.assign(state, fresh);
  setDialogue(state, 'Wren', 'The tide is out and the Grey Gull light is dark. Maren’s letter has waited three tides — time to knock.');
}
