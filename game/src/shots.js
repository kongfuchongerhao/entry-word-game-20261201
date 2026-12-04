// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh world, steered by a simple autopilot (always play
// a legal next word, preferring one with a rare letter), so the frame is what
// a short game really looks like, and the same seed always gives the same frame.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, freshWorld, neighbours, startRound, stepWorld, submitGuess } from './world.js';

/** Pick the autopilot's next word: a rare-letter word when one is open, else the first open word. Prefer words not already in the chain, so the staged rounds read like a person playing, not an oscillator. */
function autopilotWord(world) {
  const open = neighbours(world.target);
  if (open.length === 0) return null;
  const fresh = open.filter((w) => !world.chain.includes(w));
  const pool = fresh.length > 0 ? fresh : open;
  const rare = pool.filter((w) => /[JQXZ]/.test(w));
  return rare.length > 0 ? rare[0] : pool[0];
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start)
 * and return the screen to draw over it.
 */
export function stageShot(name, world) {
  const fresh = freshWorld(world.random);
  Object.assign(world, fresh);
  if (name !== 'play' && name !== 'end') {
    world.screen = SCREEN_TITLE;
    world.best = 0;
    return { screen: SCREEN_TITLE };
  }
  startRound(world);
  if (name === 'play') {
    // Play five real words, then leave the round mid-flow with a guess typed.
    for (let i = 0; i < 5; i += 1) {
      const word = autopilotWord(world);
      if (word === null) break;
      world.guess = word;
      submitGuess(world);
    }
    const next = autopilotWord(world);
    if (next !== null) world.guess = next.slice(0, 3);
    world.timeLeft = 63;
    return { screen: SCREEN_PLAY };
  }
  // End: play a short, human-plausible round (about a dozen words), then
  // let the clock run out with no more moves, so the frame is the real end
  // screen of a round a person could actually have played — not an
  // autopilot blur of hundreds of words.
  let played = 0;
  let guard = 0;
  while (world.screen === SCREEN_PLAY && played < 14 && guard < 20000) {
    const word = autopilotWord(world);
    if (word !== null) {
      world.guess = word;
      submitGuess(world);
      played += 1;
    }
    stepWorld(world, 1 / 10);
    guard += 1;
  }
  while (world.screen === SCREEN_PLAY && guard < 20000) {
    stepWorld(world, 1 / 10);
    guard += 1;
  }
  return { screen: SCREEN_OVER };
}
