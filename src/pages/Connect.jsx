import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, GitBranch, Lock, X } from 'lucide-react';
import Logo from '../components/Logo';
import { usePortfolio } from '../context/PortfolioContext';

const READ = ['Public profile and bio', 'Public repositories and READMEs', 'Languages, stars and commit activity'];
const NEVER = ['Change or write to your repositories', 'Publish anything before you accept it', 'See your password'];

export default function Connect() {
  const [username, setUsername] = useState('omar-dev');
  const { update } = usePortfolio();
  const navigate = useNavigate();

  const start = (name) => {
    if (!name.trim()) return;
    update({ username: name.trim() });
    navigate('/review');
  };

  return (
    <div className="auth-page">
      <header className="between container-wide">
        <Logo />
        <Link to="/" className="muted row"><ArrowLeft size={16} /> Back to home</Link>
      </header>
      <div className="connect-grid">
        <section className="card card-xl">
          <span className="eyebrow mono">STEP 1 OF 4</span>
          <h1>Connect your GitHub</h1>
          <p className="lead">We read your public profile and repositories to build your first draft. It takes a few seconds.</p>
          <button className="btn btn-dark btn-block" onClick={() => start('omar-dev')}><GitBranch size={18} /> Continue with GitHub</button>
          <div className="divider"><span className="small muted">or use a username</span></div>
          <label className="label" htmlFor="gh">GitHub username</label>
          <div className="input mono"><span className="muted">github.com/</span>
            <input id="gh" value={username} onChange={(e) => setUsername(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && start(username)} />
          </div>
          <button className="btn btn-primary" disabled={!username.trim()} onClick={() => start(username)}>Analyze</button>
          <p className="muted small hint"><Lock size={13} /> By continuing you agree to the Terms and Privacy Policy.</p>
          <p className="center muted">Already have an account? <Link to="/login" className="link">Log in</Link></p>
        </section>
        <aside className="stack">
          <div className="card panel-lav"><h3>What we read</h3>
            <ul className="icon-list">{READ.map((t) => <li key={t}><span className="check"><Check size={13} /></span>{t}</li>)}</ul></div>
          <div className="card"><h3>What we never do</h3>
            <ul className="icon-list">{NEVER.map((t) => <li key={t}><span className="check check-no"><X size={13} /></span>{t}</li>)}</ul></div>
          <div className="card-dark"><span className="mono tiny lime">WHAT HAPPENS NEXT</span>
            <p>You land on a dashboard with your languages, activity and repositories. Pick what to feature, then let the AI polish the words.</p></div>
        </aside>
      </div>
    </div>
  );
}
