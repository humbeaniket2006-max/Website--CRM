const express = require('express');
const { httpLogger } = require('./utils/logger');
const { createLeadRouter } = require('./routes/leads');

function createApp(options = {}) {
  const app = express();

  app.use(express.json({ limit: '50kb' }));
  app.use(httpLogger);

  app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/leads', createLeadRouter(options));

  app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({ errors: { body: 'invalid json' } });
    }

    req.log.error({ err }, 'unhandled request error');
    return res.status(500).json({ errors: { server: 'internal error' } });
  });

  return app;
}

module.exports = {
  createApp
};
