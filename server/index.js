import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import express from 'express';
import { WebSocketServer } from 'ws';

import { advanceVehicle, createFleet, REGIONS, summarizeFleet } from '../shared/fleet.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const distDir = path.join(projectRoot, 'dist');
const PORT = Number(process.env.PORT || 4000);
const TICK_MS = 2000;
const BATCH_SIZE = 14;

const fleet = createFleet(400);
const fleetById = new Map(fleet.map((vehicle) => [vehicle.id, vehicle]));

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '32kb' }));

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self' 'unsafe-inline'",
      "font-src 'self'",
      "img-src 'self' data: https://*.basemaps.cartocdn.com",
      "connect-src 'self' ws: wss:",
      "object-src 'none'",
      "base-uri 'self'",
      "frame-ancestors 'none'",
    ].join('; '),
  );
  next();
});

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    fleetSize: fleet.length,
    tickMs: TICK_MS,
    uptimeSeconds: Math.round(process.uptime()),
    at: new Date().toISOString(),
  });
});

app.get('/api/vehicles', (req, res) => {
  const { status, region } = req.query;
  let result = fleet;
  if (typeof status === 'string' && status !== 'all') {
    result = result.filter((vehicle) => vehicle.status === status);
  }
  if (typeof region === 'string' && region !== 'all') {
    result = result.filter((vehicle) => vehicle.region === region);
  }
  res.json(result);
});

app.get('/api/vehicles/:id', (req, res) => {
  const vehicle = fleetById.get(req.params.id);
  if (!vehicle) {
    return res.status(404).json({ error: 'Vehicle not found' });
  }
  res.json(vehicle);
});

app.get('/api/fleet/summary', (req, res) => {
  res.json(summarizeFleet(fleet));
});

app.get('/api/regions', (req, res) => {
  res.json(REGIONS.map((region) => region.name));
});

app.post('/api/contact', (req, res) => {
  const { name = '', email = '', company = '', topic = 'general', message = '' } =
    req.body ?? {};
  const errors = {};

  if (typeof name !== 'string' || name.trim().length < 2) {
    errors.name = 'Enter your name (at least 2 characters).';
  }
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (typeof message !== 'string' || message.trim().length < 10) {
    errors.message = 'Tell us a little more (at least 10 characters).';
  }
  if (typeof message === 'string' && message.length > 2000) {
    errors.message = 'Keep the message under 2000 characters.';
  }
  if (typeof company === 'string' && company.length > 120) {
    errors.company = 'Company name is too long.';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(422).json({ ok: false, errors });
  }

  // This demo validates and acknowledges messages; it does not send email
  // or persist personal data anywhere.
  res.status(201).json({
    ok: true,
    topic,
    receivedAt: new Date().toISOString(),
  });
});

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Not found' });
});

if (fs.existsSync(distDir)) {
  app.use(
    express.static(distDir, {
      index: false,
      maxAge: '1h',
      setHeaders(res, filePath) {
        if (filePath.endsWith('index.html')) {
          res.setHeader('Cache-Control', 'no-cache');
        }
      },
    }),
  );
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/positions' });

wss.on('connection', (socket) => {
  socket.isAlive = true;
  socket.on('pong', () => {
    socket.isAlive = true;
  });
  socket.on('error', () => {});
  socket.send(
    JSON.stringify({
      type: 'hello',
      fleetSize: fleet.length,
      cadenceMs: TICK_MS,
      at: new Date().toISOString(),
    }),
  );
});

const heartbeat = setInterval(() => {
  for (const socket of wss.clients) {
    if (socket.isAlive === false) {
      socket.terminate();
      continue;
    }
    socket.isAlive = false;
    socket.ping();
  }
}, 30_000);

const ticker = setInterval(() => {
  const vehicles = [];
  for (let index = 0; index < BATCH_SIZE; index += 1) {
    const vehicle = fleet[Math.floor(Math.random() * fleet.length)];
    advanceVehicle(vehicle, TICK_MS);
    vehicles.push({ ...vehicle });
  }

  const payload = JSON.stringify({
    type: 'positions',
    at: new Date().toISOString(),
    vehicles,
  });

  for (const socket of wss.clients) {
    if (socket.readyState === 1) socket.send(payload);
  }
}, TICK_MS);

server.listen(PORT, () => {
  console.log(`Fleet Tracker API      http://localhost:${PORT}/api/health`);
  console.log(`Live positions         ws://localhost:${PORT}/positions`);
  console.log(`Console build          ${fs.existsSync(distDir) ? distDir : '(run npm run build to serve the UI)'}`);
});

function shutdown() {
  clearInterval(ticker);
  clearInterval(heartbeat);
  wss.close();
  server.close(() => process.exit(0));
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
