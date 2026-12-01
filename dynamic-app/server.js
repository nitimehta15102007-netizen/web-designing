const express = require('express');
const path = require('path');

const app = express();
const port = Number(process.env.PORT) || 3000;
const feedbackItems = [];
const maxFeedbackItems = 50;

app.use(express.json({ limit: '10kb' }));

app.use((req, res, next) => {
  if (req.path.startsWith('/api/')) res.setHeader('Cache-Control', 'no-store');
  else if (req.path.startsWith('/assets/')) res.setHeader('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
  else if (req.path === '/' || req.path.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache');
  next();
});

app.use(express.static(path.join(__dirname, 'public'), { etag: true, lastModified: true }));

app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'The dynamic website is running.' });
});

app.get('/api/feedback', (req, res) => {
  res.json({ feedback: feedbackItems });
});

app.post('/api/feedback', (req, res) => {
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
  const message = typeof req.body.message === 'string' ? req.body.message.trim() : '';

  if (!name || !message) {
    return res.status(400).json({ message: 'Please enter your name and feedback.' });
  }
  if (name.length > 60 || message.length > 500) {
    return res.status(400).json({ message: 'Name must be under 60 characters and feedback under 500.' });
  }

  const item = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    name,
    message,
    createdAt: new Date().toISOString()
  };

  feedbackItems.unshift(item);
  if (feedbackItems.length > maxFeedbackItems) feedbackItems.pop();
  return res.status(201).json({ message: 'Thanks! Your feedback was added.', feedback: item });
});

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ message: 'Please send valid JSON.' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ message: 'The request is too large.' });
  }
  console.error('Request failed:', err.message);
  return res.status(500).json({ message: 'Something went wrong. Please try again.' });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Dynamic feedback website is running on port ${port}.`);
});
