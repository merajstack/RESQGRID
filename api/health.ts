/** Vercel Serverless Function for /api/health */

export default function handler(_req: any, res: any) {
  res.status(200).json({ status: 'ok', timestamp: Date.now() });
}
