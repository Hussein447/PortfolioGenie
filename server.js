import 'dotenv/config';
import express from 'express';
import { generateAboutSuggestion, generatePortfolioDescription, polishText } from './ai.js';

const app = express();
app.use(express.json());

// بيوحد شكل النبرة: friendly => Friendly
const fixTone = (t = '') => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase();

async function sendPolished(res, text, tone) {
  try {
    res.json({ text: await polishText(text, fixTone(tone)) });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'AI request failed' });
  }
}

app.post('/api/polish', async (req, res) => {
  const { repo, tone } = req.body;
  if (!repo) return res.status(400).json({ error: 'repo is required' });

  const text = `Project name: ${repo.name}. Language: ${repo.language || 'not specified'}. Description: ${repo.description || 'none'}. Write it as a project description of one or two sentences.`;
  await sendPolished(res, text, tone);
});

app.post('/api/generate-description', async (req, res) => {
  const { profile, projects = [] } = req.body;
  if (!profile?.name) return res.status(400).json({ error: 'profile.name is required' });

  try {
    const text = await generatePortfolioDescription(profile, projects);
    res.json({ text });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'AI description generation failed' });
  }
});

app.post('/api/generate-about', async (req, res) => {
  const { profile, projects = [], tone } = req.body;
  if (!profile?.name) return res.status(400).json({ error: 'profile.name is required' });

  try {
    const text = await generateAboutSuggestion(profile, projects, fixTone(tone || 'Professional'));
    res.json({ text });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'AI could not generate an About Me suggestion' });
  }
});

app.listen(3005, () => console.log('API running on http://localhost:3005'));
