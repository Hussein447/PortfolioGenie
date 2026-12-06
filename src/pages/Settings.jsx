import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';
import { generateAboutSuggestion, usePortfolio } from '../context/PortfolioContext';
import { extractApiToken, saveUserPortfolio } from '../api/portfolioApi';
import { disconnectGithubAccount, updateGithubSyncPreference } from '../api/githubApi';
import { deleteAccountData } from '../api/accountApi';

export default function Settings() {
  const { username, accountUsername, profile, about, publish, published, keepLoggedIn, update, logout, clearAccountData, apiUserId, portfolioId, auth, theme, accent, layout, sections, portfolioSyncError, githubConnected, githubImported, githubAccountId, githubKeepInSync, featured, descriptions, tone } = usePortfolio();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: profile.name || '',
    headline: profile.headline || '',
    email: profile.email || '',
    about: about || profile.about || '',
    keepLoggedIn,
  });
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [githubSyncSaving, setGithubSyncSaving] = useState(false);
  const [githubSyncError, setGithubSyncError] = useState('');
  const [disconnecting, setDisconnecting] = useState(false);
  const [generatingAbout, setGeneratingAbout] = useState(false);
  const [aboutError, setAboutError] = useState('');
  const [aboutGenerated, setAboutGenerated] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePhrase, setDeletePhrase] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  if (!username) return <Navigate to="/login" replace />;

  const change = (key) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [key]: value }));
    setSaved(false);
    if (key === 'about') setAboutGenerated(false);
  };

  const regenerateAbout = async () => {
    setGeneratingAbout(true);
    setAboutError('');
    setAboutGenerated(false);
    try {
      const text = await generateAboutSuggestion({
        name: form.name.trim() || profile.name,
        headline: form.headline.trim() || profile.headline,
        about: form.about.trim() || profile.bio || profile.about,
      }, featured.map((repo) => ({
        name: repo.name,
        language: repo.language,
        description: descriptions[repo.name] === 'accepted' ? repo.ai : repo.description,
        technologies: repo.stack || repo.tags || [],
      })), tone || 'professional');
      setForm((current) => ({ ...current, about: text }));
      setAboutGenerated(true);
      setSaved(false);
    } catch (err) {
      setAboutError(err.message === 'Failed to fetch'
        ? 'Could not reach the AI service. Start it with “npm run dev” and try again.'
        : err.message || 'AI could not generate an About Me suggestion.');
    } finally {
      setGeneratingAbout(false);
    }
  };

  const changeGithubSync = async (event) => {
    const value = event.target.checked;
    setGithubSyncSaving(true);
    setGithubSyncError('');
    try {
      await updateGithubSyncPreference({ apiUserId, auth, githubAccountId, bio: profile.bio, keepInSync: value });
      update({ githubKeepInSync: value });
    } catch (err) {
      setGithubSyncError(err.message || 'Could not update the GitHub sync preference.');
    } finally {
      setGithubSyncSaving(false);
    }
  };

  const disconnectGithub = async () => {
    setDisconnecting(true);
    setGithubSyncError('');
    try {
      await disconnectGithubAccount({ apiUserId, auth });
      update({
        username: accountUsername || username,
        githubConnected: false,
        githubImported: true,
        githubAccountId: null,
        githubKeepInSync: false,
      });
    } catch (err) {
      setGithubSyncError(err.message || 'Could not disconnect GitHub.');
    } finally {
      setDisconnecting(false);
    }
  };

  const confirmDeleteAccount = async () => {
    if (!apiUserId || deletePhrase.trim() !== 'DELETE' || deleting) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await deleteAccountData(apiUserId, auth);
      clearAccountData();
      navigate('/', { replace: true });
    } catch (err) {
      setDeleteError(err.message || 'The account could not be deleted.');
      setDeleting(false);
    }
  };

  const save = async (event) => {
    event.preventDefault();
    const name = form.name.trim() || profile.name;
    const headline = form.headline.trim();
    const aboutText = form.about.trim();
    update({
      profile: {
        ...profile,
        name,
        headline,
        bio: headline,
        email: form.email.trim(),
        about: aboutText,
        initials: name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase(),
      },
      about: aboutText,
      keepLoggedIn: form.keepLoggedIn,
      publish: {
        ...publish,
        title: `${name}${headline ? `, ${headline}` : ''}`,
      },
    });
    setSaveError('');
    setSaved(true);
    if (apiUserId) {
      try {
        const savedId = await saveUserPortfolio(apiUserId, extractApiToken(auth), {
          profile: { ...profile, name, headline, email: form.email.trim() },
          about: aboutText,
          publish: { ...publish, title: `${name}${headline ? `, ${headline}` : ''}` },
          published,
          theme,
          accent,
          layout,
          sections,
          portfolioId,
        });
        update({ ...(savedId ? { portfolioId: savedId } : {}), portfolioSyncError: '' });
      } catch (err) {
        setSaved(false);
        setSaveError(`Changes are saved in this browser, but the API could not save them: ${err.message}`);
      }
    }
  };

  const backTo = published ? `/p/${publish.slug}` : '/review';

  return (
    <div className="settings-page">
      <header className="settings-header container-wide">
        <Logo />
        <div className="row">
          <Link className="btn btn-outline btn-sm" to={backTo}>Back</Link>
          <button className="btn btn-dark btn-sm" onClick={() => { logout(); navigate('/'); }}>Sign out</button>
        </div>
      </header>
      <main className="settings-content">
        <div>
          <h1>Settings</h1>
          <p className="lead">Update the profile details shown on your portfolio.</p>
          {portfolioSyncError && <p className="error small" role="alert">Saved portfolio sync is unavailable: {portfolioSyncError}</p>}
        </div>
        <form className="card settings-card" onSubmit={save}>
          <label className="label" htmlFor="settings-name">Full name</label>
          <input id="settings-name" className="input" value={form.name} onChange={change('name')} required />
          <label className="label" htmlFor="settings-headline">Professional headline</label>
          <input id="settings-headline" className="input" value={form.headline} onChange={change('headline')} placeholder="For example: Front-end developer" />
          <label className="label" htmlFor="settings-email">Contact email</label>
          <input id="settings-email" className="input" type="email" value={form.email} onChange={change('email')} />
          <div className="between">
            <label className="label" htmlFor="settings-about">About me</label>
            <button className="btn btn-outline btn-sm" type="button" onClick={regenerateAbout} disabled={generatingAbout}>
              {generatingAbout ? 'Generating...' : 'Regenerate with AI'}
            </button>
          </div>
          <textarea id="settings-about" className="input" rows={5} value={form.about} onChange={change('about')} />
          {aboutGenerated && <p className="ok small" role="status">AI draft added. Review it, then save your changes.</p>}
          {aboutError && <p className="error small" role="alert">{aboutError}</p>}
          <label className="row settings-remember">
            <input type="checkbox" checked={form.keepLoggedIn} onChange={change('keepLoggedIn')} />
            Keep me logged in on this device
          </label>
          <div className="row">
            <button className="btn btn-primary" type="submit">Save changes</button>
            {saved && <span className="ok small" role="status">{apiUserId ? 'Changes saved.' : 'Changes saved in this browser.'}</span>}
          </div>
          {saveError && <p className="error small" role="alert">{saveError}</p>}
        </form>
        <section className="card settings-card">
          <h2>GitHub connection</h2>
          {githubConnected ? <>
            <p className="muted">Connected as <span className="mono">@{username}</span>. Only public repositories are synced.</p>
            <label className="row settings-remember">
              <input type="checkbox" checked={githubKeepInSync} disabled={githubSyncSaving} onChange={changeGithubSync} />
              Keep my public repositories in sync automatically
            </label>
            {githubSyncSaving && <span className="muted small" role="status">Updating sync preference...</span>}
            <Link className="btn btn-outline btn-sm" to="/review">Manage repositories</Link>
            <button className="btn btn-outline btn-sm" type="button" disabled={disconnecting} onClick={disconnectGithub}>{disconnecting ? 'Disconnecting...' : 'Disconnect GitHub'}</button>
          </> : <>
            <p className="muted">{githubImported ? 'GitHub is disconnected. Your last imported repositories remain in this browser.' : 'Connect GitHub to import your profile and public repositories.'}</p>
            <Link className="btn btn-outline btn-sm" to="/connect">{githubImported ? 'Reconnect GitHub' : 'Connect GitHub'}</Link>
          </>}
          {githubSyncError && <p className="error small" role="alert">{githubSyncError}</p>}
        </section>
        <section className="card settings-card danger-zone">
          <h2>Delete my account</h2>
          <p className="muted">Permanently remove your account and its saved portfolio, selected projects, skills, repositories, and GitHub connection from the API. This cannot be undone.</p>
          {!deleteOpen ? (
            <button className="btn btn-danger btn-sm" type="button" disabled={!apiUserId} onClick={() => { setDeleteOpen(true); setDeleteError(''); }}>
              Delete my account
            </button>
          ) : (
            <div className="delete-confirm" role="group" aria-labelledby="delete-account-confirm-label">
              <label className="label" id="delete-account-confirm-label" htmlFor="delete-account-confirm">Type DELETE to confirm</label>
              <input id="delete-account-confirm" className="input" value={deletePhrase} onChange={(event) => setDeletePhrase(event.target.value)} autoComplete="off" disabled={deleting} />
              <div className="row wrap">
                <button className="btn btn-danger btn-sm" type="button" onClick={confirmDeleteAccount} disabled={!apiUserId || deletePhrase.trim() !== 'DELETE' || deleting}>
                  {deleting ? 'Deleting account...' : 'Permanently delete account'}
                </button>
                <button className="btn btn-outline btn-sm" type="button" onClick={() => { setDeleteOpen(false); setDeletePhrase(''); setDeleteError(''); }} disabled={deleting}>Cancel</button>
              </div>
              {!apiUserId && <p className="error small" role="alert">The API user ID is unavailable, so account deletion cannot be sent.</p>}
              {deleteError && <p className="error small" role="alert">{deleteError}</p>}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
