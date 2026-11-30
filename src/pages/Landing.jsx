import { Link } from 'react-router-dom';
import { GitBranch, Lock, Check, Sparkles } from 'lucide-react';
import Logo from '../components/Logo';

const STEPS = [
  ['01', 'Connect GitHub', 'Sign in with GitHub or type a username. We only read public data.'],
  ['02', 'Review your activity', 'See your top languages, commit rhythm and best repositories at a glance.'],
  ['03', 'Polish with AI', 'The genie rewrites your About Me and repo descriptions. You approve every line.'],
  ['04', 'Publish', 'Share one clean link with recruiters, clients and teammates.'],
];
const FEATURES = [
  ['Built from real activity', 'Languages, stars and recent work come straight from GitHub, so the page reflects what you actually build.'],
  ['AI that edits, not invents', 'It improves what you wrote and what your repos say. Nothing is published until you accept it.'],
  ['Choose what to feature', 'Hide experiments and pin the projects you are proud of.'],
  ['A tone that fits you', 'Professional, friendly or concise. Switch with one click.'],
];

export default function Landing() {
  return (
    <div>
      <nav className="landing-nav container">
        <Logo />
        <div className="row gap-lg small">
          <a href="#how">How it works</a><a href="#features">Features</a>
          <Link to="/preview">Sample portfolio</Link><Link to="/login">Log in</Link>
          <Link to="/connect" className="btn btn-primary btn-sm">Get started</Link>
        </div>
      </nav>

      <section className="container hero">
        <div>
          <span className="badge"><Sparkles size={12} /> For developers</span>
          <h1>Your GitHub, turned into a portfolio that <mark>sounds like you</mark>.</h1>
          <p className="lead">PortfolioGenie reads your repositories and activity, then uses AI to sharpen your About Me and project descriptions. You review every line before it goes live.</p>
          <div className="row">
            <Link to="/connect" className="btn btn-dark"><GitBranch size={16} /> Connect GitHub</Link>
            <Link to="/preview" className="btn btn-outline">See a sample portfolio</Link>
          </div>
          <p className="muted small hint"><Lock size={12} /> Public data only. No password needed.</p>
        </div>
        <div className="card demo">
          <div className="between"><div className="row"><span className="avatar avatar-sm">OH</span><div><strong>Omar Hassan</strong><div className="muted small mono">@omar-dev</div></div></div><span className="badge badge-grey">Draft</span></div>
          <div className="demo-box"><span className="mono tiny muted">BEFORE · YOUR GITHUB BIO</span><p>i am a dev. i like coding and make apps with react and stuff</p></div>
          <div className="divider"><span className="badge badge-lime"><Sparkles size={11} /> AI polish</span></div>
          <div className="demo-box demo-after"><span className="mono tiny">AFTER · ABOUT ME</span><p>Front-end developer who turns ideas into fast, accessible React apps. I like clean component design and shipping small, useful tools.</p></div>
          <div className="row">{['JavaScript', 'TypeScript', 'CSS'].map((t) => <span key={t} className="tag">{t}</span>)}</div>
        </div>
      </section>

      <section id="how" className="band-white">
        <div className="container">
          <span className="eyebrow mono">HOW IT WORKS</span>
          <h2>From repositories to a shareable link in four steps.</h2>
          <div className="steps-grid">
            {STEPS.map(([n, t, d], i) => (
              <div key={n} className={`card step-card ${i === 2 ? 'step-hl' : ''} ${i === 3 ? 'span-3' : ''}`}>
                <span className="num mono">{n}</span><h3>{t}</h3><p className="muted small">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="container features">
        <div>
          <span className="eyebrow mono">FEATURES</span>
          <h2>Less writing. More showing.</h2>
          <ul className="feature-list">
            {FEATURES.map(([t, d]) => (
              <li key={t}><span className="check"><Check size={13} /></span><div><strong>{t}</strong><p className="muted small">{d}</p></div></li>
            ))}
          </ul>
        </div>
        <div className="card-dark">
          <div className="between"><span className="mono lime">taskflow-api</span><span className="small muted-d">Project description</span></div>
          <div className="dark-box"><span className="mono tiny muted-d">README SAYS</span><p>my todo project</p></div>
          <div className="dark-box dark-box-hl"><span className="mono tiny lime">AI SUGGESTS</span><p>A small REST API for managing tasks, built with Node.js and PostgreSQL.</p>
            <div className="row"><button className="btn btn-lime btn-sm">Accept</button><button className="btn btn-ghost btn-sm">Edit</button></div></div>
        </div>
      </section>

      <section className="container">
        <div className="cta">
          <div><h2>Meet your portfolio genie.</h2><p>Connect GitHub and review a first draft of your portfolio.</p></div>
          <Link to="/connect" className="btn btn-lime">Connect GitHub</Link>
        </div>
      </section>
      <footer className="container landing-footer small muted"><span>PortfolioGenie</span><span>Built with React Hooks, React Router and Design Thinking</span></footer>
    </div>
  );
}
