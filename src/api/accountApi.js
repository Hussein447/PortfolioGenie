import { extractApiToken } from './portfolioApi';

const API_ROOT = '/api';

async function request(path, { token, allowNotFound = false, ...options } = {}) {
  const headers = new Headers(options.headers || {});
  if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', /^Bearer\s/i.test(token) ? token : `Bearer ${token}`);

  const response = await fetch(`${API_ROOT}${path}`, { ...options, headers });
  const text = await response.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (response.status === 404 && allowNotFound) return null;
  if (!response.ok) {
    const message = typeof data === 'object' && data
      ? data.message || data.detail || data.title || data.error
      : data;
    throw new Error(message || `Account API request failed (${response.status})`);
  }
  return data;
}

function asList(payload, keys = []) {
  if (Array.isArray(payload)) return payload;
  const candidates = [payload?.data, ...keys.map((key) => payload?.[key]), ...keys.map((key) => payload?.data?.[key])];
  for (const value of candidates) {
    if (Array.isArray(value)) return value;
  }
  const record = candidates.find((value) => value && typeof value === 'object' && (value.id != null || value.Id != null))
    || payload;
  return record && typeof record === 'object' && (record.id != null || record.Id != null) ? [record] : [];
}

function idOf(record, ...keys) {
  for (const key of ['id', 'Id', ...keys]) {
    if (record?.[key] !== undefined && record[key] !== null && record[key] !== '') return String(record[key]);
  }
  return null;
}

async function list(path, token, keys = []) {
  const result = await request(path, { token, allowNotFound: true });
  return asList(result, keys);
}

async function remove(path, token) {
  await request(path, { method: 'DELETE', token, allowNotFound: true });
}

export async function deleteAccountData(userId, auth) {
  if (!userId) throw new Error('Your API user ID is missing. Sign in again before deleting the account.');
  const token = extractApiToken(auth);
  const encodedUserId = encodeURIComponent(userId);

  const [portfolios, githubAccounts] = await Promise.all([
    list(`/Portfolios/user/${encodedUserId}`, token, ['portfolios', 'portfolio', 'items']),
    list(`/GithubAccounts/user/${encodedUserId}`, token, ['githubAccounts', 'githubAccount', 'accounts', 'account', 'items']),
  ]);

  const portfolioRecords = [];
  for (const portfolio of portfolios) {
    const portfolioId = idOf(portfolio, 'portfolioId', 'PortfolioId');
    if (!portfolioId) continue;
    const [projects, skills] = await Promise.all([
      list(`/PortfolioProjects/portfolio/${encodeURIComponent(portfolioId)}`, token, ['projects', 'items']),
      list(`/Skills/portfolio/${encodeURIComponent(portfolioId)}`, token, ['skills', 'items']),
    ]);
    portfolioRecords.push({ portfolioId, projects, skills });
  }

  const repositoryRecords = [];
  for (const account of githubAccounts) {
    const githubAccountId = idOf(account, 'githubAccountId', 'GithubAccountId', 'accountId');
    if (!githubAccountId) continue;
    const repositories = await list(`/Repositories/account/${encodeURIComponent(githubAccountId)}`, token, ['repositories', 'items']);
    repositoryRecords.push(...repositories);
  }

  const removeStep = async (path, description) => {
    try {
      await remove(path, token);
    } catch (error) {
      throw new Error(`Stopped while deleting ${description}: ${error.message}. Some data may already have been removed; the account itself was not deleted.`);
    }
  };

  for (const portfolio of portfolioRecords) {
    for (const project of portfolio.projects) {
      const projectId = idOf(project, 'portfolioProjectId', 'PortfolioProjectId');
      if (projectId) await removeStep(`/PortfolioProjects/${encodeURIComponent(projectId)}`, 'a portfolio project');
    }
    for (const skill of portfolio.skills) {
      const skillId = idOf(skill, 'skillId', 'SkillId');
      if (skillId) await removeStep(`/Skills/${encodeURIComponent(skillId)}`, 'a portfolio skill');
    }
    await removeStep(`/Portfolios/${encodeURIComponent(portfolio.portfolioId)}/user/${encodedUserId}`, 'a portfolio');
  }

  for (const repository of repositoryRecords) {
    const repositoryId = idOf(repository, 'repositoryId', 'RepositoryId');
    if (repositoryId) await removeStep(`/Repositories/${encodeURIComponent(repositoryId)}`, 'a GitHub repository record');
  }

  if (githubAccounts.length) {
    await removeStep(`/GithubAccounts/user/${encodedUserId}/disconnect`, 'the GitHub connection');
  }

  await removeStep(`/Users/${encodedUserId}`, 'the user account');
}
