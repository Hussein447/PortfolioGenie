import { extractApiToken } from './portfolioApi';

const API_ROOT = '/api';

async function readJson(response) {
  const text = await response.text();
  let body = null;
  try { body = text ? JSON.parse(text) : null; } catch { body = text; }
  if (!response.ok) {
    const message = typeof body === 'object' && body
      ? body.message || body.detail || body.title || body.error
      : body;
    throw new Error(message || `GitHub sync failed (${response.status})`);
  }
  return body;
}

async function apiRequest(path, { token, ...options } = {}) {
  const headers = new Headers(options.headers || {});
  if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', /^Bearer\s/i.test(token) ? token : `Bearer ${token}`);
  return readJson(await fetch(`${API_ROOT}${path}`, { ...options, headers }));
}

function payloadObject(value) {
  return value?.data?.githubAccount || value?.githubAccount || value?.data?.account || value?.account || value?.data || value || {};
}

function collection(value) {
  if (Array.isArray(value)) return value;
  for (const candidate of [value?.repositories, value?.items, value?.results, value?.data?.repositories, value?.data?.items, value?.data]) {
    if (Array.isArray(candidate)) return candidate;
  }
  return [];
}

function accountId(value) {
  const account = payloadObject(value);
  const id = account.id ?? account.githubAccountId ?? account.accountId ?? account.github_account_id;
  return id === undefined || id === null || id === '' ? null : String(id);
}

function parseLanguages(repo) {
  const raw = repo.languagesJson ?? repo.LanguagesJson;
  if (!raw) {
    const language = repo.language || repo.Language;
    return language ? [{ n: language, p: 100 }] : [];
  }
  try {
    const value = typeof raw === 'string' ? JSON.parse(raw) : raw;
    const entries = Array.isArray(value)
      ? value.map((item) => [item.n || item.name || item.language, Number(item.p ?? item.percentage ?? item.bytes ?? 0)])
      : Object.entries(value).map(([name, amount]) => [name, Number(amount?.bytes ?? amount)]);
    const total = entries.reduce((sum, [, amount]) => sum + amount, 0) || 1;
    return entries.filter(([name]) => name).map(([name, amount]) => ({ n: name, p: Math.round(amount * 100 / total) }));
  } catch { return repo.language || repo.Language ? [{ n: repo.language || repo.Language, p: 100 }] : []; }
}

function mapRepository(repo) {
  const name = repo.name || repo.Name || 'Untitled repository';
  const language = repo.language || repo.Language || 'Other';
  const description = repo.description || repo.Description || repo.readmeSummary || repo.ReadmeSummary || '';
  const topics = repo.topics || repo.Topics || repo.topicNames || repo.TopicNames || [];
  const technologies = repo.technologies || repo.Technologies || repo.techStack || repo.TechStack || [];
  const frameworks = repo.frameworks || repo.Frameworks || [];
  const tools = repo.tools || repo.Tools || [];
  const stack = repo.stack || repo.Stack || [];
  return {
    id: repo.id ?? repo.Id ?? repo.repositoryId ?? repo.RepositoryId ?? null,
    githubRepoId: repo.githubRepoId ?? repo.GithubRepoId ?? repo.githubId ?? null,
    name,
    description,
    readmeSummary: repo.readmeSummary || repo.ReadmeSummary || '',
    language,
    stars: Number(repo.starsCount ?? repo.StarsCount ?? repo.stars ?? repo.StargazersCount ?? 0),
    updated: repo.pushedAt || repo.PushedAt ? new Date(repo.pushedAt || repo.PushedAt).toLocaleDateString() : 'Unknown',
    url: repo.htmlUrl || repo.HtmlUrl || repo.url || '',
    ai: description || `${name} is a ${language} project.` ,
    tags: language === 'Other' ? [] : [language],
    topics,
    technologies,
    frameworks,
    tools,
    stack: Array.isArray(stack) ? stack : stack ? [stack] : language === 'Other' ? [] : [language],
    langs: parseLanguages(repo),
    overview: [description || `${name} GitHub repository.`],
    highlights: [],
  };
}

