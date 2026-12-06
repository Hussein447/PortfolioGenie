import { Link } from 'react-router-dom';
import { accents } from '../data/mockData';
import { usePortfolio } from '../context/PortfolioContext';

export default function PortfolioShell({ mode, slug, children }) {
  const { theme, accent, profile, username, publish } = usePortfolio();
  const color = accents.find((a) => a.id === accent).color;
  const base = mode === 'preview' ? '/preview' : `/p/${slug}`;
  const canEdit = mode === 'preview' || (!!username && publish.slug === slug);
  return (
    <div id="top" className="pf" data-theme={theme} style={{ '--accent': color }}>
      {canEdit && <div className="pf-urlbar"><Link to="/theme" className="pf-btn pf-btn-accent small">Back to editor</Link></div>}
      {children({ base, name: profile.username })}
      <footer className="pf-footer">
        <span>{profile.name}</span><span>Made with PortfolioGenie</span>
      </footer>
    </div>
  );
}
