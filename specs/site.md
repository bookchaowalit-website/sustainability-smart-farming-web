# Requirements and acceptance criteria: sustainability-smart-farming-web

What this site must do, and how to see that it does. Taken on 2026-12-31 from `PRODUCT.md` and from the behaviour that the
code and tests already hold; it adds no new promise. A named test checks the main part of its criterion, not every word of it. What the site is, for whom and what it must not claim: `PRODUCT.md`.

## Acceptance criteria

### AC-01 Home page

- **Given / when:** A visitor opens `/`.
- **Then:** The page lists Okra, Thai basil and Morning glory as links with their growing windows, and says the notes are not agronomic advice.
- **Checked by:**
  - `tests/home.test.tsx`: "lists the three crops with their windows, the honest note and the hub links"
  - `e2e/fieldbook.e2e.ts`: "the calendar lists each crop with its own window"

### AC-02 Crop page

- **Given / when:** A visitor opens a crop.
- **Then:** The page shows its growing window, water and soil, and a six-week plan from Prepare to Close with one task for every week.
- **Checked by:**
  - `e2e/fieldbook.e2e.ts`: "a crop page shows its facts and the six-week plan, and walks to the neighbours"
  - `tests/home.test.tsx`: "shows facts and all six stages with a task each, plus previous/next"
  - `tests/farming.test.ts`: "has a real note for every one of the six stages of every crop"

### AC-03 Moving between crops

- **Given / when:** A visitor is on a crop page.
- **Then:** Links go to the previous and next crop, where there is one, and back to all crops.
- **Checked by:**
  - `e2e/fieldbook.e2e.ts`: "a crop page shows its facts and the six-week plan, and walks to the neighbours"

### AC-04 This month

- **Given / when:** The page runs in a browser.
- **Then:** From the month of the visitor's device clock it names the crops in season, marks the month on the calendar, and links the plan button to the first crop in season.
- **Checked by:**
  - `e2e/fieldbook.e2e.ts`: "June: all three crops are in season, and the button opens the first of them"
  - `e2e/fieldbook.e2e.ts`: "the month changes what is in season: January, September, December"
  - `tests/season.test.tsx`: "reads the reader's current month after it mounts (fixed date: 11 December 2026)"

### AC-05 No month or nothing in season

- **Given / when:** The page is rendered on the server, or no listed crop is in season.
- **Then:** The server copy shows the plain calendar with no month marked. When no crop in a list is in season, the message names what opens next and the button goes to the first crop.
- **Checked by:**
  - `tests/season.test.tsx`: "server render (no month yet) shows the plain calendar and the first crop's plan"
  - `tests/season.test.tsx`: "names the crops in season, or says when the next window opens"
  - `tests/season.test.tsx`: "opens the first crop in season, else the first crop"

### AC-06 Season bands without colour

- **Given / when:** A visitor cannot rely on colour.
- **Then:** A key names the cool, hot and rainy bands with their months.
- **Checked by:**
  - `tests/season.test.tsx`: "bands the month letters by season and names the bands and their months in a key"

### AC-07 Keyboard

- **Given / when:** A visitor uses the keyboard.
- **Then:** The plan button opens its crop with Enter, and every page has a skip link to the main content.
- **Checked by:**
  - `e2e/fieldbook.e2e.ts`: "keyboard only: Tab to the plan button and press Enter"
  - `tests/reader-shell.test.tsx`: "renders a skip link, a top bar with the current page marked and the hub link, and a footer back to the hub"

### AC-08 Nothing asked, nothing stored

- **Given / when:** A visitor looks for a way to send or save data.
- **Then:** The site has no form, account or API route, and keeps nothing in the browser.
- **Checked by:** no automated test yet; look at it by hand before a release.

### AC-09 Unknown address

- **Given / when:** A visitor opens an unknown address or an unknown crop such as `/crops/wheat`.
- **Then:** It answers 404 with "Page not found".
- **Checked by:**
  - `e2e/fieldbook.e2e.ts`: "security headers, and real 404 pages"
  - `tests/home.test.tsx`: "404s an unknown crop and builds every crop page"

### AC-10 Framing and headers

- **Given / when:** Another site tries to frame the app.
- **Then:** The headers allow framing only by the app itself and bookchaowalit.com sites, and turn off content type guessing.
- **Checked by:**
  - `e2e/fieldbook.e2e.ts`: "security headers, and real 404 pages"

### AC-11 Error reports

- **Given / when:** The browser or the server throws an error.
- **Then:** With `NEXT_PUBLIC_SENTRY_DSN` unset, Sentry is off. When it is set: User, request data, breadcrumbs and extra context are removed from each error, and query strings of addresses in its text are cut. Free text is not searched for personal data. The SDK's own session and delivery reports do not pass this filter.
- **Checked by:**
  - `tests/sentry.test.ts`: "Sentry stays disabled when no DSN is configured"
  - `tests/sentry.test.ts`: "scrubEvent drops request data, user, breadcrumbs and extra context"
  - `tests/sentry.test.ts`: "drops the request path that captureRequestError adds and strips query strings"
  - `tests/sentry.test.ts`: "strips query strings from URLs in the exception message, frames and debug images"

## Done when

1. `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` pass, and so does CI on the pull request.
2. Every criterion above still holds. A change of behaviour changes its criterion and its test in the same pull request.
3. After the merge the live address in `PRODUCT.md` answers 200 and shows the change.
