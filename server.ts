import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { handleCitiesQuery, handleWeatherQuery } from './src/server/weatherService';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json());

  app.get('/api/cities', async (req, res) => {
    const rawQ = typeof req.query.q === 'string' ? req.query.q : '';
    const result = await handleCitiesQuery(rawQ);
    res.status(result.status).json(result.body);
  });

  app.get('/api/weather', async (req, res) => {
    const result = await handleWeatherQuery({
      lat: typeof req.query.lat === 'string' ? req.query.lat : undefined,
      lon: typeof req.query.lon === 'string' ? req.query.lon : undefined,
      q: typeof req.query.q === 'string' ? req.query.q : undefined,
      name: typeof req.query.name === 'string' ? req.query.name : undefined,
      country: typeof req.query.country === 'string' ? req.query.country : undefined,
      region: typeof req.query.region === 'string' ? req.query.region : undefined,
    });
    res.status(result.status).json(result.body);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Weather app server listening on http://localhost:${PORT}`);
  });
}

startServer();
