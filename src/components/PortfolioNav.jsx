import { Link, useNavigate } from 'react-router-dom';
import { usePortfolio } from '../context/PortfolioContext';

export default function PortfolioNav({ mode, slug, isOwner: ownerOverride, children }) {
  const { username, publish, logout } = usePortfolio();
  const navigate = useNavigate();
  const isOwner = mode === 'preview' || (ownerOverride ?? (!!username && publish.slug === slug));

  return (
    <nav className="pf-nav pf-wrap">
      <div className="row gap-lg small">{children}</div>
      {isOwner && (
        <div className="row portfolio-nav-actions">
          <Link to="/settings">Settings</Link>
          <button type="button" onClick={() => { logout(); navigate('/'); }}>Sign out</button>
        </div>
      )}
    </nav>
  );
}
