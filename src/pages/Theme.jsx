import { Navigate, useNavigate } from 'react-router-dom';
import StepLayout from '../components/StepLayout';
import ThemeCard from '../components/ThemeCard';
import ChoiceGroup from '../components/ChoiceGroup';
import { usePortfolio } from '../context/PortfolioContext';
import { themes, accents } from '../data/mockData';

const LAYOUTS = [{ id: 'grid', name: 'Cards in a grid' }, { id: 'list', name: 'Simple list' }];
const SECTIONS = [['stars', 'Show GitHub stars'], ['skills', 'Show skills'], ['contact', 'Show contact section']];

export default function Theme() {
  const { username, theme, accent, layout, sections, update, updateSections } = usePortfolio();
  const navigate = useNavigate();
  if (!username) return <Navigate to="/connect" replace />;

  return (
    <StepLayout step={4} back="/polish" next={() => navigate('/publish')} nextLabel="Continue to publish"
      note={`Selected: ${themes.find((t) => t.id === theme).name}`}>
      <div><h1>Choose a look</h1><p className="muted">Same content, different feel. You can change the theme any time after publishing.</p></div>
      <div className="theme-layout">
        <div className="theme-grid">
          {themes.map((t) => <ThemeCard key={t.id} theme={t} selected={theme === t.id} onSelect={(id) => update({ theme: id })} />)}
        </div>
        <aside className="card customize">
          <h2>Customize</h2>
          <strong className="small">Accent color</strong>
          <ChoiceGroup name="accent" options={accents} value={accent} onChange={(v) => update({ accent: v })} />
          <strong className="small">Project layout</strong>
          <ChoiceGroup name="layout" options={LAYOUTS} value={layout} onChange={(v) => update({ layout: v })} />
          <strong className="small">Sections</strong>
          {SECTIONS.map(([key, label]) => (
            <label key={key} className="row"><input type="checkbox" checked={sections[key]} onChange={(e) => updateSections({ [key]: e.target.checked })} />{label}</label>
          ))}
          <button className="btn btn-outline btn-block" onClick={() => navigate('/preview')}>Preview full page</button>
        </aside>
      </div>
    </StepLayout>
  );
}