export function buildGithubStats(user, repositories, syncResult) {
  const languageCounts = new Map();
  for (const repo of repositories) {
    const language = repo.language || 'Other';
    if (language !== 'Other') languageCounts.set(language, (languageCounts.get(language) || 0) + 1);
  }
  const languageTotal = [...languageCounts.values()].reduce((sum, n) => sum + n, 0) || 1;
  const colors = { JavaScript: '#c99a06', TypeScript: '#5b3df5', CSS: '#14122b', Python: '#1f8f6f', Other: '#8c88a6' };
  const languages = [...languageCounts.entries()]
    .map(([name, count]) => ({ name, pct: Math.round(count * 100 / languageTotal), color: colors[name] || '#8c88a6' }))
    .sort((a, b) => b.pct - a.pct);
  const stats = payloadObject(syncResult);
  const topLanguage = languages[0]?.name || 'N/A';
  return {
    repos: repositories.length || Number(user.public_repos ?? user.publicRepos ?? 0),
    stars: repositories.reduce((sum, repo) => sum + repo.stars, 0),
    topLanguage,
    languages,
    commits: stats.commitsLastYear ?? stats.totalCommits ?? stats.commits ?? null,
    commitsByMonth: Array.isArray(stats.commitsByMonth) ? stats.commitsByMonth : Array(12).fill(0),
  };
}

export async function connectAndSyncGithub({ apiUserId, auth, username, keepInSync = false }) {
  if (!apiUserId) throw new Error('Your API user ID was not returned at login. Sign in again before linking GitHub.');
  const handle = username.trim().replace(/^@/, '');
  if (!/^[A-Za-z0-9-]{1,39}$/.test(handle)) throw new Error('Enter a valid GitHub username.');

  const githubResponse = await fetch(`https://api.github.com/users/${encodeURIComponent(handle)}`, {
    headers: { Accept: 'application/vnd.github+json' },
  });
  const githubUser = await readJson(githubResponse);
  if (!githubUser?.id || !githubUser.login) throw new Error('GitHub did not return a valid public profile.');

  const token = extractApiToken(auth);
  const connectResult = await apiRequest(`/GithubAccounts/user/${encodeURIComponent(apiUserId)}/connect`, {
    method: 'POST',
    token,
    body: JSON.stringify({
      githubUserId: githubUser.id,
      username: githubUser.login,
      bio: githubUser.bio || null,
      accessToken: null,
      keepInSync,
    }),
  });

  const query = new URLSearchParams({ githubUsername: githubUser.login });
  let syncResult = null;
  let syncError = '';
  try {
    syncResult = await apiRequest(`/GithubAccounts/user/${encodeURIComponent(apiUserId)}/sync?${query}`, {
      method: 'POST', token,
    });
  } catch (error) {
    syncError = error.message || 'GitHub was linked, but repository sync did not finish.';
  }

  let linkedAccount = payloadObject(connectResult);
  try {
    const linked = await apiRequest(`/GithubAccounts/user/${encodeURIComponent(apiUserId)}`, { token });
    const accounts = collection(linked);
    const match = accounts.find((item) => (item.username || item.Username || '').toLowerCase() === githubUser.login.toLowerCase());
    linkedAccount = match || payloadObject(linked) || linkedAccount;
  } catch { /* The connect response can already include its account identifier. */ }

  const linkedId = accountId(linkedAccount) || accountId(connectResult);
  let repositories = collection(syncResult);
  if (linkedId) {
    try {
      const repositoryResponse = await apiRequest(`/Repositories/account/${encodeURIComponent(linkedId)}`, { token });
      repositories = collection(repositoryResponse);
    } catch (error) {
      if (!repositories.length) syncError = error.message || 'GitHub was linked, but repositories could not be loaded.';
    }
  }
  if (!repositories.length && Number(githubUser.public_repos || 0) > 0) {
    syncError ||= 'GitHub was linked, but the API returned no repositories. Try Sync again in a moment.';
  }

  const mappedRepositories = repositories.map(mapRepository);
  return {
    githubUser,
    githubAccountId: linkedId,
    repositories: mappedRepositories,
    stats: buildGithubStats(githubUser, mappedRepositories, syncResult),
    apiToken: token,
    syncError,
  };
}

