/** Express server entry point for Relief Swarm with server-side Gemini API proxy route and Vite middleware. */

import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { processGeminiRequest } from './src/lib/server/geminiProxy';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Request body size limit
  app.use(express.json({ limit: '10kb' }));

  // Simple in-memory rate limiter per IP
  const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
  const RATE_LIMIT_WINDOW_MS = 60000;
  const RATE_LIMIT_MAX = 30;

  app.use('/api/', (req: Request, res: Response, next) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    let record = rateLimitMap.get(ip);
    if (!record || now > record.resetTime) {
      record = { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS };
      rateLimitMap.set(ip, record);
    } else {
      record.count++;
      if (record.count > RATE_LIMIT_MAX) {
        res
          .status(429)
          .json({ success: false, error: 'Rate limit exceeded. Please try again later.' });
        return;
      }
    }
    next();
  });

  // Health check endpoint
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: Date.now() });
  });

  // Gemini API Proxy Route
  app.post('/api/gemini', async (req: Request, res: Response) => {
    try {
      const result = await processGeminiRequest(req.body);
      res.status(result.status).json(result.body);
    } catch {
      res.status(500).json({ success: false, error: 'Internal server error processing request.' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const staticDir = path.resolve(__dirname, 'dist');
    app.use(express.static(staticDir));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(staticDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    process.stdout.write(`Relief Swarm server running on http://0.0.0.0:${PORT}\n`);
  });
}

startServer();
