# Audience preview

A small Angular practice app. A marketing analyst picks audience filters
(region, age range, interests) and will see how many people match. All data is
synthetic and served by a fake backend that runs in the browser.

Current state:

- On load, the app fetches the available regions and interests from the fake
  backend and lists them.
- A filter form (`src/app/audience/filter-form/`) offers a region select
  ("Todas" or one region), minimum and maximum age, and one checkbox per
  interest. Ages must be whole numbers from 18 to 100, and the minimum must not
  exceed the maximum. While the form is valid, it emits the current filters;
  for now the app only logs them to the console.
- The live preview (matching count and breakdown by region) is not built yet.

The UI text is in Portuguese.

## Requirements

Node.js `^22.22.3`, `^24.15.0` or `>=26` (required by Angular 22), and npm.

```bash
npm ci
```

## Run

```bash
npm start
```

This runs `ng serve --host 0.0.0.0`, so the dev server listens on all
interfaces at port 4200 (http://localhost:4200 locally).

`npm run build` writes a production build to `dist/audience-preview/`.

## Test

Unit tests use Vitest through the Angular CLI.

```bash
npm test                      # watch mode
npx ng test --watch=false     # single run
```

The Angular CLI is a local dev dependency, so run it as `npx ng ...` (or
`npm run ng -- ...`) unless you have it installed globally.

## Fake backend

`src/app/fake-backend/fake-backend.interceptor.ts` is an `HttpInterceptorFn`
registered in `src/app/app.config.ts`. It answers two endpoints and passes every
other request through unchanged:

- `GET /api/audiences/options` returns `200 { regions, interests }`.
- `GET /api/audiences/preview?minAge=&maxAge=[&region=][&interests=...]`
  returns `200 { count, byRegion }`, where `byRegion` maps every region to its
  count. `minAge` and `maxAge` are required integers from 18 to 100 with
  `minAge <= maxAge`; `region` is optional; `interests` is optional and
  repeatable, and a member matches if they have any of the given interests.
  Invalid parameters return `400 { error }`. Valid requests fail with
  `503 { error }` 15% of the time (`FAIL_RATE`).

Every response, errors included, is delayed by a random 200 to 1500 ms
(`LATENCY_MS`), so responses can arrive out of order.

The data (`members.ts`) is 12,000 synthetic members across the five Brazilian
regions and eight interests, generated from a fixed seed, so counts are the
same on every reload.
