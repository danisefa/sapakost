// SapaKost dialogue engine + TwiML builder (shared: server.js, Twilio Function)
const ROOMS = [
  { type: 'standard', id: 'standar', price: 850000, left: 3 },
  { type: 'deluxe', id: 'deluxe', price: 1250000, left: 2 },
  { type: 'premium', id: 'premium', price: 1750000, left: 1 },
];
const rp = n => 'Rp' + n.toLocaleString('id-ID');

function detectLang(t) {
  return /(harga|kamar|pesan|booking|berapa|kosong|tersedia|fasilitas|alamat|halo|selamat|terima kasih|apa saja)/i.test(t) ? 'id' : 'en';
}

// Pure dialogue engine: (state, utterance) -> {state, text, done}
function reply(state, raw) {
  const t = (raw || '').toLowerCase().trim();
  const lang = state.lang || detectLang(t);
  const s = { ...state, lang };
  const L = (id, en) => (lang === 'id' ? id : en);

  if (/\b(batal|cancel|stop|berhenti)\b/.test(t))
    return { state: { lang }, done: true, text: L('Baik, dibatalkan. Terima kasih sudah menelepon SapaKost!', 'Okay, cancelled. Thanks for calling SapaKost!') };

  if (s.step === 'name') {
    s.name = raw.trim().replace(/^(nama saya|my name is|i am|i'm)\s+/i, '');
    s.step = 'date';
    return { state: s, text: L(`Terima kasih, ${s.name}. Tanggal berapa Anda ingin mulai tinggal? Sebutkan tanggalnya.`,
      `Thanks, ${s.name}. What date would you like to move in? Please say the date.`) };
  }
  if (s.step === 'date') {
    s.date = raw.trim(); s.step = 'confirm';
    const room = ROOMS.find(r => r.type === s.room);
    return { state: s, text: L(
      `Konfirmasi: kamar ${room.id} seharga ${rp(room.price)} per bulan, mulai ${s.date}, atas nama ${s.name}. Ucapkan "ya" untuk konfirmasi, atau "batal".`,
      `Confirming: a ${room.type} room at ${rp(room.price)} per month, starting ${s.date}, under the name ${s.name}. Say "yes" to confirm, or "cancel".`) };
  }
  if (s.step === 'confirm') {
    if (/\b(ya|yes|betul|confirm|oke|ok)\b/.test(t)) {
      const code = 'SK-' + Math.abs([...(s.name + s.date)].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 9000 + 1000);
      return { state: { lang }, done: true, text: L(
        `Berhasil! Kamar ${s.room} terpesan untuk ${s.name} mulai ${s.date}. Kode booking Anda ${code.split('').join(' ')}. Kami kirim detailnya lewat WhatsApp. Sampai jumpa!`,
        `Done! The ${s.room} room is booked for ${s.name} starting ${s.date}. Your booking code is ${code.split('').join(' ')}. We will send the details by WhatsApp. See you soon!`) };
    }
    return { state: s, text: L('Maaf, ucapkan "ya" untuk konfirmasi atau "batal" untuk membatalkan.',
      'Sorry, please say "yes" to confirm or "cancel" to cancel.') };
  }

  // Intent routing from idle
  const room = ROOMS.find(r => t.includes(r.type) || t.includes(r.id));
  if (/\b(pesan|booking|book|reservasi|reserve|ambil)\b/.test(t) || (room && /\b(mau|want|take)\b/.test(t))) {
    if (!room) return { state: s, text: L(
      `Siap! Kami punya kamar standar ${rp(850000)}, deluxe ${rp(1250000)}, dan premium ${rp(1750000)} per bulan. Mau yang mana?`,
      `Sure! We have standard at ${rp(850000)}, deluxe at ${rp(1250000)}, and premium at ${rp(1750000)} per month. Which one?`) };
    s.room = room.type; s.step = 'name';
    return { state: s, text: L(`Kamar ${room.id}, ${rp(room.price)} per bulan, tersisa ${room.left}. Boleh tahu nama Anda?`,
      `The ${room.type} room, ${rp(room.price)} per month, ${room.left} left. May I have your name?`) };
  }
  if (room || /\b(harga|price|berapa|kosong|tersedia|available|kamar|room)\b/.test(t)) {
    const list = ROOMS.map(r => L(`${r.id} ${rp(r.price)} tersisa ${r.left}`, `${r.type} ${rp(r.price)}, ${r.left} left`)).join('; ');
    return { state: s, text: L(`Kamar yang tersedia: ${list}. Ucapkan "pesan" plus tipe kamar untuk booking.`,
      `Available rooms: ${list}. Say "book" plus the room type to reserve.`) };
  }
  if (/(fasilitas|facility|facilities|wifi|parkir|parking|dapur|kitchen)/.test(t))
    return { state: s, text: L('Semua kamar termasuk WiFi 100 Mbps, kamar mandi dalam, dapur bersama, parkir motor, dan listrik token sendiri.',
      'Every room includes 100 Mbps WiFi, an ensuite bathroom, a shared kitchen, motorcycle parking, and your own electricity token.') };
  if (/(alamat|lokasi|location|address|di mana|where)/.test(t))
    return { state: s, text: L('Kami di Jalan Kenanga nomor 12, dekat kampus, lima menit jalan kaki dari gerbang utama.',
      'We are at 12 Kenanga Street, near campus, a five minute walk from the main gate.') };
  if (!t)
    return { state: {}, text: 'Halo, selamat datang di SapaKost! Hello, welcome to SapaKost! Tanya harga kamar, fasilitas, alamat, atau ucapkan pesan kamar. Ask about rooms, prices, or say book a room.' };
  if (/\b(halo|hai|hello|hi|selamat|good)\b/.test(t))
    return { state: s, text: L('Halo, selamat datang di SapaKost! Saya bisa bantu cek kamar kosong, harga, fasilitas, atau booking. Mau tanya apa?',
      'Hello, welcome to SapaKost! I speak English and Bahasa Indonesia. I can check available rooms, prices, facilities, or take a booking. What would you like?') };
  return { state: s, text: L('Maaf, saya belum paham. Anda bisa tanya harga kamar, fasilitas, alamat, atau ucapkan "pesan kamar deluxe".',
    'Sorry, I did not catch that. You can ask about room prices, facilities, our address, or say "book a deluxe room".') };
}

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function twiml(text, state, done, base) {
  const voice = state.lang === 'en' ? 'Polly.Joanna' : 'Polly.Damayanti';
  const langAttr = state.lang === 'en' ? 'en-US' : 'id-ID';
  if (done) return `<?xml version="1.0" encoding="UTF-8"?><Response><Say voice="${voice}" language="${langAttr}">${esc(text)}</Say><Hangup/></Response>`;
  const q = encodeURIComponent(JSON.stringify(state));
  return `<?xml version="1.0" encoding="UTF-8"?><Response><Gather input="speech" language="${langAttr}" speechTimeout="auto" action="${base}/respond?s=${q}" method="POST"><Say voice="${voice}" language="${langAttr}">${esc(text)}</Say></Gather><Say voice="${voice}" language="${langAttr}">${state.lang === 'en' ? 'I did not hear anything. Goodbye!' : 'Saya tidak mendengar apa-apa. Sampai jumpa!'}</Say><Hangup/></Response>`;
}

module.exports = { reply, twiml, ROOMS, detectLang };
