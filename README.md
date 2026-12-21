# CLAAPS AI website

The CLAAPS AI website: a homepage with a working example and a capability selector, a searchable AI solutions catalogue, solution pages with interactive examples, capability pages, Industries, Our work, the delivery approach, an About page and a demo request form. Built with Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS 4, and exported as a static site.

Independent second pass, 03 Sage & Graphite by default. The manually selected light or dark preference uses only the claaps-theme local storage key. No enquiry fields are persisted. The extra placeholder and fixture builds are private test inputs only. Keep CLAAPS_SITE_URL unset.

```sh
npm ci --no-audit --no-fund
npm run verify
node scripts/serve.mjs out --port 4382
```

## Requirements

- Node.js 20.9 or later. Developed and tested with Node.js 26.13 and npm 11.20 on Windows 11.
- For the browser tests only: Google Chrome and Microsoft Edge.

## Get started

```sh
npm ci
npm run dev
```

Then open http://localhost:3000.

## Commands

| Command                  | What it does                                                                       |
| ------------------------ | ---------------------------------------------------------------------------------- |
| `npm run dev`            | Development server on http://localhost:3000                                        |
| `npm run build`          | Builds the static site into `out/`                                                 |
| `npm run start`          | Serves `out/` on http://localhost:3000 (build first)                               |
| `npm run build:fixtures` | Builds the site from the test records into `.fixture-build/`                       |
| `npm run build:review`   | Builds a review copy into `.review-build/` that shows labelled review placeholders |
| `npm run check`          | Lint, type check, unit tests and production build                                  |
| `npm run verify`         | `check`, both extra builds and the browser tests                                   |
| `npm test`               | Unit tests (Vitest)                                                                |
| `npm run test:e2e`       | Browser tests (Playwright); see below                                              |
| `npm run typecheck`      | TypeScript only                                                                    |
| `npm run format`         | Formats the project with Prettier (`format:check` only reports)                    |
| `npm run visuals`        | Checks stock and renders solution frames (see "Images")                            |

## Browser tests

```sh
npm run build
npm run build:fixtures
npm run build:review
npm run test:e2e
```

The tests serve `out/` on port 4383 and `.fixture-build/` on port 4384, and read `.review-build/` from disk to check that review placeholders never reach the public build. They use the installed Chrome and Edge, plus a Pixel 7 emulation in Chrome (an emulation, not a real phone), and never download browsers. Firefox and Safari are not part of the suite.

The `timing` project (layout shift and interaction speed) runs after all other projects, on its own, so that other tests do not distort its measurements. It is skipped if an earlier project fails.

## Project layout

- `src/app/`: pages and site metadata
- `src/components/`: page sections, interactive examples and shared UI
- `src/content/`: all visitor-facing text: one file per solution, capabilities, images (`visuals.ts`), case studies and industries (`evidence/records.ts`)
- `src/lib/`: catalogue validation, search, evidence gating and enquiry validation
- `public/images/visuals/`: optimised images, four widths each
- `tests/`: unit tests, browser tests and the test records they use
- `scripts/`: local static server, build helpers, screenshot capture and the image pipeline (`scripts/visuals/`)
- `provenance/`: stock sources, licenses and import checksums

## Adding a solution

1. Copy a file in `src/content/solutions/`, give it a new `slug` (lowercase words joined by hyphens) and replace its content. `evidence` and `demo` are optional: leave them out rather than adding unverified figures. Set `teams` to the teams it helps, so it appears under "Find solutions by team".
2. Give it its own image: add a new id to `VISUAL_IDS` in `src/types/visual.ts`, its entry (origin and alt text) to `src/content/visuals.ts` and a frame to `scripts/visuals/frames.spec.ts`, then run `npm run visuals` (see "Images"). Point the record's `visual.image` at the new id and write `visual.description`.
3. Add it to the list in `src/content/solutions/index.ts`.
4. Run `npm run check`.

The solution then appears in the catalogue, search, its capability pages and the enquiry form, with its own page at `/ai-solutions/<slug>/`. If a record is invalid the build stops with a message naming it: a duplicate or malformed slug, an unknown capability, missing text, fewer than 4 or more than 8 features, or evidence without a source and an approver. Unit tests also stop a solution from reusing another one's image.

To withdraw a solution, set `visibility: 'withheld'`. The record stays in the content folder but is left out of every page, search, the enquiry form and the site's data files, and its address shows the "page not available" page.

## Images

All thirteen card photographs use four local 16:9 WebPs. See [the image register](provenance/STOCK_IMAGE_REGISTER.md) for CC0 sources, credits and integrity checks. The six 16:10 example screens are rendered separately from fictional data in scripts/visuals/frames.spec.ts.

## Interface conventions

- Use paper, surface, ink, steel and on-action tokens from src/app/globals.css. The stronger line is for controls. Use ButtonLink for navigation, Button for actions, Container and PageIntro for layout, and VisualImage for responsive examples.
- Preserve the short filter strings independently of the gallery labels in src/content/capabilities.ts. Each entry owns its accent and tint. Each selected tab keeps its photo and shows a check above the matching scenario panel. The URL uses replaceState for selection. Arrow keys, Home and End move focus. Tab enters the matching panel.
- Keep 160–240 ms feedback for selections and use reduced-motion equivalents. The scripted check is 240 ms, immediate with reduced motion. No network service, analytics or form delivery is needed.
- Finish edits with npm run verify. Run npm run visuals when updating example frames. Never put pending material in public, including unused files.

## Publishing client work or an industry

Case studies and industry entries live in `src/content/evidence/records.ts` and stay empty until publication is approved in writing. Add a record with `kind: 'approved'` (case studies) and an `approval` of `{ approvedBy, date }`; records without a complete approval are dropped at build time. Optional deliveredSolution, technologies and visual fields describe approved work. Only place independently cleared files under public/images/work. Approved case studies appear on `/case-studies/` and the homepage; approved industries appear on `/industries/`, linked only to public solutions.

The review build uses fictional names by default. An ignored src/content/case-studies/review-placeholders.local.ts can supply local working names only for the separate review build. Keep .review-build/ private.

## Before going live

- Set the environment variable `CLAAPS_SITE_URL` to the live address (for example `https://www.example.com`) when running `npm run build`. Without it, every page asks search engines not to index it, `robots.txt` blocks crawling and the sitemap is empty.
- The enquiry form checks and previews a request but sends nothing. Connect it to an approved service, with server-side validation and spam protection, before launch.
- Solutions with `kind: 'example'` are illustrative and are labelled as examples on the site. Approve or replace them, and the tagline in `src/content/site.ts`.
- Review the thirteen photo sources and rights in provenance/STOCK_IMAGE_REGISTER.md.
- `src/app/favicon.ico`, `icon.png` and `apple-icon.png` use the emblem from the supplied logo. Confirm them with the brand owner.
- Add the privacy notice and terms, and configure HTTPS and security headers on the host.

Human acceptance, UAT, monitoring, backups, rollback and release approval are separate decisions.

## Hosting the static build

`out/` is a plain static site for any static host or web server. It must be served over HTTP (opening `index.html` from disk does not work), with folder addresses such as `/about/` serving their `index.html` and unknown addresses serving `404.html`. For local previews, `node scripts/serve.mjs out --port 3000` runs a small server with no dependencies.

## Windows build note

On Windows, the static export in Next.js 16.5.2 writes some prefetch files into nested folders instead of the flat names the browser requests, so those requests fail. `scripts/flatten-segment-files.mjs` runs after every build and moves them into place; on other systems it finds nothing to move.
