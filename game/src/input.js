// The Lighthouse Letter: mouse and keyboard input.
// The mouse hovers hotspots (the cursor says what answers back), clicks
// walk Wren over and use them, and clicks in the pack pick items up.
// The keyboard does the same: Tab cycles hotspots, Enter uses one,
// number keys hold pack items, M mutes the sound.
import {
  DIALOGUE_Y, HOTSPOTS, INVENTORY_Y, VIEW_HEIGHT, VIEW_WIDTH,
} from './config.js';
import {
  clickHotspot, clickInventory, hotspotAt, hotspotById, resetWorld,
} from './world.js';
import { playSound, toggleMuted } from './audio.js';

/** The pack slot rectangles, in the same order the renderer draws them. */
export function inventorySlotRect(index) {
  return { x: 150 + index * 76, y: INVENTORY_Y + 14, width: 64, height: 64 };
}

/** Which pack item, if any, is under this point (or null). */
export function inventoryItemAt(state, x, y) {
  for (let i = 0; i < state.inventory.length; i += 1) {
    const rect = inventorySlotRect(i);
    if (x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height) {
      return state.inventory[i];
    }
  }
  return null;
}

/** Turn a mouse event on the canvas into logical game coordinates. */
export function eventPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT,
  };
}

/** The cursor for this point: a pointer over anything usable, else default. */
export function cursorFor(state, x, y) {
  if (y >= INVENTORY_Y && inventoryItemAt(state, x, y) !== null) return 'pointer';
  if (y < DIALOGUE_Y && hotspotAt(x, y) !== null) return 'pointer';
  return 'default';
}

/**
 * Wire the canvas and the keyboard to a world. Returns a small handle with
 * a detach() for tests; the game loop reads state.hovered and state.pending.
 */
export function attachInput(canvas, state) {
  const onMove = (event) => {
    const point = eventPoint(event, canvas);
    if (point.y < DIALOGUE_Y) {
      const spot = hotspotAt(point.x, point.y);
      state.hovered = spot === null ? null : spot.id;
    } else {
      state.hovered = null;
    }
    canvas.style.cursor = cursorFor(state, point.x, point.y);
  };
  const onClick = (event) => {
    const point = eventPoint(event, canvas);
    if (state.flags.won) {
      resetWorld(state);
      playSound('click');
      return;
    }
    if (point.y >= INVENTORY_Y) {
      const item = inventoryItemAt(state, point.x, point.y);
      if (item !== null) {
        clickInventory(state, item);
        playSound('click');
      }
      return;
    }
    if (point.y >= DIALOGUE_Y) return;
    const spot = hotspotAt(point.x, point.y);
    if (spot !== null) {
      clickHotspot(state, spot.id);
      playSound('click');
    }
  };
  const onKey = (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      const current = HOTSPOTS.findIndex((spot) => spot.id === state.hovered);
      const next = HOTSPOTS[(current + 1) % HOTSPOTS.length];
      state.hovered = next.id;
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (state.flags.won) {
        resetWorld(state);
        return;
      }
      const spot = state.hovered === null ? null : hotspotById(state.hovered);
      if (spot !== null) {
        clickHotspot(state, spot.id);
        playSound('click');
      }
      return;
    }
    if (event.key === 'Escape') {
      state.selected = null;
      return;
    }
    if (event.key === 'm' || event.key === 'M') {
      toggleMuted();
      return;
    }
    const slot = Number.parseInt(event.key, 10) - 1;
    if (slot >= 0 && slot < state.inventory.length) {
      clickInventory(state, state.inventory[slot]);
      playSound('click');
    }
  };
  canvas.addEventListener('mousemove', onMove);
  canvas.addEventListener('click', onClick);
  window.addEventListener('keydown', onKey);
  return {
    detach() {
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('click', onClick);
      window.removeEventListener('keydown', onKey);
    },
  };
}
