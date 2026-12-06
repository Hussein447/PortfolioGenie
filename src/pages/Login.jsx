import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GitBranch } from 'lucide-react';
import Logo from '../components/Logo';
import { createAccountState, usePortfolio } from '../context/PortfolioContext';
import { extractApiToken, extractApiUserId, loadPortfolioProjects, loadUserPortfolio, portfolioFromApi } from '../api/portfolioApi';
import { loadGithubConnection } from '../api/githubApi';
import { loadPortfolioSkills } from '../api/skillsApi';

export default function Login() {
  const { update, profile, publish, published, keepLoggedIn, about, theme, accent, layout, sections, selected, repositories, profileStats, githubConnected, githubImported, accountUsername, savedSkills, projectDetails } = usePortfolio();
  const [form, setForm] = useState(() => ({ email: profile.email || '', password: '', keep: keepLoggedIn ?? true }));
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const change = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Enter a valid email address.');
    if (form.password.length < 8) return setError('Password must be at least 8 characters.');

    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/Authentication/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email.trim(), password: form.password }),
      });
      const responseText = await response.text();
      let data = {};
      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch {
        data = { message: responseText };
      }

      if (!response.ok) {
        const responseMessage = data.message || data.detail || data.title || data.error || '';
        if ([502, 503, 504].includes(response.status) || /<!doctype|<html|ENOTFOUND|ECONNREFUSED/i.test(responseMessage)) {
          throw new Error('The login service is unreachable. The API tunnel may be offline; please try again when it is back online.');
        }
        const validationErrors = data.errors;
        const message = validationErrors
          ? Object.values(validationErrors).flat().join(' ')
          : responseMessage || 'Login failed. Check your email and password.';
        throw new Error(message);
      }

      const email = form.email.trim();
      const isSameAccount = profile.email?.toLowerCase() === email.toLowerCase();
      const apiUserId = extractApiUserId(data);
      const apiToken = extractApiToken(data);
      let remote = null;
      let github = null;
      let remoteSelected = null;
      let portfolioApiAvailable = false;
      let githubApiLoaded = false;
      let portfolioSyncError = '';
      let githubSyncError = '';
      let portfolioSkills = isSameAccount ? savedSkills : [];
      let remoteProjectDetails = isSameAccount ? projectDetails : {};
      let skillsSyncError = '';
      if (apiUserId) {
        try {
          remote = portfolioFromApi(await loadUserPortfolio(apiUserId, apiToken));
          portfolioApiAvailable = true;
        } catch (loadError) {
          // Keep login usable if the account API is temporarily unavailable.
          portfolioSyncError = loadError.message || 'Could not load the saved portfolio from the API.';
        }
        if (remote?.portfolioId) {
          try {
            portfolioSkills = await loadPortfolioSkills(remote.portfolioId, data);
          } catch (skillsError) {
            skillsSyncError = skillsError.message || 'Could not load your saved skills.';
          }
        }
        if (portfolioApiAvailable) {
          try {
            github = await loadGithubConnection({ apiUserId, auth: data });
            githubApiLoaded = true;
            if (github?.repositoryError) githubSyncError = github.repositoryError;
            if (github && remote?.portfolioId) {
              const savedProjects = await loadPortfolioProjects(remote.portfolioId, apiToken);
              if (savedProjects !== null) {
                const savedIds = new Set(savedProjects.map((project) => String(project.repositoryId ?? project.RepositoryId ?? project.repository?.id ?? project.Repository?.Id ?? '')));
                remoteSelected = github.repositories.filter((repo) => savedIds.has(String(repo.id))).map((repo) => repo.name);
                remoteProjectDetails = Object.fromEntries(savedProjects.flatMap((project) => {
                  const repositoryId = project.repositoryId ?? project.RepositoryId ?? project.repository?.id ?? project.Repository?.Id;
                  const repo = github.repositories.find((item) => String(item.id) === String(repositoryId));
                  if (!repo) return [];
                  return [[repo.name, {
                    liveDemoUrl: project.liveDemoUrl ?? project.LiveDemoUrl ?? '',
                    screenshotUrl: project.screenshotUrl ?? project.ScreenshotUrl ?? '',
                  }]];
                }));
              }
            }
          } catch (githubError) {
            githubSyncError = githubError.message || 'Could not load the linked GitHub account.';
          }
        }
      } else portfolioSyncError = 'The login response did not include an API user ID.';
      const rememberedName = isSameAccount
        ? profile.name
        : email.split('@')[0];
      const accountState = createAccountState(data, {
        name: rememberedName,
        email,
        ...(isSameAccount ? { publish } : {}),
      });
      const account = data.user || data.account || data.data?.user || data.data || data;
      update({
        username: accountState.username,
        accountUsername: accountState.username,
        auth: data,
        keepLoggedIn: form.keep,
        profile: {
          ...(isSameAccount ? profile : accountState.profile),
          username: accountState.profile.username,
          name: isSameAccount ? profile.name : account.fullName || account.name || rememberedName,
          email: account.contactEmail || account.email || email,
          headline: account.headline || (isSameAccount ? profile.headline : accountState.profile.headline) || '',
          bio: account.headline || (isSameAccount ? profile.bio : accountState.profile.bio) || '',
          about: account.about || account.aboutMe || account.bio || (isSameAccount ? profile.about : accountState.profile.about) || '',
          initials: (account.fullName || account.name || rememberedName).split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase(),
        },
        publish: {
          ...(isSameAccount ? publish : accountState.publish),
          ...Object.fromEntries(Object.entries(remote?.publish || {}).filter(([, value]) => value !== undefined)),
        },
        apiUserId,
        portfolioId: remote?.portfolioId || null,
        portfolioSyncError,
        githubSyncError,
        ...(!isSameAccount ? {
          githubConnected: false,
          githubImported: false,
          githubKeepInSync: false,
          githubAccountId: null,
          repositories: [],
          profileStats: null,
          savedSkills: [],
          skillsSyncError: '',
          projectDetails: {},
          selected: ['taskflow-api', 'weather-lens', 'react-kanban', 'algo-notes'],
          tone: 'professional',
          variant: 0,
          about: accountState.profile.about || null,
          aiSuggestion: null,
          descriptions: {},
          theme: 'midnight',
          accent: 'lime',
          layout: 'grid',
          sections: { stars: true, skills: true, contact: true },
          published: false,
          freshAccount: !remote,
        } : {}),
        ...(remote?.portfolioId ? { savedSkills: portfolioSkills, skillsSyncError } : {}),
        ...(remote?.portfolioId ? { projectDetails: remoteProjectDetails } : {}),
        ...(github ? {
          username: github.githubUser.login,
          githubConnected: true,
          githubImported: true,
          githubKeepInSync: github.keepInSync,
          githubAccountId: github.githubAccountId,
          repositories: github.repositories,
          profileStats: github.stats,
          profile: {
            ...accountState.profile,
            ...(isSameAccount ? profile : {}),
            username: github.githubUser.login,
            name: github.githubUser.name || github.githubUser.login,
            bio: github.githubUser.bio || '',
            avatarUrl: github.githubUser.avatar_url || '',
            githubUrl: github.githubUser.html_url || `https://github.com/${github.githubUser.login}`,
            repos: github.stats.repos,
            stars: github.stats.stars,
            commits: github.stats.commits,
            topLanguage: github.stats.topLanguage,
          },
          selected: remoteSelected ?? (isSameAccount ? selected : github.repositories.slice(0, 4).map((repo) => repo.name)),
        } : {}),
        ...(!github && !githubImported ? {
          repositories: [],
          profileStats: null,
          selected: [],
          profile: {
            ...accountState.profile,
            ...(isSameAccount ? profile : {}),
            username: '',
            repos: 0,
            stars: 0,
            commits: 0,
            topLanguage: 'Unknown',
            avatarUrl: '',
            githubUrl: '',
          },
        } : {}),
        ...(githubApiLoaded && !github && isSameAccount && githubConnected ? {
          username: accountUsername || accountState.username,
          githubConnected: false,
          githubImported: true,
          githubAccountId: null,
          githubKeepInSync: false,
          repositories,
          profileStats,
        } : {}),
        ...(remote ? {
          published: remote.published,
          about: remote.about ?? (isSameAccount ? about : accountState.profile.about || null),
          theme: remote.theme ?? (isSameAccount ? theme : 'midnight'),
          accent: remote.accent ?? (isSameAccount ? accent : 'lime'),
          layout: remote.layout ?? (isSameAccount ? layout : 'grid'),
          sections: Object.fromEntries(Object.entries(remote.sections || {}).map(([key, value]) => [key, value ?? (isSameAccount ? sections[key] : true)])),
        } : {}),
      });
      const destination = remote
        ? remote.published ? `/p/${remote.publish.slug || publish.slug}` : '/review'
        : isSameAccount && published ? `/p/${publish.slug}` : '/review';
      navigate(destination);
    } catch (err) {
      const message = err.message || '';
      setError(message === 'Failed to fetch' || /ENOTFOUND|ECONNREFUSED|fetch failed/i.test(message)
        ? 'The login service is unreachable. The API tunnel may be offline; please try again when it is back online.'
        : message || 'Could not reach the server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <aside className="login-side">
        <Logo light />
        <div>
          <h1>Your next portfolio is already on GitHub.</h1>
          <p className="lead muted-d">Pick up where you left off. Your drafts, themes and published page are waiting.</p>
          <div className="login-card">
            <div className="between"><span className="mono lime">Your portfolio</span><span className="badge badge-dark">Your projects, in one place</span></div>
            <i className="skel w1" /><i className="skel w2" /><i className="skel w3" />
            <div className="row"><span className="tag tag-d">4 projects</span><span className="tag tag-d">Midnight theme</span><span className="badge badge-lime">AI polished</span></div>
          </div>
        </div>
        <span className="small muted-d">Built with React Hooks, React Router and Design Thinking</span>
      </aside>
      <main className="login-form">
        <form onSubmit={submit} noValidate>
          <h1>Log in</h1>
          <p className="lead muted">Welcome back. Choose how you want to sign in.</p>
          <button type="button" className="btn btn-dark btn-block" onClick={() => navigate('/connect')}><GitBranch size={18} /> Continue with GitHub</button>
          <div className="divider"><span className="small muted">or with email</span></div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" className="input" type="email" placeholder="you@example.com" value={form.email} onChange={change('email')} />
          <div className="between"><label className="label" htmlFor="pw">Password</label><span className="small muted">Password reset isn’t available yet</span></div>
          <input id="pw" className="input" type="password" placeholder="At least 8 characters" value={form.password} onChange={change('password')} />
          <label className="row"><input type="checkbox" checked={form.keep} onChange={change('keep')} /> Keep me logged in</label>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn btn-primary btn-block" type="submit" disabled={loading}>{loading ? 'Logging in...' : 'Log in'}</button>
          <p className="center muted">New to PortfolioGenie? <Link to="/signup" className="link">Create an account</Link></p>
        </form>
      </main>
    </div>
  );
}
