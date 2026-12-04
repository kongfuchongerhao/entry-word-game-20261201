// NEAR MISS, the rules as state: a target word, a guess, a chain, a clock.
// One job: given a guess, say what happened and move the state. Nothing here
// draws anything and nothing here touches the DOM, so the rules can be stepped
// by the screenshots' autopilot exactly as a player steps them.
import { POINTS_PER_WORD, RARE_BONUS, RARE_LETTERS, ROUND_SECONDS, WORD_LEN } from './config.js';
import { diffCount, isWord, neighbours, randomWord } from './words.js';

// Re-exported for shots.js (the ?shot= staging scenes), which stages rounds
// through the rules module. Without this the browser module graph fails to
// load and the game never renders (found by headless screenshot check).
export { neighbours };

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export const EVENT_NONE = 0;
export const EVENT_SCORE = 1;
export const EVENT_OVER = 2;

export const STEP = 1 / 60;

/** A fresh game, waiting on the title screen. */
export function freshWorld(random) {
  return {
    random,
    screen: SCREEN_TITLE,
    target: randomWord(random),
    guess: '',
    chain: [],
    score: 0,
    best: 0,
    timeLeft: ROUND_SECONDS,
    message: '',
    messageGood: true,
    lastGain: 0,
    plays: 0,
    rarePlays: 0,
  };
}

/** A target worth playing from: a word with at least two legal next words. */
function dealTarget(world) {
  let word = randomWord(world.random);
  for (let tries = 0; tries < 50 && neighbours(word).length < 2; tries += 1) {
    word = randomWord(world.random);
  }
  return word;
}

/** Start a round: new target, empty chain, full clock. */
export function startRound(world) {
  world.screen = SCREEN_PLAY;
  world.target = dealTarget(world);
  world.guess = '';
  world.chain = [];
  world.score = 0;
  world.timeLeft = ROUND_SECONDS;
  world.message = `Spell a word one letter away from ${world.target}.`;
  world.messageGood = true;
  world.lastGain = 0;
  world.plays = 0;
  world.rarePlays = 0;
}

/** Back to the title screen, keeping the best score. */
export function toTitle(world) {
  world.screen = SCREEN_TITLE;
  world.best = Math.max(world.best, world.score);
  world.message = '';
  world.guess = '';
}

function hasRare(word) {
  for (const ch of word) if (RARE_LETTERS.has(ch)) return true;
  return false;
}

/**
 * Judge one submitted guess. Returns an event flag and sets the message the
 * player reads. A legal play (a known word, exactly one letter from the target)
 * becomes the new target, extends the chain and scores; anything else only
 * talks back — no life is lost, the clock is the only pressure.
 */
export function submitGuess(world) {
  const guess = world.guess.toUpperCase();
  if (guess.length !== WORD_LEN) {
    world.message = `A word has ${WORD_LEN} letters — ${guess.length} typed.`;
    world.messageGood = false;
    return EVENT_NONE;
  }
  if (guess === world.target) {
    world.message = 'That is the target itself — change one letter.';
    world.messageGood = false;
    return EVENT_NONE;
  }
  if (!isWord(guess)) {
    world.message = `${guess} is not a word I know.`;
    world.messageGood = false;
    return EVENT_NONE;
  }
  const diff = diffCount(guess, world.target);
  if (diff !== 1) {
    world.message = `${guess} is ${diff} letters away — it must be exactly one.`;
    world.messageGood = false;
    return EVENT_NONE;
  }
  const rare = hasRare(guess);
  const gain = POINTS_PER_WORD + (rare ? RARE_BONUS : 0);
  world.chain.push(world.target);
  world.target = guess;
  world.score += gain;
  world.lastGain = gain;
  world.plays += 1;
  if (rare) world.rarePlays += 1;
  world.guess = '';
  // A target with no legal next word would strand the player, so the game
  // deals a fresh one at once and says so — the chain never hits a dead end.
  if (neighbours(world.target).length === 0) {
    const fresh = dealTarget(world);
    world.chain.push(world.target);
    world.target = fresh;
    world.message = `+${gain} — ${guess} is one letter away. Dead end — fresh target ${fresh} dealt!`;
    world.messageGood = true;
    return EVENT_SCORE;
  }
  world.message = rare
    ? `+${gain} — ${guess} is one letter away, and it holds a rare letter!`
    : `+${gain} — ${guess} is one letter away.`;
  world.messageGood = true;
  return EVENT_SCORE;
}

/** One tick of the clock. Returns EVENT_OVER when time runs out. */
export function stepWorld(world, dt) {
  if (world.screen !== SCREEN_PLAY) return EVENT_NONE;
  world.timeLeft -= dt;
  if (world.timeLeft <= 0) {
    world.timeLeft = 0;
    world.screen = SCREEN_OVER;
    world.best = Math.max(world.best, world.score);
    return EVENT_OVER;
  }
  return EVENT_NONE;
}

/** A hint for a stuck player: one legal next word, or null when the target is a dead end. */
export function hint(world) {
  const next = neighbours(world.target).filter((w) => !world.chain.includes(w));
  if (next.length === 0) return null;
  return next[Math.floor(world.random() * next.length)];
}

/** How many legal next words the target has — the number the play screen shows. */
export function openCount(world) {
  return neighbours(world.target).length;
}
