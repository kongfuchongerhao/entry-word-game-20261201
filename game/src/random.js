// A tiny seeded random generator, so a screenshot scene (or a replay) with the
// same seed always deals the same words. Mulberry32, public-domain style, written
// here from the algorithm's definition.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A random generator from a seed taken from the page's ?seed=, or from the clock. */
export function randomFromQuery(query) {
  const seed = Number.parseInt(query.get('seed') ?? '', 10);
  return mulberry32(Number.isFinite(seed) ? seed : (Date.now() % 2147483647));
}
