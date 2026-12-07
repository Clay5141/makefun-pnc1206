// The Lighthouse Letter: every sound is synthesized with WebAudio —
// soft plucks, chimes, a splash and a purr — so the game ships no audio
// files and plays the same offline. Nothing here runs before the player
// first clicks, and M silences it all.
let audioContext = null;
let muted = false;

/** Toggle the sound on or off; returns the new state. */
export function toggleMuted() {
  muted = !muted;
  return muted;
}

/** Is the sound on? */
export function isMuted() {
  return muted;
}

/** The shared context, made on the first gesture that asks for sound. */
function ensureAudio() {
  if (audioContext === null) {
    const AudioCtor = window.AudioContext ?? window.webkitAudioContext;
    if (AudioCtor === undefined) return null;
    audioContext = new AudioCtor();
  }
  if (audioContext.state === 'suspended') void audioContext.resume();
  return audioContext;
}

/** One short tone: a sine or triangle note with a quick fade. */
function playTone(frequency, duration, type, volume, delay = 0) {
  if (muted) return;
  const ctx = ensureAudio();
  if (ctx === null) return;
  const start = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.05);
}

/** A splash of noise, for the tide pool. */
function playNoise(duration, volume, lowFrequency) {
  if (muted) return;
  const ctx = ensureAudio();
  if (ctx === null) return;
  const length = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowFrequency;
  const gain = ctx.createGain();
  gain.gain.value = volume;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start();
}

/** Play the named cue: click, pickup, paper, splash, purr or unlock. */
export function playSound(name) {
  if (name === 'click') {
    playTone(660, 0.07, 'triangle', 0.12);
  } else if (name === 'pickup') {
    playTone(523, 0.12, 'sine', 0.16);
    playTone(784, 0.18, 'sine', 0.16, 0.09);
  } else if (name === 'paper') {
    playNoise(0.12, 0.08, 2400);
  } else if (name === 'splash') {
    playNoise(0.35, 0.22, 900);
    playTone(392, 0.2, 'sine', 0.1, 0.05);
  } else if (name === 'purr') {
    for (let i = 0; i < 6; i += 1) {
      playTone(98, 0.16, 'sine', 0.14, i * 0.16);
      playTone(147, 0.16, 'triangle', 0.07, i * 0.16);
    }
    playTone(523, 0.3, 'sine', 0.12, 1.0);
    playTone(659, 0.3, 'sine', 0.12, 1.12);
  } else if (name === 'unlock') {
    playTone(220, 0.12, 'triangle', 0.14);
    playTone(330, 0.12, 'triangle', 0.14, 0.1);
    playTone(440, 0.3, 'sine', 0.16, 0.2);
    playTone(660, 0.4, 'sine', 0.14, 0.32);
  }
}
