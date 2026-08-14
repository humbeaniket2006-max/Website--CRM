const fs = require('fs/promises');
const { config } = require('../config');

async function writeFailedLead(payload, error) {
  const record = {
    timestamp: new Date().toISOString(),
    payload,
    error: {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
      code: error.code
    }
  };

  await fs.appendFile(config.deadLetterPath, `${JSON.stringify(record)}\n`, 'utf8');
}

module.exports = {
  writeFailedLead
};
