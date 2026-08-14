const rateLimit = require('express-rate-limit');
const { config } = require('../config');

const websiteLeadRateLimit = rateLimit({
  windowMs: config.rateLimit.windowMs,
  limit: config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    errors: {
      rate_limit: 'too many submissions'
    }
  }
});

module.exports = {
  websiteLeadRateLimit
};
