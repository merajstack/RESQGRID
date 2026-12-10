/** Vercel Serverless Function for /api/health */

interface VercelResponseLike {
  status: (code: number) => { json: (body: Record<string, unknown>) => void };
}

export default function handler(_req: unknown, res: VercelResponseLike): void {
  res.status(200).json({ status: 'ok', timestamp: Date.now() });
}
