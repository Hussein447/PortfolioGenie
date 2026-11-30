import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

export default function Logo({ light = false }) {
  return (
    <Link to="/" className={`logo ${light ? 'logo-light' : ''}`}>
      <span className="logo-mark"><Sparkles size={18} /></span>
      PortfolioGenie
    </Link>
  );
}
