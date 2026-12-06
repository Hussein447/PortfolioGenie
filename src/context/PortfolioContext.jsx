import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { profile, repos, aiAbout } from '../data/mockData';

const PortfolioContext = createContext(null);

export function createAccountState(payload, fallback = {}) {
  const account = payload?.user || payload?.account || payload?.data?.user || payload?.data || payload || {};
  const name = account.fullName || account.name || fallback.name || 'Developer';
  const email = account.email || fallback.email || '';
  const slugSource = account.portfolioSlug || account.githubUsername || account.username || name;
  const slug = String(slugSource).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'my-portfolio';
  const headline = account.headline || account.title || '';
  const about = account.about || account.aboutMe || account.bio || headline || '';
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();

  return {
    username: account.githubUsername || account.githubLogin || account.username || slug,
    auth: payload,
    profile: {
      ...profile,
      name,
      username: account.githubUsername || account.githubLogin || '',
      defaultTone: account.defaultTone || account.DefaultTone || 'Professional',
      portfolioLang: account.portfolioLang || account.PortfolioLang || 'English',
      repos: 0,
      stars: 0,
      commits: 0,
      topLanguage: 'Unknown',
      email: account.contactEmail || email,
      headline,
      initials: initials || 'U',
      bio: headline || account.bio || '',
      about,
    },
    publish: {
      ...fallback.publish,
      slug,
      title: `${name}${headline ? `, ${headline}` : ''}`,
      description: headline || `Portfolio of ${name}.`,
    },
  };
}

const initialState = {
  username: '',
  accountUsername: '',
  auth: null,
  apiUserId: null,
  portfolioId: null,
  portfolioSyncError: '',
  githubConnected: false,
  githubImported: false,
  githubSyncError: '',
  githubKeepInSync: false,
  githubAccountId: null,
  repositories: [],
  profileStats: null,
  savedSkills: [],
  skillsSyncError: '',
  projectDetails: {},
  keepLoggedIn: false,
  profile,
  selected: ['taskflow-api', 'weather-lens', 'react-kanban', 'algo-notes'],
  tone: 'professional',
  variant: 0,
  about: null,
  aiSuggestion: null,
  descriptions: {},
  theme: 'midnight',
  accent: 'lime',
  layout: 'grid',
  sections: { stars: true, skills: true, contact: true },
  publish: {
    slug: 'my-portfolio',
    title: 'My portfolio',
    description: 'A portfolio of my work and projects.',
    visibility: 'public',
  },
  published: false,
  freshAccount: false,
};

export function createFreshAccountState(accountState) {
  return {
    ...initialState,
    ...accountState,
    username: '',
    accountUsername: accountState.username,
    auth: null,
    apiUserId: null,
    portfolioId: null,
    portfolioSyncError: '',
    githubConnected: false,
    githubImported: false,
    githubSyncError: '',
    githubKeepInSync: false,
    githubAccountId: null,
    repositories: [],
    profileStats: null,
    savedSkills: [],
    skillsSyncError: '',
    projectDetails: {},
    keepLoggedIn: false,
    profile: {
      ...accountState.profile,
      username: '',
      repos: 0,
      stars: 0,
      commits: 0,
      topLanguage: 'Unknown',
      avatarUrl: '',
      githubUrl: '',
    },
    selected: [],
    tone: 'professional',
    variant: 0,
    aiSuggestion: null,
    descriptions: {},
    theme: 'midnight',
    accent: 'lime',
    layout: 'grid',
    sections: { stars: true, skills: true, contact: true },
    about: accountState.profile.about || null,
    published: false,
    freshAccount: true,
  };
}

const LOCAL_SESSION_KEY = 'portfolio-genie-session';
const TAB_SESSION_KEY = 'portfolio-genie-tab-session';

