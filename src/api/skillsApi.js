import { extractApiToken } from './portfolioApi';

const API_ROOT = '/api/Skills';

async function request(path, { token, ...options } = {}) {
  const headers = new Headers(options.headers || {});
  if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', /^Bearer\s/i.test(token) ? token : `Bearer ${token}`);
  const response = await fetch(`${API_ROOT}${path}`, { ...options, headers });
  const text = await response.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!response.ok) {
    const message = typeof data === 'object' && data ? data.message || data.detail || data.title || data.error : data;
    throw new Error(message || `Skills request failed (${response.status})`);
  }
  return data;
}

function records(payload) {
  if (Array.isArray(payload)) return payload;
  for (const value of [payload?.data, payload?.skills, payload?.items, payload?.data?.skills, payload?.data?.items]) {
    if (Array.isArray(value)) return value;
  }
  const record = payload?.data?.skill || payload?.skill || payload?.data || payload;
  return record && typeof record === 'object' && (record.name || record.Name) ? [record] : [];
}

export function normalizePortfolioSkills(payload) {
  return records(payload).map((skill) => ({
    id: skill.id ?? skill.skillId ?? skill.Id ?? skill.SkillId,
    name: skill.name ?? skill.Name ?? '',
    category: skill.category ?? skill.Category ?? 'Frameworks',
  })).filter((skill) => skill.name);
}

export async function loadPortfolioSkills(portfolioId, auth) {
  if (!portfolioId) return [];
  const token = extractApiToken(auth);
  return normalizePortfolioSkills(await request(`/portfolio/${encodeURIComponent(portfolioId)}`, { token }));
}

export async function createPortfolioSkill(portfolioId, auth, { name, category }) {
  if (!portfolioId) throw new Error('Save your portfolio before adding skills.');
  const token = extractApiToken(auth);
  return request('', {
    method: 'POST',
    token,
    body: JSON.stringify({ portfolioId: Number(portfolioId) || portfolioId, name, category }),
  });
}

export async function deletePortfolioSkill(skillId, auth) {
  if (skillId === undefined || skillId === null || skillId === '') throw new Error('The saved skill ID is missing.');
  const token = extractApiToken(auth);
  return request(`/${encodeURIComponent(skillId)}`, { method: 'DELETE', token });
}
