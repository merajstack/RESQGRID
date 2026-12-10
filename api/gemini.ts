/** Vercel Serverless Function for /api/gemini */

import { processGeminiRequest } from '../src/lib/server/geminiProxy';

interface VercelRequestLike {
  method?: string;
  body?: unknown;
}

interface VercelResponseLike {
  status: (code: number) => { json: (body: unknown) => void };
}

export default async function handler(
  req: VercelRequestLike,
  res: VercelResponseLike
): Promise<void> {
  if (req.method !== 'POST') {
    res.status(405).json({ success: false, error: 'Method not allowed' });
    return;
  }

  try {
    const result = await processGeminiRequest(req.body);
    res.status(result.status).json(result.body);
  } catch {
    res.status(500).json({ success: false, error: 'Internal server error processing request.' });
  }
}
