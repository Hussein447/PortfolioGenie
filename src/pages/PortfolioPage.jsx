import { Link, useParams } from 'react-router-dom';
import { GitBranch, ArrowUpRight } from 'lucide-react';
import PortfolioShell from '../components/PortfolioShell';
import PortfolioNav from '../components/PortfolioNav';
import { usePortfolio } from '../context/PortfolioContext';
import { buildGithubSkills } from '../utils/githubSkills';
import { usePublicPortfolio } from '../hooks/usePublicPortfolio';

export default function PortfolioPage({ mode }) {
  const { slug } = useParams();
  const context = usePortfolio();
  const remote = usePublicPortfolio(slug, mode === 'live');
  const localOwner = Boolean(context.username && context.publish.slug === slug);
  const page = mode === 'preview' ? context : remote.data || (localOwner ? context : null);
  const pageIsOwner = mode === 'preview' || (remote.data?.isOwner ?? localOwner);
  const skills = page && (page.githubConnected || page.githubImported)
    ? buildGithubSkills(page.repositories, page.profileStats, page.savedSkills)
    : buildGithubSkills([], null, page?.savedSkills || []);
  const skillGroups = Object.entries(skills).filter(([, items]) => items.length);

  if (!page && remote.loading) return <main className="pf-load-state container-wide" role="status">Loading portfolio...</main>;
  if (!page) return <main className="pf-load-state container-wide" role="alert"><h1>Portfolio unavailable</h1><p>{remote.error || 'This portfolio could not be loaded.'}</p><Link className="btn btn-outline" to="/">Go to PortfolioGenie</Link></main>;

  const { profile, featured, layout, sections, publish, repositories, profileStats } = page;
  const aboutText = page.aboutText || page.about || page.profile.about;

  return (
    <PortfolioShell mode={mode} slug={slug} portfolio={page} isOwner={pageIsOwner}>
      {({ base }) => (
        <>
          <PortfolioNav mode={mode} slug={slug} isOwner={pageIsOwner}>
            <a href="#about">About</a><a href="#projects">Projects</a>
            {sections.skills && <a href="#skills">Skills</a>}{sections.contact && <a href="#contact">Contact</a>}
          </PortfolioNav>

          <header className="pf-wrap pf-hero">
            <div>
              <span className="mono small accent">{profile.headline || 'DEVELOPER'}</span>
              <h1>{publish.title || `Hi, I'm ${profile.name}.`}</h1>
              <p className="pf-muted">{publish.description}</p>
              <div className="row"><a href="#projects" className="pf-btn pf-btn-accent">View projects</a>
                {profile.username && <a href={profile.githubUrl || `https://github.com/${profile.username}`} className="pf-btn pf-btn-line"><GitBranch size={14} /> GitHub profile</a>}</div>
            </div>
            <div className="pf-profile">
              <span className="avatar avatar-lg">{profile.avatarUrl ? <img src={profile.avatarUrl} alt={`${profile.name} avatar`} /> : profile.initials}</span>
              <div className="grid-2 small"><div className="pf-stat"><strong>{profile.repos}</strong>repositories</div>
                {sections.stars && <div className="pf-stat"><strong>{profile.stars}</strong>stars earned</div>}</div>
            </div>
          </header>

          <section id="about" className="pf-section pf-alt"><div className="pf-wrap pf-about">
            <div><span className="mono small accent">ABOUT</span><h2>Small tools, built carefully.</h2></div>
            <div className="pf-muted"><p>{aboutText || `Welcome to ${profile.name}'s portfolio.`}</p></div></div></section>

          <section id="projects" className="pf-section"><div className="pf-wrap">
            <span className="mono small accent">PROJECTS</span><h2>Selected work</h2>
            <div className={layout === 'grid' ? 'pf-grid' : 'pf-list'}>
              {featured.map((r) => (
                <article key={r.name} className="pf-card">
                  <div className="between"><Link to={`${base}/${r.name}`} className="mono"><strong>{r.name}</strong></Link>{sections.stars && <span className="small pf-muted">{r.stars} stars</span>}</div>
                  <p className="pf-muted small">{r.text}</p>
                  <div className="row">{r.tags.map((t) => <span key={t} className="pf-tag">{t}</span>)}</div>
                  <Link to={`${base}/${r.name}`} className="small accent">View repo <ArrowUpRight size={12} /></Link>
                </article>
              ))}
            </div></div></section>

          {sections.skills && (
            <section id="skills" className="pf-section pf-alt"><div className="pf-wrap">
              <span className="mono small accent">SKILLS</span><h2>What I work with</h2>
              {skillGroups.length ? <div className="pf-skills">{skillGroups.map(([group, items]) => (
                <div key={group}><span className="small pf-muted">{group}</span><div className="row wrap">{items.map((skill) => <span key={skill} className="pf-tag">{skill}</span>)}</div></div>))}</div>
                : <p className="pf-muted">No skills have been added to this portfolio yet.</p>}
            </div></section>
          )}

          {sections.contact && (
            <section id="contact" className="pf-wrap"><div className="pf-cta">
              <div><h2>Let's build something together.</h2><p>Open to freelance projects and full-time roles.</p></div>
              <a className="pf-btn pf-btn-ink" href={profile.email ? `mailto:${profile.email}` : '#about'}>{profile.email || 'Contact me'}</a></div></section>
          )}
        </>
      )}
    </PortfolioShell>
  );
}