export async function loadGithubConnection({ apiUserId, auth }) {
  if (!apiUserId) return null;
  const token = extractApiToken(auth);
  let response;
  try {
    response = await apiRequest(`/GithubAccounts/user/${encodeURIComponent(apiUserId)}`, { token });
  } catch (error) {
    if (/\b404\b/.test(error.message)) return null;
    throw error;
  }
  const accounts = collection(response);
  const record = accounts[0] || payloadObject(response);
  const handle = record.username || record.Username || record.githubUsername || record.GithubUsername;
  if (!handle) return null;

  const linkedId = accountId(record);
  let repositories = [];
  let repositoryError = '';
  if (linkedId) {
    try {
      repositories = collection(await apiRequest(`/Repositories/account/${encodeURIComponent(linkedId)}`, { token })).map(mapRepository);
    } catch (error) {
      repositoryError = error.message || 'Could not load the synced repositories.';
    }
  }

  let githubUser = {
    id: record.githubUserId || record.GithubUserId,
    login: handle,
    name: record.name || record.fullName || handle,
    bio: record.bio || '',
    avatar_url: record.avatarUrl || record.avatar_url || '',
    html_url: `https://github.com/${handle}`,
    public_repos: repositories.length,
  };
  try {
    const publicUser = await readJson(await fetch(`https://api.github.com/users/${encodeURIComponent(handle)}`, {
      headers: { Accept: 'application/vnd.github+json' },
    }));
    githubUser = { ...githubUser, ...publicUser };
  } catch { /* Public profile metadata is optional when stored account data is available. */ }

  return {
    githubUser,
    githubAccountId: linkedId,
    repositories,
    stats: buildGithubStats(githubUser, repositories, null),
    keepInSync: Boolean(record.keepInSync ?? record.KeepInSync),
    repositoryError,
  };
}

export async function syncGithubRepositories({ apiUserId, auth, githubAccountId, username }) {
  if (!apiUserId || !username) throw new Error('Connect a GitHub account before syncing.');
  const token = extractApiToken(auth);
  const query = new URLSearchParams({ githubUsername: username });
  const result = await apiRequest(`/GithubAccounts/user/${encodeURIComponent(apiUserId)}/sync?${query}`, {
    method: 'POST', token,
  });
  if (githubAccountId) {
    const reposResponse = await apiRequest(`/Repositories/account/${encodeURIComponent(githubAccountId)}`, { token });
    const repositories = collection(reposResponse).map(mapRepository);
    return { repositories, stats: buildGithubStats({}, repositories, result) };
  }
  const repositories = collection(result).map(mapRepository);
  if (!repositories.length) throw new Error('The API sync completed, but it did not return a repository list.');
  return { repositories, stats: buildGithubStats({}, repositories, result) };
}

export async function updateGithubSyncPreference({ apiUserId, auth, githubAccountId, bio, keepInSync }) {
  if (!apiUserId) throw new Error('Your API user ID is missing. Sign in again to update GitHub sync.');
  const token = extractApiToken(auth);
  return apiRequest(`/GithubAccounts/user/${encodeURIComponent(apiUserId)}`, {
    method: 'PUT',
    token,
    body: JSON.stringify({
      ...(githubAccountId ? { id: Number(githubAccountId) || githubAccountId } : {}),
      bio: bio || null,
      keepInSync: Boolean(keepInSync),
    }),
  });
}

export async function disconnectGithubAccount({ apiUserId, auth }) {
  if (!apiUserId) throw new Error('Your API user ID is missing. Sign in again to disconnect GitHub.');
  const token = extractApiToken(auth);
  return apiRequest(`/GithubAccounts/user/${encodeURIComponent(apiUserId)}/disconnect`, {
    method: 'DELETE',
    token,
  });
}
