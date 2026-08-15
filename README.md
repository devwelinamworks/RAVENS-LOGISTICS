# TrotroLink — Intercity Ticketing & Distance Delivery Platform

A capstone web project: a fully responsive, interactive website for booking
intercity bus tickets and scheduling distance-based parcel delivery, built
from scratch in HTML5, CSS3 and vanilla JavaScript — no frameworks, no
templates.

---

## Phase 1 — Project Pitch & Design

### The problem
In many parts of Ghana, booking an intercity seat means queueing at a
terminal with no visibility into price or seat availability, and sending a
parcel between cities means handing it to a stranger on a bus with no way to
track it. TrotroLink addresses both problems on one platform: transparent,
distance-based pricing shown *before* you commit, and instant reference
codes for both tickets and shipments.

### Purpose of the website
To let a visitor (1) compare and book an intercity bus ticket with live fare
calculation, and (2) get an instant, itemised delivery quote and tracking
code for a parcel — without phoning a terminal or guessing at a price.

### Target audience
- **Commuters and travellers** moving between Ghanaian regional capitals
  (Accra, Kumasi, Tamale, Takoradi, Cape Coast, Ho, Sunyani) who want to
  compare seat classes and book ahead of time.
- **Small business owners and online sellers** who regularly send parcels
  between cities and need a predictable, itemised delivery cost.

### Design approach
- **Palette** — night indigo (`#16233F`), kente gold (`#E8A33D`), clay red
  (`#B23A2E`), kente green (`#2F6F4E`) and a warm paper cream (`#F7F1E4`),
  chosen to echo Ghanaian textile colour language rather than a generic
  SaaS palette.
- **Type** — Space Grotesk for display headings (route-signage character),
  Inter for body copy, and JetBrains Mono for ticket codes, prices and fare
  breakdowns — so numbers read like they're stamped on a real ticket stub.
- **Signature element** — a "ticket stub" card motif (perforated edge, side
  stub label) used for services, and an animated SVG route line on the
  homepage where a small bus travels from Accra to Bolgatanga on scroll,
  reinforcing the "route network" concept at the centre of the brand.
- **Wireframe notes** — mobile-first single column stacking of the hero,
  services, steps, stats, testimonials and forms; desktop expands to
  two/three-column grids. See `css/style.css` media queries for exact
  breakpoints (920px, 720px, 560px).

---

## Phase 2 — Technical Implementation

### Pages (HTML5)
| Page | Purpose |
|---|---|
| `index.html` | Home — hero, services, how-it-works, stats, testimonials, audio chime, newsletter |
| `about.html` | Mission, values, team, FAQ accordion |
| `booking.html` | Ticket booking form with live fare calculator + dynamic passenger rows |
| `delivery.html` | Parcel delivery form with live cost calculator + tracking log |
| `contact.html` | Contact form with live character counter + FAQ accordion |
| `discover.html` | "Explore" city guide — hotels, nature, food and culture per city |

All pages share semantic structure: `<header>`, `<nav>`, `<main>`,
`<section>`, `<article>`, `<aside>`, `<footer>`. The booking, delivery and
contact forms use `<fieldset>`/`<legend>` groupings and a full mix of input
types: `text`, `email`, `tel`, `date`, `number`, `range`, `radio`, `select`,
and `textarea`.

### Multimedia & accessibility
- SVG illustrations (`assets/images/*.svg`) for the logo, bus and delivery
  truck — all with descriptive `alt` text or `role="img"` + `aria-label`.
- A generated two-tone "boarding chime" (`assets/audio/boarding-chime.wav`)
  embedded with a native `<audio>` element, playable via a labelled button,
  with a text fallback link for browsers without audio support.
- Every interactive control has a visible focus state, associated `<label>`,
  and `aria-expanded` / `aria-controls` wiring on the accordion and mobile
  nav toggle.

