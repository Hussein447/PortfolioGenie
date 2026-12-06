import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Check, Sparkles } from 'lucide-react';
import StepLayout from '../components/StepLayout';
import ChoiceGroup from '../components/ChoiceGroup';
import { usePortfolio } from '../context/PortfolioContext';
import { extractApiToken, savePortfolioProjects, saveUserPortfolio } from '../api/portfolioApi';
import { getPortfolioBySlug } from '../api/publicPortfolioApi';

const VISIBILITY = [
  { id: 'public', name: 'Public', note: 'Anyone with the link, and search engines.' },
  { id: 'unlisted', name: 'Unlisted', note: 'Only people you send the link to.' },
  { id: 'private', name: 'Private', note: 'Only you, while you keep working.' },
];
const TAKEN = ['admin', 'portfolio', 'genie'];

export default function Publish() {
  const { username, profile, about, aiSuggestion, suggestion, featured, descriptions, theme, publish, updatePublish, update, apiUserId, portfolioId, auth, accent, layout, sections, githubConnected } = usePortfolio();
  const [generating, setGenerating] = useState(false);
  const [generationError, setGenerationError] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState('');
  const [slugCheck, setSlugCheck] = useState({ slug: '', status: 'idle' });
  const navigate = useNavigate();
  const slug = publish.slug.toLowerCase().replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, '');
  const slugIsValid = slug.length >= 3 && !TAKEN.includes(slug);
  const slugStatus = slugCheck.slug === slug ? slugCheck.status : slugIsValid ? 'checking' : 'invalid';
  const available = slugIsValid && slugStatus === 'available';

  useEffect(() => {
    if (!slugIsValid) {
      setSlugCheck({ slug, status: 'invalid' });
      return undefined;
    }
    let active = true;
    setSlugCheck({ slug, status: 'checking' });
    const timer = window.setTimeout(async () => {
      try {
        const current = await getPortfolioBySlug(slug);
        if (!active) return;
        const currentId = current?.id ?? current?.portfolioId ?? current?.Id ?? current?.PortfolioId;
        const isSamePortfolio = portfolioId && currentId !== undefined && String(currentId) === String(portfolioId);
        setSlugCheck({ slug, status: !current || isSamePortfolio ? 'available' : 'taken' });
      } catch {
        if (active) setSlugCheck({ slug, status: 'error' });
      }
    }, 350);
    return () => { active = false; window.clearTimeout(timer); };
  }, [slug, slugIsValid, portfolioId]);
  if (!username) return <Navigate to="/connect" replace />;
  const described = featured.filter((r) => descriptions[r.name] === 'accepted').length;
  const checklist = [
    [!!(about || aiSuggestion), 'About Me ready'],
    [described === featured.length, `${described} projects described`],
    [true, `Theme: ${theme[0].toUpperCase() + theme.slice(1)}`],
    [!!profile.email, <>Add a contact email <Link className="link" to="/settings">in Settings</Link></>],
  ];

  const publishNow = async () => {
    if (!available) {
      setPublishError(slugStatus === 'taken' ? 'This portfolio address is already in use.' : 'Check that the portfolio address is available before publishing.');
      return;
    }
    setPublishing(true);
    setPublishError('');
    const nextState = {
      username, profile, about: (about || aiSuggestion || suggestion || profile.about || '').trim() || null,
      theme, accent, layout, sections, publish: { ...publish, slug }, published: true, portfolioId,
    };
    try {
      if (apiUserId) {
        const savedId = await saveUserPortfolio(apiUserId, extractApiToken(auth), nextState);
        if (savedId) nextState.portfolioId = savedId;
        if (featured.length) {
          if (!nextState.portfolioId) throw new Error('The API saved the portfolio but did not return its ID, so its selected repositories could not be linked.');
          await savePortfolioProjects(nextState.portfolioId, extractApiToken(auth), featured);
        }
      }
      update({ ...nextState, auth });
      navigate(`/p/${slug}`);
    } catch (err) {
      setPublishError(err.message || 'Could not save your portfolio. Please try again.');
    } finally {
      setPublishing(false);
    }
  };

  const generateDescription = async () => {
    setGenerating(true);
    setGenerationError('');
    try {
      const response = await fetch('/api/generate-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile: { name: profile.name, headline: profile.headline, about: about || profile.about },
          projects: featured.map((repo) => ({
            name: repo.name,
            language: repo.language,
            description: descriptions[repo.name] === 'accepted' ? repo.ai : repo.description,
          })),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'AI could not generate a description.');
      if (!data.text?.trim()) throw new Error('AI returned an empty description. Try again.');
      updatePublish({ description: data.text.trim(), descriptionSource: 'ai' });
    } catch (err) {
      setGenerationError(err.message === 'Failed to fetch'
        ? 'Could not reach the AI server. Start it with “npm run server” and try again.'
        : err.message || 'AI could not generate a description. Try again.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <StepLayout step={4} back="/theme" next={publishNow} nextLabel={publishing ? 'Saving portfolio...' : 'Publish portfolio'} nextClass="btn-dark" nextIcon={<Sparkles size={16} />}
      nextDisabled={!available || publishing} note="Nothing is public until you publish.">
      <div><h1>Ready to go live</h1><p className="muted">Set your link and visibility, then publish. You can unpublish whenever you want.</p></div>
      {publishError && <p className="error" role="alert">{publishError}</p>}
      <div className="publish-grid">
        <div className="stack">
          <section className="card">
            <h2>Your link</h2>
            <label className="label" htmlFor="slug">Portfolio address</label>
            <div className="input mono"><span className="muted">your-site.app/</span>
              <input id="slug" value={publish.slug} onChange={(e) => updatePublish({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-') })} />
              <span className={available ? 'ok small' : 'bad small'}>
                {slugStatus === 'checking' ? 'Checking...' : slugStatus === 'taken' ? 'Already used' : slugStatus === 'error' ? 'Could not verify' : available ? '✓ Available' : 'Not available'}
              </span></div>
            <label className="label" htmlFor="title">Page title</label>
            <input id="title" className="input" value={publish.title} onChange={(e) => updatePublish({ title: e.target.value })} />
            <div className="between"><label className="label" htmlFor="desc">Short description</label>
              <button type="button" className="btn btn-outline btn-sm" onClick={generateDescription} disabled={generating}>
                <Sparkles size={13} /> {generating ? 'Generating...' : publish.descriptionSource === 'ai' ? 'Regenerate with AI' : 'Generate with AI'}
              </button>
            </div>
            {publish.descriptionSource === 'ai' && <span className="badge badge-lime"><Sparkles size={11} /> AI generated</span>}
            <textarea id="desc" className="input" rows={3} value={publish.description} onChange={(e) => updatePublish({ description: e.target.value, descriptionSource: 'manual' })} />
            {generationError && <p className="small error" role="alert">{generationError}</p>}
            <p className="muted small">Shown in search results and when your link is shared.</p>
          </section>
          <section className="card"><h2>Who can see it</h2>
            <ChoiceGroup name="vis" variant="boxed" options={VISIBILITY} value={publish.visibility} onChange={(v) => updatePublish({ visibility: v })} /></section>
        </div>
        <div className="stack">
          <section className="card"><h2>Checklist</h2>
            <ul className="icon-list">{checklist.map(([ok, text], i) => (
              <li key={i}><span className={`check ${ok ? '' : 'check-warn'}`}>{ok ? <Check size={13} /> : '!'}</span>{text}</li>))}</ul></section>
          <section className="card"><h2>Share preview</h2>
            <div className="share"><div className="share-img">{publish.slug}.dev</div>
              <div className="share-body"><span className="mono tiny muted">your-site.app</span><strong>{publish.title}</strong><p className="muted small">{publish.description}</p></div></div></section>
        </div>
      </div>
    </StepLayout>
  );
}
