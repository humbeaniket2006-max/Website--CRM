const request = require('supertest');
const { createApp } = require('../src/app');

function validPayload(overrides = {}) {
  return {
    first_name: 'Ada',
    last_name: 'Lovelace',
    email: 'ada@example.com',
    phone: '+1 (415) 555-0123',
    message: 'Please contact me.',
    website_url: '',
    ...overrides
  };
}

describe('website leads endpoint', () => {
  test('creates a valid new lead', async () => {
    const freshsalesClient = {
      findLeadByEmail: jest.fn().mockResolvedValue({ lead: null, status: 200 }),
      createLead: jest.fn().mockResolvedValue({ data: {}, status: 201 }),
      updateLeadNotes: jest.fn()
    };
    const app = createApp({ freshsalesClient });

    const response = await request(app).post('/api/leads/website').send(validPayload());

    expect(response.status).toBe(201);
    expect(response.body).toEqual({ status: 'created' });
    expect(freshsalesClient.findLeadByEmail).toHaveBeenCalledWith('ada@example.com');
    expect(freshsalesClient.createLead).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'ada@example.com',
        phone: '14155550123'
      })
    );
  });

  test('rejects invalid email', async () => {
    const freshsalesClient = {
      findLeadByEmail: jest.fn(),
      createLead: jest.fn(),
      updateLeadNotes: jest.fn()
    };
    const app = createApp({ freshsalesClient });

    const response = await request(app)
      .post('/api/leads/website')
      .send(validPayload({ email: 'not-an-email' }));

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ errors: { email: 'invalid format' } });
    expect(freshsalesClient.findLeadByEmail).not.toHaveBeenCalled();
  });

  test('quietly ignores honeypot submissions', async () => {
    const freshsalesClient = {
      findLeadByEmail: jest.fn(),
      createLead: jest.fn(),
      updateLeadNotes: jest.fn()
    };
    const app = createApp({ freshsalesClient });

    const response = await request(app)
      .post('/api/leads/website')
      .send(validPayload({ website_url: 'https://spam.example' }));

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ ok: true });
    expect(freshsalesClient.findLeadByEmail).not.toHaveBeenCalled();
  });

  test('updates duplicate lead notes', async () => {
    const existingLead = {
      id: 123,
      custom_field: {
        cf_website_notes: 'Older note'
      }
    };
    const freshsalesClient = {
      findLeadByEmail: jest.fn().mockResolvedValue({ lead: existingLead, status: 200 }),
      createLead: jest.fn(),
      updateLeadNotes: jest.fn().mockResolvedValue({ data: {}, status: 200 })
    };
    const app = createApp({ freshsalesClient });

    const response = await request(app).post('/api/leads/website').send(validPayload());

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'updated' });
    expect(freshsalesClient.createLead).not.toHaveBeenCalled();
    expect(freshsalesClient.updateLeadNotes).toHaveBeenCalledWith(existingLead, 'Please contact me.');
  });
});
