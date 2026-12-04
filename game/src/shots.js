// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh world, steered by a simple autopilot (always play
// a legal next word, preferring one with a rare letter), so the frame is what
// a short game really looks like, and the same seed always gives the same frame.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, freshWorld, neighbours, startRound, stepWorld, submitGuess } from './world.js';

/** Pick the autopilot's next word: a rare-letter word when one is open, else the first open word. */
function autopilotWord(world) {
  const open = neighbours(world.target);
  if (open.length === 0) return null;
  const rare = open.filter((w) => /[JQXZ]/.test(w));
  return rare.length > 0 ? rare[0] : open[0];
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
  // End: play until the clock runs out (sped up), so the frame is the real end.
  let guard = 0;
  while (world.screen === SCREEN_PLAY && guard < 20000) {
    const word = autopilotWord(world);
    if (word !== null) {
      world.guess = word;
      submitGuess(world);
    }
    stepWorld(world, 1 / 10);
    guard += 1;
  }
  return { screen: SCREEN_OVER };
}
