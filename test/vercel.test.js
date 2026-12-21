// Mock req/res tests for the Vercel serverless handlers (api/*.js).
const assert = require('assert');
const { Readable } = require('stream');
const voice = require('../api/voice');
const respond = require('../api/respond');
const health = require('../api/health');

function mockReq(url, formBody) {
  const req = Readable.from(formBody ? [Buffer.from(formBody)] : []);
  req.url = url;
  req.method = 'POST';
  req.headers = { host: 'sapakost.vercel.app', 'content-type': 'application/x-www-form-urlencoded' };
  return req;
}
function mockRes() {
  return {
    statusCode: null, headers: {}, body: '',
    setHeader(k, v) { this.headers[k] = v; },
    end(b) { this.body = b || ''; },
  };
}
async function call(handler, url, form) {
  const res = mockRes();
  await handler(mockReq(url, form), res);
  return res;
}
const form = obj => new URLSearchParams(obj).toString();
const stateOf = xml => JSON.parse(decodeURIComponent(xml.match(/s=([^"]+)/)[1]));

(async () => {
  // health
  let r = await call(health, '/api/health', '');
  assert.strictEqual(r.statusCode, 200);
  assert.strictEqual(r.body, 'ok');

  // voice greeting: bilingual, Gather -> /respond on same host, text/xml
  r = await call(voice, '/api/voice', form({ CallSid: 'CAtest', From: '+62000' }));
  assert.strictEqual(r.statusCode, 200);
  assert.strictEqual(r.headers['Content-Type'], 'text/xml');
  assert.match(r.body, /selamat datang di SapaKost/);
  assert.match(r.body, /action="https:\/\/sapakost\.vercel\.app\/respond\?s=/);
  assert.match(r.body, /<Gather input="speech"/);

  // respond: book deluxe (ID) -> asks name, state carried in action URL
  let s = encodeURIComponent(JSON.stringify({}));
  r = await call(respond, `/api/respond?s=${s}`, form({ SpeechResult: 'pesan kamar deluxe' }));
  assert.match(r.body, /Boleh tahu nama Anda/);
  let st = stateOf(r.body);
  assert.strictEqual(st.step, 'name');
  assert.strictEqual(st.room, 'deluxe');
  assert.strictEqual(st.lang, 'id');

  // name -> date
  s = encodeURIComponent(JSON.stringify(st));
  r = await call(respond, `/api/respond?s=${s}`, form({ SpeechResult: 'nama saya Dani' }));
  assert.match(r.body, /Tanggal berapa/);
  st = stateOf(r.body);
  assert.strictEqual(st.step, 'date');
  assert.strictEqual(st.name, 'Dani');

  // date -> confirm
  s = encodeURIComponent(JSON.stringify(st));
  r = await call(respond, `/api/respond?s=${s}`, form({ SpeechResult: '1 Januari' }));
  assert.match(r.body, /Konfirmasi: kamar deluxe/);
  st = stateOf(r.body);
  assert.strictEqual(st.step, 'confirm');

  // confirm yes -> done, booking code, Hangup, no Gather
  s = encodeURIComponent(JSON.stringify(st));
  r = await call(respond, `/api/respond?s=${s}`, form({ SpeechResult: 'ya' }));
  assert.match(r.body, /Berhasil! Kamar deluxe terpesan untuk Dani/);
  assert.match(r.body, /Kode booking Anda S K -/);
  assert.match(r.body, /<Hangup\/>/);
  assert.doesNotMatch(r.body, /<Gather/);

  // English path via voice with speech
  r = await call(voice, '/api/voice', form({ SpeechResult: 'book a premium room' }));
  assert.match(r.body, /premium room/);
  assert.match(r.body, /language="en-US"/);

  // bodyParser disabled so Twilio form body reaches the handler raw
  assert.strictEqual(voice.config.api.bodyParser, false);
  assert.strictEqual(respond.config.api.bodyParser, false);

  console.log('ALL VERCEL HANDLER TESTS PASS');
})().catch(e => { console.error(e); process.exit(1); });
