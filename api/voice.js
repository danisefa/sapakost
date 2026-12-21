// Vercel serverless: POST /api/voice (rewritten from /voice) — Twilio webhook entry.
const { handleVoice } = require('../lib/vercel');

module.exports = (req, res) => handleVoice(req, res, { greeting: true });
module.exports.config = { api: { bodyParser: false } };
