import { API_BASE } from './config';
import { demoCaptions } from './demoai';

/**
 * Client for the Orbit backend (Java serverless): POST /api/caption.
 * Every call is labelled honestly: 'live' when the endpoint answers,
 * 'demo' when the on-device caption writer does the work instead.
 */

async function postJson(path: string, body: unknown): Promise<unknown> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Backend answered ${res.status}`);
  return res.json() as Promise<unknown>;
}

export interface CaptionResult {
  captions: string[];
  /** 'live' when the endpoint answered, 'demo' for the on-device writer. */
  source: 'live' | 'demo';
}

/** Suggest captions for a post — live service when configured, demo writer otherwise. */
export async function suggestCaptions(prompt: string): Promise<CaptionResult> {
  try {
    const data = (await postJson('/api/caption', { prompt })) as {
      captions?: string[];
      suggestions?: string[];
    };
    const captions = data.captions ?? data.suggestions ?? [];
    if (captions.length > 0) return { captions: captions.slice(0, 3), source: 'live' };
    throw new Error('Empty suggestions');
  } catch {
    return { captions: demoCaptions(prompt).map((c) => c.caption), source: 'demo' };
  }
}
