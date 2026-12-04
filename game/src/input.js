// Input, both ways a person plays: the physical keyboard, and the mouse on the
// on-screen letter tiles and buttons. One job: turn presses and clicks into
// changes to the world's guess, and tell the caller what the player asked for.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, startRound, submitGuess, toTitle } from './world.js';
import { WORD_LEN } from './config.js';

/** The keys the game listens to while a round runs. */
export function attachKeyboard(world, onAction) {
  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (world.screen === SCREEN_TITLE) {
      if (key === 'Enter' || key === ' ') {
        event.preventDefault();
        startRound(world);
        onAction('start');
      }
      return;
    }
    if (world.screen === SCREEN_OVER) {
      if (key === 'Enter' || key === ' ') {
        event.preventDefault();
        toTitle(world);
        onAction('title');
      }
      return;
    }
    if (/^[a-zA-Z]$/.test(key) && world.guess.length < WORD_LEN) {
      world.guess += key.toUpperCase();
      onAction('type');
    } else if (key === 'Backspace') {
      world.guess = world.guess.slice(0, -1);
      onAction('erase');
    } else if (key === 'Enter') {
      submitGuess(world);
      onAction('submit');
    } else if (key === 'Escape') {
      world.guess = '';
      onAction('clear');
    }
  });
}

/**
 * A click at canvas coordinates (x, y): the render module hands back the hit
 * boxes it drew (buttons and tiles), and this resolves the click against them.
 * Returns the action taken, or null.
 */
export function clickAt(world, x, y, boxes, onAction) {
  for (const box of boxes) {
    if (x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h) {
      return doButton(world, box.id, onAction);
    }
  }
  return null;
}

function doButton(world, id, onAction) {
  if (id === 'start') {
    startRound(world);
    onAction('start');
    return 'start';
  }
  if (id === 'again') {
    toTitle(world);
    onAction('title');
    return 'title';
  }
  if (id === 'submit') {
    submitGuess(world);
    onAction('submit');
    return 'submit';
  }
  if (id === 'erase') {
    world.guess = world.guess.slice(0, -1);
    onAction('erase');
    return 'erase';
  }
  if (id === 'hint') {
    onAction('hint');
    return 'hint';
  }
  if (id.startsWith('tile:')) {
    const letter = id.slice(5);
    if (world.screen === SCREEN_PLAY && world.guess.length < WORD_LEN) {
      world.guess += letter;
      onAction('type');
      return 'type';
    }
  }
  return null;
}
