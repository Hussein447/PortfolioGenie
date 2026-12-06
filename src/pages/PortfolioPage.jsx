import { Link, useParams } from 'react-router-dom';
import { GitBranch, ArrowUpRight } from 'lucide-react';
import PortfolioShell from '../components/PortfolioShell';
import PortfolioNav from '../components/PortfolioNav';
import { usePortfolio } from '../context/PortfolioContext';
import { skills } from '../data/mockData';

export default function PortfolioPage({ mode }) {
  const { slug } = useParams();
  const { profile, aboutText, featured, layout, sections, publish } = usePortfolio();

  return (
    <PortfolioShell mode={mode} slug={slug}>
      {({ base }) => (
        <>
          <PortfolioNav mode={mode} slug={slug}>
            <a href="#about">About</a><a href="#projects">Projects</a>
            {sections.skills && <a href="#skills">Skills</a>}{sections.contact && <a href="#contact">Contact</a>}
          </PortfolioNav>

          <header className="pf-wrap pf-hero">
            <div>
              <span className="mono small accent">{profile.headline || 'DEVELOPER'}</span>
              <h1>{publish.title || `Hi, I'm ${profile.name}.`}</h1>
              <p className="pf-muted">{publish.description}</p>
              <div className="row"><a href="#projects" className="pf-btn pf-btn-accent">View projects</a>
                <a href={`https://github.com/${profile.username}`} className="pf-btn pf-btn-line"><GitBranch size={14} /> GitHub profile</a></div>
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
              <div className="pf-skills">{Object.entries(skills).map(([group, items]) => (
                <div key={group}><span className="small pf-muted">{group}</span><div className="row wrap">{items.map((s) => <span key={s} className="pf-tag">{s}</span>)}</div></div>))}</div></div></section>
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
