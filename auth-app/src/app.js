const express = require('express');
const path = require('node:path');
const { createAuthRouter } = require('./routes/auth');
const { createTodoRouter } = require('./routes/todos');

function createApp(config) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '10kb' }));
  app.use(express.static(path.join(__dirname, '..', 'public')));
  app.get('/health', (_req, res) => res.json({ status: 'ok' }));
  app.use('/', createAuthRouter(config));
  app.use('/', createTodoRouter(config));
  app.use((_req, res) => res.status(404).json({ error: 'Not found' }));
  app.use((error, _req, res, _next) => {
    if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON body' });
    if (error.name === 'ValidationError') return res.status(400).json({ error: 'Invalid request data' });
    console.error('Request failed:', error.message);
    return res.status(500).json({ error: 'Internal server error' });
  });
  return app;
}

module.exports = { createApp };
