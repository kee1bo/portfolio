import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigationType } from 'react-router-dom';
import profile from '../data/profile.json';
import { essays, projects, monthYear } from '../data/moments';
import { HALL } from '../data/eyes';
import { useGen, listen } from '../gen/stage';
import { STOPS, END } from '../gen/stops';

const HASH = { '#work': 'p0', '#experience': 'me', '#writing': 'notes', '#contact': 'end' };
const hall = HALL.map(slug => projects.find(p => p.slug === slug));
let leftAt = 0;

const HomePage = () => {
  const gen = useGen(), { hash, key } = useLocation(), type = useNavigationType(), [on, setOn] = useState(''), entered = useRef(null);

  useEffect(() => {
    if (!gen) return undefined;
    const root = document.documentElement;
    root.style.setProperty('--len', `${END * 95 + 100}vh`);
    root.classList.add('journey');
    listen(setOn);
    const stop = HASH[location.hash];
    entered.current = key;
    gen.landing(stop ? STOPS[stop] : (type === 'POP' && leftAt) || 0);
    return () => {
      leftAt = gen.x > 0.6 ? gen.x : 0;
      root.classList.remove('journey');
      listen(null);
    };
    // the entry point is read once, when the picture starts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gen]);

  // links such as /#writing while already here
  useEffect(() => {
    if (gen === undefined || entered.current === key) return;
    entered.current = key;
    const stop = HASH[hash];
    if (gen) gen.jump(stop ? STOPS[stop] : 0);
    else if (stop) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [gen, hash, key]);

  const cls = (name, id) => `w ${name}${on === id ? ' on' : ''}`;
  return (
    <div className="home">
      <section className={cls('cap', 'eye')}>
        <h1>{profile.name}</h1>
        <p>I build AI systems, and I care most about the part where they could be wrong.</p>
        <p className="gl-only">Look closer.</p>
      </section>
      <p className={cls('hint gl-only', 'eye')}>Scroll to go in</p>
      <p className={cls('say low gl-only', 'moon')}>Follow the crow.</p>
      {hall.map((p, i) => (
        <section key={p.slug} className={cls(`cap${i % 2 ? ' right' : ''}`, `p${i}`)} id={i ? undefined : 'work'}>
          <h2>{p.plainTitle}</h2>
          <p>{p.line}</p>
          <Link className="go" to={`/projects/${p.slug}`} aria-label={`Open: ${p.plainTitle}`}>
            Open it
          </Link>
        </section>
      ))}
      <p className={cls('say mid', 'wrong')}>What if none of this is true?</p>
      <p className={cls('say mid', 'sure')}>A model that is wrong sounds exactly as sure as one that is right.</p>
      <p className={cls('say mid check', 'check')}>So I build the part that checks.</p>
      <section className={cls('cap', 'me')} id="experience">
        <h2>Who built this</h2>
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
      <section className={cls('cap', 'notes')} id="writing">
        <h2>Things I wrote down</h2>
        <ul>
          {essays.map(e => (
            <li key={e.slug}>
              <Link to={`/blog/${e.slug}`}>{e.title}</Link>
              <span>{monthYear(e.date)}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className={cls('cap', 'end')} id="contact">
        <h2>You can look away now.</h2>
        <p>Or tell me what you are working on.</p>
        <Link className="go" to="/contact">
          Contact me
        </Link>
        <Link className="go" to="/projects">
          All projects
        </Link>
      </section>
    </div>
  );
};

export default HomePage;
