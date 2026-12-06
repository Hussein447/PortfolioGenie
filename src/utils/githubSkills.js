const FRAMEWORKS = [
  ['React', ['reactjs']], ['React Native', ['react native', 'reactnative']], ['React Router', ['react router']],
  ['Next.js', ['nextjs']], ['Vue.js', ['vue', 'vuejs']], ['Nuxt', ['nuxtjs']],
  ['Angular', ['angularjs']], ['Svelte', ['sveltejs']], ['SvelteKit', ['svelte kit']],
  ['Express', ['expressjs']], ['NestJS', ['nest js']], ['Node.js', ['nodejs']],
  ['Django', []], ['Flask', []], ['FastAPI', ['fast api']], ['Laravel', []],
  ['Spring Boot', ['springboot']], ['ASP.NET', ['asp net', 'dotnet']],
  ['Tailwind CSS', ['tailwind', 'tailwindcss']], ['Bootstrap', []], ['Flutter', []],
];

const TOOLS = [
  ['Git', []], ['GitHub Actions', ['github actions']], ['Vite', []], ['Webpack', []],
  ['Docker', []], ['PostgreSQL', ['postgres', 'postgresql']], ['MySQL', []], ['MongoDB', ['mongo']],
  ['Redis', []], ['Firebase', []], ['Supabase', []], ['AWS', ['amazon web services']],
  ['Azure', ['microsoft azure']], ['Figma', []], ['Postman', []],
];

function normalize(value) {
  return String(value || '').toLowerCase().replace(/[._/\\-]+/g, ' ').replace(/[^a-z0-9+# ]/g, ' ').replace(/\s+/g, ' ').trim();
}

function asStrings(value) {
  if (Array.isArray(value)) return value.flatMap((item) => {
    if (typeof item === 'string') return [item];
    if (item && typeof item === 'object') return [item.n || item.N || item.name || item.Name || item.title || item.Title].filter(Boolean);
    return [];
  });
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return asStrings(parsed);
    } catch { /* Treat plain strings as a single value below. */ }
    return value.split(/[,;|]/).map((item) => item.trim()).filter(Boolean);
  }
  return [];
}

function extractMatches(catalog, corpus) {
  const text = ` ${normalize(corpus)} `;
  return catalog.filter(([name, aliases]) => [name, ...aliases].some((term) => {
    const normalized = normalize(term);
    return normalized && text.includes(` ${normalized} `);
  })).map(([name]) => name);
}

export function buildGithubSkills(repositories = [], profileStats = null, savedSkills = []) {
  const languages = new Set();
  const evidence = [];

  for (const repo of repositories) {
    if (repo.language && repo.language !== 'Other') languages.add(repo.language);
    for (const language of asStrings(repo.langs).map((item) => typeof item === 'string' ? item : item.n || item.name)) {
      if (language && language !== 'Other') languages.add(language);
    }

    const metadata = [repo.name, repo.description, repo.readmeSummary, repo.topics, repo.stack, repo.technologies, repo.frameworks, repo.tools, repo.tags];
    evidence.push(...metadata.flatMap(asStrings));
  }

  for (const language of profileStats?.languages || []) {
    if (language?.name && language.name !== 'Other') languages.add(language.name);
  }

  const grouped = { Languages: languages, Frameworks: new Set(), Tools: new Set() };
  for (const skill of savedSkills) {
    const category = String(skill.category || '').toLowerCase();
    const group = category.startsWith('lang') ? 'Languages'
      : category.startsWith('tool') ? 'Tools'
        : category.startsWith('framework') ? 'Frameworks' : null;
    if (group && skill.name) grouped[group].add(skill.name.trim());
  }

  const corpus = evidence.join(' ');
  return {
    Languages: [...grouped.Languages].sort((a, b) => a.localeCompare(b)),
    Frameworks: [...new Set([...extractMatches(FRAMEWORKS, corpus), ...grouped.Frameworks])].sort((a, b) => a.localeCompare(b)),
    Tools: [...new Set([...extractMatches(TOOLS, corpus), ...grouped.Tools])].sort((a, b) => a.localeCompare(b)),
  };
}
