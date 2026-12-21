# SapaKost — Twilio Voice AI Agent

Track 1 (The Voice AI Agent) entry for the Twilio Voice AI Hackathon by **danitejho**.

A bilingual (Bahasa Indonesia + English) phone hotline for boarding houses (kost):
callers ask about available rooms, prices, facilities and location by voice, and
complete a full booking — room type → name → move-in date → confirmation →
booking code — in one natural call, in whichever language they speak.

## How it works

- Twilio Voice number webhook → `POST /voice` returns TwiML
  `<Gather input="speech">` with Amazon Polly voices (`Polly.Damayanti` id-ID,
  `Polly.Joanna` en-US) and speech recognition in the caller's language.
- `POST /respond` receives `SpeechResult`, runs the dialogue engine
  (`reply()` in `server.js`), and answers with the next `<Gather>` turn.
  Conversation state rides in the action URL, so the server is stateless.
- The dialogue engine is deterministic and dependency-free, so the demo runs
  anywhere with zero API keys; `reply()` is the single seam where an LLM
  (OpenAI/Anthropic/Gemini) can be plugged in for open-ended answers.
- Language is auto-detected per caller from their first utterance.

## Run locally

```bash
node server.js            # PORT env optional, default 8080
node test/dialogue.test.js
```

Expose it (any HTTPS host/tunnel), then in Twilio Console set your voice
number's "A call comes in" webhook to `https://<host>/voice` (POST) and call it.

Try saying: *"berapa harga kamar?"* → *"pesan kamar deluxe"* → your name →
a date → *"ya"*. Or in English: *"book a premium room"*.

## License

MIT

## Deploy & submission
- `DEPLOY.md` — Twilio Functions + nomor trial + webhook, langkah console.
- `functions/sapakost.js` — satu file paste ke Twilio Functions
  (regenerate: `node scripts/build-function.js` setelah edit `lib/dialogue.js`).
- `DEVPOST-DRAFT.md`, `DEMO-SCRIPT.md` — draft submit + script demo.
