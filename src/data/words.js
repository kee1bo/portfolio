// Every word a visitor reads about the work, in one place.
// Facts, periods and tools come from projects.json; nothing here adds to them.
// `line` for the four projects in the hall is wording Sai Vikas has approved.

export const projects = [
  {
    slug: 'first-principles-slm-compression',
    key: 'slm',
    hall: true,
    title: 'A language model, built from scratch',
    line: 'It starts as noise and learns to find the pattern.',
    summary:
      'I wrote and trained a 21M-parameter GPT-style model in PyTorch, tokenizer included. Now I use it to test ways to make small models cheaper to run.',
    context: 'Research',
    period: '2024 – Present',
    lead: [
      'I wanted to know what is actually inside a language model, so I wrote one.',
      'The tokenizer, the attention, the memory it keeps while it writes. In PyTorch, starting from nothing.',
    ],
    sections: [
      {
        h: 'A small model, finished',
        p: [
          'It is a GPT-style decoder with 21 million parameters. I wrote the tokenizer, the attention layers, the position embeddings and the cached generation myself, and put a small service around it so I can use it.',
          'It is small on purpose. I can change one thing, train it again, and see what that one thing did.',
        ],
      },
      {
        h: 'Not every letter deserves the same effort',
        p: [
          'A normal model spends the same work on every token. But a lot of text is easy to guess. After “the United Sta”, you already know the rest.',
          'So I am testing a different way to cut text up. Measure how surprising each next character is, and start a new piece only when the surprise is high. The easy stretches become one long piece. The idea comes from the Byte Latent Transformer paper.',
        ],
      },
      {
        h: 'Layers that share their notes',
        p: [
          'While a model writes, every layer keeps its own memory of everything so far. In a long session that memory becomes the expensive part.',
          'I am testing small versions of CSA2, a method from DeepSeek. Some layers keep full notes. Others borrow notes from the layer before them.',
        ],
      },
      {
        h: 'Where it stands',
        p: [
          'The 21M model is done. The two ideas are still being tested. What I am aiming for is a model of 100 to 150 million parameters that can use tools through long sessions without running out of memory.',
        ],
      },
    ],
    numbers: [['21M', 'parameters in the finished model']],
    tools: ['Python', 'PyTorch', 'FastAPI', 'Docker'],
    reading: [
      ['Neural Machine Translation of Rare Words with Subword Units', 'https://arxiv.org/abs/1508.07909'],
      ['RoFormer: Enhanced Transformer with Rotary Position Embedding', 'https://arxiv.org/abs/2104.09864'],
      ['Byte Latent Transformer: Patches Scale Better Than Tokens', 'https://arxiv.org/abs/2412.09871'],
      ['DeepSeek-V2: Multi-Head Latent Attention', 'https://arxiv.org/abs/2405.04434'],
      ['DeepSeek-V4.1-Flash: KV Cache Compression (CSA2)', 'https://arxiv.org/abs/2609.19969'],
    ],
    essay: 'shannon-entropy-patching-and-csa2-kv-compression',
  },
  {
    slug: 'autonomous-course-engine',
    key: 'course',
    hall: true,
    title: 'Course builder for an EdTech platform',
    line: 'Turns raw documents into lessons, one step at a time.',
    summary:
      "Turns a company's raw documents into complete training courses: lessons, slides, quizzes and voiceovers. Each client's data stays fully separate. It cut manual authoring time by about 70%.",
    context: 'TechRAQ',
    period: '2026 – Present',
    lead: [
      'A company usually has the knowledge already. It is sitting in long documents.',
      'This turns those documents into a course someone can take: lessons, slides, quizzes and a voiceover.',
    ],
    sections: [
      {
        h: 'One long job, cut into steps',
        p: [
          'The first version tried to make a whole course in one request, and the request timed out.',
          'Now a course is a chain of smaller jobs. An outline, then slides, then quizzes, then the voice, then a package a training platform can open. Each step runs in the background and its result is saved. When something breaks, you lose one step, not the course.',
        ],
      },
      {
        h: 'Checked, but not forever',
        p: [
          'Every section is checked twice. Plain rules ask if it has the right shape. Then a second model asks if it is faithful to the source, and if it teaches what it says it teaches.',
          'If a section fails, only that section is written again. It gets three tries at most. Without a limit, a model will happily argue with itself all night.',
        ],
      },
      {
        h: 'Every client in their own room',
        p: [
          'Many companies use the same system. Their data is kept apart in the database, in the cache and in the search index, from the day they join.',
        ],
      },
      {
        h: 'My part',
        p: ['I design and build the backend and the AI side of it, at TechRAQ.'],
      },
    ],
    numbers: [['70%', 'less manual authoring time, roughly']],
    tools: ['Python', 'FastAPI', 'PostgreSQL', 'Redis', 'Qdrant', 'ChromaDB', 'Claude', 'OpenAI', 'Mistral', 'Docker'],
    reading: [['Ragas: Automated Evaluation of Retrieval Augmented Generation', 'https://arxiv.org/abs/2309.15217']],
  },
  {
    slug: 'reservoir-evergreen-analytics',
    key: 'res',
    hall: true,
    title: 'Reservoir: fund reconciliation you can audit',
    line: 'Every number leads down to the exact cell it came from.',
    summary:
      'The AI reads messy fund reports; plain code does all the math. Every number traces back to the exact cell it came from. It passed all 43 audit checks on a synthetic quarter of fund data.',
    context: 'Independent work',
    period: '2026',
    lead: [
      'Fund teams put the same quarter together from many files: registers, cash books, credit documents. Mostly by hand, and against a deadline.',
      'I wanted a system that could do the reading, and that you could still question afterwards.',
    ],
    sections: [
      {
        h: 'Reading and counting are different jobs',
        p: [
          'A language model is good at reading. It can find the right file, the right page, the right cell, and write down where it looked.',
          'It is not good at arithmetic, and it will not tell you when it is wrong. So here it never does any. Plain code does the math, in exact decimals.',
        ],
      },
      {
        h: 'What was known that day',
        p: [
          'Files get corrected. If you ask what a quarter looked like on a certain day, you should get what was known on that day, not a correction that arrived a week later.',
          'So every case is frozen at a moment. Later files cannot leak in. And if a correction was already known, nobody can quietly pick the older file.',
        ],
      },
      {
        h: 'Being able to say “I don’t know”',
        p: [
          'If a number is missing, a model will often write a smooth sentence around the hole. Here it cannot. It has to record the gap, stop, and ask. The case stays open until someone answers.',
        ],
      },
    ],
    numbers: [
      ['43 / 43', 'audit checks passed, on a synthetic quarter of fund data'],
      ['49', 'files in that synthetic quarter'],
    ],
    tools: ['Python', 'FastAPI', 'PostgreSQL', 'Claude', 'React', 'Docker'],
    essay: 'bitemporal-financial-reconciliation-neuro-symbolic-agents',
  },
  {
    slug: 'realtime-voice-cx-agent',
    key: 'voice',
    hall: true,
    title: 'Phone agent for a US logistics company',
    line: 'A caller asks. The line goes quiet for a moment. Then it answers.',
    summary:
      'Answers live customer calls about orders and warehouse status. The model starts its reply in under 350 ms, and callers can only ever reach their own data.',
    context: 'Client work, through TechRAQ',
    period: '2026 – Present',
    lead: [
      'On a phone call, silence means something. After two seconds of it you start to say “hello?”',
      'This agent answers live calls about orders and warehouse status, so most of the work was about that silence.',
    ],
    sections: [
      {
        h: 'Don’t wait for the end',
        p: [
          'The simple way is a queue. Turn the speech into text, look things up, let the model write, turn the text into speech. Each one waits for the one before it, and the caller waits for all of them. That took more than 2.5 seconds a turn.',
          'Here the steps overlap. As soon as the model finishes a clause, that clause is already being spoken while the next one is being written.',
        ],
      },
      {
        h: 'Carry less',
        p: [
          'A long call makes a long history, and a long history makes a slow model. Parts of the conversation that no longer matter are dropped before each turn.',
        ],
      },
      {
        h: 'The lock is not in the prompt',
        p: [
          'You can tell a model “only answer for this customer”. Sooner or later someone will talk it out of that.',
          'So the model never gets the choice. We check who is calling first, and that identity is attached to every search and every action, outside the model. Whatever you say to it, it can only find what is yours.',
        ],
      },
    ],
    numbers: [
      ['< 350 ms', 'before the model starts its answer, median'],
      ['< 50 ms', 'to look something up'],
      ['40%', 'fewer tokens over a long call'],
    ],
    tools: ['Python', 'FastAPI', 'Twilio', 'Vapi', 'Deepgram', 'Qdrant', 'Redis', 'Docker'],
    essay: 'sub-350ms-cascaded-telephony-rag-zero-trust-authz',
  },
  {
    slug: 'altium-evergreen-funds',
    key: 'altium',
    title: 'Altium: research and buyback planning for funds',
    line: 'One present, and two thousand ways the quarter could go.',
    summary:
      'Helps wealth advisors keep track of the funds they hold, and helps fund teams plan quarterly buybacks. Forecasts come from 2,000 simulated scenarios, and every claim cites its source.',
    context: 'Independent work',
    period: '2026',
    lead: [
      'Some funds only let you take your money out in certain windows, once a quarter. The advisors who hold those funds and the teams who run them are planning around the same window, from different sides.',
      'Altium is one place for both of them.',
    ],
    sections: [
      {
        h: 'Two thousand quarters',
        p: [
          'How many people will ask for their money back? One forecast is just a guess with a decimal point.',
          'So it plays the quarter 2,000 times. Clients of the same broker tend to move together, and the simulation lets them. What you get is a range, and how likely each end of it is.',
        ],
      },
      {
        h: 'Check the quote, then the number',
        p: [
          'On the advisor side, it answers questions about a fund from its documents. A second model then compares every sentence and every number with the exact words in the source. If they don’t match, you see the source itself instead.',
        ],
      },
      {
        h: 'Nobody approves their own work',
        p: [
          'Whoever prepares a schedule cannot approve it. Only an approved notice reaches the advisors. It is an old rule in finance, and a good one, so the software keeps it.',
        ],
      },
    ],
    numbers: [
      ['2,000', 'simulated quarters behind each forecast'],
      ['0.25 pt', 'average forecast error over 8 quarters, on simulated accounts'],
    ],
    tools: ['TypeScript', 'Node.js', 'PostgreSQL', 'Qdrant', 'DeepSeek', 'Mistral', 'React', 'Playwright', 'Docker'],
  },
  {
    slug: 'hierarchical-rl-quant-engine',
    key: 'quant',
    title: 'A trading engine that adapts to the market',
    line: 'First it asks what kind of weather this is. Then it decides.',
    summary:
      'It first works out which of three market regimes it is in, then lets a reinforcement-learning agent decide what to do in that regime. Tested on historical data with no look-ahead.',
    context: 'Research',
    period: '2024 – 2025',
    lead: [
      'Markets change character. Something that learned in a calm year can fall apart in a violent one, because what it learned is no longer true.',
      'So I split the problem in two.',
    ],
    sections: [
      {
        h: 'First, where are we?',
        p: [
          'One model looks only at how prices have been moving, and sorts that into three kinds of market. Nobody tells it what the three are. It finds them.',
          'It never says “this is a storm”. It says how sure it is, and that is more useful.',
        ],
      },
      {
        h: 'Then, what do we do?',
        p: [
          'A second model, trained by trial and error, takes that answer and decides how much to hold. It is punished for deep losses and not only rewarded for gains. Fixed limits sit on top, whatever it wants to do.',
        ],
      },
      {
        h: 'No peeking',
        p: [
          'It is very easy to fool yourself on old data. History is replayed strictly in order, so a decision on any day uses only what was known by that day.',
          'This is research on past prices. It is not advice, and I am not claiming a return.',
        ],
      },
    ],
    numbers: [],
    tools: ['Python', 'PyTorch', 'scikit-learn', 'TimescaleDB', 'PostgreSQL', 'FastAPI', 'Docker'],
    reading: [['Proximal Policy Optimization Algorithms', 'https://arxiv.org/abs/1707.06347']],
  },
  {
    slug: 'scholar-hybrid-rag',
    key: 'scholar',
    title: 'Research assistant over 100k+ papers',
    line: 'A hundred thousand papers. You need about ten.',
    summary:
      'Combines keyword and meaning-based search across arXiv papers and keeps only the useful passages in memory. Recall@10 went from 0.62 to 0.89, at 40% lower token cost.',
    context: 'Independent work',
    lead: [
      'Search by meaning finds papers that say the same thing in other words. Search by keyword finds the exact symbol you typed. Each one misses what the other one sees.',
    ],
    sections: [
      {
        h: 'Two lists, one answer',
        p: [
          'So it runs both, and merges the two lists by rank. A paper that does well in both rises. A paper that only one of them noticed still gets a chance.',
          'Before this, 62% of the papers that mattered showed up in the first ten results. After, 89%.',
        ],
      },
      {
        h: 'Remember less',
        p: [
          'A long research session fills up with things that were almost useful. It keeps the passages it actually cited and lets go of the rest. That made long sessions 40% cheaper.',
        ],
      },
    ],
    numbers: [
      ['0.62 to 0.89', 'recall in the first ten results'],
      ['40%', 'lower token cost over a session'],
    ],
    tools: ['Python', 'Qdrant', 'Redis', 'LangChain', 'FastAPI', 'Docker'],
  },
  {
    slug: 'cairn-private-credit-monitor',
    key: 'cairn',
    title: 'Cairn: private credit monitoring',
    line: 'Each figure rests on the words that hold it up.',
    summary:
      'Reads loan documents and financial statements whatever their layout, pulls out the key figures with citations, and computes the numbers a credit team checks every quarter.',
    context: 'Independent work',
    lead: [
      'A lender gets the same kind of report from every borrower, and no two of them look alike.',
      'Cairn reads them all and brings back the few figures that matter, each with the sentence it came from.',
    ],
    sections: [
      {
        h: 'Read the shape first',
        p: [
          'Before looking for any number, it works out how the document is built: which parts, which sections inside them, which pages. Then it knows where to look, whatever the layout.',
        ],
      },
      {
        h: 'No quote, no number',
        p: [
          'Every figure has to come with the exact words it was taken from. If those words are not in the document, or thousands have turned into millions, the figure is thrown out.',
        ],
      },
      {
        h: 'One worker at a time',
        p: [
          'Sometimes a worker gets stuck and another one takes over its job. If the first one wakes up later, it is not allowed to write over the newer result.',
        ],
      },
    ],
    numbers: [],
    tools: ['Python', 'FastAPI', 'PageIndex', 'DeepSeek', 'React', 'SQLite', 'PostgreSQL'],
  },
  {
    slug: 'voiceops-call-intelligence',
    key: 'voiceops',
    title: 'VoiceOps: reviewing sales calls',
    line: 'It listens to one call and remembers it in the next.',
    summary:
      'Scores sales calls against a rubric and remembers context across calls. Caching cut a slow database read from 720 ms to 2 ms; routing work to the right model cut chat replies from 46 s to 11 s.',
    context: 'Independent work',
    lead: [
      'A sales team is on calls all day. This listens to a recording, scores it, and remembers what matters for the next conversation with the same customer.',
    ],
    sections: [
      {
        h: 'One writes, one doubts',
        p: [
          'One model pulls the facts out of a call. A second one checks them. After that no model is involved: plain code merges what survived into the customer’s memory.',
        ],
      },
      {
        h: 'Where the time went',
        p: [
          'Every page was asking a far-away database the same small questions, many times. Now it asks once, shows you what it has straight away, and refreshes it behind the scenes.',
          'Chat was slow for a different reason: a slow, careful model was answering quick questions. I gave those to a fast one and left the careful one to work in the background.',
        ],
      },
    ],
    numbers: [
      ['720 ms to 2 ms', 'to read a customer, once it is cached'],
      ['46 s to 11 s', 'for a chat reply'],
    ],
    tools: ['TypeScript', 'Node.js', 'PostgreSQL', 'Deepgram', 'DeepSeek', 'Mistral', 'React'],
  },
  {
    slug: 'invoice-layout-clustering-cv',
    key: 'invoice',
    title: 'Sorting invoices by layout',
    line: 'Nobody told it there were five kinds.',
    summary:
      'Before modern vision models: I grouped a large set of raw invoices into 5 layout types without labels, then used a tuned extractor for each type to read fields and tables.',
    context: 'Independent work',
    lead: [
      'This was before there were models you could simply show a page to.',
      'Invoices come in all sorts of arrangements. Writing a reader for every one of them is hopeless. So I first asked the computer how many arrangements there really were.',
    ],
    sections: [
      {
        h: 'Five piles',
        p: [
          'It looked only at where things sit on the page, not at what they say. No labels, no templates. The invoices settled into five groups.',
        ],
      },
      {
        h: 'A reader for each pile',
        p: [
          'Five is a number you can work with. Each group got its own reader, tuned to where that kind of invoice keeps its fields and its tables. A new invoice first goes to the nearest pile, then to that pile’s reader.',
        ],
      },
    ],
    numbers: [['5', 'layouts found, without labels']],
    tools: ['Python', 'PyTorch', 'OpenCV', 'scikit-learn', 'FastAPI', 'Docker'],
  },
  {
    slug: 'commercial-truck-parking-cv',
    key: 'truck',
    title: 'Automatic billing for truck parking',
    line: 'A truck comes in. A truck goes out. The rest is arithmetic.',
    summary:
      'Cameras spot trucks entering and leaving a San Francisco parking yard, track how long each one stays, and bill for it automatically.',
    context: 'Client work, through TechRAQ',
    lead: [
      'A parking yard for trucks charges for time. So someone has to know when each truck came in, and when it left.',
      'This was a first version for an operator in San Francisco.',
    ],
    sections: [
      {
        h: 'Watch one line',
        p: [
          'The cameras do not need to understand the whole yard. They need to see a truck cross the line at the gate, and in which direction. That has to work at noon and at night.',
        ],
      },
      {
        h: 'Then it is arithmetic',
        p: [
          'Each exit is matched with its entry. The time between them goes through the rate table, and the invoice writes itself.',
        ],
      },
    ],
    numbers: [],
    tools: ['Python', 'OpenCV', 'PyTorch', 'FastAPI', 'PostgreSQL', 'Docker'],
  },
  {
    slug: 'enterprise-doc-forensics',
    key: 'forensics',
    title: 'Spotting tampered documents',
    line: 'The page looks the same until the light comes from the side.',
    summary:
      'Flags edited or forged documents during customer onboarding by inspecting the image for signs of editing and cross-checking fields against each other.',
    context: 'TechRAQ',
    lead: [
      'A changed date is easy to miss. The person who changed it only had to fool your eyes.',
      'But an edit usually leaves a mark somewhere else. This looks there.',
    ],
    sections: [
      {
        h: 'Look at the picture',
        p: [
          'A pasted patch compresses differently from the paper around it. A retyped digit sits a little off the line, or in a font that is almost right.',
        ],
      },
      {
        h: 'Then look at the facts',
        p: [
          'Dates should be in order. Totals should add up. ID numbers carry a check digit for exactly this reason. A model reads the fields, and plain rules check them against each other.',
        ],
      },
    ],
    numbers: [],
    tools: ['Python', 'FastAPI', 'Computer vision', 'Pydantic', 'Docker'],
  },
  {
    slug: 'island-wayland-voice-runtime',
    key: 'island',
    title: 'A voice assistant in the Linux top bar',
    line: 'A small black island that wakes up when you talk.',
    summary:
      'A GNOME extension that listens, transcribes speech on the laptop, hands it to an AI agent and speaks the reply. Speech in and out runs locally, and replies start in under 0.6 s.',
    context: 'Side project',
    lead: [
      'I wanted to talk to my laptop without sending my voice somewhere else. So I built a small island in the top bar. It listens, passes what I said to an agent, and speaks the reply.',
      'Turning speech into text, and text back into speech, both happen on the laptop.',
    ],
    sections: [
      {
        h: 'Start talking early',
        p: [
          'It does not prepare the whole answer before it speaks. It makes the first sentence, starts saying it, and works on the second one while you listen.',
        ],
      },
      {
        h: 'Keep it warm',
        p: [
          'Starting the agent from cold took 8 seconds. Now it is kept ready in the background, and that is down to 2.5.',
        ],
      },
      {
        h: 'It remembers what you ask it to',
        p: [
          'Its memory is a plain text file. You can say remember, you can say forget, and you can open the file and read it yourself.',
        ],
      },
    ],
    numbers: [
      ['< 0.6 s', 'to the first spoken sentence'],
      ['8 s to 2.5 s', 'to start the agent'],
    ],
    tools: ['GNOME Shell', 'D-Bus', 'Whisper', 'Kokoro', 'Python', 'Bash'],
  },
];

