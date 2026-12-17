# A9D Smart Receptionist (test build)

Your 24/7 AI-powered virtual office for gas and heating engineers.
*Never miss another job while you're working on one.*

`index.html` is the whole app. It is one file and has no build step. Open it in a browser (Chrome works best) to test it.

## What you can test

| Area | What it does |
|---|---|
| **Dashboard** | All calls, emails and texts in one inbox, with filters, search, KPIs, emergencies pinned to the top, and a detail panel with the full conversation |
| **Voice receptionist** | Ring the business as a customer. The receptionist answers with a time-of-day greeting, speaks its replies in a British browser voice, answers questions about hours, prices, the area covered and Gas Safe registration, and collects job type, name, number, postcode and preferred time. Type or use the mic. |
| **Email assistant** | Email Privacy Mode: a unique forwarding address, so the assistant only sees what's sent to it. Test emails produce a draft reply that you edit and approve before it's sent. |
| **SMS assistant** | Text conversation with short replies, plus an outbox of confirmations, reminders and engineer alerts |
| **Bookings** | Appointment requests from every channel. Pick a date and slot, confirm (this sends the customer a confirmation text), decline, view the week, or send tomorrow's reminders. |
| **Emergency recognition** | Gas smells, leaks, CO alarms and CO symptoms trigger a fixed safety script (leave, 0800 111 999, 999 if unwell). The case is flagged and the engineer is sent an alert text. This check is deterministic and runs before any AI, so the safety advice can't vary from call to call. |
| **My assistant** | Business name, engineer, Gas Safe number, hours, postcode areas, prices and notes. Every channel uses these. |

## AI modes
- **In Claude (artifact link):** replies are written by Claude, with Claude voices and dictation available.
- **Opened as a local file:** built-in rules handle the conversation and slot-filling, the browser's en-GB voice speaks, and Chrome speech recognition is used for the mic.

Data stays in your browser's localStorage. **My assistant → Reset all test data** restores the sample data.

## Not yet live
This build does not connect to telephony (e.g. a Twilio number with call forwarding on no-answer), a real inbound mail domain, an SMS gateway or calendar sync. Calls, emails and texts are simulated in the page.
