import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, GitBranch } from 'lucide-react';
import PortfolioShell from '../components/PortfolioShell';
import PortfolioNav from '../components/PortfolioNav';
import { usePortfolio } from '../context/PortfolioContext';
import { usePublicPortfolio } from '../hooks/usePublicPortfolio';

export default function ProjectPage({ mode }) {
  const { slug, repo: repoName } = useParams();
  const context = usePortfolio();
  const remote = usePublicPortfolio(slug, mode === 'live');
  const localOwner = Boolean(context.username && context.publish.slug === slug);
  const page = mode === 'preview' ? context : remote.data || (localOwner ? context : null);
  const pageIsOwner = mode === 'preview' || (remote.data?.isOwner ?? localOwner);
  if (!page && remote.loading) return <main className="pf-load-state container-wide" role="status">Loading project...</main>;
  if (!page) return <main className="pf-load-state container-wide" role="alert"><h1>Project unavailable</h1><p>{remote.error || 'This portfolio could not be loaded.'}</p><Link className="btn btn-outline" to="/">Go to PortfolioGenie</Link></main>;
  const { featured, profile, sections } = page;
  const index = featured.findIndex((r) => r.name === repoName);
  if (index === -1) return <Navigate to={mode === 'preview' ? '/preview' : `/p/${slug}`} replace />;
  const repo = featured[index];
  const next = featured[index + 1];

  return (
    <PortfolioShell mode={mode} slug={slug} portfolio={page} isOwner={pageIsOwner}>
      {({ base }) => (
        <div className="pf-wrap pf-project">
          <PortfolioNav mode={mode} slug={slug} isOwner={pageIsOwner}>
            <Link to={base} className="row"><ArrowLeft size={14} /> All projects</Link>
          </PortfolioNav>
          <span className="mono small accent">PROJECT</span>
          <h1>{repo.name}</h1>
          <p className="pf-muted lead">{repo.text}</p>
          <div className="row">
            {(repo.url || profile.username) && <a className="pf-btn pf-btn-accent" href={repo.url || `https://github.com/${profile.username}/${repo.name}`} target="_blank" rel="noreferrer"><GitBranch size={14} /> View on GitHub</a>}
            {repo.liveDemoUrl && <a className="pf-btn pf-btn-line" href={repo.liveDemoUrl} target="_blank" rel="noreferrer">Live demo</a>}
          </div>
          <div className="grid-3 pf-stats">
            {sections.stars && <div className="pf-card"><span className="small pf-muted">Stars</span><strong>{repo.stars}</strong></div>}
            <div className="pf-card"><span className="small pf-muted">Main language</span><strong>{repo.language}</strong></div>
            <div className="pf-card"><span className="small pf-muted">Last updated</span><strong>{repo.updated}</strong></div>
          </div>
          {repo.screenshotUrl ? <img className="pf-shot-image" src={repo.screenshotUrl} alt={`${repo.name} project screenshot`} />
            : <p className="pf-muted small">No project screenshot has been added yet.</p>}
          <div className="pf-detail">
            <div><h2>Overview {repo.readmeSummary && <span className="badge badge-lime">Summarized from README</span>}</h2>
              {repo.overview.map((p) => <p key={p} className="pf-muted">{p}</p>)}
              {!!repo.highlights.length && <><h3>Highlights</h3>
                <ul className="pf-bullets">{repo.highlights.map((h) => <li key={h}>{h}</li>)}</ul></>}</div>
            <div><strong className="small">Tech stack</strong>
              {repo.stack.length ? <div className="row wrap">{repo.stack.map((s) => <span key={s} className="pf-tag">{s}</span>)}</div> : <p className="pf-muted small">No tech stack provided.</p>}
              <strong className="small">Languages</strong>
              {repo.langs.length ? <><div className="lang-bar">{repo.langs.map((l, i) => <span key={l.n} style={{ width: `${l.p}%`, background: i === 0 ? 'var(--accent)' : i === 1 ? '#a78bfa' : '#6b6a99' }} />)}</div>
                {repo.langs.map((l) => <div key={l.n} className="between small pf-muted"><span>{l.n}</span><span>{l.p}%</span></div>)}</> : <p className="pf-muted small">{repo.language || 'Language data unavailable.'}</p>}</div>
          </div>
          <div className="between pf-pager"><Link to={base} className="row accent"><ArrowLeft size={14} /> Back to all projects</Link>
            {next && <Link to={`${base}/${next.name}`} className="row accent">Next: {next.name} <ArrowRight size={14} /></Link>}</div>
        </div>
      )}
    </PortfolioShell>
  );
}
