import { loadGithubConnection } from './githubApi';
import { loadPortfolioProjects, portfolioFromApi } from './portfolioApi';
import { loadPortfolioSkills, normalizePortfolioSkills } from './skillsApi';

const API_ROOT = '/api';

async function get(path) {
  const response = await fetch(`${API_ROOT}${path}`);
  const text = await response.text();
  let payload = null;
  try { payload = text ? JSON.parse(text) : null; } catch { payload = text; }
  if (response.status === 404) return null;
  if (!response.ok) {
    const message = typeof payload === 'object' && payload
      ? payload.message || payload.detail || payload.title || payload.error
      : payload;
    throw new Error(message || `Portfolio request failed (${response.status})`);
  }
  return payload;
}

function unwrapPortfolio(payload) {
  if (Array.isArray(payload)) return payload[0] || null;
  return payload?.portfolio || payload?.data?.portfolio || payload?.data || payload || null;
}

function unwrapUser(payload) {
  return payload?.user || payload?.data?.user || payload?.data || payload || {};
}

function rows(payload, keys = []) {
  if (Array.isArray(payload)) return payload;
  for (const value of [payload?.data, ...keys.map((key) => payload?.[key]), ...keys.map((key) => payload?.data?.[key])]) {
    if (Array.isArray(value)) return value;
  }
  return [];
}

function value(record, ...keys) {
  for (const key of keys) {
    const upper = key[0].toUpperCase() + key.slice(1);
    if (record?.[key] !== undefined && record?.[key] !== null) return record[key];
    if (record?.[upper] !== undefined && record?.[upper] !== null) return record[upper];
  }
  return undefined;
}

function initials(name) {
  return String(name || 'Developer').split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'D';
}

function projectRepo(project, githubRepositories) {
  const repositoryId = value(project, 'repositoryId') ?? value(project?.repository, 'id', 'repositoryId');
  const source = githubRepositories.find((repo) => String(repo.id) === String(repositoryId))
    || project.repository
    || {};
  const name = value(source, 'name') || value(project, 'name') || `Project ${repositoryId || ''}`.trim();
  const description = value(project, 'description') || value(source, 'description') || '';
  return {
    ...source,
    id: source.id ?? repositoryId,
    name,
    text: description,
    description,
    liveDemoUrl: value(project, 'liveDemoUrl') || '',
    screenshotUrl: value(project, 'screenshotUrl') || '',
    displayOrder: value(project, 'displayOrder') ?? 0,
    tags: Array.isArray(source.tags) ? source.tags : [],
    stack: Array.isArray(source.stack) ? source.stack : [],
    langs: Array.isArray(source.langs) ? source.langs : [],
    overview: Array.isArray(source.overview) && source.overview.length ? source.overview : [description || `${name} GitHub repository.`],
    highlights: Array.isArray(source.highlights) ? source.highlights : [],
  };
}

export async function getPortfolioBySlug(slug) {
  const payload = await get(`/Portfolios/slug/${encodeURIComponent(slug)}`);
  return unwrapPortfolio(payload);
}

export async function loadPublicPortfolio(slug, viewerUserId) {
  const portfolio = await getPortfolioBySlug(slug);
  if (!portfolio) throw new Error('Portfolio not found. Check the link and try again.');

  const portfolioData = portfolioFromApi(portfolio) || {};
  const userId = value(portfolio, 'userId');
  const portfolioId = portfolioData.portfolioId || value(portfolio, 'id', 'portfolioId');
  const isOwner = viewerUserId !== null && viewerUserId !== undefined && String(viewerUserId) === String(userId);
  const status = String(value(portfolio, 'status') || '').toLowerCase();
  const visibility = String(value(portfolio, 'visibility') || 'public').toLowerCase();

  if (visibility === 'private' && !isOwner) throw new Error('This portfolio is private.');
  if (!['published', 'public', 'live'].includes(status) && !isOwner) throw new Error('This portfolio has not been published.');

  const [userResult, githubResult, skillsResult, projectResult] = await Promise.allSettled([
    userId && portfolioData.sections?.contact
      ? get(`/Users/${encodeURIComponent(userId)}`).then(unwrapUser)
      : Promise.resolve({}),
    userId ? loadGithubConnection({ apiUserId: userId, auth: null }) : Promise.resolve(null),
    portfolioId ? loadPortfolioSkills(portfolioId, null) : Promise.resolve([]),
    Array.isArray(portfolio.portfolioProjects || portfolio.PortfolioProjects)
      ? Promise.resolve(portfolio.portfolioProjects || portfolio.PortfolioProjects)
      : portfolioId ? loadPortfolioProjects(portfolioId, '') : Promise.resolve([]),
  ]);

  const user = userResult.status === 'fulfilled' ? userResult.value : {};
  const github = githubResult.status === 'fulfilled' ? githubResult.value : null;
  const projects = projectResult.status === 'fulfilled' ? projectResult.value : [];
  const savedSkills = skillsResult.status === 'fulfilled'
    ? skillsResult.value
    : normalizePortfolioSkills(value(portfolio, 'skills') || []);
  const githubUser = github?.githubUser || {};
  const githubRepositories = github?.repositories || [];
  const featured = rows(projects, ['portfolioProjects', 'projects', 'items'])
    .map((project) => projectRepo(project, githubRepositories))
    .sort((a, b) => Number(a.displayOrder) - Number(b.displayOrder));
  const title = portfolioData.publish?.title || value(portfolio, 'pageTitle', 'title') || '';
  const name = value(user, 'fullName', 'name') || githubUser.name || title.split(',')[0].trim() || githubUser.login || 'Developer';
  const showContact = Boolean(portfolioData.sections?.contact);
  const profile = {
    name,
    username: githubUser.login || '',
    initials: initials(name),
    bio: githubUser.bio || value(user, 'headline') || '',
    about: portfolioData.about || '',
    repos: github?.stats?.repos ?? githubRepositories.length,
    stars: github?.stats?.stars ?? githubRepositories.reduce((sum, repo) => sum + (Number(repo.stars) || 0), 0),
    commits: github?.stats?.commits ?? 0,
    topLanguage: github?.stats?.topLanguage || 'Unknown',
    headline: value(user, 'headline') || title.split(',').slice(1).join(',').trim(),
    email: showContact ? (value(user, 'contactEmail') || '') : '',
    avatarUrl: value(user, 'avatarUrl') || githubUser.avatar_url || '',
    githubUrl: githubUser.html_url || (githubUser.login ? `https://github.com/${githubUser.login}` : ''),
  };

  return {
    ...portfolioData,
    portfolioId: String(portfolioId || ''),
    userId: String(userId || ''),
    isOwner,
    published: ['published', 'public', 'live'].includes(status),
    visibility,
    publish: { ...portfolioData.publish, title, slug: value(portfolio, 'slug') || slug },
    about: portfolioData.about || '',
    profile,
    featured,
    repositories: githubRepositories,
    profileStats: github?.stats || null,
    githubConnected: Boolean(github),
    githubImported: Boolean(github),
    savedSkills,
    theme: portfolioData.theme || 'midnight',
    accent: portfolioData.accent || 'lime',
    layout: portfolioData.layout || 'grid',
    sections: {
      stars: portfolioData.sections?.stars ?? true,
      skills: portfolioData.sections?.skills ?? true,
      contact: portfolioData.sections?.contact ?? true,
    },
  };
}
