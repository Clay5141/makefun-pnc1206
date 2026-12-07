// The Lighthouse Letter: everything the player sees, painted on one canvas.
// The scene is drawn in code — dusk sky, sea, rocks, the striped lighthouse,
// the rowboat, the tide pool, Moss the cat and Wren herself — with the
// dialogue box and the pack strip laid over it, adventure-game style.
import {
  DIALOGUE_HEIGHT, DIALOGUE_Y, GROUND_Y, HOTSPOTS, INVENTORY_HEIGHT,
  INVENTORY_Y, ITEMS, PALETTE, VIEW_HEIGHT, VIEW_WIDTH,
} from './config.js';
import { scatterPoints } from './random.js';
import { currentObjective } from './world.js';

// Fixed scatters, so the stars and the pool's sparkles never move between runs.
const STARS = scatterPoints(20261206, 90, 0, 0, VIEW_WIDTH, 300);
const SPARKLES = scatterPoints(7701, 14, 450, 495, 170, 60);
const WAVE_SEED = scatterPoints(5150, 7, 0, 0, 1, 1);

/** Wrap text to lines that fit maxWidth on this context. */
export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

/** A rounded rectangle path, for panels and label chips. */
export function roundRectPath(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.arcTo(x + width, y, x + width, y + r, r);
  ctx.lineTo(x + width, y + height - r);
  ctx.arcTo(x + width, y + height, x + width - r, y + height, r);
  ctx.lineTo(x + r, y + height);
  ctx.arcTo(x, y + height, x, y + height - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

/** A four-point sparkle star, the "something here" mark. */
function drawSparkleStar(ctx, x, y, size, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x, y, x + size, y);
  ctx.quadraticCurveTo(x, y, x, y + size);
  ctx.quadraticCurveTo(x, y, x - size, y);
  ctx.quadraticCurveTo(x, y, x, y - size);
  ctx.fill();
}

// ------------------------------------------------------------------ scenery

/** The dusk sky: gradient, stars, and the low sun over the sea. */
export function drawSky(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 390);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_WIDTH, 390);
  for (const star of STARS) {
    const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.8 + star.phase));
    ctx.globalAlpha = twinkle * (1 - star.y / 340);
    ctx.fillStyle = '#fff6d8';
    ctx.fillRect(star.x, star.y, star.size, star.size);
  }
  ctx.globalAlpha = 1;
  // The setting sun, half-sunk on the horizon.
  const glow = ctx.createRadialGradient(225, 358, 8, 225, 358, 120);
  glow.addColorStop(0, 'rgba(255, 196, 110, 0.9)');
  glow.addColorStop(1, 'rgba(255, 196, 110, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(95, 228, 260, 260);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(225, 358, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7b95c';
  ctx.beginPath();
  ctx.arc(225, 358, 26, 0, Math.PI * 2);
  ctx.fill();
}

/** The sea band with slow waves and a far headland. */
export function drawSea(ctx, t) {
  const sea = ctx.createLinearGradient(0, 380, 0, 478);
  sea.addColorStop(0, PALETTE.seaLight);
  sea.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = sea;
  ctx.fillRect(0, 380, VIEW_WIDTH, 98);
  // A far headland on the left, dark against the sunset.
  ctx.fillStyle = '#2c3350';
  ctx.beginPath();
  ctx.moveTo(0, 392);
  ctx.quadraticCurveTo(90, 352, 190, 386);
  ctx.quadraticCurveTo(260, 408, 330, 392);
  ctx.lineTo(330, 430);
  ctx.lineTo(0, 430);
  ctx.closePath();
  ctx.fill();
  // Wave strokes that drift with the time.
  ctx.strokeStyle = 'rgba(214, 235, 230, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < WAVE_SEED.length; i += 1) {
    const wave = WAVE_SEED[i];
    const y = 398 + i * 11;
    const drift = Math.sin(t * 0.5 + wave.phase) * 14;
    ctx.beginPath();
    ctx.moveTo(380 + wave.x * 300 + drift, y);
    ctx.quadraticCurveTo(520 + drift, y - 4, 660 + drift, y);
    ctx.quadraticCurveTo(800 + drift, y + 4, 940 + drift, y);
    ctx.stroke();
  }
  // The sun's path glittering on the water.
  ctx.fillStyle = 'rgba(255, 200, 120, 0.28)';
  for (let i = 0; i < 5; i += 1) {
    const wobble = Math.sin(t * 0.9 + i * 1.7) * 8;
    ctx.fillRect(200 + wobble, 392 + i * 15, 52 - i * 7, 3);
  }
}

