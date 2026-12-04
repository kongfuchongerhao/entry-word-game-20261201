// NEAR MISS, the browser entry: a canvas, a world, a loop. ?shot=start|play|end
// stages one screenshot scene instead of the title screen; ?seed= picks the
// words. Otherwise the player starts on the title screen and plays.
import { FIELD } from './config.js';
import { attachKeyboard, clickAt } from './input.js';
import { draw } from './render.js';
import { stageShot } from './shots.js';
import { freshWorld, stepWorld } from './world.js';
import { randomFromQuery } from './random.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const query = new URLSearchParams(window.location.search);
const random = randomFromQuery(query);
const world = freshWorld(random);
const shot = query.get('shot');
if (shot !== null) stageShot(shot, world);

let boxes = [];
let lastStatus = '';

function resize() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
}

function announce() {
  const line = world.screen === 'play'
    ? `Target ${world.target}. Score ${world.score}. ${Math.ceil(world.timeLeft)} seconds left. ${world.message}`
    : world.screen === 'over'
      ? `Time. Score ${world.score} in ${world.plays} words.`
      : 'Near Miss. Press Enter to start.';
  if (line !== lastStatus) {
    status.textContent = line;
    lastStatus = line;
  }
}

attachKeyboard(world, () => announce());
canvas.addEventListener('click', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * FIELD.width;
  const y = ((event.clientY - rect.top) / rect.height) * FIELD.height;
  clickAt(world, x, y, boxes, () => announce());
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  stepWorld(world, dt);
  boxes = draw(ctx, world);
  announce();
  requestAnimationFrame(frame);
}

resize();
window.addEventListener('resize', resize);
requestAnimationFrame(frame);
