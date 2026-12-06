const API_ROOT = '/api';

export function extractApiAccount(payload) {
  return payload?.user || payload?.account || payload?.data?.user || payload?.data || payload || {};
}

export function extractApiUserId(payload) {
  const account = extractApiAccount(payload);
  const id = account.id ?? account.userId ?? account.userID ?? account.user_id;
  return id === null || id === undefined || id === '' ? null : String(id);
}

export function extractApiToken(payload) {
  const account = extractApiAccount(payload);
  return payload?.token || payload?.accessToken || payload?.jwt || account.token || account.accessToken || account.jwt || '';
}

async function request(path, { token, ...options } = {}) {
  const headers = new Headers(options.headers || {});
  if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', /^Bearer\s/i.test(token) ? token : `Bearer ${token}`);

  const response = await fetch(`${API_ROOT}${path}`, { ...options, headers });
  const bodyText = await response.text();
  let body = null;
  try { body = bodyText ? JSON.parse(bodyText) : null; } catch { body = bodyText; }

  if (response.status === 404 && options.allowNotFound) return null;
  if (!response.ok) {
    const message = typeof body === 'object' && body
      ? body.message || body.detail || body.title || body.error
      : body;
    throw new Error(message || `Portfolio API request failed (${response.status})`);
  }
  return body;
}

export async function loadUserPortfolio(userId, token) {
  const result = await request(`/Portfolios/user/${encodeURIComponent(userId)}`, { token, allowNotFound: true });
  if (Array.isArray(result)) return result[0] || null;
  if (Array.isArray(result?.data)) return result.data[0] || null;
  return result?.portfolio || result?.data?.portfolio || result?.data || result || null;
}

export function portfolioFromApi(portfolio) {
  if (!portfolio || typeof portfolio !== 'object') return null;
  const get = (...keys) => keys.map((key) => portfolio[key] ?? portfolio[key[0].toUpperCase() + key.slice(1)]).find((value) => value !== undefined);
  const id = get('id', 'portfolioId');
  const status = String(get('status') || '').toLowerCase();
  const rawTheme = get('theme');
  const normalizedTheme = typeof rawTheme === 'string' ? rawTheme.toLowerCase() : '';
  const theme = ['midnight', 'paper', 'violet', 'mono', 'terminal', 'sunrise'].includes(normalizedTheme) ? normalizedTheme : undefined;
  const rawAccent = get('accentColor', 'accent');
  const accentKey = typeof rawAccent === 'string' ? rawAccent.toLowerCase() : '';
  const accent = ({ lime: 'lime', '#d4f55a': 'lime', lavender: 'lavender', '#a78bfa': 'lavender', coral: 'coral', '#ff7a59': 'coral' })[accentKey];
  return {
    portfolioId: id === undefined || id === null ? null : String(id),
    published: ['published', 'public', 'live'].includes(status),
    publish: {
      slug: get('slug') || undefined,
      title: get('pageTitle', 'title') || undefined,
      description: get('shortDescription', 'description') || '',
      visibility: get('visibility') || undefined,
    },
    about: get('aboutMe', 'about') || null,
    theme,
    accent,
    layout: ['grid', 'list'].includes(String(get('projectLayout', 'layout') || '').toLowerCase())
      ? String(get('projectLayout', 'layout')).toLowerCase()
      : undefined,
    sections: {
      stars: get('showStars') ?? undefined,
      skills: get('showSkills') ?? undefined,
      contact: get('showContact') ?? undefined,
    },
  };
}

export async function saveUserPortfolio(userId, token, state) {
  const payload = {
    ...(state.portfolioId ? { id: Number(state.portfolioId) || state.portfolioId } : {}),
    slug: state.publish.slug,
    pageTitle: state.publish.title,
    shortDescription: state.publish.description || '',
    aboutMe: state.about || state.profile.about || '',
    theme: state.theme,
    accentColor: state.accent,
    projectLayout: state.layout,
    showStars: Boolean(state.sections?.stars),
    showSkills: Boolean(state.sections?.skills),
    showContact: Boolean(state.sections?.contact),
    visibility: state.publish.visibility || 'public',
    status: state.published ? 'Published' : 'Draft',
  };
  const method = state.portfolioId ? 'PUT' : 'POST';
  const result = await request(`/Portfolios/user/${encodeURIComponent(userId)}`, {
    method,
    token,
    body: JSON.stringify(payload),
  });
  const saved = result?.portfolio || result?.data?.portfolio || result?.data || result || {};
  let id = saved.id ?? saved.portfolioId ?? payload.id;
  if ((id === null || id === undefined) && method === 'POST') {
    const fetched = await loadUserPortfolio(userId, token).catch(() => null);
    id = fetched?.id ?? fetched?.portfolioId;
  }
  return id === null || id === undefined ? null : String(id);
}

