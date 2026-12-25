# CLAUDE.md

Guidance for Claude Code when working in this repository.

## What this is

The read-only web version of Hourglass (gacha game event tracker). It uses the backend from the sibling `Hourglass` repository and is published at `hourglass.gaborgabriel.com` with GitHub Pages.

- `docs/` and `design/` are gitignored and exist only on the maintainer's computer. Never commit them.
- Plan, steps and open decisions: `docs/plans/web-v1.md`. Each step is built only on the user's go.
- Approved design: `design/source/concept.template.html`. Build the clickable page with `python design/source/build.py`.

## Commands

Needs Node 24 (`.nvmrc`): `nvm use 24.24.0`.

- `npm run dev`: http://localhost:5173 (fixed port, because the backend's CORS list names it)
- `npm run typecheck`, `npm run lint`, `npm test` (single run), `npm run test:watch`
- `npm run build`: type check + production build into `dist/`

## Conventions

- Import with `@/` (`@/state/theme`).
- Colours only from `src/styles/tokens.css`, never hex values in components. A new token needs a value in both themes.
- Styles in CSS Modules next to the component. Headings use `--font-heading`, everything else `--font-body`.
- The theme is `data-theme` on `<html>`, saved as `hourglass-theme`. The inline script in `index.html` uses the same key: change both together.
- `src/domain/` holds all date and event rules: no React, and never read the clock there. Pass `now` in.
- Dates: server times are calculated in UTC from `REGIONS`. Only the "visitor's own timezone" functions in `time.ts` may use local time.
- Tests in `src/domain/` run once per visitor timezone (Bucharest, New York, Tokyo). All other tests run once, in jsdom.
- Events load once in `EventsProvider`; `useEvents()` gives the raw list and load status. Tests must mock `fetch`, never call the real backend.
- Filters and view live in the address (`useFilters()`); region, theme, sidebar size, timeline grouping and done events in `localStorage`. `Layout` builds the events once, pages read them with `usePageData()`.
- Phone layout is 800px and below, in every stylesheet and in `EventsPage` (which shows `DayList` instead of `Timeline`).
- Links to an event: always use `EventLink`. It passes the list's filters on in the history, not in the event's address, so Back works and shared links stay short (`src/state/navigation.ts`, which also restores scroll and focus).
- An event that isn't in the list (ended, old link) is loaded alone by `useEvent()`.
- Hash routes (`/#/event/359`), because GitHub Pages can't route paths.
- Pictures: always use `EventPicture`. Limited events load `background_url` from the database until the pictures are hosted by us (HG-79); the switch and the backups are in `src/data/art.ts`. `DATABASE_PICTURE_CROPS` there cuts off their logo, frame and text. `UNUSABLE_PICTURES` lists events that always get the backup. Files in `public/art/` come from `python scripts/prepare-art.py`.
- `DevelopmentNotice` is the "not finished yet" popup, once per visit (`sessionStorage`). Remove it from `App` when the site is finished.
- `localStorage` can be blocked: use `readStorage` and `writeStorage`.
- TypeScript stays at 6.0 until `typescript-eslint` supports newer versions.
- `VITE_` variables end up in the public site. Never put a secret in one.

## Publishing

- `.github/workflows/site.yml` checks every push and publishes `main`. **A push to `main` goes live**, so run all checks before it.
- The address and HTTPS are set in the repository's Pages settings, so there's no `CNAME` file.
- `public/preview.png` (link previews) comes from `python scripts/make-preview.py`.

## Git

- Commits: `type(area): short lowercase line`, no full stop. Types: feat, fix, style, refactor, test, docs, chore. No co-author or "generated with" lines.
- One branch per plan step, named after its title (`feat/dates-and-events-logic`). Merge into `main` only after the user says it's good.
