# Website to Freshsales Lead Service

Single-purpose Node.js/Express microservice that accepts one custom website lead form and writes submissions into Freshsales CRM.

## Setup

```bash
npm install
cp .env.example .env
```

Edit `.env` with your Freshsales account details.

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `FRESHSALES_DOMAIN` | Yes | Freshsales domain, for example `yourcompany.myfreshworks.com`. |
| `FRESHSALES_API_KEY` | Yes | Freshsales API token. |
| `PORT` | No | Server port. Defaults to `3000`. |
| `RATE_LIMIT_MAX` | No | Submissions per IP in the window. Defaults to `5`. |
| `RATE_LIMIT_WINDOW_MS` | No | Rate-limit window in milliseconds. Defaults to `600000`. |
| `FRESHSALES_TIMEOUT_MS` | No | Outbound API timeout. Defaults to `8000`. |
| `FRESHSALES_NOTES_FIELD` | No | Freshsales custom field used for website notes. Defaults to `cf_website_notes`. |
| `FRESHSALES_LEAD_SOURCE` | No | Fixed lead source value. Defaults to `Website Form`. |

## Run Locally

```bash
npm start
```

Health check:

```bash
curl http://localhost:3000/health
```

## Test Lead Endpoint

```bash
curl -X POST http://localhost:3000/api/leads/website \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Ada",
    "last_name": "Lovelace",
    "email": "ada@example.com",
    "phone": "+1 (415) 555-0123",
    "message": "I would like to learn more.",
    "website_url": ""
  }'
```

If `website_url` is non-empty, the request returns `200` and is ignored as a honeypot hit.

## Freshsales Behavior

The service looks up a lead by email before creating one. Existing leads are updated by appending the incoming message, with an ISO timestamp, to the configured custom notes field. New leads are created with first name, last name, email, normalized phone digits, `Website Form` lead source, and the message in the custom notes field.

Freshsales timeout and 5xx failures are retried up to two times with backoff delays of 1 second and 3 seconds. If all attempts fail, the validated payload and error details are appended to `failed_leads.log` as JSON lines.

## Tests

```bash
npm test
```
# Website--CRM
