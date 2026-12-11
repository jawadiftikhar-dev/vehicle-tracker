# Design Direction — Fleet Tracker

## Brief

For fleet operators, dispatchers and developers evaluating a tracking console, Fleet Tracker is a live fleet-visibility product that turns a stream of vehicle positions into one legible operational picture. The site must drive one action: open the live console. The register is precise, nocturnal, and quietly industrial. Proof available: a working 400-vehicle simulated fleet, a real WebSocket feed, a real map, and the console itself. Constraints: React + Vite, a Node/WebSocket backend, WCAG 2.2 AA, and no invented customers, ratings or screenshots.

## Chosen direction

**Name:** Signal Room  
**Concept:** A night-shift dispatch console rendered as an editorial product site: graphite surfaces, warm signal amber, beacon green, survey-map linework, mono telemetry labels and oversized grotesque headlines.  
**Why this one:** The audience arrives to judge whether the product can make a moving fleet legible. A console-first identity proves that immediately, and it is materially different from the light editorial templates already in the workspace.

## Three directions considered

### 1. Signal Room
- **Lineage:** air-traffic control rooms, transit dispatch boards, topographic survey maps, 1970s fleet logbooks.
- **Type:** Space Grotesk (voice + UI) with IBM Plex Mono (data).
- **Palette:** graphite ink, warm paper, signal amber, beacon green, alert red.
- **Grid:** 12 columns, max 1280px, asymmetric 7/5 splits, full-bleed dark map bands.
- **Navigation:** dispatch bar with a numbered page index, live status chip and console action.
- **Hero:** a real signal board fed by the fleet API beside a direct statement.
- **Motion:** route line draw-in; marker pulses; 160–320ms ease-out micro-interactions.
- **Risk:** dark themes can flatten into generic SaaS dark. Mitigation: paper bands, editorial scale shifts, map linework and mono microcopy carry the identity.

### 2. Field Atlas
- **Lineage:** logistics field manuals, survey notebooks, stamped shipping documents.
- **Type:** Fraunces display with Archivo text.
- **Palette:** warm cream, ink blue, route red, faded grid green.
- **Grid:** wide margins, marginal notes, plates and figure numbers.
- **Navigation:** a contents page with section folios.
- **Hero:** a large annotated map plate with a single route.
- **Motion:** page-turn reveals and underline draws.
- **Risk:** could read as a publishing site rather than a working product; the console would feel bolted on.

### 3. Transit Authority
- **Lineage:** Swiss transit signage, railway timetables, airport wayfinding.
- **Type:** Helvetica-adjacent grotesque with tabular numerals only.
- **Palette:** signal white, black, safety orange, one platform blue.
- **Grid:** strict timetable columns and heavy rules.
- **Navigation:** a persistent horizontal line map.
- **Hero:** an oversized departure-board-style fleet index.
- **Motion:** flip-board number changes.
- **Risk:** beautiful but cold; weak fit for the live-map product and easy to mistake for a design exercise.

## Identity

- **Display type:** Space Grotesk Variable (self-hosted via Fontsource).
- **Text type:** Space Grotesk Variable for prose; IBM Plex Mono for data, labels, coordinates and table numerals.
- **Palette (OKLCH):**
  - ink 950 `oklch(0.15 0.015 255)` — page in dark mode
  - ink 900 `oklch(0.19 0.018 255)` — raised surface
  - ink 800 `oklch(0.24 0.02 255)` — borders
  - paper `oklch(0.95 0.012 95)` — light band
  - paper ink `oklch(0.22 0.02 255)`
  - muted dark `oklch(0.72 0.015 250)`
  - signal amber `oklch(0.80 0.16 80)`
  - beacon green `oklch(0.78 0.15 155)`
  - alert red `oklch(0.67 0.19 28)`
  - info blue `oklch(0.75 0.11 230)`
- **Surfaces:** flat ink panels, 1px rules, paper bands; no glass or blurred blobs.
- **Grid / max width:** 12 columns, 1280px content, 1440px wide moments.
- **Radii / borders / shadows:** 4–12px radii, 1px hairline borders, almost no shadow (depth comes from tone).
- **Motion durations + easings:** 160ms micro, 320ms transitions, `cubic-bezier(0.22, 1, 0.36, 1)`; reduced-motion path removes route draw and pulses.

## Navigation

A dispatch bar: mark + wordmark left, numbered index (`01 Platform` … `05 Docs`) centre, a live status chip and “Open console” action right. On mobile it becomes a full-screen overlay with large numbered links and the same status line. Keyboard: skip link, visible focus ring, Escape closes the menu, focus returns to the trigger.

## Hero

One statement, one live object, one action. At 1440px: 7/5 split with the headline and actions left, a live signal board right (real fleet counts, sampled coordinates and a plotted mini-map). At 390px: headline first, actions, then the board full width; nothing critical below the first viewport is hidden.

## Section order and job of each section

1. Hero — state the product and prove liveness.
2. Capability ticker — real demo facts (400 vehicles, 5 regions, 2s cadence).
3. Console preview — show the actual primitives (KPIs, status chips, map fragment).
4. Signal-to-decision steps — explain how the product works.
5. Industry index — help visitors recognise their own operation.
6. Map band — immersive proof of the core surface.
7. Plans teaser — route to pricing.
8. FAQ — remove adoption objections.
9. Closing CTA + footer — leave a complete sitemap.

## Signature detail

The mono “signal line”: coordinates, timestamps and counts rendered in IBM Plex Mono with a small pulsing beacon, echoed in the header status chip, hero board, dashboard connection state and footer.

## Anti-patterns for this project

- Gradient text, purple “aurora” palettes, glassmorphism.
- Centered hero with a pill badge and two generic buttons.
- Three equal feature cards with rounded icon squares.
- Invented customers, testimonials, ratings or uptime claims.
- Fake browser chrome or fake product screenshots.
- Motion that delays reading; hover-only interactions.

## Open questions

- Deployment origin is resolved to the GitHub Pages project URL (`https://jawadiftikhar-dev.github.io/vehicle-tracker/`) and can be overridden with `VITE_SITE_URL`.
