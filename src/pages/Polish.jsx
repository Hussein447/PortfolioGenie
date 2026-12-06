import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import StepLayout from '../components/StepLayout';
import ToneButtons from '../components/ToneButtons';
import ProjectPolishItem from '../components/ProjectPolishItem';
import { usePortfolio, generateAboutSuggestion } from '../context/PortfolioContext';

export default function Polish() {
  const { username, profile, tone, variant, suggestion, about, featured, descriptions, update, setDescription } = usePortfolio();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const regenerate = async () => {
    setLoading(true);
    setError('');
    try {
      const text = await generateAboutSuggestion({
        name: profile.name,
        headline: profile.headline,
        about: about || profile.about,
      }, featured.map((repo) => ({
        name: repo.name,
        language: repo.language,
        description: descriptions[repo.name] === 'accepted' ? repo.ai : repo.description,
        technologies: repo.stack || repo.tags || [],
      })), tone);
      update({ aiSuggestion: text });
    } catch (err) {
      setError(err.message === 'Failed to fetch'
        ? 'Could not reach the AI service. Restart the app with “npm run dev” and try again.'
        : err.message || 'AI could not generate a suggestion. Try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!username) return <Navigate to="/connect" replace />;

  const preview = editing ? draft : about ?? suggestion;
  const words = (editing ? draft : profile.about).trim().split(/\s+/).filter(Boolean).length;
  const tags = [...new Set(featured.flatMap((r) => r.tags))].slice(0, 3);

  const startEdit = () => { setDraft(suggestion); setEditing(true); };
  const saveEdit = () => { update({ about: draft.trim() || null }); setEditing(false); };
  const continueToTheme = () => {
    const aboutToPublish = (editing ? draft : (about || suggestion)).trim();
    update({ about: aboutToPublish || null });
    navigate('/theme');
  };

  return (
    <StepLayout step={3} back="/review" next={continueToTheme} nextLabel="Choose a theme" note="Changes are saved as drafts.">
      <div><h1>Polish your words with AI</h1>
        <p className="muted">Pick a tone, compare it with your original and accept what you like. Nothing goes live until you say so.</p></div>
      <div className="polish-grid">
        <div className="stack">
          <section className="card">
            <div className="between"><h2>About me</h2><span className="mono small muted">{words} words</span></div>
            <strong className="small">Tone</strong>
            <ToneButtons value={tone} onChange={(t) => update({ tone: t, variant: 0, about: null, aiSuggestion: null })} />
            <div className="orig"><span className="mono tiny muted">YOUR ORIGINAL</span><p>{profile.about}</p></div>
            <div className="suggest-box">
              <span className="badge badge-lime"><Sparkles size={11} /> AI SUGGESTION</span>
              {editing
                ? <textarea className="input" rows={4} value={draft} onChange={(e) => setDraft(e.target.value)} />
                : <p>{suggestion}</p>}
              <div className="row">
                {editing
                  ? <><button className="btn btn-primary btn-sm" onClick={saveEdit}>Save</button><button className="btn btn-outline btn-sm" onClick={() => setEditing(false)}>Cancel</button></>
                  : <>
                    <button className="btn btn-primary btn-sm" onClick={() => update({ about: suggestion })}>{about === suggestion ? 'Using this' : 'Use this'}</button>
                    <button className="btn btn-outline btn-sm" onClick={regenerate} disabled={loading}>
                      {loading ? 'Generating...' : 'Regenerate'}
                    </button>
                    <button className="btn btn-soft btn-sm" onClick={startEdit}>Edit by hand</button>
                  </>}
              </div>
              {error && <p className="small" style={{ color: 'crimson' }}>{error}</p>}
            </div>
          </section>
          <section className="card">
            <h2>Project descriptions</h2>
            <div className="stack">
              {featured.slice(0, 3).map((r) => (
                <ProjectPolishItem key={r.name} repo={r} status={descriptions[r.name]}
                  onAccept={() => setDescription(r.name, 'accepted')} onSkip={() => setDescription(r.name, 'skipped')} />
              ))}
            </div>
          </section>
        </div>
        <aside>
          <span className="mono tiny muted">LIVE PREVIEW</span>
          <div className="card-dark preview">
            <span className="mono tiny lime">ABOUT</span>
            <h2>Hi, I'm {profile.name.split(' ')[0]}.</h2>
            <p>{preview}</p>
            <div className="row">{tags.map((t) => <span key={t} className="tag tag-d">{t}</span>)}</div>
          </div>
          <p className="muted small">The preview updates as you change the tone, so you can see exactly what visitors will read.</p>
        </aside>
      </div>
    </StepLayout>
  );
}
