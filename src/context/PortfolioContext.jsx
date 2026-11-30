import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { profile, repos, aiAbout } from '../data/mockData';

const PortfolioContext = createContext(null);

const initialState = {
  username: '',
  selected: ['taskflow-api', 'weather-lens', 'react-kanban', 'algo-notes'],
  tone: 'professional',
  variant: 0,
  about: null,
  descriptions: {},
  theme: 'midnight',
  accent: 'lime',
  layout: 'grid',
  sections: { stars: true, skills: true, contact: true },
  publish: {
    slug: 'omar-dev',
    title: 'Omar Hassan, Front-end Developer',
    description: 'Front-end developer building fast, accessible React apps. See my projects and get in touch.',
    visibility: 'public',
  },
  published: false,
};

export async function polishRepo(repo, tone) {
  const res = await fetch('/api/polish', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ repo: { name: repo.name, language: repo.language, description: repo.description }, tone }),
  });
  if (!res.ok) throw new Error('Polish request failed');
  const { text } = await res.json();
  return text;
}

export async function polishAbout(about, tone) {
  const res = await fetch('/api/polish-about', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ about, tone }),
  });
  if (!res.ok) throw new Error('Polish request failed');
  const { text } = await res.json();
  return text;
}

export function PortfolioProvider({ children }) {
  const [state, setState] = useState(initialState);

  const update = useCallback((patch) => setState((s) => ({ ...s, ...patch })), []);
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
    const featured = repos.filter((r) => state.selected.includes(r.name))
      .map((r) => ({ ...r, text: state.descriptions[r.name] === 'accepted' ? r.ai : r.description }));
    return {
      ...state, profile, featured, update, updatePublish, updateSections, toggleRepo, setDescription,
      suggestion: aiAbout[state.tone][state.variant % aiAbout[state.tone].length],
      aboutText: state.about ?? profile.about,
    };
  }, [state, update, updatePublish, updateSections, toggleRepo, setDescription]);

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export const usePortfolio = () => {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used inside PortfolioProvider');
  return ctx;
};