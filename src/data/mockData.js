export const profile = {
  name: 'Omar Hassan',
  username: 'omar-dev',
  initials: 'OH',
  bio: 'dev | react | coffee',
  about: 'i am a dev. i like coding and make apps with react and stuff',
  repos: 24,
  stars: 187,
  commits: 612,
  topLanguage: 'JavaScript',
};

export const languages = [
  { name: 'JavaScript', pct: 46, color: '#c99a06' },
  { name: 'TypeScript', pct: 28, color: '#5b3df5' },
  { name: 'CSS', pct: 14, color: '#14122b' },
  { name: 'Python', pct: 8, color: '#1f8f6f' },
  { name: 'Other', pct: 4, color: '#8c88a6' },
];

export const commitsByMonth = [3, 5, 2, 7, 9, 6, 11, 10, 5, 16, 13, 9];

export const langColor = { JavaScript: '#c99a06', TypeScript: '#5b3df5', CSS: '#14122b', Python: '#1f8f6f', Shell: '#8c88a6' };

export const repos = [
  { name: 'taskflow-api', description: 'my todo project', language: 'JavaScript', stars: 64, updated: '2 weeks ago',
    ai: 'A small REST API for managing tasks, built with Node.js and PostgreSQL.',
    tags: ['JavaScript', 'Node.js', 'PostgreSQL'], stack: ['JavaScript', 'Node.js', 'Express', 'PostgreSQL'],
    langs: [{ n: 'JavaScript', p: 82 }, { n: 'SQL', p: 12 }, { n: 'Other', p: 6 }],
    overview: ['taskflow-api is a small backend for creating, updating and completing tasks. It stores data in PostgreSQL and exposes a clear REST interface that a front end can use directly.', 'I built it to practice designing endpoints and structuring a Node.js project so that new features are easy to add.'],
    highlights: ['Create, read, update and delete tasks', 'Relational model in PostgreSQL', 'Clear, consistent error responses'] },
  { name: 'weather-lens', description: 'weather app', language: 'TypeScript', stars: 41, updated: '1 month ago',
    ai: 'A clean weather dashboard in TypeScript that shows the forecast for any city.',
    tags: ['TypeScript', 'React'], stack: ['TypeScript', 'React', 'Vite'],
    langs: [{ n: 'TypeScript', p: 78 }, { n: 'CSS', p: 18 }, { n: 'Other', p: 4 }],
    overview: ['weather-lens shows current conditions and a multi-day forecast for any city you search.', 'It was a chance to practice typed API responses and building small, reusable components.'],
    highlights: ['Search any city', 'Typed API layer', 'Responsive layout'] },
  { name: 'react-kanban', description: 'kanban board practice', language: 'JavaScript', stars: 38, updated: '3 weeks ago',
    ai: 'A drag-and-drop kanban board built with React Hooks.',
    tags: ['JavaScript', 'React Hooks'], stack: ['JavaScript', 'React', 'React Hooks'],
    langs: [{ n: 'JavaScript', p: 84 }, { n: 'CSS', p: 14 }, { n: 'Other', p: 2 }],
    overview: ['react-kanban is a board where you drag cards between columns to track work.', 'I used it to learn state management with hooks without any extra libraries.'],
    highlights: ['Drag and drop cards', 'State kept in custom hooks', 'Saved between visits'] },
  { name: 'dotfiles', description: 'my config files', language: 'Shell', stars: 3, updated: '5 months ago',
    ai: 'My personal shell and editor configuration.', tags: ['Shell'], stack: ['Shell'],
    langs: [{ n: 'Shell', p: 100 }], overview: ['My shell and editor setup.'], highlights: ['Quick setup on a new machine'] },
  { name: 'portfolio-v1', description: 'old website', language: 'CSS', stars: 9, updated: '2 years ago',
    ai: 'My first portfolio website.', tags: ['CSS'], stack: ['HTML', 'CSS'],
    langs: [{ n: 'CSS', p: 100 }], overview: ['My first portfolio website.'], highlights: ['Hand-written CSS'] },
  { name: 'algo-notes', description: 'algorithms notes', language: 'Python', stars: 12, updated: '2 months ago',
    ai: 'Worked examples of core algorithms, written in Python with short explanations.',
    tags: ['Python'], stack: ['Python'],
    langs: [{ n: 'Python', p: 100 }],
    overview: ['algo-notes collects worked examples of core algorithms with short explanations.', 'Writing them down helped me understand each one properly.'],
    highlights: ['Sorting and searching', 'Graphs and trees', 'Short written explanations'] },
];

export const skills = {
  Languages: ['JavaScript', 'TypeScript', 'CSS', 'Python'],
  Frameworks: ['React', 'React Router', 'Node.js'],
  Tools: ['Git', 'Vite', 'PostgreSQL'],
};

export const aiAbout = {
  professional: [
    'Front-end developer focused on building fast, accessible React applications. I care about clean component design and enjoy turning real problems into small, reliable tools.',
    'Front-end developer specialising in React and TypeScript. I build accessible interfaces with maintainable component architecture.',
  ],
  friendly: [
    "Hi! I'm a developer who loves building things with React. I like clean, simple interfaces and turning everyday problems into handy little apps.",
    "I'm a React developer who enjoys making apps that feel simple and nice to use. Coffee helps.",
  ],
  concise: [
    'Front-end developer. React, clean components, small useful tools.',
    'React developer building fast, accessible apps.',
  ],
};

export const themes = [
  { id: 'midnight', name: 'Midnight', note: 'Dark with lime accents' },
  { id: 'paper', name: 'Paper', note: 'Light and calm' },
  { id: 'violet', name: 'Violet', note: 'Bold and colorful' },
  { id: 'mono', name: 'Mono', note: 'Sharp, black and white' },
  { id: 'terminal', name: 'Terminal', note: 'Monospace, green on dark' },
  { id: 'sunrise', name: 'Sunrise', note: 'Warm and friendly' },
];

export const accents = [
  { id: 'lime', name: 'Lime', color: '#d4f55a' },
  { id: 'lavender', name: 'Lavender', color: '#a78bfa' },
  { id: 'coral', name: 'Coral', color: '#ff7a59' },
];
