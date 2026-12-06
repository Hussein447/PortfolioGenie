import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, GitBranch } from 'lucide-react';
import PortfolioShell from '../components/PortfolioShell';
import PortfolioNav from '../components/PortfolioNav';
import { usePortfolio } from '../context/PortfolioContext';

export default function ProjectPage({ mode }) {
  const { slug, repo: repoName } = useParams();
  const { featured, profile, sections } = usePortfolio();
  const index = featured.findIndex((r) => r.name === repoName);
  if (index === -1) return <Navigate to={mode === 'preview' ? '/preview' : `/p/${slug}`} replace />;
  const repo = featured[index];
  const next = featured[index + 1];

  return (
    <PortfolioShell mode={mode} slug={slug}>
      {({ base }) => (
        <div className="pf-wrap pf-project">
          <PortfolioNav mode={mode} slug={slug}>
            <Link to={base} className="row"><ArrowLeft size={14} /> All projects</Link>
          </PortfolioNav>
          <span className="mono small accent">PROJECT</span>
          <h1>{repo.name}</h1>
          <p className="pf-muted lead">{repo.text}</p>
          <div className="row">
            <a className="pf-btn pf-btn-accent" href={repo.url || `https://github.com/${profile.username}/${repo.name}`} target="_blank" rel="noreferrer"><GitBranch size={14} /> View on GitHub</a>
            <span className="pf-btn pf-btn-line">[LIVE DEMO URL]</span>
          </div>
          <div className="grid-3 pf-stats">
            {sections.stars && <div className="pf-card"><span className="small pf-muted">Stars</span><strong>{repo.stars}</strong></div>}
            <div className="pf-card"><span className="small pf-muted">Main language</span><strong>{repo.language}</strong></div>
            <div className="pf-card"><span className="small pf-muted">Last updated</span><strong>{repo.updated}</strong></div>
          </div>
          <span className="mono tiny pf-muted">SCREENSHOT</span>
          <div className="pf-shot">[PROJECT SCREENSHOT OR DEMO GIF]</div>
          <div className="pf-detail">
            <div><h2>Overview <span className="badge badge-lime">Summarized from README</span></h2>
              {repo.overview.map((p) => <p key={p} className="pf-muted">{p}</p>)}
              <h3>Highlights</h3>
              <ul className="pf-bullets">{repo.highlights.map((h) => <li key={h}>{h}</li>)}</ul></div>
            <div><strong className="small">Tech stack</strong>
              <div className="row wrap">{repo.stack.map((s) => <span key={s} className="pf-tag">{s}</span>)}</div>
              <strong className="small">Languages</strong>
              <div className="lang-bar">{repo.langs.map((l, i) => <span key={l.n} style={{ width: `${l.p}%`, background: i === 0 ? 'var(--accent)' : i === 1 ? '#a78bfa' : '#6b6a99' }} />)}</div>
              {repo.langs.map((l) => <div key={l.n} className="between small pf-muted"><span>{l.n}</span><span>{l.p}%</span></div>)}</div>
          </div>
          <div className="between pf-pager"><Link to={base} className="row accent"><ArrowLeft size={14} /> Back to all projects</Link>
            {next && <Link to={`${base}/${next.name}`} className="row accent">Next: {next.name} <ArrowRight size={14} /></Link>}</div>
        </div>
      )}
    </PortfolioShell>
  );
}
