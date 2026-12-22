/** When each set of words is on screen, along the landing journey. */
export const WORDS = {
  eye: [-1, 0.55], moon: [2.5, 3.35], p0: [5.0, 5.75], p1: [6.45, 7.2], p2: [7.9, 8.65], p3: [9.35, 10.1],
  wrong: [11.35, 12.1], sure: [12.6, 13.5], check: [14.75, 15.4], me: [15.65, 16.5], notes: [16.7, 17.1], end: [18.9, 99],
};
export const END = 19.4;
export const STOPS = Object.fromEntries(Object.entries(WORDS).map(([k, [a, b]]) => [k, a < 0 ? 0 : b > 50 ? END : (a + b) / 2]));
