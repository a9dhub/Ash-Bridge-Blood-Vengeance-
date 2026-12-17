# A9D Smart Receptionist (test build)

An AI-powered virtual office that connects businesses, customers and AI agents through one platform.

**Your business. Your AI assistant. Connected to the world of AI agents.**
*Speak to your business. Automate your work. Stay connected.*

`index.html` is the whole app, in one file with no build step. The demonstration business is A9D Production (AI services), with sample customers and prices.

## What you can test

| Area | What it does |
|---|---|
| **Assistant** | Speak or type to your own assistant. It can catch you up, list bookings, find free slots, draft and send email replies, book or decline consultations, text customers, and approve or decline agent requests. Anything that sends, books or approves shows a **Confirm** card first. Replies can be read aloud. |
| **Dashboard** | Every enquiry in one place (email, SMS, AI agents, phone) with filters, search, figures and full conversations |
| **AI agents** | Agent inbox, **security and permissions** for each agent action (answer automatically / ask me first / never allow), a blocking rule for unverified agents, an identity requirement, a gateway simulator, and the planned MCP/API tool list |
| **Email** | Email Privacy Mode forwarding address, and AI-drafted replies that you edit and approve |
| **SMS** | Customer texting with booking requests, plus an outbox of confirmations and reminders |
| **Bookings** | Consultation requests from every channel. Confirm, decline, view the week and send reminders |
| **Phone module** | Optional future module, shown as a preview only |
| **Setup** | Business details, services and prices, booking days and times, voice. Also shows what works in this build, and the plan and modules |

## AI modes
- **Opened in Claude (artifact link):** Claude runs the assistant with tool use, and writes the SMS, phone and email replies. Claude voices and dictation are available.
- **Opened as a local file:** built-in rules handle commands and conversations, using the browser's voices and Chrome speech recognition.

## Not live yet
- No real agent connectivity: the API and MCP endpoints shown are planned.
- No inbound email domain, SMS gateway, telephony or calendar sync.
- No permanent storage: data stays in the browser (Setup → Reset all test data restores the samples).
