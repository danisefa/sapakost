#!/usr/bin/env node
// SapaKost — place one outbound trial call to a Verified Caller ID.
//
// Trial accounts cannot buy a number or use Twilio Functions without an
// upgrade/card, but they CAN call verified numbers using the free voice
// minutes. This script starts that call; Twilio then fetches WEBHOOK_URL
// (the Render-hosted /voice endpoint) and SapaKost talks.
//
// Required env (never hardcode, never print):
//   TWILIO_ACCOUNT_SID   from Twilio Console dashboard
//   TWILIO_AUTH_TOKEN    from Twilio Console dashboard (secret)
//   FROM_NUMBER          trial number, or a Verified Caller ID, E.164 (+1...)
//   TO_NUMBER            the verified phone to ring, E.164 (+62...)
//   WEBHOOK_URL          https://<your-render-host>/voice
//
// Usage:
//   TWILIO_ACCOUNT_SID=... TWILIO_AUTH_TOKEN=... FROM_NUMBER=+1... \
//   TO_NUMBER=+62... WEBHOOK_URL=https://sapakost.onrender.com/voice \
//   node scripts/call-me.js

const required = [
  'TWILIO_ACCOUNT_SID',
  'TWILIO_AUTH_TOKEN',
  'FROM_NUMBER',
  'TO_NUMBER',
  'WEBHOOK_URL',
];
const missing = required.filter(k => !process.env[k]);
if (missing.length) {
  console.error('Missing env:', missing.join(', '));
  console.error('Set them in your shell (not in code) and re-run. See DEPLOY.md.');
  process.exit(1);
}

const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, FROM_NUMBER, TO_NUMBER, WEBHOOK_URL } = process.env;

for (const [name, value] of [['FROM_NUMBER', FROM_NUMBER], ['TO_NUMBER', TO_NUMBER]]) {
  if (!/^\+[1-9]\d{6,14}$/.test(value)) {
    console.error(`${name} must be E.164, e.g. +6281234567890`);
    process.exit(1);
  }
}
if (!WEBHOOK_URL.startsWith('https://')) {
  console.error('WEBHOOK_URL must be https:// (Twilio rejects plain http webhooks).');
  process.exit(1);
}

async function main() {
  const url = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(TWILIO_ACCOUNT_SID)}/Calls.json`;
  const body = new URLSearchParams({ To: TO_NUMBER, From: FROM_NUMBER, Url: WEBHOOK_URL });
  const auth = Buffer.from(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`).toString('base64');

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body,
  });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    // Twilio error code/message only — never echo credentials.
    console.error(`Call failed: HTTP ${res.status} code=${data.code || '?'} ${data.message || ''}`.trim());
    if (data.code === 21219 || data.code === 21608) {
      console.error('Hint: TO_NUMBER is not verified yet — add it under Phone Numbers → Verified Caller IDs.');
    }
    if (data.code === 21212 || data.code === 21606) {
      console.error('Hint: FROM_NUMBER must be your trial number or a Verified Caller ID.');
    }
    process.exit(1);
  }

  console.log(`Call queued: sid=${data.sid} status=${data.status} to=${TO_NUMBER}`);
  console.log('Answer the phone; SapaKost greets in Indonesian + English.');
}

main().catch(err => {
  console.error('Call failed:', err.message);
  process.exit(1);
});
