const express = require('express');
const { validateLeadPayload } = require('../validators/leadValidator');
const { websiteLeadRateLimit } = require('../middleware/rateLimit');
const { createFreshsalesClient } = require('../services/freshsales');
const { writeFailedLead } = require('../utils/deadLetter');
const { logger, maskEmail } = require('../utils/logger');

function createLeadRouter({ freshsalesClient = createFreshsalesClient() } = {}) {
  const router = express.Router();

  router.post('/website', websiteLeadRateLimit, async (req, res) => {
    if (typeof req.body.website_url === 'string' && req.body.website_url.trim() !== '') {
      return res.status(200).json({ ok: true });
    }

    const validation = validateLeadPayload(req.body);
    if (!validation.isValid) {
      return res.status(400).json({ errors: validation.errors });
    }

    const payload = validation.data;
    const logBase = {
      timestamp: new Date().toISOString(),
      email: maskEmail(payload.email)
    };

    try {
      const lookup = await freshsalesClient.findLeadByEmail(payload.email);

      if (lookup.lead) {
        const update = await freshsalesClient.updateLeadNotes(lookup.lead, payload.message);
        logger.info({ ...logBase, outcome: 'updated', freshsalesStatus: update.status }, 'website lead processed');
        return res.status(200).json({ status: 'updated' });
      }

      const created = await freshsalesClient.createLead(payload);
      logger.info({ ...logBase, outcome: 'created', freshsalesStatus: created.status }, 'website lead processed');
      return res.status(201).json({ status: 'created' });
    } catch (error) {
      await writeFailedLead(payload, error);
      logger.error(
        {
          ...logBase,
          outcome: 'failed',
          freshsalesStatus: error.response?.status,
          error: error.message
        },
        'website lead failed'
      );
      return res.status(502).json({ errors: { freshsales: 'failed to process lead' } });
    }
  });

  return router;
}

module.exports = {
  createLeadRouter
};
