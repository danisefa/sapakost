# SapaKost — Deploy di Twilio Console (trial, tanpa kartu)

Status: Devpost join ✓, Twilio Limited trial aktif 30 hari (kuota 75 menit
voice), promo $25 dilewati keputusan user 21 Des 2026. Deadline submit
26 Jan 2027 08:00 WIB. Semua langkah di bawah memakai kredit trial —
tidak ada kartu, tidak ada pembayaran.

## Jalur GRATIS (utama): Vercel serverless + outbound call

Twilio Limited trial memblokir Functions dan pembelian nomor di balik
upgrade + kartu, dan Render ternyata juga meminta kartu verifikasi
(dicek 21 Des 2026) — keduanya tidak dipakai. Penggantinya tetap
Twilio Voice asli, hosting webhook di Vercel Hobby (gratis, tanpa
kartu), adapter di `api/voice.js` + `api/respond.js` + `api/health.js`
(serverless CommonJS, reuse `lib/dialogue.js`, body form-urlencoded
Twilio dibaca raw dengan `bodyParser:false`, balas TwiML `text/xml`).
`vercel.json` me-rewrite `/voice` `/respond` `/health` ke `/api/*`
supaya URL webhook sama seperti jalur server biasa, dan Gather action
di TwiML menunjuk `https://<host>/respond?s=<state>`.

1. **Deploy Vercel:** vercel.com → login GitHub danisefa → **Add New →
   Project** → import repo publik `danisefa/sapakost` → framework
   preset **Other**, root directory `./`, tanpa build command, tanpa
   env var → **Deploy**. URL hasil `https://sapakost-<id>.vercel.app`
   — verifikasi `/health` = `ok` dan POST `/voice` = XML sapaan
   bilingual. Hobby tier tidak tidur seperti Render free, jadi tidak
   ada cold-start tidur; fungsi tetap cold-start ringan saja.
2. **Verifikasi nomor HP (Verified Caller ID):** Twilio Console →
   **Phone Numbers → Manage → Verified Caller IDs → Add a new Caller
   ID** → masukkan nomor HP format +62… → Twilio menelepon/mengirim
   kode, masukkan kodenya. Ini langkah user sendiri (HP-nya).
   Trial hanya boleh menelepon nomor terverifikasi — itu sebabnya
   outbound call ini yang dipakai, bukan nomor masuk.
3. **Tes panggilan asli:** dari terminal lokal (secret hanya di env,
   jangan commit/print):
   ```bash
   TWILIO_ACCOUNT_SID=<dari Console> \
   TWILIO_AUTH_TOKEN=<dari Console> \
   FROM_NUMBER=<nomor trial / Verified Caller ID, +1…> \
   TO_NUMBER=+62<nomor HP terverifikasi> \
   WEBHOOK_URL=https://sapakost-<id>.vercel.app/voice \
   node scripts/call-me.js
   ```
   HP berdering (pesan trial Twilio di awal itu normal) → sapaan
   bilingual → "berapa harga kamar?" → "pesan kamar deluxe" → nama →
   tanggal → "ya" → kode booking SK-xxxx. Ulangi sekali English:
   "book a premium room". Rekam untuk demo video.
4. Bila Gather tidak menangkap suara: Console → **Monitor → Logs →
   Calls** cek SpeechResult; bicara setelah sapaan selesai.
5. Uji handler lokal tanpa deploy: `node test/vercel.test.js`
   (mock req/res: health, sapaan, booking ID penuh sampai kode,
   jalur English).

## Cadangan hosting: Render (minta kartu verifikasi — dilewati)

`render.yaml` tetap ada. Render meminta kartu untuk verifikasi akun
baru (21 Des 2026), jadi jalur ini hanya bila user sendiri bersedia
memasukkan kartu; bukan jalur utama dan tidak ada yang di-charge
selama free tier. Langkahnya: render.com login GitHub danisefa →
**New → Blueprint** → repo `danisefa/sapakost` → URL
`https://sapakost-<id>.onrender.com`, cek `/health` + `/voice`.
Free tier tidur ~15 menit idle — buka `/health` sebelum demo.
WEBHOOK_URL tinggal diganti host-nya, sisanya sama.

## Jalur A (terblokir trial): Twilio Functions — butuh upgrade

1. Console → **Functions and Assets → Services → Create Service**, nama
   `sapakost`.
2. **Add → Add Function**, path `/sapakost`, visibility **Public**.
3. Hapus isi editor, paste seluruh isi `functions/sapakost.js`
   (satu file mandiri, hasil `node scripts/build-function.js`).
4. **Save**, lalu **Deploy All**. Catat URL fungsi:
   `https://sapakost-<id>.twil.io/sapakost`.
5. Buka URL itu di browser: harus tampil XML `<Response><Gather ...>`
   sapaan bilingual. Itu bukti fungsi hidup sebelum nomor dipasang.

## Nomor trial + webhook

6. Console → **Phone Numbers → Manage → Buy a number**. Filter: Voice
   capability, negara US (nomor Indonesia biasanya tidak tersedia untuk
   trial; US paling murah kredit trial-nya). Pilih nomor, **Buy** memakai
   saldo trial — bila diminta kartu/upgrade, BERHENTI, jangan bayar.
   - Trial hanya bisa menerima panggilan dari nomor terverifikasi dan
     memutar pesan trial di awal panggilan; itu normal untuk demo.
7. **Phone Numbers → Manage → Active numbers** → klik nomornya.
   Bagian **Voice Configuration**: "A call comes in" → **Webhook** →
   URL fungsi langkah 4, method **HTTP POST**. Save.
8. Verifikasi nomor HP user sebagai **Verified Caller ID**
   (Phone Numbers → Manage → Verified Caller IDs) supaya bisa menelepon
   nomor trial dari HP sendiri.
9. Tes panggilan asli: telepon nomor trial → sapaan bilingual →
   "berapa harga kamar?" → "pesan kamar deluxe" → nama → tanggal → "ya"
   → kode booking SK-xxxx. Ulangi sekali dalam English:
   "book a premium room". Rekam layar + audio untuk demo video.
10. Bila Gather tidak menangkap suara: cek Console → **Monitor → Logs →
    Calls** untuk SpeechResult; pastikan bahasa Gather id-ID di sapaan
    pertama (sudah default), bicara setelah bunyi/sapaan selesai.

## Jalur B (cadangan): server sendiri

`node server.js` di host HTTPS mana pun, webhook nomor →
`https://<host>/voice` (POST). Kode dialog sama persis
(`lib/dialogue.js`), jadi perilaku identik.

## Setelah live

- Isi draft Devpost dari `DEVPOST-DRAFT.md`, rekam demo mengikuti
  `DEMO-SCRIPT.md`, submit sebelum 26 Jan 2027 08:00 WIB.
- Jangan tampilkan Account SID/Auth Token di repo/video/screenshot.
