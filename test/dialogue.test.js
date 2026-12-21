const assert = require('assert');
const { reply } = require('../server.js');

// Indonesian booking flow end-to-end
let r = reply({}, 'halo');
assert.match(r.text, /SapaKost/);
r = reply(r.state, 'berapa harga kamar?');
assert.match(r.text, /850/);
r = reply(r.state, 'pesan kamar deluxe');
assert.match(r.text, /nama/i);
r = reply(r.state, 'nama saya Dani');
assert.match(r.text, /Dani/);
r = reply(r.state, '1 Januari');
assert.match(r.text, /Konfirmasi/);
r = reply(r.state, 'ya');
assert.equal(r.done, true);
assert.match(r.text, /Kode booking/);

// English flow + cancel
r = reply({}, 'hello, I want to book a premium room');
assert.match(r.text, /name/i);
r = reply(r.state, 'cancel');
assert.equal(r.done, true);

// FAQ intents
assert.match(reply({}, 'fasilitasnya apa saja?').text, /WiFi/);
assert.match(reply({}, 'where are you located?').text, /Kenanga/);
assert.match(reply({}, 'xyzzy').text, /belum paham|did not catch/);
console.log('ALL TESTS PASS');
