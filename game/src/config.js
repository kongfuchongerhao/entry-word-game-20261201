// NEAR MISS: one small word-chain game. Every constant the game runs on lives here,
// so tuning the feel never means hunting through the logic.
export const FIELD = { width: 1280, height: 800 };
export const ROUND_SECONDS = 90;
export const WORD_LEN = 4;
export const POINTS_PER_WORD = 10;
export const RARE_BONUS = 10;
export const RARE_LETTERS = new Set(['J', 'Q', 'X', 'Z']);
export const START_WORDS = ['GAME', 'WORD', 'PLAY', 'NEAR', 'MISS', 'TIME', 'FIRE', 'STAR'];
export const COLORS = {
  bg: '#14161f',
  panel: '#1e2230',
  line: '#2e3448',
  ink: '#f2f0e8',
  dim: '#9aa3b8',
  gold: '#f5c542',
  green: '#58d68d',
  red: '#ef6a6a',
  blue: '#6ab8ef',
  tile: '#2a3042',
  tileHot: '#3a4a6a',
};
