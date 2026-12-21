# Devpost draft — SapaKost (Track 1: The Voice AI Agent)

**Project name:** SapaKost — Bilingual Voice Agent for Boarding Houses

**Tagline:** Call, ask, book a kost room by voice — in Bahasa Indonesia or
English, in one natural phone call.

## Inspiration
Boarding houses (kost) in Indonesia run on phone calls and WhatsApp chats.
Owners miss calls while working; renters — often students arriving from
another city — need prices, facilities and availability fast, in whichever
language they speak. SapaKost answers every call instantly and completes
the booking end to end.

## What it does
A caller dials the Twilio number and is greeted bilingually. They can ask
about available rooms, prices, facilities and location, then book:
room type → name → move-in date → spoken confirmation → booking code,
all by voice. Language is auto-detected from the first utterance and the
whole conversation (speech recognition + Polly voice) follows it:
`Polly.Damayanti` (id-ID) or `Polly.Joanna` (en-US).

## How we built it
- Twilio Voice webhook returns TwiML `<Gather input="speech">`; each turn
  posts `SpeechResult` back to the same endpoint.
- Deployed as a single Twilio Function (`functions/sapakost.js`), with an
  identical zero-dependency Node server (`server.js`) as fallback.
- Conversation state rides in the Gather action URL — fully stateless,
  no database, no API keys to demo.
- The dialogue engine (`lib/dialogue.js`) is deterministic and unit-tested
  in both languages; `reply()` is the single seam where an LLM can be
  plugged in for open-ended answers without touching the telephony layer.

## Challenges we ran into
First-turn language detection: recognition must start before we know the
caller's language, so the greeting is bilingual with id-ID recognition,
then switches per caller. Keeping the booking flow completable by voice
alone — names, dates, confirmation, and a spoken booking code — without
any keypad fallback.

## Accomplishments that we're proud of
A complete, honest booking in one call in two languages, running on a
free Twilio trial with zero paid services and zero dependencies.

## What we learned
TwiML Gather + stateless state-in-URL is enough for a real multi-turn
voice agent; deterministic dialogue beats a flaky LLM demo for flows
where every step must complete.

## What's next
WhatsApp confirmation of the booking code, live room inventory from a
sheet/database, DTMF fallback, and an LLM behind `reply()` for
open-ended questions.

**Built with:** Twilio Voice, TwiML, Twilio Functions, Node.js,
Amazon Polly voices.
