// Shared adapter: Twilio form-urlencoded webhook -> dialogue engine -> TwiML.
// Used by the Vercel serverless handlers in api/. Zero dependencies.
const { reply, twiml } = require('./dialogue');

// Read the raw request body. Vercel handlers set bodyParser:false, so the
// body arrives as a stream; also tolerate an already-parsed req.body
// (object or string) so the handler works under any runtime/mock.
async function readForm(req) {
  if (req.body && typeof req.body === 'object') return new URLSearchParams(req.body);
  if (typeof req.body === 'string' && req.body) return new URLSearchParams(req.body);
  let raw = '';
  for await (const chunk of req) raw += chunk;
  return new URLSearchParams(raw);
}

function baseUrl(req) {
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost';
  const proto = req.headers['x-forwarded-proto'] || 'https';
  return `${proto}://${host}`;
}

function sendXml(res, xml) {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/xml');
  res.end(xml);
}

// greeting=true mirrors server.js /voice: no SpeechResult -> fresh greeting.
async function handleVoice(req, res, { greeting = false } = {}) {
  const form = await readForm(req);
  const u = new URL(req.url || '/', 'http://x');
  let state = {};
  try { state = JSON.parse(u.searchParams.get('s') || '{}'); } catch {}
  const speech = form.get('SpeechResult') || '';
  const out = greeting && !speech ? reply({}, '') : reply(state, speech);
  sendXml(res, twiml(out.text, out.state, out.done, baseUrl(req)));
}

module.exports = { readForm, baseUrl, sendXml, handleVoice };
