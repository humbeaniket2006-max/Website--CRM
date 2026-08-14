require('dotenv').config();

const config = {
  freshsales: {
    domain: process.env.FRESHSALES_DOMAIN,
    apiKey: process.env.FRESHSALES_API_KEY,
    timeoutMs: Number(process.env.FRESHSALES_TIMEOUT_MS || 8000),
    notesField: process.env.FRESHSALES_NOTES_FIELD || 'cf_website_notes',
    leadSource: process.env.FRESHSALES_LEAD_SOURCE || 'Website Form'
  },
  port: Number(process.env.PORT || 3000),
  rateLimit: {
    max: Number(process.env.RATE_LIMIT_MAX || 5),
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 10 * 60 * 1000)
  },
  deadLetterPath: process.env.DEAD_LETTER_PATH || 'failed_leads.log'
};

function requireFreshsalesConfig() {
  const missing = [];

  if (!config.freshsales.domain) missing.push('FRESHSALES_DOMAIN');
  if (!config.freshsales.apiKey) missing.push('FRESHSALES_API_KEY');

  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}

module.exports = {
  config,
  requireFreshsalesConfig
};
