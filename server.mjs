import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const distDir = path.join(__dirname, 'dist');
const indexHtml = path.join(distDir, 'index.html');

// Health check endpoint for Render / load balancers
app.get('/healthz', (_req, res) => {
  res.status(200).json({ ok: true });
});

// Serve built static assets
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir, { maxAge: '1h' }));
}

// SPA fallback for all non-asset routes
app.get('*', (req, res) => {
  if (fs.existsSync(indexHtml)) {
    res.sendFile(indexHtml);
    return;
  }
  res.status(503).send('Application build not found. Run npm run build first.');
});

app.listen(PORT, HOST, () => {
  console.log(`Indian Public School portal listening on http://${HOST}:${PORT}`);
});
