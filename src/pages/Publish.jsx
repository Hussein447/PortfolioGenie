import { Navigate, useNavigate } from 'react-router-dom';
import { Check, Sparkles } from 'lucide-react';
import StepLayout from '../components/StepLayout';
import ChoiceGroup from '../components/ChoiceGroup';
import { usePortfolio } from '../context/PortfolioContext';

const VISIBILITY = [
  { id: 'public', name: 'Public', note: 'Anyone with the link, and search engines.' },
  { id: 'unlisted', name: 'Unlisted', note: 'Only people you send the link to.' },
  { id: 'private', name: 'Private', note: 'Only you, while you keep working.' },
];
const TAKEN = ['admin', 'portfolio', 'genie'];

export default function Publish() {
  const { username, about, featured, descriptions, theme, publish, updatePublish, update } = usePortfolio();
  const navigate = useNavigate();
  if (!username) return <Navigate to="/connect" replace />;

  const slug = publish.slug.toLowerCase().replace(/[^a-z0-9-]/g, '');
  const available = slug.length >= 3 && !TAKEN.includes(slug);
  const described = featured.filter((r) => descriptions[r.name] === 'accepted').length;
  const checklist = [
    [!!about, 'About Me accepted'],
    [described === featured.length, `${described} projects described`],
    [true, `Theme: ${theme[0].toUpperCase() + theme.slice(1)}`],
    [false, <>Add a contact email <a className="link" href="#settings">in Settings</a></>],
  ];

  const publishNow = () => { update({ published: true, publish: { ...publish, slug } }); navigate(`/p/${slug}`); };

  return (
    <StepLayout step={4} back="/theme" next={publishNow} nextLabel="Publish portfolio" nextClass="btn-dark" nextIcon={<Sparkles size={16} />}
      nextDisabled={!available} note="Nothing is public until you publish.">
      <div><h1>Ready to go live</h1><p className="muted">Set your link and visibility, then publish. You can unpublish whenever you want.</p></div>
      <div className="publish-grid">
        <div className="stack">
          <section className="card">
            <h2>Your link</h2>
            <label className="label" htmlFor="slug">Portfolio address</label>
            <div className="input mono"><span className="muted">your-site.app/</span>
              <input id="slug" value={publish.slug} onChange={(e) => updatePublish({ slug: e.target.value })} />
              <span className={available ? 'ok small' : 'bad small'}>{available ? '✓ Available' : 'Not available'}</span></div>
            <label className="label" htmlFor="title">Page title</label>
            <input id="title" className="input" value={publish.title} onChange={(e) => updatePublish({ title: e.target.value })} />
            <div className="between"><label className="label" htmlFor="desc">Short description</label><span className="badge badge-lime"><Sparkles size={11} /> Written by AI</span></div>
            <textarea id="desc" className="input" rows={3} value={publish.description} onChange={(e) => updatePublish({ description: e.target.value })} />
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
            <div className="share"><div className="share-img">omar.dev</div>
              <div className="share-body"><span className="mono tiny muted">your-site.app</span><strong>{publish.title}</strong><p className="muted small">{publish.description}</p></div></div></section>
        </div>
      </div>
    </StepLayout>
  );
}