/** The rocky foreground shore and the sandy path to the lighthouse. */
export function drawShore(ctx) {
  ctx.fillStyle = PALETTE.rockDark;
  ctx.beginPath();
  ctx.moveTo(0, 478);
  ctx.quadraticCurveTo(240, 458, 480, 482);
  ctx.quadraticCurveTo(760, 500, 1000, 472);
  ctx.quadraticCurveTo(1160, 458, VIEW_WIDTH, 486);
  ctx.lineTo(VIEW_WIDTH, VIEW_HEIGHT);
  ctx.lineTo(0, VIEW_HEIGHT);
  ctx.closePath();
  ctx.fill();
  // Lighter rock slabs scattered on the shore.
  ctx.fillStyle = PALETTE.rockLight;
  const slabs = [
    [60, 520, 120, 34], [330, 540, 150, 30], [620, 520, 110, 28],
    [1080, 540, 150, 36], [1160, 500, 90, 26], [180, 580, 170, 30],
  ];
  for (const [x, y, w, h] of slabs) {
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // The sandy path Wren walks.
  ctx.fillStyle = PALETTE.sand;
  ctx.beginPath();
  ctx.moveTo(120, 604);
  ctx.quadraticCurveTo(560, 560, 980, 592);
  ctx.lineTo(980, 604);
  ctx.quadraticCurveTo(560, 580, 120, 604);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  for (let i = 0; i < 9; i += 1) {
    ctx.beginPath();
    ctx.ellipse(180 + i * 92, 588 + (i % 2) * 6, 14, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ------------------------------------------------------------------ set pieces

/** The Grey Gull lighthouse: striped tower, gallery, lamp and sweeping beam. */
export function drawLighthouse(ctx, t, state) {
  const beamAngle = -0.5 + 0.55 * Math.sin(t * 0.35);
  // The light beam, sweeping over the sea.
  ctx.save();
  ctx.translate(960, 168);
  ctx.rotate(beamAngle);
  const beam = ctx.createLinearGradient(0, 0, -520, 0);
  beam.addColorStop(0, 'rgba(255, 240, 180, 0.55)');
  beam.addColorStop(1, 'rgba(255, 240, 180, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.lineTo(-520, -52);
  ctx.lineTo(-520, 52);
  ctx.lineTo(0, 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // The tower, tapering upward, white with two red bands.
  ctx.fillStyle = PALETTE.towerWhite;
  ctx.beginPath();
  ctx.moveTo(902, 560);
  ctx.lineTo(928, 176);
  ctx.lineTo(992, 176);
  ctx.lineTo(1018, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.towerRed;
  ctx.beginPath();
  ctx.moveTo(912, 470);
  ctx.lineTo(922, 400);
  ctx.lineTo(998, 400);
  ctx.lineTo(1008, 470);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(920, 300);
  ctx.lineTo(926, 246);
  ctx.lineTo(994, 246);
  ctx.lineTo(1000, 300);
  ctx.closePath();
  ctx.fill();
  // A small round window, warmly lit.
  ctx.fillStyle = '#3a2c1c';
  ctx.beginPath();
  ctx.arc(960, 352, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(960, 352, 10, 0, Math.PI * 2);
  ctx.fill();
  // The gallery and the lamp room.
  ctx.fillStyle = '#2c2c38';
  ctx.fillRect(916, 168, 88, 10);
  ctx.fillRect(922, 128, 76, 42);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(930, 134, 60, 30);
  ctx.fillStyle = 'rgba(255, 220, 140, 0.9)';
  ctx.beginPath();
  ctx.arc(960, 149, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b8452f';
  ctx.beginPath();
  ctx.moveTo(916, 128);
  ctx.lineTo(960, 104);
  ctx.lineTo(1004, 128);
  ctx.closePath();
  ctx.fill();
  // The door: arched oak, brass knob and keyhole — or open, spilling light.
  drawDoor(ctx, state);
}

/** The lighthouse door, closed or swung open with lamplight spilling out. */
export function drawDoor(ctx, state) {
  const open = state.flags.doorOpen;
  ctx.fillStyle = '#2a1c12';
  ctx.beginPath();
  ctx.moveTo(908, 560);
  ctx.lineTo(908, 420);
  ctx.quadraticCurveTo(960, 372, 1012, 420);
  ctx.lineTo(1012, 560);
  ctx.closePath();
  ctx.fill();
  if (open) {
    const spill = ctx.createLinearGradient(908, 0, 908, 604);
    spill.addColorStop(0, 'rgba(255, 214, 140, 0.95)');
    spill.addColorStop(1, 'rgba(255, 214, 140, 0.12)');
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.moveTo(916, 560);
    ctx.lineTo(916, 420);
    ctx.quadraticCurveTo(960, 380, 1004, 420);
    ctx.lineTo(1004, 560);
    ctx.closePath();
    ctx.fill();
    // The open door panel, swung out to the left.
    ctx.fillStyle = PALETTE.doorWoodLight;
    ctx.beginPath();
    ctx.moveTo(908, 560);
    ctx.lineTo(908, 420);
    ctx.quadraticCurveTo(930, 396, 952, 416);
    ctx.lineTo(952, 560);
    ctx.closePath();
    ctx.fill();
    // Light spilling onto the stones.
    ctx.fillStyle = 'rgba(255, 214, 140, 0.22)';
    ctx.beginPath();
    ctx.ellipse(880, 566, 120, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.fillStyle = PALETTE.doorWood;
  ctx.beginPath();
  ctx.moveTo(916, 560);
  ctx.lineTo(916, 420);
  ctx.quadraticCurveTo(960, 380, 1004, 420);
  ctx.lineTo(1004, 560);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.doorWoodLight;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(960, 388);
  ctx.lineTo(960, 560);
  ctx.moveTo(920, 470);
  ctx.lineTo(1000, 470);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(992, 500, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(957, 512, 6, 12);
  ctx.beginPath();
  ctx.arc(960, 512, 4, 0, Math.PI * 2);
  ctx.fill();
}

/** The old beached rowboat with its rope coil. */
export function drawRowboat(ctx) {
  // Hull.
  ctx.fillStyle = '#6e4a2f';
  ctx.beginPath();
  ctx.moveTo(96, 470);
  ctx.quadraticCurveTo(110, 540, 200, 552);
  ctx.quadraticCurveTo(300, 544, 330, 468);
  ctx.lineTo(306, 462);
  ctx.quadraticCurveTo(210, 500, 118, 460);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6238';
  ctx.fillRect(112, 462, 200, 10);
  // Planks and the mast stub.
  ctx.strokeStyle = '#4a2f1c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(140, 470);
  ctx.lineTo(150, 536);
  ctx.moveTo(200, 472);
  ctx.lineTo(200, 544);
  ctx.moveTo(262, 470);
  ctx.lineTo(254, 536);
  ctx.stroke();
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(206, 420, 10, 52);
  // The rope coil on the sand beside it.
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(342, 556, 12 - i * 3, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/** The tide pool: still water, sparkles, and a darting silver shadow. */
export function drawTidePool(ctx, t, state) {
  // Rock rim.
  ctx.fillStyle = PALETTE.rockLight;
  const rim = [[428, 500], [470, 486], [560, 484], [624, 500], [640, 530], [420, 532]];
  for (const [x, y] of rim) {
    ctx.beginPath();
    ctx.ellipse(x, y, 20, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const pool = ctx.createRadialGradient(535, 530, 8, 535, 530, 118);
  pool.addColorStop(0, '#7fb8a8');
  pool.addColorStop(0.7, '#3f7d84');
  pool.addColorStop(1, '#24525c');
  ctx.fillStyle = pool;
  ctx.beginPath();
  ctx.ellipse(535, 530, 112, 48, 0, 0, Math.PI * 2);
  ctx.fill();
  // The silver sand-eel, darting under the surface until it is caught.
  if (!state.flags.hasFish && state.fishing === null) {
    const dart = 535 + Math.sin(t * 1.4) * 52;
    ctx.fillStyle = 'rgba(230, 240, 235, 0.85)';
    ctx.beginPath();
    ctx.ellipse(dart, 532 + Math.cos(t * 2.1) * 6, 16, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Sparkles twinkling on the water.
  for (const spark of SPARKLES) {
    const twinkle = 0.3 + 0.7 * Math.abs(Math.sin(t * 1.6 + spark.phase));
    ctx.globalAlpha = twinkle;
    drawSparkleStar(ctx, spark.x, spark.y, 3 + spark.size, '#fff2c0');
  }
  ctx.globalAlpha = 1;
  // The caught fish, leaping once in triumph.
  if (state.fishLeap > 0) {
    const progress = 1 - state.fishLeap / 1.6;
    const leapX = 500 + progress * 90;
    const leapY = 530 - Math.sin(progress * Math.PI) * 90;
    ctx.save();
    ctx.translate(leapX, leapY);
    ctx.rotate(-0.5 + progress * 1.0);
    ctx.fillStyle = '#dfe9e4';
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.lineTo(-30, -8);
    ctx.lineTo(-30, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // The fishing line while Wren waits for a bite.
  if (state.fishing !== null) {
    ctx.strokeStyle = 'rgba(240, 230, 200, 0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(state.wren.x, state.wren.y - 58);
    ctx.quadraticCurveTo(540, 480, 535, 528);
    ctx.stroke();
    const bob = 528 + Math.sin(t * 6) * 2;
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(535, bob, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ------------------------------------------------------------------ characters

/** Moss the lighthouse cat, sitting on her crate, tail swaying. */
export function drawCat(ctx, t, state) {
  const x = 806;
  const y = 560;
  // The crate she sits on.
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(758, 528, 96, 32);
  ctx.strokeStyle = '#5d3a24';
  ctx.lineWidth = 2;
  ctx.strokeRect(758, 528, 96, 32);
  ctx.beginPath();
  ctx.moveTo(758, 528);
  ctx.lineTo(854, 560);
  ctx.moveTo(854, 528);
  ctx.lineTo(758, 560);
  ctx.stroke();
  // Her tail, swaying.
  const sway = Math.sin(t * 1.2) * 6;
  ctx.strokeStyle = PALETTE.catOrange;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 34, y - 34);
  ctx.quadraticCurveTo(x - 66, y - 20, x - 58 + sway, y - 48);
  ctx.stroke();
  // Her sitting body.
  ctx.fillStyle = PALETTE.catOrange;
  ctx.beginPath();
  ctx.ellipse(x, y - 34, 30, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b06a';
  ctx.beginPath();
  ctx.ellipse(x + 8, y - 30, 16, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  // Stripes on her back.
  ctx.strokeStyle = PALETTE.catDark;
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x - 22 + i * 4, y - 58 + i * 10);
    ctx.quadraticCurveTo(x - 8, y - 52 + i * 10, x - 2, y - 60 + i * 10);
    ctx.stroke();
  }
  // Her head, ears and whiskers.
  ctx.fillStyle = PALETTE.catOrange;
  ctx.beginPath();
  ctx.arc(x + 6, y - 74, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 88);
  ctx.lineTo(x - 2, y - 104);
  ctx.lineTo(x + 8, y - 90);
  ctx.closePath();
  ctx.moveTo(x + 14, y - 90);
  ctx.lineTo(x + 22, y - 104);
  ctx.lineTo(x + 28, y - 86);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 88);
  ctx.lineTo(x - 1, y - 97);
  ctx.lineTo(x + 5, y - 89);
  ctx.closePath();
  ctx.fill();
  // Eyes: green, half-lidded when she is pleased.
  const lid = state.flags.fedCat ? 0.45 : 1;
  ctx.fillStyle = '#7fae4c';
  ctx.beginPath();
  ctx.ellipse(x - 2, y - 76, 3.4, 3.4 * lid, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 14, y - 76, 3.4, 3.4 * lid, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60, 40, 20, 0.7)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 66);
  ctx.lineTo(x - 30, y - 68);
  ctx.moveTo(x - 14, y - 62);
  ctx.lineTo(x - 30, y - 58);
  ctx.moveTo(x + 26, y - 66);
  ctx.lineTo(x + 42, y - 68);
  ctx.stroke();
}

/** Wren, the letter-carrier: red cloak, satchel, and walking legs. */
export function drawWren(ctx, state, t) {
  const wren = state.wren;
  const x = wren.x;
  const y = wren.y;
  const walkPhase = wren.walking ? t * 11 : 0;
  const bob = wren.walking ? Math.abs(Math.sin(walkPhase)) * 3 : Math.sin(t * 1.8) * 1.2;
  // Her shadow on the sand.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(wren.facing, 1);
  // Her legs, stepping when she walks.
  ctx.strokeStyle = '#3a2c22';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const legSwing = wren.walking ? Math.sin(walkPhase) * 10 : 0;
  ctx.beginPath();
  ctx.moveTo(-3, -26);
  ctx.lineTo(-3 + legSwing, 0);
  ctx.moveTo(5, -26);
  ctx.lineTo(5 - legSwing, 0);
  ctx.stroke();
  // Her red cloak.
  ctx.fillStyle = PALETTE.cloakRed;
  ctx.beginPath();
  ctx.moveTo(0, -78);
  ctx.quadraticCurveTo(16, -74, 18, -52);
  ctx.lineTo(22, -24);
  ctx.quadraticCurveTo(0, -16, -22, -24);
  ctx.lineTo(-18, -52);
  ctx.quadraticCurveTo(-16, -74, 0, -78);
  ctx.fill();
  ctx.fillStyle = PALETTE.cloakDark;
  ctx.beginPath();
  ctx.moveTo(-18, -52);
  ctx.lineTo(18, -52);
  ctx.lineTo(20, -44);
  ctx.lineTo(-20, -44);
  ctx.closePath();
  ctx.fill();
  // Her hood and face.
  ctx.fillStyle = PALETTE.cloakRed;
  ctx.beginPath();
  ctx.arc(0, -66, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(2, -64, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c2018';
  ctx.beginPath();
  ctx.arc(5, -66, 1.8, 0, Math.PI * 2);
  ctx.arc(10, -66, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // Her satchel, slung over one shoulder.
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(-24, -44, 12, 14);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(-21, -40, 6, 4);
  ctx.restore();
}

// ------------------------------------------------------------------ overlays

/** The label chips and sparkle marks that say "click me". */
export function drawHotspotMarkers(ctx, state, t) {
  for (const spot of HOTSPOTS) {
    const hovered = state.hovered === spot.id;
    const centreX = spot.x + spot.width / 2;
    const labelY = spot.y - 26;
    // A pulsing sparkle above each hotspot.
    const pulse = 0.7 + 0.3 * Math.sin(t * 2 + spot.x);
    ctx.globalAlpha = hovered ? 1 : 0.75 * pulse;
    drawSparkleStar(ctx, centreX, spot.y - 8, hovered ? 9 : 7, '#ffd98a');
    ctx.globalAlpha = 1;
    // Its name chip.
    ctx.font = 'bold 13px Georgia, serif';
    const labelWidth = ctx.measureText(spot.label).width + 18;
    ctx.fillStyle = hovered ? 'rgba(217, 164, 65, 0.95)' : 'rgba(16, 14, 26, 0.78)';
    roundRectPath(ctx, centreX - labelWidth / 2, labelY, labelWidth, 22, 11);
    ctx.fill();
    ctx.strokeStyle = hovered ? '#fff2c0' : 'rgba(217, 164, 65, 0.6)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = hovered ? '#241a10' : '#f6ead2';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(spot.label, centreX, labelY + 11.5);
    // A glowing outline while the mouse rests on it.
    if (hovered) {
      ctx.strokeStyle = 'rgba(255, 217, 138, 0.9)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([10, 6]);
      ctx.lineDashOffset = -t * 24;
      roundRectPath(ctx, spot.x - 6, spot.y - 6, spot.width + 12, spot.height + 12, 14);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
}

/** The dialogue box: speaker, typed line, and the keys that play the game. */
export function drawDialogueBox(ctx, state) {
  ctx.fillStyle = PALETTE.panelDark;
  roundRectPath(ctx, 24, DIALOGUE_Y, VIEW_WIDTH - 48, DIALOGUE_HEIGHT, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  const dialogue = state.dialogue;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  if (dialogue.speaker !== '') {
    ctx.fillStyle = dialogue.speaker === 'Moss' ? '#e8b06a' : '#ffd98a';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(dialogue.speaker, 44, DIALOGUE_Y + 26);
  }
  ctx.fillStyle = PALETTE.textCream;
  ctx.font = '17px Georgia, serif';
  const shownText = dialogue.text.slice(0, Math.floor(dialogue.shown));
  const lines = wrapText(ctx, shownText, VIEW_WIDTH - 120);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, 44, DIALOGUE_Y + 54 + i * 24);
  });
  if (dialogue.shown >= dialogue.text.length && dialogue.text !== '') {
    ctx.fillStyle = PALETTE.textMuted;
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('▼', VIEW_WIDTH - 48, DIALOGUE_Y + DIALOGUE_HEIGHT - 12);
  }
  ctx.fillStyle = PALETTE.textMuted;
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('Tab: choose   Enter: use   1–4: pack   M: sound', VIEW_WIDTH - 44, DIALOGUE_Y + 22);
}

/** One pack item's little picture, drawn in code. */
export function drawItemIcon(ctx, itemId, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 48;
  ctx.scale(s, s);
  if (itemId === 'letter') {
    ctx.fillStyle = '#f6ead2';
    ctx.fillRect(-16, -11, 32, 22);
    ctx.strokeStyle = '#b8a888';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-16, -11, 32, 22);
    ctx.beginPath();
    ctx.moveTo(-16, -11);
    ctx.lineTo(0, 4);
    ctx.lineTo(16, -11);
    ctx.stroke();
    ctx.fillStyle = '#a33327';
    ctx.beginPath();
    ctx.arc(0, 3, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'rod') {
    ctx.strokeStyle = '#8a6238';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-16, 16);
    ctx.lineTo(14, -16);
    ctx.stroke();
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(14, -16);
    ctx.quadraticCurveTo(20, 2, 12, 16);
    ctx.stroke();
    ctx.fillStyle = '#5d5d6e';
    ctx.beginPath();
    ctx.arc(-6, 6, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9d9d9';
    ctx.beginPath();
    ctx.arc(12, 16, 4, 0.6, Math.PI * 1.4);
    ctx.stroke();
  } else if (itemId === 'fish') {
    ctx.fillStyle = '#dfe9e4';
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(-22, -7);
    ctx.lineTo(-22, 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2c2018';
    ctx.beginPath();
    ctx.arc(10, -2, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#9fb8ae';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-2, -6);
    ctx.lineTo(-2, 6);
    ctx.moveTo(4, -6);
    ctx.lineTo(4, 6);
    ctx.stroke();
  } else if (itemId === 'key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-10, 0, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-2, 0);
    ctx.lineTo(16, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(10, 8);
    ctx.moveTo(16, 0);
    ctx.lineTo(16, 8);
    ctx.stroke();
  }
  ctx.restore();
}

/** The pack strip along the bottom: slots, items, and their names. */
export function drawInventoryStrip(ctx, state) {
  ctx.fillStyle = 'rgba(24, 18, 30, 0.92)';
  ctx.fillRect(0, INVENTORY_Y, VIEW_WIDTH, INVENTORY_HEIGHT);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, INVENTORY_Y, VIEW_WIDTH, 2);
  ctx.fillStyle = PALETTE.textMuted;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('WREN’S PACK', 28, INVENTORY_Y + 24);
  const slotSize = 64;
  const gap = 12;
  state.inventory.forEach((itemId, index) => {
    const x = 150 + index * (slotSize + gap);
    const y = INVENTORY_Y + 14;
    const selected = state.selected === itemId;
    ctx.fillStyle = selected ? 'rgba(217, 164, 65, 0.28)' : 'rgba(246, 234, 210, 0.08)';
    roundRectPath(ctx, x, y, slotSize, slotSize, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd98a' : 'rgba(217, 164, 65, 0.45)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.stroke();
    drawItemIcon(ctx, itemId, x + slotSize / 2, y + slotSize / 2 - 6, 44);
    ctx.fillStyle = selected ? '#ffd98a' : PALETTE.textCream;
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[itemId].name, x + slotSize / 2, y + slotSize - 2);
  });
  // Empty slots, so the strip reads as a pack even before it fills.
  for (let i = state.inventory.length; i < 4; i += 1) {
    const x = 150 + i * (slotSize + gap);
    const y = INVENTORY_Y + 14;
    ctx.strokeStyle = 'rgba(246, 234, 210, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    roundRectPath(ctx, x, y, slotSize, slotSize, 10);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.fillStyle = PALETTE.textMuted;
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('Click an item to hold it — click again to put it down.', VIEW_WIDTH - 28, INVENTORY_Y + 24);
}

/** The objective pill and the game's title, top of the screen. */
export function drawTopBar(ctx, state) {
  const objective = currentObjective(state);
  ctx.font = '14px Georgia, serif';
  const textWidth = ctx.measureText(objective).width + 28;
  ctx.fillStyle = 'rgba(16, 14, 26, 0.72)';
  roundRectPath(ctx, 20, 16, textWidth, 30, 15);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`✦ ${objective}`, 34, 32);
  ctx.fillStyle = 'rgba(246, 234, 210, 0.9)';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('T H E   L I G H T H O U S E   L E T T E R', VIEW_WIDTH / 2, 32);
}

/** The ending banner once the letter is delivered. */
export function drawEndingOverlay(ctx, state) {
  if (!state.flags.won) return;
  const wash = ctx.createLinearGradient(0, 0, 0, 300);
  wash.addColorStop(0, 'rgba(255, 214, 140, 0.16)');
  wash.addColorStop(1, 'rgba(255, 214, 140, 0)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, VIEW_WIDTH, 300);
  ctx.fillStyle = 'rgba(16, 14, 26, 0.82)';
  roundRectPath(ctx, VIEW_WIDTH / 2 - 330, 96, 660, 92, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('THE END', VIEW_WIDTH / 2, 128);
  ctx.fillStyle = PALETTE.textCream;
  ctx.font = '17px Georgia, serif';
  ctx.fillText('The Grey Gull light is lit again — letter delivered.', VIEW_WIDTH / 2, 164);
}

/** Paint one frame of the game. */
export function renderGame(ctx, state) {
  const t = state.frozenTime ?? state.time;
  drawSky(ctx, t);
  drawSea(ctx, t);
  drawShore(ctx);
  drawRowboat(ctx);
  drawTidePool(ctx, t, state);
  drawLighthouse(ctx, t, state);
  drawCat(ctx, t, state);
  drawWren(ctx, state, t);
  drawHotspotMarkers(ctx, state, t);
  drawTopBar(ctx, state);
  drawDialogueBox(ctx, state);
  drawInventoryStrip(ctx, state);
  drawEndingOverlay(ctx, state);
}
