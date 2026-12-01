require('dotenv').config();
const mongoose = require('mongoose');
const { loadConfig } = require('./config');
const { createApp } = require('./app');

async function start() {
  const config = loadConfig();
  await mongoose.connect(config.mongoUri);
  const server = createApp(config).listen(config.port, () => {
    console.log(`Authentication API listening on port ${config.port}`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}

start().catch((error) => {
  console.error('Unable to start server:', error.message);
  process.exitCode = 1;
});
