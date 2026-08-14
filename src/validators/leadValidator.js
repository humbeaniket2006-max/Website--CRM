const validator = require('validator');

function normalizeString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function normalizePhone(phone) {
  return normalizeString(phone).replace(/\D/g, '');
}

function validateLeadPayload(payload = {}) {
  const errors = {};
  const firstName = normalizeString(payload.first_name);
  const lastName = normalizeString(payload.last_name);
  const email = normalizeString(payload.email).toLowerCase();
  const phone = normalizePhone(payload.phone);
  const message = normalizeString(payload.message);

  if (!firstName) {
    errors.first_name = 'required';
  }

  if (!email) {
    errors.email = 'required';
  } else if (!validator.isEmail(email)) {
    errors.email = 'invalid format';
  }

  if (!phone) {
    errors.phone = 'required';
  } else if (!validator.isMobilePhone(phone, 'any', { strictMode: false }) || phone.length < 7 || phone.length > 15) {
    errors.phone = 'invalid format';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      first_name: firstName,
      last_name: lastName,
      email,
      phone,
      message
    }
  };
}

module.exports = {
  validateLeadPayload
};
