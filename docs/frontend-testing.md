# StayBooking — Frontend Testing

## 1. Scope

Frontend testing covers application logic, search and filtering, form validation, authentication, API communication, booking calculations and integrated browser-based user journeys.

The testing implementation includes Issues #28, #29, #31 and #32.

## 2. Automated logic tests

The Node.js Test Runner executes `Frontend/src/*.test.ts`.

Test coverage includes:

- Search parameters and filtering.
- Date validation.
- Accommodation availability.
- Guest capacity.
- Booking calculations.
- Authentication logic.
- API requests and error handling.
- Backend DTO mapping.
- Business-logic user journeys.

The `userJourney.test.ts` scenarios use controlled demonstration fixtures.

These logic tests do not independently verify React rendering, browser interaction or PostgreSQL persistence.

## 3. Local execution

From `Frontend`:

```powershell
npm ci
npm run lint
npm test
npm run build
```

Run the business-logic journey tests separately:

```powershell
node --experimental-strip-types --test src/userJourney.test.ts
```

## 4. Recorded results

### Verification on 2026-11-30

| Check | Result |
|---|---|
| TypeScript validation | Passed |
| Frontend automated tests | 127/127 passed |
| Failed frontend tests | 0 |
| Skipped frontend tests | 0 |
| Production build | Passed |
| Playwright E2E tests | 14/14 passed |

### K1 verification on 2026-12-06

| Check | Result |
|---|---|
| Frontend automated tests | 127/127 passed |
| Failed frontend tests | 0 |
| Skipped frontend tests | 0 |
| Frontend test duration | Approximately 2.99 seconds |
| Playwright E2E tests | 14/14 passed |
| TypeScript validation | Passed |
| Production build | Passed |
| Production build duration | 1.06 seconds |

Reviewed application baseline:

`4f828fafef94ef40ce9702f6357ca283ce236309`

The K2 review reused the K1 verification results because the application version had not changed between the reviews.

## 5. Integrated E2E testing

Playwright verifies browser interaction, API integration and database persistence against FastAPI and an isolated PostgreSQL database.

From `Frontend`, after configuring the E2E environment:

```powershell
npx playwright install chromium
npm run test:e2e
npm run test:e2e:report
```

See [End-to-End Testing](e2e-testing.md).

## 6. Continuous integration

The frontend workflow is defined in:

`.github/workflows/frontend-ci.yml`

It performs dependency installation, TypeScript validation, automated tests and production build generation.

The E2E workflow is defined in:

`.github/workflows/e2e-ci.yml`

The K1 report references successful CI runs:

- [Frontend CI](https://github.com/Maxim-91/Accommodation-booking-service/actions/runs/46912272859/job/143570626155)
- [Backend CI](https://github.com/Maxim-91/Accommodation-booking-service/actions/runs/46471076840/job/142032774717)
- [E2E CI](https://github.com/Maxim-91/Accommodation-booking-service/actions/runs/46471076991/job/142032775032)

These are recorded CI references. The individual run commits must be checked when establishing verification for a specific release commit.

## 7. Manual and accessibility evidence

The P2 report documents prototype usability evaluation.

The accessibility audit performed on 2026-11-28 documents responsive layouts, keyboard navigation, Windows Narrator, browser zoom and automated accessibility checks.

The integrated main booking journey is covered by Playwright.

A separate complete manual regression result for the final integrated application is not established by the recorded automated test results.

## 8. Known limitations

- Logic tests use controlled fixtures.
- `npm run lint` performs TypeScript validation rather than separate ESLint analysis.
- Browser automation targets Chromium.
- Mobile browser tests do not establish complete responsive or accessibility compliance.
- A dedicated E2E assertion for loading-state visibility is not included.
- Concurrent booking requests are not verified by sequential conflict tests.

## 9. Related documentation

- [Frontend Documentation](../FrontendDoc.md)
- [End-to-End Testing](e2e-testing.md)
- [Accessibility Audit](accessibility-audit.md)
- [Release Readiness](release-readiness.md)
