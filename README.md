# Harbor Events (hotel-events-platform)

Next.js 14 App Router + TypeScript scaffold for a hotel and cruise event management platform, wired to Cvent through the official SDK.

## Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Cvent SDK (`@cvent/sdk`)

## Pages

- `/` - Homepage with hero and featured upcoming events
- `/events` - Full event listing
- `/events/[id]` - Event detail + registration form
- `/events/[id]/confirmation` - Registration confirmation
- `/dashboard` - Organizer dashboard (create event + attendee view)

## API Route Handlers

- `GET /api/events` - list events
- `POST /api/events` - create event asynchronously
- `GET /api/events/[id]` - fetch single event
- `GET /api/events/[id]/attendees` - list attendees for event
- `POST /api/events/[id]/attendees` - register attendee
- `POST /api/contacts` - create contact
- `GET /api/admission-items/[id]` - list admission items for event
- `POST /api/webhooks/cvent` - webhook receiver placeholder

## Cvent Integration

1. SDK Integration
- Initialize the shared Cvent SDK client in `lib/cvent/cventSdk.ts`.
- Use the SDK's built-in OAuth2 client credentials flow, token management, and retry handling.
- Map SDK responses to local TypeScript interfaces in `lib/types/cvent.ts`.

2. Webhooks Integration
- Receive Cvent event lifecycle notifications at `/api/webhooks/cvent`.
- Verify signatures using `CVENT_WEBHOOK_SECRET` in `lib/cvent/webhooks.ts`.
- Trigger local updates (sync attendees/events) from verified webhook payloads.

## Environment Variables

Create `.env.local` with:

```env
CVENT_CLIENT_ID=your_client_id_here
CVENT_CLIENT_SECRET=your_client_secret_here
CVENT_BASE_URL=https://api-platform.cvent.com/ea
CVENT_WEBHOOK_SECRET=your_webhook_secret_here
NEXT_PUBLIC_APP_NAME=Harbor Events
```

Important: `CVENT_CLIENT_ID`, `CVENT_CLIENT_SECRET`, `CVENT_BASE_URL`, and `CVENT_WEBHOOK_SECRET` are server-only and should never be imported into client components.

## Run Locally

```bash
npm run dev
```

Open `http://localhost:3000`.

