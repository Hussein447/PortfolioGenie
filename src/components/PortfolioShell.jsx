import { Link } from 'react-router-dom';
import { accents } from '../data/mockData';
import { usePortfolio } from '../context/PortfolioContext';

export default function PortfolioShell({ mode, slug, children }) {
  const { theme, accent, publish, profile } = usePortfolio();
  const color = accents.find((a) => a.id === accent).color;
  const base = mode === 'preview' ? '/preview' : `/p/${slug}`;
  return (
    <div className="pf" data-theme={theme} style={{ '--accent': color }}>
      <div className="pf-urlbar">
        <span className="mono">your-site.app/{mode === 'preview' ? publish.slug : slug}</span>
        {mode === 'preview' && <Link to="/theme" className="pf-btn pf-btn-accent small">Back to editor</Link>}
      </div>
      {children({ base, name: profile.username })}
      <footer className="pf-footer">
        <span>{profile.name}</span><span>Made with PortfolioGenie</span>
      </footer>
    </div>
  );
}
