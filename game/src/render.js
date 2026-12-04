// Drawing, and nothing else: every screen of NEAR MISS on one canvas, in flat
// colours with big readable letters. draw() returns the hit boxes (buttons and
// letter tiles) the input module resolves clicks against, so what you see is
// exactly what you can press.
import { COLORS, FIELD, WORD_LEN } from './config.js';
import { openCount } from './world.js';

const ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
const TILE = 64;
const GAP = 10;

function box(ctx, x, y, w, h, r, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function text(ctx, str, x, y, size, color, weight = 'bold', align = 'center') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, -apple-system, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function letterTiles(ctx, cx, y, letters, size, filled, hot) {
  const boxes = [];
  const total = letters.length * size + (letters.length - 1) * GAP;
  let x = cx - total / 2;
  for (let i = 0; i < letters.length; i += 1) {
    const ch = letters[i];
    const isHot = hot && hot[i];
    box(ctx, x, y, size, size, 12, isHot ? COLORS.tileHot : COLORS.tile, isHot ? COLORS.gold : COLORS.line);
    if (filled && ch !== ' ') text(ctx, ch, x + size / 2, y + size / 2 + 2, size * 0.52, COLORS.ink);
    boxes.push({ x, y, w: size, h: size, id: `tile:${ch}` });
    x += size + GAP;
  }
  return boxes;
}

function button(ctx, cx, y, w, h, label, id, accent = false) {
  const x = cx - w / 2;
  box(ctx, x, y, w, h, 14, accent ? COLORS.gold : COLORS.tile, accent ? COLORS.gold : COLORS.line);
  text(ctx, label, cx, y + h / 2 + 1, 24, accent ? '#14161f' : COLORS.ink);
  return { x, y, w, h, id };
}

function header(ctx, world) {
  text(ctx, 'NEAR MISS', 90, 44, 30, COLORS.ink, 'bold', 'left');
  text(ctx, `SCORE  ${world.score}`, FIELD.width / 2, 44, 30, COLORS.gold);
  const secs = Math.ceil(world.timeLeft);
  const mm = String(Math.floor(secs / 60));
  const ss = String(secs % 60).padStart(2, '0');
  text(ctx, `${mm}:${ss}`, FIELD.width - 90, 44, 30, secs <= 15 ? COLORS.red : COLORS.ink, 'bold', 'right');
  ctx.strokeStyle = COLORS.line;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(40, 76);
  ctx.lineTo(FIELD.width - 40, 76);
  ctx.stroke();
}

function drawTitle(ctx, world) {
  const boxes = [];
  text(ctx, 'NEAR MISS', FIELD.width / 2, 120, 92, COLORS.gold);
  text(ctx, 'Every word must miss the target by exactly one letter.', FIELD.width / 2, 190, 26, COLORS.ink);
  box(ctx, 290, 230, 700, 260, 18, COLORS.panel, COLORS.line);
  text(ctx, 'HOW TO PLAY', FIELD.width / 2, 262, 24, COLORS.blue, 'bold', 'center');
  const rules = [
    '1.  The TARGET word is on the board. Spell a real word that differs',
    '      from it by exactly ONE letter — change one letter, nothing else.',
    '2.  Your word becomes the new target. Chain as many as you can.',
    '3.  90 seconds on the clock. 10 points a word — 20 if it holds',
    '      a rare letter: J, Q, X or Z. The chain is the score.',
  ];
  rules.forEach((line, i) => text(ctx, line, FIELD.width / 2, 300 + i * 34, 22, COLORS.ink, 'normal'));
  text(ctx, 'Type letters or click tiles · Enter plays · Backspace erases', FIELD.width / 2, 460, 22, COLORS.dim, 'normal');
  boxes.push(button(ctx, FIELD.width / 2, 540, 260, 72, '▶  START', 'start', true));
  if (world.best > 0) text(ctx, `Best score: ${world.best}`, FIELD.width / 2, 660, 24, COLORS.dim);
  text(ctx, 'A word-chain game — no two rounds deal the same chain.', FIELD.width / 2, 700, 20, COLORS.dim, 'normal');
  return boxes;
}

function drawPlay(ctx, world) {
  const boxes = [];
  header(ctx, world);
  // Target word.
  text(ctx, 'TARGET', FIELD.width / 2, 116, 22, COLORS.dim);
  const targetHot = world.target.split('').map(() => false);
  boxes.push(...letterTiles(ctx, FIELD.width / 2, 140, world.target.split(''), 84, true, targetHot));
  text(ctx, `${openCount(world)} words are one letter away — find one`, FIELD.width / 2, 258, 22, COLORS.dim, 'normal');
  // Guess.
  text(ctx, 'YOUR WORD', FIELD.width / 2, 306, 22, COLORS.dim);
  const guess = world.guess.padEnd(WORD_LEN, ' ').split('');
  const guessHot = guess.map((ch) => ch !== ' ');
  boxes.push(...letterTiles(ctx, FIELD.width / 2, 330, guess, 84, true, guessHot));
  text(ctx, world.message, FIELD.width / 2, 448, 24, world.messageGood ? COLORS.green : COLORS.red, 'bold');
  // Letter rack.
  let y = 490;
  for (const row of ROWS) {
    boxes.push(...letterTiles(ctx, FIELD.width / 2, y, row.split(''), TILE, true, row.split('').map(() => false)));
    y += TILE + GAP;
  }
  // Buttons.
  const by = 712;
  boxes.push(button(ctx, FIELD.width / 2 - 220, by, 190, 56, 'PLAY  ⏎', 'submit', true));
  boxes.push(button(ctx, FIELD.width / 2, by, 190, 56, 'ERASE  ⌫', 'erase'));
  boxes.push(button(ctx, FIELD.width / 2 + 220, by, 190, 56, 'HINT  ?', 'hint'));
  // Chain strip.
  const chain = world.chain.slice(-10);
  if (chain.length > 0) {
    text(ctx, `CHAIN  ${chain.join('  →  ')}`, FIELD.width / 2, 782, 20, COLORS.dim, 'normal');
  }
  return boxes;
}

function drawOver(ctx, world) {
  const boxes = [];
  text(ctx, 'TIME!', FIELD.width / 2, 110, 84, COLORS.gold);
  text(ctx, `Score  ${world.score}`, FIELD.width / 2, 210, 44, COLORS.ink);
  const stats = [
    `Words chained: ${world.plays}`,
    `Rare-letter words: ${world.rarePlays}`,
    `Best score: ${world.best}`,
  ];
  stats.forEach((line, i) => text(ctx, line, FIELD.width / 2, 280 + i * 40, 26, COLORS.dim, 'normal'));
  if (world.chain.length > 0) {
    text(ctx, 'YOUR CHAIN', FIELD.width / 2, 430, 22, COLORS.blue);
    const shown = world.chain.slice(-8); // keep the row inside the frame
    text(ctx, shown.join('  →  '), FIELD.width / 2, 470, 24, COLORS.ink, 'bold');
    text(ctx, `→ ${world.target}`, FIELD.width / 2, 510, 24, COLORS.green, 'bold');
  }
  boxes.push(button(ctx, FIELD.width / 2, 580, 280, 72, '↻  PLAY AGAIN', 'again', true));
  text(ctx, 'Enter also restarts.', FIELD.width / 2, 680, 20, COLORS.dim, 'normal');
  return boxes;
}

/** Draw the world's current screen. Returns this frame's hit boxes. */
export function draw(ctx, world) {
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  if (world.screen === 'title') return drawTitle(ctx, world);
  if (world.screen === 'over') return drawOver(ctx, world);
  return drawPlay(ctx, world);
}
