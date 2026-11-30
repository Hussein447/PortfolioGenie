import Logo from './Logo';
import Stepper from './Stepper';
import { usePortfolio } from '../context/PortfolioContext';

export default function AppHeader({ step }) {
  const { profile } = usePortfolio();
  return (
    <header className="app-header">
      <Logo />
      <Stepper current={step} />
      <span className="avatar avatar-sm">{profile.initials}</span>
    </header>
  );
}
