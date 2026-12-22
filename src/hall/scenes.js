// The hall, in metres. z runs away from you. Wrong mirrors on the left, projects on the right.
const norm = v => {
  const l = Math.hypot(...v) || 1;
  return v.map(x => x / l);
};
const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);

export const WALL = 4 - 0.18;
export const HALL_END = 88;
/** Once it is light, the hall ends in a round opening you can walk up to. */
export const DAY_END = 34;
const LEFT = [1, 0, 0];
const RIGHT = [-1, 0, 0];

/** Order fixes the shader's id for each reflection (10 + index). */
export const REFLECTIONS = [
  'slm', 'course', 'res', 'voice', 'altium', 'quant', 'scholar',
  'cairn', 'voiceops', 'invoice', 'truck', 'forensics', 'island',
];
export const kindOf = key => 10 + REFLECTIONS.indexOf(key);

export const MIRRORS = {
  lag: { c: [-WALL, 1.95, 8], n: LEFT, r: 1.35, k: 1 },
  lagB: { c: [WALL, 2.2, 10.6], n: RIGHT, r: 0.95, k: 0 },
  slm: { c: [WALL, 1.95, 15], n: RIGHT, r: 1.35, k: kindOf('slm') },
  deep: { c: [-WALL, 1.95, 22], n: norm([1, 0.010, 0.013]), r: 1.45, k: 2 },
  deepB: { c: [WALL, 1.95, 22], n: norm([-1, 0.010, 0.013]), r: 1.45, k: 2 },
  course: { c: [WALL, 1.95, 29], n: RIGHT, r: 1.35, k: kindOf('course') },
  lit: { c: [-WALL + 0.45, 1.95, 36], n: norm([1, 0, 0.42]), r: 1.4, k: 3 },
  res: { c: [WALL, 1.95, 43], n: RIGHT, r: 1.35, k: kindOf('res') },
  behind: { c: [1.35, 1.95, 55], n: [0, 0, -1], r: 1.5, k: 4 },
  voice: { c: [WALL, 1.95, 63], n: RIGHT, r: 1.35, k: kindOf('voice') },
  // turned to look down the hall, where its light has already gone
  ahead: { c: [-WALL + 0.6, 1.95, 70], n: norm([1, 0, 0.6]), r: 1.45, k: 5 },
  aheadB: { c: [WALL, 1.7, 73.4], n: RIGHT, r: 0.95, k: 0 },
  last: { c: [0, 3.15, HALL_END - 0.17], n: [0, 0, -1], r: 2.95, k: 6 },
};

/** The same hall once every mirror tells the truth. */
export const AGREEING = Object.entries(MIRRORS)
  .filter(([, m]) => m.c[2] < DAY_END - 3)
  .map(([, m]) => ({ ...m, k: 0 }));

const face = (key, side, o = {}) => {
  const m = MIRRORS[key];
  return {
    pos: add(add(m.c, m.n, o.d || 4.5), [0, -0.12, 0]),
    at: add(m.c, [0, -0.12, 0]),
    m: key,
    side, // where the words go: -1 left, 1 right, 0 middle
    size: 0.68,
    lamp: [side * -0.3, 0.52],
    li: 1,
    ...o,
  };
};

const doorway = { pos: [-0.5, 1.6, 1.6], at: [-0.3, 1.95, 30], side: -1, foc: 1.55, lamp: [0.36, 0.2], deep: 6.4 };

// Morning: every pause is a few steps nearer to the opening.
const morning = z => ({
  pos: [0, 1.65, z], at: [0, 2.05 + z * 0.018, DAY_END], side: -1, foc: 1.55, lamp: [0.14, 0.42], li: 0.3, lit: 1,
});

export const STOPS = [
  { id: 'intro', ...doorway, li: 2.6 },
  { id: 'lag', line: 'This one is half a second behind you.', ...face('lag', 1), lamp: [-0.1, 0.42] },
  { id: 'slm', project: true, ...face('slm', -1) },
  { id: 'deep', line: 'This one has no end.', ...face('deep', 1, { d: 3.9 }), size: 0.8, lamp: [-0.52, 0.22] },
  { id: 'course', project: true, ...face('course', -1) },
  { id: 'lit', line: 'This one is lit. The room is not.', ...face('lit', 1, { pos: [0.9, 1.83, 36.3] }), li: 0 },
  { id: 'res', project: true, ...face('res', -1) },
  {
    id: 'behind', line: 'There is something behind you. Only in here.',
    pos: [0.55, 1.75, 50.2], at: [0.85, 1.82, 55], m: 'behind', side: 1, size: 0.72, lamp: [-0.62, 0.52], li: 0.8,
  },
  { id: 'voice', project: true, ...face('voice', -1) },
  { id: 'ahead', line: 'This one has already left.', ...face('ahead', 1, { pos: [1.1, 1.83, 70.2] }), lamp: [-0.03, 0.62] },
  {
    id: 'void', line: 'This one shows nothing.',
    pos: [0, 2.35, 79], at: [0, 3.15, HALL_END], m: 'last', side: 0, size: 0.7, lamp: [-0.62, 0.62], li: 1.5, span: 1.25,
  },
  {
    id: 'eye', line: 'It was never a mirror.',
    pos: [0, 3.15, 82.5], at: [0, 3.15, HALL_END], m: 'last', side: 0, size: 1.15, lamp: [-0.55, 0.6], li: 0.9, span: 1.9,
  },
  { id: 'agree', line: 'Now they all agree.', ...morning(1.6), span: 1.7 },
  { id: 'me', ...morning(8.6) },
  { id: 'notes', ...morning(14.6) },
  { id: 'end', ...morning(23) },
];
export const stopIndex = id => STOPS.findIndex(s => s.id === id);

// Scroll is walked in units: travel, then a pause at every stop.
const PAUSE = 0.62;
const MARKS = [];
let end = 0;
STOPS.forEach((s, i) => {
  if (i) end += s.span || 1;
  const from = end;
  end += i ? PAUSE : 0.25;
  MARKS.push([from, end]);
});
export const JOURNEY_LENGTH = end;

/** Scroll fraction (0..1) to a stop value: whole numbers are pauses. */
export const stopAt = fraction => {
  const v = Math.min(1, Math.max(0, fraction)) * end;
  for (let i = 0; i < MARKS.length; i++) {
    const [from, to] = MARKS[i];
    if (v < from) return i - 1 + (v - MARKS[i - 1][1]) / (from - MARKS[i - 1][1]);
    if (v <= to) return i;
  }
  return MARKS.length - 1;
};
/** The inverse, for jumping to a stop or somewhere between two. */
export const fractionOf = value => {
  const i = Math.floor(value);
  const f = value - i;
  const [from, to] = MARKS[i];
  return (f ? to + (MARKS[i + 1][0] - to) * f : (from + to) / 2) / end;
};
