const axios = require('axios');
const { config } = require('../config');

function createFreshsalesClient(overrides = {}) {
  const freshsalesConfig = {
    ...config.freshsales,
    ...overrides
  };

  const http = axios.create({
    baseURL: `https://${freshsalesConfig.domain}/crm/sales/api`,
    timeout: freshsalesConfig.timeoutMs,
    headers: {
      Authorization: `Token token=${freshsalesConfig.apiKey}`,
      'Content-Type': 'application/json'
    }
  });

  function shouldRetry(error) {
    if (error.response) {
      return error.response.status >= 500;
    }

    return ['ECONNABORTED', 'ETIMEDOUT', 'ENOTFOUND', 'ECONNRESET'].includes(error.code) || Boolean(error.request);
  }

  async function requestWithRetry(requestFn) {
    const delays = [1000, 3000];
    let lastError;

    for (let attempt = 0; attempt <= delays.length; attempt += 1) {
      try {
        return await requestFn();
      } catch (error) {
        lastError = error;

        if (!shouldRetry(error) || attempt === delays.length) {
          throw error;
        }

        await new Promise((resolve) => setTimeout(resolve, delays[attempt]));
      }
    }

    throw lastError;
  }

  async function findLeadByEmail(email) {
    const response = await requestWithRetry(() =>
      http.get('/lookup', {
        params: {
          q: email,
          f: 'email',
          entities: 'lead'
        }
      })
    );

    const leads = Array.isArray(response.data?.leads?.leads)
      ? response.data.leads.leads
      : [];

    return {
      lead: leads[0] || null,
      status: response.status
    };
  }

  function buildNotes(existingNotes, message) {
    const timestamp = new Date().toISOString();
    const newEntry = `[${timestamp}] ${message || ''}`.trim();

    return existingNotes ? `${existingNotes}\n${newEntry}` : newEntry;
  }

  async function createLead(lead) {
    const response = await requestWithRetry(() =>
      http.post('/leads', {
        lead: {
          first_name: lead.first_name,
          last_name: lead.last_name,
          email: lead.email,
          mobile_number: lead.phone,
          lead_source: freshsalesConfig.leadSource,
          custom_field: {
            [freshsalesConfig.notesField]: lead.message
          }
        }
      })
    );

    return {
      data: response.data,
      status: response.status
    };
  }

  async function updateLeadNotes(existingLead, message) {
    const existingCustomFields = existingLead.custom_field || {};
    const existingNotes = existingCustomFields[freshsalesConfig.notesField] || '';
    const response = await requestWithRetry(() =>
      http.patch(`/leads/${existingLead.id}`, {
        lead: {
          custom_field: {
            [freshsalesConfig.notesField]: buildNotes(existingNotes, message)
          }
        }
      })
    );

    return {
      data: response.data,
      status: response.status
    };
  }

  return {
    findLeadByEmail,
    createLead,
    updateLeadNotes
  };
}

module.exports = {
  createFreshsalesClient
};
