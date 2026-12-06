import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Github, RefreshCw } from 'lucide-react';
import StepLayout from '../components/StepLayout';
import StatCard from '../components/StatCard';
import LanguageBar from '../components/LanguageBar';
import CommitChart from '../components/CommitChart';
import RepoCard from '../components/RepoCard';
import { usePortfolio } from '../context/PortfolioContext';
import { syncGithubRepositories } from '../api/githubApi';

export default function Review() {
  const { username, profile, selected, toggleRepo, githubConnected, githubImported, githubAccountId, repositories, profileStats, apiUserId, auth, update, githubSyncError } = usePortfolio();
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState('');
  const navigate = useNavigate();
  if (!username) return <Navigate to="/connect" replace />;

  const hasGithubData = githubConnected || githubImported;
  const repoList = hasGithubData ? repositories : [];
  const stats = hasGithubData ? profileStats : profile;
  const languageList = hasGithubData ? profileStats?.languages || [] : [];
  const commitActivity = hasGithubData ? profileStats?.commitsByMonth || Array(12).fill(0) : Array(12).fill(0);

  const resync = async () => {
    if (syncing) return;
    setSyncing(true);
    setSyncError('');
    try {
      const result = await syncGithubRepositories({ apiUserId, auth, githubAccountId, username });
      const nextStats = result.stats;
      update({
        repositories: result.repositories,
        profileStats: nextStats,
        githubImported: true,
        githubSyncError: '',
        selected: selected.filter((name) => result.repositories.some((repo) => repo.name === name)),
        profile: { ...profile, repos: nextStats.repos, stars: nextStats.stars, commits: nextStats.commits, topLanguage: nextStats.topLanguage },
      });
    } catch (err) {
      setSyncError(err.message || 'Could not sync GitHub repositories.');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <StepLayout step={2} back="/connect" next={() => navigate('/polish')} nextLabel="Continue to AI polish" nextDisabled={!selected.length && !hasGithubData}
      note={`${selected.length} repositories will appear on your portfolio.`}>
      <section className="card profile-card">
        <span className="avatar avatar-lg">{profile.avatarUrl ? <img src={profile.avatarUrl} alt={`${profile.name} avatar`} /> : profile.initials}</span>
        <div className="grow">
          <h2>{profile.name}</h2>
          <div className="mono muted small">@{username}</div>
          <div className="small muted">GitHub bio: "{profile.bio}" <span className="badge badge-lime">AI can improve this</span></div>
        </div>
        <button className="btn btn-outline btn-sm" type="button" onClick={resync} disabled={!githubConnected || syncing} title={!githubConnected ? 'Connect GitHub before syncing repositories.' : undefined}>
          <RefreshCw size={14} className={syncing ? 'spin' : ''} /> {syncing ? 'Syncing...' : githubConnected ? 'Sync GitHub' : 'Sync unavailable'}
        </button>
      </section>
      {!githubConnected && <div className="between card review-connect-prompt">
        <p className="error small">{githubImported ? 'GitHub is disconnected. Reconnect to sync your latest repositories.' : 'Connect GitHub to load your repositories and start building your portfolio.'}</p>
        <button className="btn btn-primary btn-sm" type="button" onClick={() => navigate('/connect')}>
          <Github size={14} /> {githubImported ? 'Reconnect GitHub' : 'Connect GitHub'}
        </button>
      </div>}
      {githubImported && !githubConnected && <p className="muted small">Showing your last imported repositories. Reconnect GitHub to refresh them.</p>}
      {syncError && <p className="error small" role="alert">{syncError}</p>}
      {githubConnected && <p className="ok small" role="status">Loaded {repoList.length} repositories from GitHub.</p>}
      <section className="grid-4">
        <StatCard label="Public repositories" value={stats?.repos ?? '—'} />
        <StatCard label="Stars earned" value={stats?.stars ?? '—'} />
        <StatCard label="Commits, last 12 months" value={stats?.commits ?? (githubConnected ? 'Not provided by API' : '—')} />
        <StatCard label="Top language" value={stats?.topLanguage ?? '—'} highlight />
      </section>
      <section className="grid-2"><LanguageBar languages={languageList} /><CommitChart data={commitActivity} /></section>
      <section>
        <div className="between"><div><h2>Choose repos to feature</h2><p className="muted small">Tick the projects you want on your portfolio.</p></div>
          <span className="badge mono">{selected.length} of {repoList.length} selected</span></div>
        <div className="grid-3">
          {repoList.map((r) => <RepoCard key={r.id || r.name} repo={r} selected={selected.includes(r.name)} onToggle={toggleRepo} />)}
          {hasGithubData && !repoList.length && <p className="muted">No public repositories were returned for this account.</p>}
          {!hasGithubData && <p className="muted">No repositories are loaded yet. Connect GitHub to import projects.</p>}
        </div>
      </section>
    </StepLayout>
  );
}
