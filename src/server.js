const { createApp } = require('./app');
const { config, requireFreshsalesConfig } = require('./config');
const { logger } = require('./utils/logger');

process.on('unhandledRejection', (error) => {
  logger.error({ err: error }, 'unhandled rejection');
});

process.on('uncaughtException', (error) => {
  logger.fatal({ err: error }, 'uncaught exception');
  process.exit(1);
});

requireFreshsalesConfig();

const app = createApp();
const server = app.listen(config.port, () => {
  logger.info({ port: config.port }, 'server listening');
});

function shutdown(signal) {
  logger.info({ signal }, 'shutting down');
  server.close(() => {
    logger.info('server stopped');
    process.exit(0);
  });
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