function loadSavedState() {
  try {
    const saved = localStorage.getItem(LOCAL_SESSION_KEY) || sessionStorage.getItem(TAB_SESSION_KEY);
    if (!saved) return initialState;
    const parsed = JSON.parse(saved);
    if (!parsed.username && !parsed.profile?.email) return initialState;
    return {
      ...initialState,
      ...parsed,
      profile: { ...profile, ...parsed.profile },
      sections: { ...initialState.sections, ...parsed.sections },
      publish: { ...initialState.publish, ...parsed.publish },
    };
  } catch {
    return initialState;
  }
}

export async function polishRepo(repo, tone) {
  const res = await fetch('/api/polish', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ repo: { name: repo.name, language: repo.language, description: repo.description }, tone }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `AI request failed (${res.status})`);
  const { text } = data;
  if (!text?.trim()) throw new Error('AI returned an empty suggestion. Try again.');
  return text;
}

export async function generateAboutSuggestion(profile, projects, tone) {
  const res = await fetch('/api/generate-about', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ profile, projects, tone }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `AI request failed (${res.status})`);
  if (!data.text?.trim()) throw new Error('AI returned an empty suggestion. Try again.');
  return data.text.trim();
}

export function PortfolioProvider({ children }) {
  const [state, setState] = useState(loadSavedState);

  useEffect(() => {
    try {
      if (!state.username && !state.profile?.email) {
        localStorage.removeItem(LOCAL_SESSION_KEY);
        sessionStorage.removeItem(TAB_SESSION_KEY);
        return;
      }

      const storage = state.keepLoggedIn ? localStorage : sessionStorage;
      const otherStorage = state.keepLoggedIn ? sessionStorage : localStorage;
      storage.setItem(state.keepLoggedIn ? LOCAL_SESSION_KEY : TAB_SESSION_KEY, JSON.stringify(state));
      otherStorage.removeItem(state.keepLoggedIn ? TAB_SESSION_KEY : LOCAL_SESSION_KEY);
    } catch {
      // Continue the session in memory when browser storage is unavailable.
    }
  }, [state]);

  const update = useCallback((patch) => setState((s) => ({ ...s, ...patch })), []);
  const logout = useCallback(() => {
    setState((current) => ({ ...current, username: '', auth: null }));
  }, []);
  const clearAccountData = useCallback(() => {
    try {
      localStorage.removeItem(LOCAL_SESSION_KEY);
      sessionStorage.removeItem(TAB_SESSION_KEY);
    } catch {
      // Reset the in-memory account even when browser storage is unavailable.
    }
    setState(initialState);
  }, []);
  const updatePublish = useCallback((patch) => setState((s) => ({ ...s, publish: { ...s.publish, ...patch } })), []);
  const updateSections = useCallback((patch) => setState((s) => ({ ...s, sections: { ...s.sections, ...patch } })), []);
  const toggleRepo = useCallback((name) => setState((s) => ({
    ...s,
    selected: s.selected.includes(name) ? s.selected.filter((n) => n !== name) : [...s.selected, name],
  })), []);
  const setDescription = useCallback((name, status) => setState((s) => ({
    ...s, descriptions: { ...s.descriptions, [name]: status },
  })), []);

  const value = useMemo(() => {
    const hasAccountData = Boolean(state.profile?.email);
    const repositorySource = state.githubConnected || state.githubImported
      ? state.repositories
      : hasAccountData ? [] : repos;
    const featured = repositorySource.filter((r) => state.selected.includes(r.name))
      .map((r) => ({ ...r, ...(state.projectDetails?.[r.name] || {}), text: state.descriptions[r.name] === 'accepted' ? r.ai : r.description }));
    return {
      ...state, repositories: repositorySource, featured, update, logout, clearAccountData, updatePublish, updateSections, toggleRepo, setDescription,
      suggestion: state.aiSuggestion ?? aiAbout[state.tone][state.variant % aiAbout[state.tone].length],
      aboutText: state.about ?? state.aiSuggestion ?? state.profile.about,
    };
  }, [state, update, logout, clearAccountData, updatePublish, updateSections, toggleRepo, setDescription]);

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export const usePortfolio = () => {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used inside PortfolioProvider');
  return ctx;
};