export const posts = [
  {
    slug: 'bitemporal-financial-reconciliation-neuro-symbolic-agents',
    key: 'res',
    title: 'Let the model read. Let code do the math.',
    line: 'Why an AI system for fund work should never do arithmetic itself.',
    date: '2026-10-04',
    keywords: ['Finance', 'AI agents', 'Reliability'],
    project: 'reservoir-evergreen-analytics',
    body: [
      ['p', 'A language model can explain compound interest beautifully and still add up a column wrong. What bothers me is not the mistake. It is that the wrong answer looks exactly as confident as the right one.'],
      ['p', 'In fund work, that is enough to ruin everything. A quarterly report is a chain of numbers, each one built on the one before. One rounding error, or one figure from a file that had not arrived yet, and the whole pack is wrong.'],
      ['p', 'So when I built Reservoir, I started with one rule. The model reads. Code does the math. They never swap.'],
      ['h', 'What the model is for'],
      ['p', 'Reading is the hard part for ordinary software. The same number sits in a spreadsheet one quarter and in a PDF the next. The column has a new name. There are two versions of the file, and one of them is a correction.'],
      ['p', 'A model is good at this. It finds the file, then the page, then the cell. It writes down the exact place, something like “sheet SOAL, cell B6”. It fills in a form that says: these are the inputs, and this is where each one came from.'],
      ['p', 'Then it stops. The form goes to plain Python.'],
      ['hand', 'res'],
      ['h', 'What the code is for'],
      ['p', 'The code balances cash against equity, checks how much room is left on the credit line, and splits the buyback fairly between investors, down to a thousandth of a share. It uses exact decimals with 28 digits. If you hand it an ordinary computer fraction, the kind where 0.1 plus 0.2 is not quite 0.3, it refuses.'],
      ['p', 'None of this is clever. That is the point. You can run it again tomorrow and get the same answer, and you can read it line by line.'],
      ['h', 'What did we know, and when?'],
      ['p', 'There is a quieter way to be wrong. You ask what the fund looked like at the end of October, and the system helpfully uses a correction that arrived in November. The number is right. It is just not an answer to your question.'],
      ['p', 'So every case is frozen at a moment. Whatever arrived later does not exist for that case.'],
      ['h', 'The hole in the page'],
      ['p', 'The last thing I had to deal with was politeness. When a figure is missing, a model tends to write a nice sentence around the hole. You read the sentence, and you don’t notice the hole.'],
      ['p', 'In Reservoir a sentence is not enough. The model has to record the gap as a gap. The case stops and waits for an answer, and it cannot be marked finished until someone gives one.'],
      ['p', 'I think that is what I actually trust. Not a system that is always right. One that tells me where it looked, and says so when it found nothing.'],
    ],
  },
  {
    slug: 'shannon-entropy-patching-and-csa2-kv-compression',
    key: 'slm',
    title: 'Two ways to make small language models cheaper',
    line: 'Spend compute only where text is hard to predict, and let layers share memory instead of each keeping their own.',
    date: '2026-09-28',
    keywords: ['Small language models', 'PyTorch', 'Research'],
    project: 'first-principles-slm-compression',
    body: [
      ['p', 'I trained a small language model from scratch. It has 21 million parameters, which today is tiny. The good thing about tiny is that you can see where the effort goes.'],
      ['p', 'It goes to two places. The model works too hard on easy text, and it remembers too much.'],
      ['h', 'Working too hard on easy text'],
      ['p', 'Before a model reads anything, a tokenizer cuts the text into pieces. Mine is the usual kind, which I also wrote from scratch: pairs of characters that often appear together get glued into one piece.'],
      ['p', 'The trouble is that every piece then costs the same. A closing bracket that could not have been anything else gets as much work as the one word that decides the whole sentence.'],
      ['p', 'What if we cut by surprise instead? At every character, ask how hard it was to see coming. If it was obvious, let it ride along with the piece before it. If it was a surprise, start a new piece there. This follows the Byte Latent Transformer paper.'],
      ['hand', 'slm'],
      ['p', 'Now the work follows the uncertainty. Easy stretches go by quickly, and the model slows down where something is actually being decided.'],
      ['h', 'Remembering too much'],
      ['p', 'While a model writes, each layer keeps notes on everything so far, so it does not have to read it all again. The longer the session, the bigger the notes. When a model is using tools over many turns, moving those notes around becomes the slow part.'],
      ['p', 'But do all the layers need their own? I am testing small versions of CSA2, a recent method from DeepSeek, where a layer can work in one of three ways:'],
      ['ul', [
        ['Full.', 'It makes its own compressed notes, and decides which parts of them to look at.'],
        ['Reindex.', 'It borrows the notes from the layer before it, but decides for itself where to look.'],
        ['Reuse.', 'It borrows both. It adds nothing to memory.'],
      ]],
      ['p', 'Put these in a repeating pattern and most layers stop keeping notes of their own.'],
      ['h', 'What I don’t know yet'],
      ['p', 'Saving memory is the easy half. The harder question is what the model forgets because of it. I am checking whether it can still produce valid JSON and still call a tool correctly, with a larger model teaching the smaller one.'],
      ['p', 'If both ideas hold, the next step is a model of 100 to 150 million parameters. That is still small. I like it that way.'],
    ],
  },
  {
    slug: 'sub-350ms-cascaded-telephony-rag-zero-trust-authz',
    key: 'voice',
    title: 'From 2.5 seconds of silence to replies in under 350 ms',
    line: 'How we made a phone agent fast enough to talk to, and kept each caller locked to their own data.',
    date: '2026-08-19',
    keywords: ['Voice AI', 'Search', 'Security'],
    project: 'realtime-voice-cx-agent',
    body: [
      ['p', 'Say something to a friend on the phone and count how long they take to answer. You will hardly get to one.'],
      ['p', 'The first way of building a phone agent takes more than two and a half seconds. It hears you. It turns that into text. It looks things up. It thinks. It turns the answer into speech. By then you have already said “hello?”, and now it is answering that as well.'],
      ['hand', 'voice'],
      ['h', 'Why not one model for everything?'],
      ['p', 'There are models that take in speech and give back speech, with nothing in between. They sound lovely. But this agent looks up real orders for real customers. I needed to stand in the middle and decide what it may look at and what it may do. With one sealed box, there is no middle.'],
      ['p', 'So we kept the separate steps and stopped making them wait for each other.'],
      ['h', 'Overlap everything'],
      ['p', 'The words arrive as text while the caller is still speaking. The connections are already open. Looking up an order takes under 50 ms. And the model’s answer is not held back until it is done: each clause goes to the voice as soon as it is complete.'],
      ['p', 'We also stopped carrying the whole conversation into every turn. Passages that no longer matter are dropped, which cut the median prompt by 40%. A shorter prompt means a faster first word. The model now starts its answer in under 350 ms.'],
      ['p', 'To be exact about that number: it is the time until the model’s first word, not until the caller hears it. The voice adds a little on top.'],
      ['h', 'The prompt is not a lock'],
      ['p', 'The other half of the work was about trust. It is tempting to write “only answer questions about customer X” and move on. But that is a request, not a lock. The model wants to be helpful, and someone will find the sentence that turns that against you.'],
      ['p', 'So the rule does not live in the prompt. We verify who is calling. Their identity is then attached to every search and every action by ordinary code, before the model sees any results. If you ask for someone else’s order, the search comes back empty. The model isn’t keeping a secret. It simply doesn’t know.'],
      ['p', 'I like that better than a model that has been told to behave.'],
    ],
  },
];

export const about = {
  name: 'Neerudi Sai Vikas',
  role: 'Backend & AI Systems Engineer',
  timeline: [
    ['TechRAQ', 'Backend & AI Systems Engineer, Apr 2026 to now'],
    ['Independent work', 'AI systems and applied ML, Jul 2022 to Apr 2026'],
    ['IIT Indore', 'Computer Science & Engineering, 2022'],
  ],
};

export const findProject = slug => projects.find(p => p.slug === slug);
export const findPost = slug => posts.find(p => p.slug === slug);

export const longDate = iso =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const shortDate = iso =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }).replace('Sept', 'Sep');
