import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import AppHeader from './AppHeader';

export default function StepLayout({ step, note, back, next, nextLabel, nextIcon, nextClass = 'btn-primary', nextDisabled, children }) {
  const navigate = useNavigate();
  return (
    <div className="step-page">
      <AppHeader step={step} />
      <main className="step-main">{children}</main>
      <footer className="action-bar">
        <span className="muted">{note}</span>
        <div className="row">
          <button className="btn btn-outline" onClick={() => navigate(back)}>Back</button>
          <button className={`btn ${nextClass}`} disabled={nextDisabled} onClick={next}>
            {nextIcon}{nextLabel} {!nextIcon && <ArrowRight size={16} />}
          </button>
        </div>
      </footer>
    </div>
  );
}
