const pino = require('pino');
const pinoHttp = require('pino-http');

const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  redact: {
    paths: ['req.headers.authorization', 'freshsales.apiKey'],
    remove: true
  }
});

function maskEmail(email = '') {
  const [local, domain] = String(email).split('@');

  if (!local || !domain) return '';
  const visible = local.slice(0, 2);
  return `${visible}${'*'.repeat(Math.max(local.length - 2, 1))}@${domain}`;
}

const httpLogger = pinoHttp({ logger });

module.exports = {
  logger,
  httpLogger,
  maskEmail
};