export async function saveUserProfile(userId, token, profile) {
  if (!userId) return;
  return request('/Users', {
    method: 'PUT',
    token,
    body: JSON.stringify({
      id: Number(userId) || userId,
      fullName: profile.name,
      headline: profile.headline || null,
      contactEmail: profile.email || null,
      avatarUrl: profile.avatarUrl || null,
      defaultTone: profile.defaultTone || 'Professional',
      portfolioLang: profile.portfolioLang || 'English',
    }),
  });
}

export async function savePortfolioProjects(portfolioId, token, repositories) {
  const current = await request(`/PortfolioProjects/portfolio/${encodeURIComponent(portfolioId)}`, {
    token,
    allowNotFound: true,
  });
  const existing = Array.isArray(current)
    ? current
    : Array.isArray(current?.data) ? current.data
      : Array.isArray(current?.projects) ? current.projects
        : Array.isArray(current?.data?.projects) ? current.data.projects
          : Array.isArray(current?.items) ? current.items
            : Array.isArray(current?.data?.items) ? current.data.items : [];
  const desired = repositories.map((repo, index) => {
    const repositoryId = repo.id ?? repo.repositoryId;
    if (repositoryId === null || repositoryId === undefined || repositoryId === '') {
      throw new Error(`The imported repository “${repo.name}” has no API ID. Sync GitHub again before publishing.`);
    }
    return { repo, index, repositoryId: Number(repositoryId) || repositoryId };
  });
  const desiredIds = new Set(desired.map(({ repositoryId }) => String(repositoryId)));
  const existingByRepository = new Map(existing.map((project) => [
    String(project.repositoryId ?? project.RepositoryId ?? project.repository?.id ?? project.Repository?.Id ?? ''),
    project,
  ]));

  for (const item of desired) {
    const dto = {
      portfolioId: Number(portfolioId) || portfolioId,
      repositoryId: item.repositoryId,
      description: item.repo.text || item.repo.description || '',
      liveDemoUrl: item.repo.liveDemoUrl || null,
      screenshotUrl: item.repo.screenshotUrl || null,
      displayOrder: item.index,
    };
    const old = existingByRepository.get(String(item.repositoryId));
    if (old) {
      const id = old.id ?? old.Id;
      await request('/PortfolioProjects', {
        method: 'PUT',
        token,
        body: JSON.stringify({ id, description: dto.description, liveDemoUrl: dto.liveDemoUrl, screenshotUrl: dto.screenshotUrl, displayOrder: dto.displayOrder }),
      });
    } else {
      await request('/PortfolioProjects', { method: 'POST', token, body: JSON.stringify(dto) });
    }
  }

  for (const project of existing) {
    const repositoryId = String(project.repositoryId ?? project.RepositoryId ?? project.repository?.id ?? project.Repository?.Id ?? '');
    const id = project.id ?? project.Id;
    if (id !== null && id !== undefined && !desiredIds.has(repositoryId)) {
      await request(`/PortfolioProjects/${encodeURIComponent(id)}`, { method: 'DELETE', token });
    }
  }
}

export async function loadPortfolioProjects(portfolioId, token) {
  if (!portfolioId) return null;
  const result = await request(`/PortfolioProjects/portfolio/${encodeURIComponent(portfolioId)}`, {
    token,
    allowNotFound: true,
  });
  if (result === null) return null;
  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.projects)) return result.projects;
  if (Array.isArray(result?.data?.projects)) return result.data.projects;
  if (Array.isArray(result?.items)) return result.items;
  if (Array.isArray(result?.data?.items)) return result.data.items;
  return [];
}
