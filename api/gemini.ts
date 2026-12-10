/** Vercel Serverless Function for /api/gemini */

import { processGeminiRequest } from '../src/lib/server/geminiProxy';

export default async function handler(req: any, res: any) {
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
