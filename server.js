// SapaKost — Twilio Voice AI agent (Track 1), zero-dependency Node server.
const http = require('http');
const { URL } = require('url');
const { reply, twiml, ROOMS } = require('./lib/dialogue');

const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  const base = `https://${req.headers.host}`;
  if (u.pathname === '/health') { res.end('ok'); return; }
  let body = '';
  req.on('data', c => body += c);
  req.on('end', () => {
    const form = new URLSearchParams(body);
    let state = {};
    try { state = JSON.parse(u.searchParams.get('s') || '{}'); } catch {}
    const speech = form.get('SpeechResult') || '';
    const out = u.pathname === '/voice' && !speech ? reply({}, '') : reply(state, speech);
    res.writeHead(200, { 'Content-Type': 'text/xml' });
    res.end(twiml(out.text, out.state, out.done, base));
  });
});
if (require.main === module) server.listen(process.env.PORT || 8080, () => console.log('SapaKost listening'));
module.exports = { reply, twiml, ROOMS };
