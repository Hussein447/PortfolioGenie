const tones = {
  Professional: "professional and confident",
  Friendly: "warm and friendly",
  Concise: "short and direct",
};

export async function polishText(text, tone = "Professional") {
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
      max_completion_tokens: 1000,
      messages: [
        {
          role: "system",
          content: `Rewrite the user's developer portfolio text in a ${
            tones[tone] || tones.Professional
          } tone. Fix grammar. Do not invent skills or experience. Reply with the rewritten text only.`,
        },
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