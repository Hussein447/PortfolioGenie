import { Navigate, useNavigate } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import StepLayout from '../components/StepLayout';
import StatCard from '../components/StatCard';
import LanguageBar from '../components/LanguageBar';
import CommitChart from '../components/CommitChart';
import RepoCard from '../components/RepoCard';
import { usePortfolio } from '../context/PortfolioContext';
import { languages, commitsByMonth, repos } from '../data/mockData';

export default function Review() {
  const { username, profile, selected, toggleRepo } = usePortfolio();
  const navigate = useNavigate();
  if (!username) return <Navigate to="/connect" replace />;

  return (
    <StepLayout step={2} back="/connect" next={() => navigate('/polish')} nextLabel="Continue to AI polish" nextDisabled={!selected.length}
      note={`${selected.length} repositories will appear on your portfolio.`}>
      <section className="card profile-card">
        <span className="avatar avatar-lg">{profile.initials}</span>
        <div className="grow">
          <h2>{profile.name}</h2>
          <div className="mono muted small">@{username}</div>
          <div className="small muted">GitHub bio: "{profile.bio}" <span className="badge badge-lime">AI can improve this</span></div>
        </div>
        <button className="btn btn-outline btn-sm"><RefreshCw size={14} /> Re-sync</button>
      </section>
      <section className="grid-4">
        <StatCard label="Public repositories" value={profile.repos} />
        <StatCard label="Stars earned" value={profile.stars} />
        <StatCard label="Commits, last 12 months" value={profile.commits} />
        <StatCard label="Top language" value={profile.topLanguage} highlight />
      </section>
      <section className="grid-2"><LanguageBar languages={languages} /><CommitChart data={commitsByMonth} /></section>
      <section>
        <div className="between"><div><h2>Choose repos to feature</h2><p className="muted small">Tick the projects you want on your portfolio.</p></div>
          <span className="badge mono">{selected.length} of {repos.length} selected</span></div>
        <div className="grid-3">
          {repos.map((r) => <RepoCard key={r.name} repo={r} selected={selected.includes(r.name)} onToggle={toggleRepo} />)}
        </div>
      </section>
    </StepLayout>
  );
}
