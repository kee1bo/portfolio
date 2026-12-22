// What the site says about each project, in plain words. Facts and numbers come
// from projects.json; nothing here goes beyond them.
//   ms    its moment in the 350 ms (my own ordering, not a measurement)
//   form  the shape the picture takes (src/gap/places.js)
//   line  one sentence under the title
//   who   my part, in one line
export const STORIES = {
  'scholar-hybrid-rag': {
    ms: 22,
    form: 'shelves',
    line: 'Two searches vote on what is worth reading.',
    short: 'Research assistant',
    who: 'I designed and built it.',
    why: [
      'There are more than 100,000 papers in this collection. If you search them by exact words, you miss the ones that say the same thing differently. If you search by meaning, you miss the exact symbol or term you typed.',
      'So I do both, and let the two searches vote.',
    ],
    how: [
      ['Two searches, one list', 'One search looks for the words. The other looks for the meaning. A paper that ranks well in both rises to the top.'],
      ['Keep only what earned its place', 'A long research session collects a lot of text. I keep the passages that back up a citation and drop the rest, so the model isn’t paying to reread things it never used.'],
    ],
    numbers: [
      ['0.62 to 0.89', 'Recall@10: how many of the papers it should find show up in the first ten'],
      ['40%', 'lower token cost over a long session'],
      ['100k+', 'arXiv papers in the index'],
    ],
  },
  'invoice-layout-clustering-cv': {
    ms: 48,
    form: 'piles',
    line: 'A pile of invoices, left to sort itself.',
    short: 'Invoices',
    who: 'I built the sorting and the extraction.',
    why: [
      'Every supplier lays out an invoice their own way. This was before models could simply look at a page and read it, and one set of rules doesn’t fit them all.',
      'I had a large pile of raw invoices and no labels. I wanted to know if the pile would sort itself.',
    ],
    how: [
      ['Look at the shape, not the words', 'For each page I measured where the blocks of ink sit. Pages with a similar shape land near each other.'],
      ['Five kinds', 'The pile settled into five layouts. Nobody had to name them first.'],
      ['Then read each kind its own way', 'A new invoice goes to the closest group, and gets an extractor tuned for that layout’s fields and tables.'],
    ],
    numbers: [
      ['5', 'layouts found without labels'],
    ],
  },
  'enterprise-doc-forensics': {
    ms: 72,
    form: 'page',
    line: 'It reads the document, and then it looks at it.',
    short: 'Tampered documents',
    who: 'I worked on this at TechRAQ. The client work is private, so there is no code or screenshot here.',
    why: [
      'When a company takes on a customer, it asks for documents. Some of them have been edited. A changed number is easy to miss if you only read it, because it reads perfectly well.',
      'So the system doesn’t only read. It looks.',
    ],
    how: [
      ['Look at the image', 'Editing leaves marks: a patch that was compressed differently, a line that sits slightly off, letters spaced a little wrong.'],
      ['Check the fields against each other', 'Dates have to add up. Totals have to match their lines. ID numbers carry their own check digit. This part is plain code.'],
    ],
    numbers: [],
  },
  'first-principles-slm-compression': {
    ms: 96,
    form: 'slab',
    line: 'It starts as noise and learns to find the pattern.',
    short: 'Language model',
    who: 'My own research, and still going.',
    why: [
      'I wanted to know what is actually inside a language model, so I wrote one. It has 21 million parameters, which is small, and it is mine all the way down.',
      'Now I use it as a test bench. Models are expensive in two places, and I’m trying one idea on each.',
    ],
    inside: [
      ['The tokenizer', 'Cuts text into pieces before the model sees it. It finds the pair of symbols that appears together most often, glues it into one, and repeats.'],
      ['The attention', 'Lets every piece look back at the ones before it, and decide which of them matter.'],
      ['The sense of order', 'Turns each piece by an angle that depends on its position, so the model can tell “dog bites man” from “man bites dog”.'],
      ['The memory', 'Keeps notes on what was already read, so writing the next word doesn’t mean reading everything again.'],
    ],
    how: [
      ['Spend where it’s hard', 'Most text is easy to guess. After “th”, “e” is no surprise. A normal model works just as hard on that “e” as on the word that changes the meaning. I’m testing a way to cut text at the surprising points, so the work follows the surprise.'],
      ['Let layers share memory', 'Every layer keeps its own notes about the conversation, and in a long one the notes fill up the memory. I’m testing layers that reuse the notes of the layer before them.'],
      ['Teach the small one', 'A bigger model can teach a smaller one. I’m using that alongside the other two, to lose as little as possible on the way down.'],
    ],
    numbers: [],
    standing: [
      ['Finished', '21M parameters', 'Written, trained, saved, and served through a small API.'],
      ['Testing', 'Two ideas', 'Cutting text by surprise, and sharing notes between layers. No results to show yet.'],
      ['Aiming for', '100M to 150M', 'With over 60% less memory for long conversations. A target, not a result.'],
    ],
  },
  'cairn-private-credit-monitor': {
    ms: 118,
    form: 'cairn',
    line: 'It finds the few figures that matter, and shows where each one was written.',
    short: 'Cairn',
    who: 'I designed and built it.',
    why: [
      'A credit team lends money to private companies. Every quarter each borrower sends back a stack of documents, and every stack looks different. Someone has to find the same few figures in all of them.',
      'Cairn finds them. And when it hasn’t found one, it has to say so.',
    ],
    how: [
      ['Read the structure first', 'It builds a table of contents for each document, whatever the layout, and opens only the parts it needs.'],
      ['No quote, no number', 'Every figure has to come with the exact words it was read from. If the quote isn’t in the document, or the scale or the currency doesn’t match, the figure is thrown out.'],
      ['Code does the sums', 'Adjusted earnings, margins and what is still owed are worked out by plain code from the figures that survived.'],
      ['One worker at a time', 'If a job is picked up twice, the older worker can’t overwrite the newer one’s answer.'],
    ],
    numbers: [],
  },
  'autonomous-course-engine': {
    ms: 141,
    form: 'steps',
    line: 'Turns raw documents into lessons, one step at a time.',
    short: 'Course builder',
    who: 'I design and build the backend and the AI side of it, at TechRAQ.',
    why: [
      'Companies keep what they know in long, untidy documents. Turning those into a training course by hand took dozens of hours: an outline, then slides, then quizzes, then a package their learning system would accept.',
      'The first version asked a model to do it all in one go. Requests timed out, and the lessons were hard to trust. So I broke the work into steps.',
    ],
    how: [
      ['One step at a time', 'Outline, slides, quizzes, voiceover, package. Each step runs in the background and saves its result before the next one starts. If something fails, it carries on from there, not from the beginning.'],
      ['Try again, but not forever', 'Plain code checks the structure. A second model checks that the lesson sticks to the source and teaches what it said it would. If a section fails, only that section is written again, three tries at most.'],
      ['Every client in their own room', 'A client’s documents, jobs and search index all carry that client’s id, from the first request to the last.'],
      ['More than one model to call', 'If one provider is slow or down, the request moves to another.'],
    ],
    numbers: [
      ['70%', 'less manual authoring time, roughly'],
      ['52%', 'fewer tokens per finished course, by redoing sections and not whole courses'],
      ['3', 'tries at most, for any section'],
    ],
  },
  'reservoir-evergreen-analytics': {
    ms: 163,
    form: 'cells',
    line: 'Every number leads down to the exact cell it came from.',
    short: 'Reservoir',
    who: 'I designed and built it.',
    why: [
      'Some funds let investors take money out once a quarter. Before that can happen, someone has to line up investor registers, cash books and loan reports, against a deadline. The files come from different places. Some arrive late. Some replace earlier ones.',
      'I didn’t want a model anywhere near that arithmetic. In Reservoir it reads, and that is all it does.',
    ],
    how: [
      ['The model reads', 'It finds the right file, points to the exact cell, and fills in a form. It never writes a total.'],
      ['Code does the math', 'Every sum is plain Python with 28-digit decimals. The same inputs give the same answer, every time.'],
      ['What did we know, and when?', 'Each case is frozen at a moment. A file that arrived later can’t slip into an earlier answer, and an old file can’t hide a correction we already had.'],
      ['Say when something is missing', 'If a number isn’t there, the case stops and asks for it. It can’t be closed with a polite note.'],
    ],
    numbers: [
      ['43 / 43', 'audit checks passed: 23 on where numbers came from, 20 on the numbers themselves'],
      ['49', 'files in the test quarter, all of them synthetic'],
      ['28', 'digits of precision, and no rounding on the way'],
    ],
  },
  'altium-evergreen-funds': {
    ms: 204,
    form: 'fan',
    line: 'One past, two thousand possible quarters.',
    short: 'Altium',
    who: 'I designed and built it.',
    why: [
      'Some funds only let you leave on certain days, and only so many people at a time. Advisors who hold them have to keep up with the filings. The fund’s own team has to guess how many people will ask to leave.',
      'Altium serves both sides. The advisor gets a research desk. The fund team gets a plan for the quarter.',
    ],
    how: [
      ['Two thousand quarters', 'Instead of one forecast, it plays the quarter out 2,000 times. Clients of the same broker tend to move together, and the simulation knows that.'],
      ['Read it twice', 'When a new filing arrives, a model writes the brief. A second model checks each sentence and number against the quoted source. If one doesn’t hold up, the reader gets the exact quote instead.'],
      ['Two people, not one', 'Whoever prepares a schedule can’t approve it. Only approved notices reach the advisors.'],
    ],
    numbers: [
      ['2,000', 'simulated quarters behind each forecast'],
      ['0.25 pt', 'average forecast error over 8 quarters, on a simulated fund with 12,000 accounts'],
      ['5 to 10 s', 'to write a research brief'],
    ],
  },
  'hierarchical-rl-quant-engine': {
    ms: 231,
    form: 'moods',
    line: 'First it works out what mood the market is in. Then it decides.',
    short: 'Trading engine',
    who: 'My own research, on historical data.',
    why: [
      'A trading agent learns the market it was trained on. Then the market changes its mood, and what it learned stops being true.',
      'I split the problem in two. One part only works out what kind of market this is. The other decides what to do about it.',
    ],
    how: [
      ['First, name the mood', 'A hidden Markov model watches prices and gives the odds of three moods: calm, back and forth, or stormy. Nobody labels them for it.'],
      ['Then decide', 'A reinforcement learning agent sees those odds, not just raw prices, and chooses how much to hold.'],
      ['Pull back when it’s rough', 'It is penalised for deep losses, and hard limits sit between its decision and any order.'],
      ['No peeking', 'History is replayed strictly forwards, so the agent never sees a price before its time.'],
    ],
    numbers: [
      ['3', 'market moods, found without labels'],
      ['45%+', 'smaller decision network than one that reads raw prices'],
    ],
  },
  'commercial-truck-parking-cv': {
    ms: 258,
    form: 'yard',
    line: 'It notices when a truck comes and when it goes, and sends the bill.',
    short: 'Truck parking',
    who: 'I built this first version for a San Francisco operator, through TechRAQ. The client work is private.',
    why: [
      'A truck parking yard earns money by the hour, but someone has to notice when each truck came and when it left. Here, that someone is a camera.',
    ],
    how: [
      ['Watch the gate', 'The cameras spot trucks and follow them across a line. Direction matters: one way is an arrival, the other way is a departure.'],
      ['Match the two', 'Each departure is paired with its arrival. The time between them is the stay.'],
      ['Send the bill', 'The stay goes through the rate card and comes out as an invoice.'],
    ],
    numbers: [],
  },
  'island-wayland-voice-runtime': {
    ms: 286,
    form: 'pill',
    line: 'It listens and speaks on the laptop itself.',
    short: 'Island',
    who: 'A side project, for my own laptop.',
    why: [
      'I wanted to talk to my computer without sending my voice anywhere. So I put a small listening thing in the top bar of my Linux desktop.',
      'Speech is turned into text on the laptop, and the reply is spoken on the laptop. In between, the text goes to an AI agent.',
    ],
    how: [
      ['Start talking early', 'It speaks the first sentence while the rest is still being written. You stop noticing the wait.'],
      ['Keep it warm', 'The agent stays running in the background, so a question doesn’t begin with a start-up.'],
      ['It remembers in a file', 'Its memory is a plain text file. I can open it, read it and delete a line.'],
    ],
    numbers: [
      ['0.6 s', 'or less before the first sentence is spoken'],
      ['8 s to 2.5 s', 'start-up time, after keeping the agent warm'],
    ],
  },
  'voiceops-call-intelligence': {
    ms: 318,
    form: 'groove',
    line: 'It listens back to sales calls, and remembers them.',
    short: 'VoiceOps',
    who: 'I designed and built it.',
    why: [
      'A sales team makes a lot of calls and listens back to very few of them. VoiceOps goes through each one, scores it against a rubric, and remembers what was said to that customer last time.',
      'It was also slow. A chat reply took 46 seconds, and nobody waits 46 seconds twice. A good part of the work went into the wait.',
    ],
    how: [
      ['Write, then doubt', 'One model writes the notes on a call. A second one checks them. Plain code merges what is left into memory, so nothing gets invented on the way in.'],
      ['Answer now, refresh behind', 'The database was far away and we asked it the same thing again and again. Now the last answer is served at once, and a fresh one is fetched quietly behind it.'],
      ['The right model for the wait', 'Slow, careful models work in the background. When a person is waiting, a fast one answers.'],
    ],
    numbers: [
      ['720 ms to 2 ms', 'for a repeated database read'],
      ['46 s to 11 s', 'for a chat reply'],
    ],
  },
  'realtime-voice-cx-agent': {
    ms: 350,
    form: 'frozen',
    line: 'A caller asks. The line goes quiet for a moment. Then it answers.',
    short: 'Phone agent',
    who: 'I led this for a US logistics client, through TechRAQ.',
    why: [
      'People phone a warehouse to ask one thing: where is my order? A machine can answer that. But listening, searching, thinking and speaking, one after the other, took more than 2.5 seconds.',
      'On a phone, that much silence sounds like nobody is there. People say “hello?” and talk over the answer. This whole website is about that gap.',
    ],
    how: [
      ['Don’t wait for the whole thought', 'The reply is cut at its natural pauses, and each piece is spoken as soon as it exists. The model’s first words now arrive in under 350 ms.'],
      ['Keep the answers close', 'Live orders and stock sit in a search index that answers in under 50 ms.'],
      ['Forget on purpose', 'Long calls drag old text along with them. I keep only what the next reply needs, which cut the tokens in a long call by 40%.'],
      ['The lock is outside the model', 'Who is calling is settled before the model hears a word. Search and tools only accept that caller’s id, so a clever sentence can’t open someone else’s order.'],
    ],
    numbers: [
      ['2.5 s', 'or more of silence on each turn, in the first version'],
      ['350 ms', 'or less, at the median, until the model’s first words. Speaking them aloud comes on top, so this is not the caller’s whole wait.'],
      ['50 ms', 'or less to look something up'],
      ['40%', 'fewer tokens in a long call'],
    ],
  },
};

/** Where each essay sits, and the project it came from. */
export const ESSAYS = {
  'shannon-entropy-patching-and-csa2-kv-compression': { ms: 104, form: 'slab', project: 'first-principles-slm-compression', short: 'Cheaper small models' },
  'bitemporal-financial-reconciliation-neuro-symbolic-agents': { ms: 168, form: 'cells', project: 'reservoir-evergreen-analytics', short: 'Let code do the math' },
  'sub-350ms-cascaded-telephony-rag-zero-trust-authz': { ms: 340, form: 'frozen', project: 'realtime-voice-cx-agent', short: '2.5 seconds of silence' },
};
