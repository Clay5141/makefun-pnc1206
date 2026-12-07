// The Lighthouse Letter: the entry point.
// Builds the world, paints it every animation frame, and hands the mouse
// and keyboard to the input layer. A ?shot=start|play|fishing|end query
// stages a screenshot scene instead of a fresh game.
import { VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { attachInput } from './input.js';
import { renderGame } from './render.js';
import { stageShot } from './shots.js';
import { createWorld, resetWorld, updateWorld } from './world.js';
import { playSound } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_WIDTH;
canvas.height = VIEW_HEIGHT;

const state = createWorld();
resetWorld(state);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot !== null) {
  stageShot(shot, state);
}

attachInput(canvas, state);

// For play-testing from a console or a headless driver.
window.__lighthouse = { state };

let lastTime = performance.now();

/** One animation frame: advance the world, play its sounds, paint it. */
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (state.frozenTime === null) {
    updateWorld(state, dt);
  }
  if (state.pendingSound !== null) {
    playSound(state.pendingSound);
    state.pendingSound = null;
  }
  renderGame(ctx, state);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
