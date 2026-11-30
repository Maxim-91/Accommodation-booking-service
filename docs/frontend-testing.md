# StayBooking - Frontend Testing

## Scope

Frontend logic tests (#28), frontend CI (#29), backend integration (#31) and browser-based E2E verification (#32).

## Automated testing

The Node.js Test Runner executes `Frontend/src/*.test.ts`. Tests cover search and filtering, date validation, availability, booking calculations, authentication logic, API requests and DTO mapping.

`userJourney.test.ts` contains six business-logic journey scenarios using controlled demonstration fixtures. These tests do not render React or verify live PostgreSQL persistence.

Playwright complements these tests with browser and API scenarios against FastAPI and a dedicated PostgreSQL database. See [End-to-End Testing](e2e-testing.md).

## Local execution

From `Frontend` with Node.js 24 or later:

```powershell
npm ci
npm run lint
npm test
npm run build
```

Run only the business-logic journey tests:

```powershell
node --experimental-strip-types --test src/userJourney.test.ts
```

Run E2E tests after configuring the isolated environment:

```powershell
npx playwright install chromium
npm run test:e2e
```

## Recorded results

Local execution on 2026-11-30:

| Check | Result |
|---|---|
| TypeScript validation | Passed |
| Frontend automated tests | 127 passed, 0 failed, 0 skipped |
| Production build | Passed |
| Playwright Chromium | 14 passed, 0 failed, 0 flaky, 0 skipped |
| Current full-stack manual verification | Not recorded |

## Continuous integration

`.github/workflows/frontend-ci.yml` runs on Ubuntu with Node.js 24 and npm caching. It installs dependencies using `npm ci`, checks TypeScript, runs frontend logic tests and builds the application. This workflow does not require PostgreSQL.

`.github/workflows/e2e-ci.yml` runs the integrated Playwright suite with PostgreSQL and uploads test reports. The latest Issue #32 pull request checks must be verified before merge.

## Manual verification

Check search and price filtering, registration and login, protected navigation, booking totals, confirmation, history, cancellation and availability restoration. Verify desktop, tablet and mobile layouts, keyboard navigation, focus visibility and form errors.

Record actual results in the pull request. Previous standalone frontend manual results do not establish current full-stack manual verification.

## Limitations

- Logic tests use controlled fixtures; they are not browser tests.
- `npm run lint` checks TypeScript application code, not all E2E test files.
- Chromium and mobile viewport tests do not establish cross-browser compatibility or WCAG compliance.
- Authentication is held in memory; booking records persist in PostgreSQL.

Related documentation: [Frontend Documentation](../FrontendDoc.md), [Accessibility Audit](accessibility-audit.md), [End-to-End Testing](e2e-testing.md).
