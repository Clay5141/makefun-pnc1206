// A tiny seeded random source (mulberry32) so the sky's stars, the sea's
// waves and the pool's sparkles land in the same places every run, and the
// screenshots are the same frame every time they are taken.
export function mulberry32(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A fixed scatter of points inside a rectangle, made once from a seed:
// [x, y, size, phase] so stars twinkle and sparkles shimmer on a schedule.
export function scatterPoints(seed, count, x, y, width, height) {
  const rand = mulberry32(seed);
  const points = [];
  for (let i = 0; i < count; i += 1) {
    points.push({
      x: x + rand() * width,
      y: y + rand() * height,
      size: 0.6 + rand() * 1.8,
      phase: rand() * Math.PI * 2,
    });
  }
  return points;
}
