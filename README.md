# LineDekho

LineDekho is a Vite + React + TypeScript app for checking and reporting crowdsourced queue wait times across public places in India.

## Features

- Live queue cards for temples, hospitals, banks, government offices, transport hubs, and public places.
- Route-based pages for home, explore, map, dashboard, near-me, profile, admin, methodology, and place details.
- Crowdsourced queue reporting flow with local persistence.
- Leaflet-based live map view.
- Saved places, notifications, confidence scores, and queue freshness indicators.
- Custom LineDekho favicon and logo mark.

## Tech Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS v4
- React Router
- Leaflet
- Recharts
- Oxlint

## Local Development

Install dependencies:

```bash
npm install
```

Start the Vite dev server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

Run lint:

```bash
npm run lint
```

## Routes

- `/` - Home
- `/explore` - India/state/city explorer
- `/map` - Live queue map
- `/dashboard` - Queue analytics dashboard
- `/near-me` - Nearby queues
- `/profile` - User profile and saved places
- `/admin` - Moderation tools
- `/methodology` - How LineDekho works
- `/place/:placeId` - Place details and shareable queue page



