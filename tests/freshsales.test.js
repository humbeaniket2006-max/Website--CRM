jest.mock('axios', () => ({
  create: jest.fn()
}));

const axios = require('axios');
const { createFreshsalesClient } = require('../src/services/freshsales');

describe('freshsales service', () => {
  test('finds leads by email using lookup API', async () => {
    const get = jest.fn().mockResolvedValue({
      status: 200,
      data: {
        leads: {
          leads: [{ id: 123, email: 'ada@example.com' }]
        }
      }
    });
    axios.create.mockReturnValue({ get });

    const client = createFreshsalesClient({
      domain: 'example.myfreshworks.com',
      apiKey: 'test-token'
    });

    const result = await client.findLeadByEmail('ada@example.com');

    expect(result.lead).toEqual({ id: 123, email: 'ada@example.com' });
    expect(get).toHaveBeenCalledWith('/lookup', {
      params: {
        q: 'ada@example.com',
        f: 'email',
        entities: 'lead'
      }
    });
  });

  test('appends duplicate lead notes via patch', async () => {
    jest.useFakeTimers().setSystemTime(new Date('2026-08-14T10:00:00.000Z'));

    const patch = jest.fn().mockResolvedValue({ status: 200, data: {} });
    axios.create.mockReturnValue({ patch });

    const client = createFreshsalesClient({
      domain: 'example.myfreshworks.com',
      apiKey: 'test-token',
      notesField: 'cf_website_notes'
    });

    await client.updateLeadNotes(
      {
        id: 123,
        custom_field: {
          cf_website_notes: 'Older note'
        }
      },
      'New website message'
    );

    expect(patch).toHaveBeenCalledWith('/leads/123', {
      lead: {
        custom_field: {
          cf_website_notes: 'Older note\n[2026-08-14T10:00:00.000Z] New website message'
        }
      }
    });

    jest.useRealTimers();
  });
});
