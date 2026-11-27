/**
 * Hosted caption endpoint for the Orbit web version (Vercel serverless
 * function). Holds the Gemini API key server-side in the GEMINI_API_KEY
 * environment variable so the public web app can suggest captions with
 * live AI without visitors ever seeing or entering a key.
 *
 * The app (lib/ai.ts) posts { prompt } here and reads { captions } back.
 * When no key is configured the endpoint answers 501 and the app falls
 * back to its on-device demo caption writer, labelled DEMO — captions
 * are always available, and nothing is presented as live when it is not.
 */

const GEMINI_URL =
  'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions';
const MODEL = 'gemini-3.5-flash-lite';
const MAX_PROMPT_CHARS = 500;

const SYSTEM_PROMPT = [
  'You write short social media captions for a friendly photo sharing app called Orbit.',
  'Given a short description of a photo moment, reply with exactly 3 caption options.',
  'Each caption on its own line. No numbering, no bullets, no quotes, no hashtags.',
  'Each caption under 90 characters, warm and natural, each one different in tone:',
  'one simple, one playful, one poetic.',
].join(' ');

function parseCaptions(text) {
  return String(text || '')
    .split('\n')
    .map((line) => line.replace(/^[\s\d.)\-•*"]+/, '').replace(/"$/, '').trim())
    .filter((line) => line.length > 0)
    .slice(0, 3);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: { message: 'Method not allowed' } });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY || process.env.Gemini_API_KEY;
  if (!apiKey) {
    res.status(501).json({ error: { message: 'Hosted AI is not configured' } });
    return;
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = null;
    }
  }
  const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
  if (!prompt) {
    res.status(400).json({ error: { message: 'No prompt provided' } });
    return;
  }

  try {
    const upstream = await fetch(GEMINI_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: prompt.slice(0, MAX_PROMPT_CHARS) },
        ],
        temperature: 0.8,
      }),
    });
    if (!upstream.ok) {
      res.status(502).json({ error: { message: 'Upstream request failed' } });
      return;
    }
    const data = await upstream.json();
    const text = data?.choices?.[0]?.message?.content ?? '';
    const captions = parseCaptions(text);
    if (captions.length === 0) {
      res.status(502).json({ error: { message: 'No captions returned' } });
      return;
    }
    res.status(200).json({ captions, source: 'live' });
  } catch {
    res.status(502).json({ error: { message: 'Upstream request failed' } });
  }
}
