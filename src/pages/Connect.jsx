import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Lock, X } from 'lucide-react';
import Logo from '../components/Logo';
import { usePortfolio } from '../context/PortfolioContext';
import { connectAndSyncGithub } from '../api/githubApi';

const READ = ['Public profile and bio', 'Public repositories and READMEs', 'Languages, stars and commit activity'];
const NEVER = ['Change or write to your repositories', 'Publish anything before you accept it', 'See your password'];

export default function Connect() {
  const [username, setUsername] = useState('');
  const [keepInSync, setKeepInSync] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { update, profile, apiUserId, auth, githubConnected, username: connectedUsername } = usePortfolio();
  const navigate = useNavigate();

  const start = async (name) => {
    const handle = name.trim().replace(/^@/, '');
    if (!handle || loading) return;
    setLoading(true);
    setError('');
    try {
      const result = await connectAndSyncGithub({ apiUserId, auth, username: handle, keepInSync });
      const displayName = result.githubUser.name?.trim() || handle.replace(/[-_.]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
      update({
        username: result.githubUser.login,
        githubConnected: true,
        githubImported: true,
        githubKeepInSync: keepInSync,
        githubAccountId: result.githubAccountId,
        repositories: result.repositories,
        profileStats: result.stats,
        selected: result.repositories.slice(0, 4).map((repo) => repo.name),
        profile: {
          ...profile,
          username: result.githubUser.login,
          name: displayName,
          bio: result.githubUser.bio || '',
          about: result.githubUser.bio || '',
          initials: displayName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase(),
          repos: result.stats.repos,
          stars: result.stats.stars,
          commits: result.stats.commits,
          topLanguage: result.stats.topLanguage,
          avatarUrl: result.githubUser.avatar_url,
          githubUrl: result.githubUser.html_url,
        },
        about: result.githubUser.bio || '',
        portfolioSyncError: '',
        githubSyncError: result.syncError || '',
      });
      navigate('/review');
    } catch (err) {
      setError(err.message || 'Could not connect to GitHub. Please try again.');
    } finally {
      setLoading(false);
    }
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
          {githubConnected && connectedUsername ? <>
            <p className="lead">GitHub is connected as <strong>@{connectedUsername}</strong>. You can refresh its repositories from the Review step.</p>
            <Link className="btn btn-dark btn-block" to="/review">Back to Review</Link>
          </> : <>
          <p className="lead">Connect a public GitHub profile to import its repositories, languages and star counts. You will review everything before it appears in your portfolio.</p>
          {(!apiUserId || !auth) && <p className="error small" role="alert">Sign in to your PortfolioGenie account first so we can save this GitHub connection.</p>}
          <label className="label" htmlFor="gh">GitHub username</label>
          <div className="input mono"><span className="muted">github.com/</span>
            <input id="gh" value={username} onChange={(e) => setUsername(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && start(username)} placeholder="octocat" />
          </div>
          <label className="row small"><input type="checkbox" checked={keepInSync} onChange={(e) => setKeepInSync(e.target.checked)} /> Keep my public repositories in sync automatically</label>
          <button className="btn btn-dark btn-block" disabled={!username.trim() || !apiUserId || !auth || loading} onClick={() => start(username)}>{loading ? 'Connecting and syncing...' : 'Connect GitHub'}</button>
          {error && <p className="error small" role="alert">{error}</p>}
          <p className="muted small hint"><Lock size={13} /> Only public profile and repository data are read. No GitHub password or access token is requested.</p>
          <p className="center muted">Already have an account? <Link to="/login" className="link">Log in</Link></p>
          </>}
        </section>
        <aside className="stack">
          <div className="card panel-lav"><h3>What GitHub sync will read</h3>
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
