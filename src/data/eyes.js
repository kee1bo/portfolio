/** Every project has its own eye (pat) and its own power around it (eff). Both are drawn in src/gen/shader.js. */
export const PAT = { hooks: 0, pinwheel: 1, star: 2, rings: 3, scythes: 4, shuriken: 5, ripples: 6, moon: 7, eternal: 8, fan: 9, one: 10, two: 11, spiral: 12, spokes: 13 };
export const EFF = { none: 0, flames: 1, vortex: 2, armour: 3, feathers: 4, lightning: 5, branches: 6, script: 7, gravity: 8, time: 9, loop: 10 };
const eye = (pat, eff) => ({ pat: PAT[pat], eff: EFF[eff], key: `${pat}-${eff}` });

export const EYES = {
  'first-principles-slm-compression': eye('star', 'flames'), // noise burns down to a pattern
  'autonomous-course-engine': eye('scythes', 'vortex'), // swallows raw documents
  'reservoir-evergreen-analytics': eye('rings', 'armour'), // nothing gets in without evidence
  'realtime-voice-cx-agent': eye('shuriken', 'feathers'), // gone and back before you notice
  'altium-evergreen-funds': eye('moon', 'branches'), // one past, many futures
  'hierarchical-rl-quant-engine': eye('eternal', 'lightning'), // moods that turn in an instant
  'cairn-private-credit-monitor': eye('fan', 'script'), // the exact words, or nothing
  'invoice-layout-clustering-cv': eye('ripples', 'gravity'), // a pile that pulls itself into order
  'enterprise-doc-forensics': eye('pinwheel', 'loop'), // looks, then looks again
  'scholar-hybrid-rag': eye('two', 'script'), // two readers
  'commercial-truck-parking-cv': eye('one', 'time'), // arrives, leaves
  'island-wayland-voice-runtime': eye('spiral', 'time'), // sound
  'voiceops-call-intelligence': eye('spokes', 'loop'), // listens back
};
export const HOOKS = eye('hooks', 'none');
/** The four mirrors of the landing hall, in order. */
export const HALL = ['first-principles-slm-compression', 'autonomous-course-engine', 'reservoir-evergreen-analytics', 'realtime-voice-cx-agent'];