### CSS3
- One external stylesheet, `css/style.css`, using CSS custom properties for
  the full design-token system (colour, type, radius, shadow), including a
  `data-theme="dark"` override for the theme toggle.
- Fully responsive layout via CSS Grid/Flexbox with three media query
  breakpoints (tablet, mobile, small mobile).

### JavaScript
All logic lives in one external file, `js/script.js`, guarded per-page so it
can be safely included everywhere. Highlights:
- Mobile nav toggle, sticky header shrink, and a persisted light/dark theme
  toggle (`click` events + `localStorage`).
- **Route animation** — `IntersectionObserver` triggers an SVG path-draw
  animation and a bus icon travelling along a CSS motion path
  (`offset-path`) the first time the hero scrolls into view, replayable via
  a button.
- **Animated stat counters** — `requestAnimationFrame`-driven count-up when
  each stat scrolls into view.
- **Testimonial carousel** — auto-advancing with manual prev/next/dot
  controls and a reset timer.
- **Booking page** — a live fare calculator recalculating on every
  `input`/`change` event across route, seat class, trip type and passenger
  count; a "add passenger" button that uses `createElement` to inject new
  passenger rows (with their own "remove" buttons wired to `removeChild`),
  and a `submit` handler that builds a confirmation panel with a generated
  ticket reference — all without a page reload.
- **Delivery page** — a similar live cost calculator reacting to distance
  band, weight (via a `range` slider with a live-updating label), package
  type and delivery speed, plus a `submit` handler that prepends a new
  tracking entry to an in-page shipment log.
- **Contact page** — live character counter on the message field, inline
  field-level validation messages using the Constraint Validation API
  (`checkValidity`, `validationMessage`), and an accordion built on
  `aria-expanded` state rather than a UI library.
- **Explore page** — a session-aware city guide. A shared `cityGuide` data
  object (hotels, nature, food, culture/clothing per city) is rendered into
  "postcard" cards whenever a visitor taps a city chip. The chosen city is
  written to `sessionStorage`, so it's remembered if the visitor navigates
  away and back within the same browsing session, but resets on a fresh
  visit. The booking page reads the same data object to show a "Discover
  your destination" teaser the moment a destination city is selected,
  linking straight into the matching Explore entry via a URL hash
  (`discover.html#kumasi`).

#### Most challenging JavaScript feature
The **live fare/cost calculators with dynamically added form fields** were
the hardest part to get right. The booking page needed the fare to update
correctly whether a change came from a dropdown, a radio button, or a
passenger row that didn't exist when the page first loaded — which meant
event listeners had to be (re)attached to elements created after the initial
`DOMContentLoaded` pass, and the passenger count field had to stay in sync
with the DOM (counting actual `.passenger-row` elements) rather than trusting
a separately maintained counter that could drift out of sync after several
add/remove cycles. Wiring the animated SVG route line to a CSS
`offset-path` that matches the path's own `d` attribute — so the bus icon
visually follows the drawn line rather than an approximate curve — also took
several iterations to align.

### Code organisation
```
trotrolink/
├── index.html
├── about.html
├── booking.html
├── delivery.html
├── contact.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── assets/
│   ├── images/   (logo.svg, bus.svg, truck.svg)
│   └── audio/    (boarding-chime.wav)
└── README.md
```

## Running the project
No build step required — open `index.html` in any modern browser, or serve
the folder with any static file server.

## Grading checklist coverage
- **Originality & design** — bespoke token system and ticket-stub visual
  language grounded in Ghanaian intercity transit (see Phase 1 notes above).
- **Code quality & organisation** — separated, commented HTML/CSS/JS, with
  assets in their own folder.
- **Responsiveness** — tested at desktop, tablet and mobile breakpoints.
- **JavaScript functionality** — all interactions (calculators, dynamic
  rows, carousel, accordion, validation) run without console errors and
  degrade gracefully page-to-page since every script block is guarded on
  element presence.
