// Vercel serverless: POST /api/respond (rewritten from /respond) — Gather action target.
const { handleVoice } = require('../lib/vercel');

module.exports = (req, res) => handleVoice(req, res);
module.exports.config = { api: { bodyParser: false } };
