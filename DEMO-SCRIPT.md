# Demo video script — SapaKost (2–3 menit)

Gaya baru user 21 Des 2026: dub voice beda dari video sebelumnya dan
realistis (bukan robot, naskah ngobrol, jeda napas), TANPA zoom-in,
cut cepat + transisi whip/slide gaya review viral, hook 0–2 detik,
subtitle verbatim = suara, palet tema Twilio (merah #F22F46 + navy),
1080×1920 atau 16:9 sesuai Devpost (pakai 16:9 untuk Devpost, crop
9:16 untuk X). Rekaman panggilan asli dari HP = bukti utama; VO hanya
pengantar/penutup, jangan dub menimpa suara agen.

| Waktu | Visual (cut tegas, tanpa zoom) | Audio |
|---|---|---|
| 0:00–0:03 | Hook: layar HP menelepon, teks besar "BOOKING KOST CUMA PAKAI SUARA?" | VO: "Booking kamar kost, tanpa chat, tanpa nunggu dibalas. Cuma telepon." |
| 0:03–0:10 | Cut: judul SapaKost + logo Twilio, stamp "ID + EN" | VO: "Ini SapaKost, agen suara bilingual di Twilio." |
| 0:10–0:55 | Rekaman panggilan asli ID: sapaan → "berapa harga kamar?" → "pesan kamar deluxe" → nama → tanggal → "ya" → kode SK-xxxx. Subtitle chunk per ucapan, highlight harga + kode | Audio panggilan asli, musik ducking |
| 0:55–1:25 | Cut whip: panggilan EN singkat "book a premium room" sampai konfirmasi | Audio panggilan asli |
| 1:25–1:50 | Slide statis bergantian (cut 2–3 dtk): diagram alur Gather→Function→TwiML, kode lib/dialogue.js, tes lolos | VO: "Satu Twilio Function, stateless, tanpa API key. Dialognya teruji dua bahasa." |
| 1:50–2:10 | Cut: Console nomor + webhook (SID/token diblur), end card | VO: "Jalan di trial gratis Twilio. SapaKost — yang angkat telepon, agennya." |

Catatan jujur di video: sebut ini demo dengan data kamar contoh;
jangan klaim WhatsApp terkirim (itu roadmap), jangan tampilkan
SID/token/nomor HP pribadi.
