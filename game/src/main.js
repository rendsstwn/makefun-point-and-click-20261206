import { drawGame } from './art.js';
import {
  HEIGHT,
  HOTSPOTS,
  SCENE_BOTTOM,
  WIDTH,
  applyHotspot,
  createState,
  describeItem,
} from './story.js';

const canvas = document.querySelector('#game');
const status = document.querySelector('#status');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot') ?? '';
let state = createState(shot);
let pendingHotspot = null;
let audio = null;

function resize() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(window.innerWidth * ratio);
  canvas.height = Math.round(window.innerHeight * ratio);
}

function playTone(kind) {
  try {
    audio ??= new AudioContext();
    const notes = {
      pickup: [660, 880],
      bloom: [523, 659, 784, 1046],
      unlock: [392, 587, 784],
      ending: [523, 659, 784, 1046, 1318],
      locked: [220, 196],
      look: [440],
    }[kind] ?? [440];
    notes.forEach((frequency, index) => {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, audio.currentTime + index * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.08, audio.currentTime + index * 0.09 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + index * 0.09 + 0.22);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(audio.currentTime + index * 0.09);
      oscillator.stop(audio.currentTime + index * 0.09 + 0.24);
    });
  } catch {
    // Sound is decorative; the game remains fully playable without it.
  }
}

function announce() {
  status.textContent = `${state.objective}. ${state.dialogue}`;
}

function toGameCoordinates(event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / WIDTH, rect.height / HEIGHT);
  const offsetX = (rect.width - WIDTH * scale) / 2;
  const offsetY = (rect.height - HEIGHT * scale) / 2;
  return {
    x: (event.clientX - rect.left - offsetX) / scale,
    y: (event.clientY - rect.top - offsetY) / scale,
  };
}

function inventoryAt(x, y) {
  if (y < 428 || y > 470) return null;
  for (let i = 0; i < state.inventory.length; i++) {
    const left = 692 + i * 94;
    if (x >= left && x <= left + 82) return state.inventory[i];
  }
  return null;
}

function hotspotAt(x, y) {
  return HOTSPOTS.find((spot) => Math.hypot(x - spot.x, y - spot.y) <= spot.radius) ?? null;
}

canvas.addEventListener('pointerdown', (event) => {
  const point = toGameCoordinates(event);
  const item = inventoryAt(point.x, point.y);
  if (item) {
    state.selected = state.selected === item ? null : item;
    describeItem(state, item);
    announce();
    playTone('look');
    return;
  }

  const spot = hotspotAt(point.x, point.y);
  if (spot) {
    pendingHotspot = spot.id;
    state.targetX = spot.walkX;
    state.facing = spot.walkX >= state.miraX ? 1 : -1;
    state.walking = Math.abs(state.targetX - state.miraX) > 4;
    if (!state.walking) {
      playTone(applyHotspot(state, pendingHotspot));
      pendingHotspot = null;
      announce();
    }
    return;
  }

  if (point.y < SCENE_BOTTOM) {
    pendingHotspot = null;
    state.targetX = Math.max(70, Math.min(1210, point.x));
    state.facing = state.targetX >= state.miraX ? 1 : -1;
    state.walking = true;
  }
});

window.addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() === 'h') {
    state.hintUntil = performance.now() + 1800;
    state.dialogue = 'Rain, seed, orchid, cabinet, orrery. Everything here wants a turn.';
    announce();
  }
  if (event.key.toLowerCase() === 'r') {
    state = createState('');
    pendingHotspot = null;
    announce();
  }
});

window.addEventListener('resize', resize);
resize();
announce();

let previous = performance.now();
function frame(now) {
  const elapsed = Math.min(40, now - previous);
  previous = now;
  if (state.walking) {
    const distance = state.targetX - state.miraX;
    const step = Math.sign(distance) * Math.min(Math.abs(distance), elapsed * 0.34);
    state.miraX += step;
    if (Math.abs(state.targetX - state.miraX) <= 2) {
      state.miraX = state.targetX;
      state.walking = false;
      if (pendingHotspot) {
        playTone(applyHotspot(state, pendingHotspot));
        pendingHotspot = null;
        announce();
      }
    }
  }

  const ratio = window.devicePixelRatio || 1;
  const scale = Math.min(canvas.width / WIDTH, canvas.height / HEIGHT);
  const offsetX = (canvas.width - WIDTH * scale) / 2;
  const offsetY = (canvas.height - HEIGHT * scale) / 2;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#071018';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  drawGame(ctx, state, shot ? 4200 : now);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
