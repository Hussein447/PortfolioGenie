import Logo from './Logo';
import Stepper from './Stepper';
import { usePortfolio } from '../context/PortfolioContext';
import { Link, useNavigate } from 'react-router-dom';

export default function AppHeader({ step }) {
  const { profile, logout } = usePortfolio();
  const navigate = useNavigate();
  return (
    <header className="app-header">
      <Logo />
      <Stepper current={step} />
      <div className="row app-header-actions">
        <Link to="/settings" className="link">Settings</Link>
        <button className="btn btn-outline btn-sm" onClick={() => { logout(); navigate('/'); }}>Sign out</button>
        <span className="avatar avatar-sm">{profile.initials}</span>
      </div>
    </header>
  );
}
