import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigationType } from 'react-router-dom';
import profile from '../data/profile.json';
import { essays, projects, monthYear } from '../data/moments';
import { useGap, listen, release } from '../gap/stage';
import { STOPS, LENGTH, AT, clockAt, middle } from '../gap/places';
import { spokenTime } from '../gap/time';

const HASH = { '#work': 'slm', '#experience': 'me', '#writing': 'notes', '#contact': 'end' };
const WORDS = [['“Hi,', 700], ['where’s', 1180], ['my', 1520], ['order?”', 1780]];
let leftAt = 0;

const HomePage = () => {
  const gap = useGap(), { hash, key } = useLocation(), type = useNavigationType();
  const [on, setOn] = useState(''), [time, setTime] = useState('a while'), [spoken, setSpoken] = useState(0);
  const [sound, setSound] = useState(false), [drift, setDrift] = useState(true), entered = useRef(null);
  const journey = !!gap;

  useEffect(() => {
    if (!gap) return undefined;
    const root = document.documentElement, clock = document.getElementById('clock');
    root.style.setProperty('--len', `${(LENGTH + 1) * 100}vh`);
    root.classList.add('journey');
    release();
    listen(
      (stop, { inside }) => {
        setOn(stop);
        if (stop === 'elapsed') setTime(spokenTime(inside));
      },
      x => {
        const s = clockAt(x, innerWidth < innerHeight ? 2 : 4);
        if (clock && clock.textContent !== s) clock.textContent = s;
      }
    );
    const stop = HASH[location.hash], back = type === 'POP' && leftAt;
    entered.current = key;
    gap.landing(stop ? middle(STOPS.indexOf(stop)) : back || 0);
    const timers = WORDS.map(([, ms], i) => setTimeout(() => setSpoken(i + 1), gap.still || back || stop ? 0 : ms));
    return () => {
      leftAt = gap.x > AT[0][1] ? gap.x : 0;
      timers.forEach(clearTimeout);
      root.classList.remove('journey');
      listen(null, null);
    };
    // the entry point is read once, when the picture starts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gap]);

  // links such as /#writing while already here
  useEffect(() => {
    if (gap === undefined || entered.current === key) return;
    entered.current = key;
    const stop = HASH[hash];
    if (gap) gap.cut(stop ? STOPS.indexOf(stop) : 0);
    else if (stop) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [gap, hash, key]);

  const cls = (name, stop) => `${name}${on === stop ? ' on' : ''}`;
  return (
    <div className="home">
      <h1 className="sr">Neerudi Sai Vikas. I build AI systems, and I care most about the part where they could be wrong.</h1>
      <p className={cls('say ask', 'ask')} data-stop>
        {WORDS.map(([w], i) => (
          <span key={w} className={i < spoken ? 'on' : ''}>
            {w}{' '}
          </span>
        ))}
      </p>
      <p className={cls('note', 'ask')}>
        <span>This call is made up.</span>
        <span className="gl-only">Scroll to go into the pause</span>
      </p>
      <p className="intro">{`${profile.headline} ${profile.tagline}`}</p>
      <nav className={cls('straight gl-only', 'ask')} aria-label="Go straight to a project">
        <span>Or go straight to </span>
        {projects.map((p, i) => (
          <span key={p.slug}>
            <Link to={`/projects/${p.slug}`}>{p.short}</Link>
            {i < projects.length - 1 ? ', ' : ''}
          </span>
        ))}
      </nav>
      <p className={cls('say one gl-only', 'one')} data-stop>
        One millisecond later.
      </p>
      <section className={cls('cap', 'slm')} id="work" data-stop>
        <h2>A language model, built from scratch</h2>
        <p>It starts as noise and learns to find the pattern.</p>
        <Link className="go" to="/projects/first-principles-slm-compression" aria-label="Open the language model">
          Open it
        </Link>
      </section>
      <section className={cls('cap', 'course')} data-stop>
        <h2>Course builder for an EdTech platform</h2>
        <p>Turns raw documents into lessons, one step at a time.</p>
        <Link className="go" to="/projects/autonomous-course-engine" aria-label="Open the course builder">
          Open it
        </Link>
      </section>
      <section className={cls('cap', 'res')} data-stop>
        <h2>Reservoir: fund reconciliation you can audit</h2>
        <p>Every number leads down to the exact cell it came from.</p>
        <Link className="go" to="/projects/reservoir-evergreen-analytics" aria-label="Open Reservoir">
          Open it
        </Link>
      </section>
      <section className={cls('cap', 'me')} id="experience" data-stop>
        <h2>Neerudi Sai Vikas</h2>
        <ul>
          <li>
            <b>TechRAQ</b>Backend &amp; AI Systems Engineer, Apr 2026 to now
          </li>
          <li>
            <b>Independent work</b>AI systems and applied ML, Jul 2022 to Apr 2026
          </li>
          <li>
            <b>IIT Indore</b>Computer Science &amp; Engineering, 2022
          </li>
        </ul>
        <a className="go" href="/assets/resume.pdf">
          Read my resume
        </a>
      </section>
      <p className={cls('say wrong', 'wrong')} data-stop>
        What if it’s wrong?
      </p>
      <p className={cls('say answer', 'answer')} data-stop>
        “It left the warehouse this morning.”
      </p>
      <section className={cls('cap low', 'voice')} data-stop>
        <h2>Phone agent for a US logistics company</h2>
        <p>A caller asks. The line goes quiet for a moment. Then it answers.</p>
        <Link className="go" to="/projects/realtime-voice-cx-agent" aria-label="Open the phone agent">
          Open it
        </Link>
      </section>
      <p className={cls('say elapsed gl-only', 'elapsed')} data-stop>
        You were in there for {time}. The model found its first words in under 350 milliseconds.
      </p>
      <section className={cls('cap', 'notes')} id="writing" data-stop>
        <h2>Things I wrote down</h2>
        <ul>
          {essays.map(e => (
            <li key={e.slug}>
              <Link to={`/blog/${e.slug}`}>{e.title}</Link>
              {monthYear(e.date)}
            </li>
          ))}
        </ul>
      </section>
      <section className={cls('cap', 'end')} id="contact" data-stop>
        <h2>That was the line. What are you working on?</h2>
        <p className="ways">
          <a className="go" href={`mailto:${profile.email}`}>
            Email me
          </a>
          <a className="go quiet" href={profile.social.linkedin}>
            LinkedIn
          </a>
          <a className="go quiet" href={profile.social.github}>
            GitHub
          </a>
          <Link className="go quiet" to="/projects">
            All projects
          </Link>
        </p>
      </section>
      {journey && (
        <div className="tools">
          <button type="button" aria-pressed={sound} onClick={() => setSound(gap.toggleSound())}>
            {sound ? 'Turn sound off' : 'Turn sound on'}
          </button>
          {!gap.still && (
            <button
              type="button"
              onClick={() => {
                gap.drifting = !drift;
                setDrift(!drift);
              }}
            >
              {drift ? 'Stop drifting' : 'Drift again'}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default HomePage;
