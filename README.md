# Fleet Tracker

[![Download the complete source](https://img.shields.io/badge/Download-Complete_Source_Code-111111?style=flat-square&logo=github)](https://github.com/jawadiftikhar-dev/vehicle-tracker/archive/refs/heads/main.zip)
Prefer to browse the code? [Open the repository](https://github.com/jawadiftikhar-dev/vehicle-tracker).
> **Full documentation:** [docs.jawadiftikhar.com/docs/fleet-tracker.html](https://docs.jawadiftikhar.com/docs/fleet-tracker.html) - setup, customisation, deployment and connecting real data.

**A free, open-source live fleet tracking dashboard** built with React, Leaflet, Node and WebSocket. It pairs a full product site with a working dispatch console: 400 simulated vehicles moving in real time on a map, in a searchable fleet table and in a telemetry drawer.

- **Live demo:** https://fleettracker.jawadiftikhar.com/
- **Source / download:** https://github.com/jawadiftikhar-dev/vehicle-tracker
- **Author:** [Jawad Iftikhar](https://www.jawadiftikhar.com)
- **License:** MIT

> On the GitHub Pages demo the API server is not running, so the console automatically switches to a local simulation in the browser. Run it locally (or on a Node host) for the real REST + WebSocket feed. Either way the data is simulated and resets on reload.

---

## Hire the developer / make it yours

Want a **fully customized website** with premium design and real integrations? This project is meant to be a starting point, not a ceiling.

- **Hire me:** https://www.jawadiftikhar.com#contact
- **Email:** [hello@jawadiftikhar.com](mailto:hello@jawadiftikhar.com)
- **WhatsApp:** [+92 307 698 7496](https://wa.me/923076987496)
- **All projects:** https://www.jawadiftikhar.com/projects
- **Website:** https://www.jawadiftikhar.com

I build complete products: marketing sites, dashboards, APIs, integrations and design systems.

---

## What is in the box

- **Product site** - Home, Platform, Solutions, Pricing, Docs, About, Contact, Privacy, Terms and a 404 page.
- **Live console** (`/dashboard`) - fleet map, KPI row, searchable/sortable/paginated table, status and region filters, vehicle drawer, connection state and URL-synced views.
- **API** - REST snapshot, WebSocket position stream, fleet summary, regions, health and a validated contact endpoint.
- **Static mode** - if the API is unreachable (e.g. GitHub Pages), the console runs a browser-side simulation from the same fleet module, and the contact form offers a mailto fallback.
- **Design system** - OKLCH tokens, Space Grotesk + IBM Plex Mono (self-hosted), a dark dispatch-console identity with paper editorial bands. See `DESIGN.md`.

## Tech stack

| Layer | Technology |
| --- | --- |
| UI | React 19, React Router, Vite |
| Map | Leaflet + CARTO dark tiles |
| API | Node.js, Express 5, `ws` |
| Shared data | `shared/fleet.js` (seeded generation, movement, summary) |
| Type | Space Grotesk Variable, IBM Plex Mono (Fontsource) |
| Tests | Vitest |
| Quality | ESLint 9 flat config |

## Quick start

Requires Node.js 20+.

```bash
git clone https://github.com/jawadiftikhar-dev/vehicle-tracker.git
cd vehicle-tracker
npm install
npm run dev
```

- Web app: http://localhost:5173
- API: http://localhost:4000/api/health
- WebSocket: ws://localhost:4000/positions

The Vite dev server proxies `/api` and `/positions` to the API on port 4000.

### Production build

```bash
npm run build   # builds the SPA into dist/
npm start       # Express serves dist/ and the API on port 4000
```

Then open http://localhost:4000.

### Checks

```bash
npm run lint
npm test
npm run build
npm run check   # all three
```

## Pages and routes

| Route | Purpose |
| --- | --- |
| `/` | Product overview and live signal board |
| `/platform` | Capabilities, principles and architecture |
| `/solutions` | Use cases by fleet type |
| `/pricing` | Plans, comparison table and FAQ |
| `/docs` | Developer documentation: REST, WebSocket, data model |
| `/about` | Story, principles and demo notes |
| `/contact` | Validated contact form with direct-contact details |
| `/dashboard` | Live fleet console |
| `/privacy`, `/terms` | Demo policies |
| `*` | 404 “Signal lost” page |

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/health` | Liveness, fleet size, tick cadence, uptime |
| GET | `/api/vehicles` | Full fleet; optional `?status=` and `?region=` |
| GET | `/api/vehicles/:id` | One vehicle or 404 |
| GET | `/api/fleet/summary` | Counts by status and region, average speed |
| GET | `/api/regions` | Region names |
| POST | `/api/contact` | Validates a message; acknowledges without storing |
| WS | `/positions` | `hello` frame, then `positions` batches every 2s |

Vehicle shape:

```json
{
  "id": "VH-0047",
  "plate": "FT-4821",
  "model": "Mercedes Sprinter",
  "type": "Van",
  "driver": "A. Rahman",
  "status": "active",
  "region": "North",
  "lat": 31.582,
  "lng": 74.362,
  "heading": 128,
  "speed": 54.2,
  "odometer": 128400,
  "fuel": 72,
  "lastSeen": "2026-12-11T09:14:22.000Z"
}
```

## Project structure

```
vehicleTracker-webApp/
├── server/
│   └── index.js          Express app, REST routes, WebSocket tick
├── shared/
│   └── fleet.js          Seeded fleet generation, movement, summary (server + browser)
├── src/
│   ├── components/       dashboard, forms, layout, ui
│   ├── hooks/            useFleet, usePageMeta, useUtcClock
│   ├── lib/              API client, fleet helpers, site constants
│   ├── pages/            One component per route
│   └── styles/           Tokens, base, layout, components, pages, dashboard
├── public/               Favicon, OG card, robots.txt, sitemap.xml, llms.txt
├── .github/workflows/    GitHub Pages deployment
├── DESIGN.md             Brief, three directions, chosen identity
└── index.html            Base document head
```

## Design and accessibility

- Semantic landmarks, a skip link and one `h1` per page.
- Keyboard-operable console; the fleet table is the accessible alternative to the map.
- Native `<dialog>` for the vehicle drawer and mobile menu, so focus management is built in.
- Visible `:focus-visible` styles, labelled inputs, `aria-invalid` + described errors.
- Status is never conveyed by colour alone.
- `prefers-reduced-motion` removes non-essential animation.
- WCAG 2.2 AA contrast targets.

Lighthouse on the production build scores **100** for Accessibility, SEO and Best Practices.

## SEO

Per-route title, description, canonical and Open Graph tags; JSON-LD for the website and the software application; `robots.txt`, `sitemap.xml` and `llms.txt`. The custom domain `https://fleettracker.jawadiftikhar.com` is the default; set `VITE_SITE_URL` and update the origin in `public/robots.txt` and `public/sitemap.xml` if you deploy elsewhere.

## Deployment (GitHub Pages)

The workflow in `.github/workflows/deploy-pages.yml` runs lint, tests and the production build, then deploys `dist/` to GitHub Pages on every push to `main`. Vite is built for the custom-domain root (`VITE_BASE=/`) and the router uses the matching basename. `scripts/create-route-fallbacks.mjs` copies the app shell into each route directory (and `404.html`) so deep links return a real 200 response instead of a soft 404.

Repository settings: **Settings → Pages → Source: GitHub Actions**, custom domain `fleettracker.jawadiftikhar.com`. The DNS record is a `CNAME` from `fleettracker` to `jawadiftikhar-dev.github.io`.

## License

MIT © 2026 Jawad Iftikhar. Use it, modify it, ship it.

---

## License and asset ownership

The source code is MIT licensed - see [LICENSE](LICENSE).

All custom resources - imagery, brand marks, editorial content and other original assets - are the property of Fleet Tracker and are licensed by [Jawad Iftikhar](https://www.jawadiftikhar.com). They are not covered by the MIT license and may not be reused without written permission.
