// Vercel serverless: GET /api/health (rewritten from /health).
module.exports = (req, res) => {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/plain');
  res.end('ok');
};
