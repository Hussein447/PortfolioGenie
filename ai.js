const tones = {
  Professional: "professional and confident",
  Friendly: "warm and friendly",
  Concise: "short and direct",
};

async function requestGroq(systemPrompt, text, maxCompletionTokens = 1000) {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: "openai/gpt-oss-20b",
      reasoning_effort: "low",
      include_reasoning: false,
      max_completion_tokens: maxCompletionTokens,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: text },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`Groq error ${res.status}: ${await res.text()}`);
  }

  const data = await res.json();
  return data.choices[0].message.content.trim();
}

export async function polishText(text, tone = "Professional") {
  const systemPrompt = `Rewrite the user's developer portfolio text in a ${
    tones[tone] || tones.Professional
  } tone. Fix grammar. Do not invent skills or experience. Reply with the rewritten text only.`;
  return requestGroq(systemPrompt, text);
}

export async function generatePortfolioDescription(profile, projects = []) {
  const systemPrompt = "Write a concise portfolio short description in one or two sentences and no more than 30 words. Use only facts supplied by the user. Do not invent skills, experience, employers, or achievements. If details are limited, keep the description general. Reply with the description only.";
  const source = JSON.stringify({
    name: profile?.name || '',
    headline: profile?.headline || '',
    about: profile?.about || '',
    projects: projects.map(({ name, language, description }) => ({ name, language, description })),
  });
  return requestGroq(systemPrompt, source, 120);
}

export async function generateAboutSuggestion(profile, projects = [], tone = 'Professional') {
  const toneName = tone.charAt(0).toUpperCase() + tone.slice(1).toLowerCase();
  const systemPrompt = `Write a fresh About Me paragraph for a developer portfolio in a ${tones[toneName] || tones.Professional} tone. Write two or three concise first-person sentences. Create the text from the supplied profile and project details; do not ask the user to paste text, apologize, or explain that information is missing. Never invent years of experience, employers, skills, or achievements. Mention a technology only when it appears in the supplied profile or project details. If information is limited, use a simple introduction and invite visitors to explore the listed work. Reply with the paragraph only.`;
  const source = JSON.stringify({
    profile: {
      name: profile?.name || '',
      headline: profile?.headline || '',
      about: profile?.about || '',
    },
    projects: projects.map(({ name, language, description, technologies = [] }) => ({
      name,
      language,
      description,
      technologies,
    })),
  });
  return requestGroq(systemPrompt, source, 180);
}
