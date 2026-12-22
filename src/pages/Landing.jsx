import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { useHall, useScene } from '../hall/HallContext';
import { JOURNEY_LENGTH, STOPS, fractionOf, stopAt, stopIndex } from '../hall/scenes';
import { about, posts, projects, shortDate } from '../data/words';
import profile from '../data/profile.json';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const span = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
const stopY = i => fractionOf(i) * span();
const here = () => Math.round(stopAt(window.scrollY / span()));

// Remembered while you are inside a project, so you come back to the same mirror.
let lastStop = 0;

const Words = ({ stop }) => {
  const project = projects.find(p => p.key === stop.id);
  if (project) {
    return (
      <>
        <h2>{project.title}</h2>
        <p>{project.line}</p>
        <OpenIt slug={project.slug} />
      </>
    );
  }
  if (stop.id === 'intro') {
    return (
      <>
        <h1 tabIndex={-1}>{about.name}</h1>
        <p>{about.role}</p>
        <p className="hall-only">You carry the only light. Scroll to go in.</p>
        <p className="text-only">{profile.tagline}</p>
      </>
    );
  }
  if (stop.id === 'me') {
    return (
      <>
        <h2>{about.name}</h2>
        <ul>{about.timeline.map(([name, what]) => <li key={name}><b>{name}</b>{what}</li>)}</ul>
      </>
    );
  }
  if (stop.id === 'notes') {
    return (
      <>
        <h2>Things I wrote down</h2>
        <ul>
          {posts.map(p => (
            <li key={p.slug}><Link to={`/blog/${p.slug}`}>{p.title}</Link>{shortDate(p.date)}</li>
          ))}
        </ul>
      </>
    );
  }
  if (stop.id === 'end') {
    return (
      <>
        <h2>What are you working on?</h2>
        <a className="act" href={`mailto:${profile.email}`}>Email me</a>
        <p className="also">
          <Link to="/projects">All projects</Link>
          <a href="/assets/resume.pdf">Resume</a>
          <a href={profile.social.linkedin}>LinkedIn</a>
          <a href={profile.social.github}>GitHub</a>
        </p>
      </>
    );
  }
  return <p className="wrong">{stop.line}</p>;
};

const useOpen = () => {
  const navigate = useNavigate();
  const { status, enter } = useHall();
  return useCallback(
    slug => {
      const root = document.documentElement;
      if (root.classList.contains('entering')) return;
      lastStop = here();
      const inHall = status === 'ready' && !root.classList.contains('plain');
      root.classList.add('entering');
      (inHall ? enter() : Promise.resolve()).then(() => {
        navigate(`/projects/${slug}`);
        root.classList.remove('entering');
      });
    },
    [navigate, status, enter]
  );
};

const OpenIt = ({ slug }) => {
  const open = useOpen();
  return (
    <Link
      className="act"
      to={`/projects/${slug}`}
      onClick={e => {
        if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        open(slug);
      }}
    >
      Open it
    </Link>
  );
};

const Landing = () => {
  const { status, engine } = useHall();
  const { hash, state, key } = useLocation();
  const how = useNavigationType();
  const open = useOpen();
  const sections = useRef([]);
  const kept = useRef(0);
  const [plain, setPlain] = useState(false);

  useIsoLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.add('at-hall');
    return () => root.classList.remove('at-hall', 'lit', 'plain');
  }, []);
  useIsoLayoutEffect(() => {
    document.documentElement.classList.toggle('plain', plain);
  }, [plain]);

  // Where to stand: a link like /#notes, the mirror you left through, or the door.
  useIsoLayoutEffect(() => {
    const target = hash ? stopIndex(hash.slice(1)) : -1;
    const asText = document.documentElement.matches('.plain, .no-hall');
    if (target >= 0) {
      if (asText) document.getElementById(hash.slice(1))?.scrollIntoView();
      else {
        if (engine() && Math.abs(engine().u - target) > 1.6) engine().jump();
        window.scrollTo(0, stopY(target));
      }
    } else if (state?.resume || (how === 'POP' && lastStop)) window.scrollTo(0, asText ? 0 : stopY(lastStop));
    else if (how === 'PUSH') window.scrollTo(0, 0);
  }, [hash, state, key, how, engine]);

  const scene = useMemo(() => {
    let shown = -1;
    return {
      type: 'journey',
      through: true,
      at: () => stopAt(window.scrollY / span()),
      onFrame: ({ stop, lit, gaze }) => {
        if (gaze) {
          const half = window.innerHeight / 2;
          sections.current[stopIndex('eye')]?.style.setProperty('translate', `${gaze[0] * half}px ${-gaze[1] * half}px`);
        }
        if (stop !== shown) {
          sections.current.forEach((el, i) => el?.toggleAttribute('data-on', i === stop));
          shown = stop;
          if (stop >= 0) lastStop = stop;
        }
        document.documentElement.classList.toggle('lit', !!lit);
      },
    };
  }, []);
  useScene(plain ? null : scene);

  useEffect(() => {
    if (status !== 'ready' || plain) return undefined;
    const overMirror = e => {
      const free = !e.target.closest('a, button');
      return free && engine()?.onGlass(e.clientX, e.clientY);
    };
    const move = e => {
      document.documentElement.style.cursor = overMirror(e) ? 'pointer' : '';
    };
    const click = e => {
      if (!overMirror(e)) return;
      const project = projects.find(p => p.key === engine().facing);
      if (project) open(project.slug);
    };
    const press = e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const step = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      window.scrollTo(0, stopY(Math.min(STOPS.length - 1, Math.max(0, here() + step))));
    };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('click', click);
    window.addEventListener('keydown', press);
    return () => {
      document.documentElement.style.cursor = '';
      window.removeEventListener('pointermove', move);
      window.removeEventListener('click', click);
      window.removeEventListener('keydown', press);
    };
  }, [status, plain, engine, open]);

  const toggle = () => {
    if (!plain) kept.current = here();
    setPlain(!plain);
    requestAnimationFrame(() => {
      window.scrollTo(0, plain ? stopY(kept.current) : 0);
      if (plain) engine()?.jump();
    });
  };

  return (
    <div className="landing" style={{ '--walk': `${Math.round(JOURNEY_LENGTH * 92)}vh` }}>
      {status !== 'none' && (
        <button type="button" className="as-text" onClick={toggle}>
          {plain ? 'Back to the hall' : 'Read as text'}
        </button>
      )}
      {STOPS.map((stop, i) => (
        <section
          key={stop.id}
          id={stop.id}
          ref={el => {
            sections.current[i] = el;
            if (el && i === 0 && window.scrollY < 10) el.toggleAttribute('data-on', true);
          }}
          className={['cap', stop.side > 0 && 'cap-right', stop.side === 0 && 'cap-middle', stop.line && 'cap-line', stop.lit && 'cap-dark']
            .filter(Boolean)
            .join(' ')}
        >
          <Words stop={stop} />
        </section>
      ))}
    </div>
  );
};

export default Landing;
