/**
 * How each project is put together, as a drawing. Everything here restates src/data/stories.js.
 * nodes: id: [kind, x, y, title, detail]   edges: [from, to, bend, label, 'idea' for things still being tested]
 * kinds: in, ai (a model), code (plain code), store (memory), gate (can say no), out
 */
export const FLOWS = {
  'first-principles-slm-compression': {
    nodes: {
      text: ['in', 70, 150, 'Text', ''],
      cut: ['code', 265, 150, 'Tokenizer', 'glues common pairs'],
      model: ['ai', 500, 150, '21M model', 'attention and order'],
      word: ['out', 760, 150, 'Next word', 'served by a small API'],
      notes: ['store', 500, 330, 'Notes', 'what was already read'],
      surprise: ['code', 265, 330, 'Cut by surprise', 'testing'],
      teacher: ['ai', 760, 330, 'A bigger model', 'teaches the small one'],
    },
    edges: [['text', 'cut'], ['cut', 'model'], ['model', 'word'], ['model', 'notes', 40], ['notes', 'model', 40], ['text', 'surprise', -34, '', 'idea'], ['surprise', 'model', -20, '', 'idea'], ['teacher', 'model', 20, '', 'idea']],
  },
  'autonomous-course-engine': {
    nodes: {
      docs: ['in', 80, 260, 'Raw documents', 'one client, one room'],
      outline: ['ai', 290, 110, 'Outline', 'saved'],
      slides: ['ai', 530, 70, 'Slides', 'saved'],
      quiz: ['ai', 770, 130, 'Quizzes', 'saved'],
      voice: ['ai', 850, 320, 'Voiceover', 'saved'],
      check: ['gate', 510, 270, 'Checked twice', 'by code, then a second model'],
      pack: ['out', 640, 430, 'Course package', ''],
    },
    edges: [['docs', 'outline', -30], ['outline', 'slides', -22], ['slides', 'quiz', -22], ['quiz', 'voice', -26], ['voice', 'pack', -30], ['slides', 'check', 22], ['check', 'outline', 34, 'again, 3 times at most'], ['quiz', 'check', 24]],
  },
  'reservoir-evergreen-analytics': {
    nodes: {
      files: ['in', 80, 150, 'Fund files', 'some late, some replaced'],
      moment: ['store', 290, 150, 'Frozen moment', 'what we knew then'],
      reads: ['ai', 500, 150, 'Model reads', 'points at the cell'],
      sums: ['code', 710, 150, 'Code does the math', '28 digits'],
      answer: ['out', 920, 150, 'Answer', 'traced to its cell'],
      stop: ['gate', 600, 335, 'Something missing', 'the case stops and asks'],
    },
    edges: [['files', 'moment'], ['moment', 'reads'], ['reads', 'sums'], ['sums', 'answer'], ['reads', 'stop', 24], ['stop', 'files', 60, 'send the file']],
  },
  'realtime-voice-cx-agent': {
    nodes: {
      caller: ['in', 70, 150, 'Caller', '“where is my order?”'],
      lock: ['gate', 275, 150, 'Who is calling', 'settled before the model'],
      model: ['ai', 500, 150, 'Model', 'first words in 350 ms'],
      pause: ['code', 720, 150, 'Cut at pauses', 'spoken piece by piece'],
      speech: ['out', 925, 150, 'Voice', ''],
      orders: ['store', 400, 335, 'Live orders', 'found in under 50 ms'],
      forget: ['code', 620, 335, 'Forget on purpose', '40% fewer tokens'],
    },
    edges: [['caller', 'lock'], ['lock', 'model'], ['model', 'pause'], ['pause', 'speech'], ['lock', 'orders', 20, 'only their id'], ['orders', 'model', 18], ['model', 'forget', 26], ['forget', 'model', 26]],
  },
  'altium-evergreen-funds': {
    nodes: {
      filing: ['in', 80, 120, 'New filing', ''],
      brief: ['ai', 300, 120, 'Writes the brief', '5 to 10 seconds'],
      second: ['gate', 540, 120, 'Read again', 'quote it or drop it'],
      advisor: ['out', 900, 240, 'Advisor', ''],
      accounts: ['in', 80, 370, 'Client accounts', ''],
      runs: ['code', 300, 370, '2,000 quarters', 'played out, not guessed'],
      plan: ['in', 520, 370, 'Schedule', 'prepared by one person'],
      sign: ['gate', 730, 370, 'Second person', 'approves it'],
    },
    edges: [['filing', 'brief'], ['brief', 'second'], ['second', 'advisor', -24], ['accounts', 'runs', -26], ['accounts', 'runs'], ['accounts', 'runs', 26], ['runs', 'plan'], ['plan', 'sign'], ['sign', 'advisor', 24]],
  },
  'hierarchical-rl-quant-engine': {
    nodes: {
      prices: ['in', 70, 230, 'Prices', 'replayed forwards only'],
      mood: ['ai', 270, 230, 'Names the mood', ''],
      calm: ['store', 480, 80, 'Calm', ''],
      back: ['store', 480, 230, 'Back and forth', ''],
      storm: ['store', 480, 380, 'Stormy', ''],
      agent: ['ai', 680, 230, 'Decides', 'how much to hold'],
      limit: ['gate', 840, 230, 'Hard limits', ''],
      order: ['out', 950, 380, 'Order', ''],
    },
    edges: [['prices', 'mood'], ['mood', 'calm', -20], ['mood', 'back'], ['mood', 'storm', 20], ['calm', 'agent', -20], ['back', 'agent'], ['storm', 'agent', 20], ['agent', 'limit'], ['limit', 'order', -14]],
  },
  'cairn-private-credit-monitor': {
    nodes: {
      stack: ['in', 75, 150, 'Borrower’s stack', 'every one different'],
      toc: ['code', 280, 150, 'Finds the structure', 'opens only what it needs'],
      read: ['ai', 490, 150, 'Reads a figure', 'with its exact words'],
      quote: ['gate', 700, 150, 'Quote found?', 'scale and currency too'],
      sums: ['code', 910, 150, 'Code does the sums', ''],
      gone: ['store', 590, 335, 'Thrown out', 'and it says so'],
      out: ['out', 910, 335, 'Report', ''],
    },
    edges: [['stack', 'toc'], ['toc', 'read'], ['read', 'quote'], ['quote', 'sums', 0, 'yes'], ['quote', 'gone', 24, 'no'], ['sums', 'out']],
  },
  'invoice-layout-clustering-cv': {
    nodes: {
      pile: ['in', 80, 250, 'Pile of invoices', 'no labels'],
      shape: ['code', 290, 250, 'Measures the ink', 'shape, not words'],
      a: ['store', 530, 60, '', ''],
      b: ['store', 530, 155, '', ''],
      c: ['store', 530, 250, '', ''],
      d: ['store', 530, 345, '', ''],
      e: ['store', 530, 440, 'Five layouts', ''],
      ext: ['code', 740, 250, 'Its own extractor', 'one per layout'],
      out: ['out', 925, 250, 'Fields and tables', ''],
    },
    edges: [['pile', 'shape'], ['shape', 'a', -26], ['shape', 'b', -12], ['shape', 'c'], ['shape', 'd', 12], ['shape', 'e', 26], ['a', 'ext', -26], ['b', 'ext', -12], ['c', 'ext'], ['d', 'ext', 12], ['e', 'ext', 26], ['ext', 'out']],
  },
  'enterprise-doc-forensics': {
    nodes: {
      doc: ['in', 90, 210, 'Document', ''],
      look: ['ai', 370, 90, 'Looks at the image', 'patches, lines, spacing'],
      read: ['code', 370, 320, 'Checks the fields', 'dates, totals, check digits'],
      both: ['gate', 660, 210, 'Anything off?', ''],
      flag: ['out', 900, 210, 'Flagged or cleared', ''],
    },
    edges: [['doc', 'look', -26], ['doc', 'read', 26], ['look', 'both', -26], ['read', 'both', 26], ['both', 'flag']],
  },
  'scholar-hybrid-rag': {
    nodes: {
      ask: ['in', 70, 210, 'Question', ''],
      words: ['code', 290, 90, 'Searches the words', 'exact terms'],
      sense: ['ai', 290, 330, 'Searches the meaning', 'same idea, other words'],
      vote: ['gate', 520, 210, 'Both vote', 'one list'],
      write: ['ai', 730, 210, 'Answers', 'with citations'],
      out: ['out', 925, 210, 'Reader', ''],
      keep: ['store', 730, 375, 'Keeps what it cited', 'drops the rest'],
    },
    edges: [['ask', 'words', -24], ['ask', 'sense', 24], ['words', 'vote', -24], ['sense', 'vote', 24], ['vote', 'write'], ['write', 'out'], ['write', 'keep', 28], ['keep', 'write', 28]],
  },
  'commercial-truck-parking-cv': {
    nodes: {
      gate: ['in', 70, 210, 'Camera', 'at the gate'],
      see: ['ai', 270, 210, 'Follows the truck', 'over a line'],
      came: ['store', 490, 90, 'Arrival', 'one way'],
      went: ['store', 490, 320, 'Departure', 'the other way'],
      match: ['code', 690, 210, 'Matches the two', 'the time between'],
      bill: ['out', 905, 210, 'Invoice', 'by the rate card'],
    },
    edges: [['gate', 'see'], ['see', 'came', -22], ['see', 'went', 22], ['came', 'match', -22], ['went', 'match', 22], ['match', 'bill']],
  },
  'island-wayland-voice-runtime': {
    nodes: {
      you: ['in', 70, 150, 'You speak', ''],
      hear: ['ai', 275, 150, 'Speech to text', 'on the laptop'],
      agent: ['ai', 500, 150, 'AI agent', 'kept warm, gets only text'],
      first: ['code', 725, 150, 'First sentence', 'while the rest is written'],
      say: ['out', 925, 150, 'Spoken', 'on the laptop'],
      file: ['store', 500, 330, 'A text file', 'its memory, yours to edit'],
    },
    edges: [['you', 'hear'], ['hear', 'agent'], ['agent', 'first'], ['first', 'say'], ['agent', 'file', 28], ['file', 'agent', 28]],
  },
  'voiceops-call-intelligence': {
    nodes: {
      call: ['in', 70, 120, 'Sales call', ''],
      write: ['ai', 270, 120, 'Writes notes', ''],
      doubt: ['ai', 480, 120, 'Doubts them', ''],
      merge: ['code', 690, 120, 'Code merges', 'nothing invented'],
      mem: ['store', 690, 350, 'Memory', 'read again in 2 ms'],
      fast: ['ai', 440, 350, 'A fast model', 'when someone waits'],
      out: ['out', 190, 350, 'Answer', '46 s down to 11 s'],
    },
    edges: [['call', 'write'], ['write', 'doubt'], ['doubt', 'merge'], ['merge', 'mem'], ['mem', 'fast'], ['fast', 'out']],
  },
};
