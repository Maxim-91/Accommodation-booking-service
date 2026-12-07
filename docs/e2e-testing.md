# StayBooking — End-to-End Testing

## 1. Purpose

The Playwright E2E suite verifies the integrated StayBooking application, including React frontend, FastAPI backend, REST API and PostgreSQL persistence.

The implementation was completed as part of Issue #32.

## 2. Test architecture

```text
Playwright Chromium
    |
React frontend
    |
FastAPI backend
    |
Dedicated PostgreSQL E2E database
```

Playwright starts the frontend and E2E backend automatically.

The E2E backend applies database migrations and provides a database health endpoint.

Synthetic accounts and accommodation records are used during testing.

## 3. Database isolation

| Environment | Database |
|---|---|
| Development | `accommodation_db` |
| Backend integration tests | `accommodation_db_test` |
| End-to-end tests | `accommodation_e2e_test` |

The E2E suite must not use the development or production database.

## 4. Local setup

Requirements:

- Node.js 24 or later.
- Python backend virtual environment.
- Installed backend dependencies.
- Docker Desktop.
- PostgreSQL.

From the repository root:

```powershell
docker compose up -d db
docker exec accommodation-postgres psql -U accommodation_user -d postgres -c "\l"
```

If the E2E database does not exist:

```powershell
docker exec accommodation-postgres psql -U accommodation_user -d postgres -c "CREATE DATABASE accommodation_e2e_test;"
```

Create the test configuration if necessary:

```powershell
Copy-Item .env.test.example .env.test
```

Configure `E2E_DATABASE_URL` with the correct local credentials and E2E database name.

Configure `TEST_DATABASE_URL` separately for backend integration tests.

Use `TOKEN_ALGORITHM=HS512` and a dedicated random test key.

From `Backend`:

```powershell
.\.venv\Scripts\python.exe -c "import secrets; print(secrets.token_hex(64))"
```

Set the generated value as `TOKEN_KEY` in `.env.test`.

Do not commit the test environment file.

Existing process environment variables may take precedence over values loaded from environment files.

## 5. Running Playwright

Stop existing frontend and backend development servers.

Keep PostgreSQL running.

From `Frontend`:

```powershell
npm ci
npx playwright install chromium
npm run test:e2e
```

Additional commands:

| Command | Purpose |
|---|---|
| `npm run test:e2e:headed` | Visible browser execution |
| `npm run test:e2e:ui` | Interactive Playwright runner |
| `npm run test:e2e:report` | HTML report |
| `npx playwright test environment.spec.ts` | Environment smoke test |

Frontend URL: http://127.0.0.1:5173

Backend URL: http://127.0.0.1:8000

The E2E-only `/health/e2e` endpoint verifies database connectivity.

## 6. Automated scenarios

| ID | Scenario | Recorded result |
|---|---|---|
| E2E-01 | Frontend, backend and PostgreSQL connectivity | Passed |
| E2E-02 | Registration, search, login, booking, persistence, history, cancellation and restored availability | Passed |
| E2E-03 | Invalid search dates | Passed |
| E2E-04 | Guest capacity filtering | Passed |
| E2E-05 | Overlapping and adjacent bookings | Passed |
| E2E-06 | Invalid and unauthorized booking requests | Passed |
| E2E-07 | Booking ownership validation | Passed |
| E2E-08 | Repeated cancellation | Passed |
| E2E-09 | Server error recovery | Passed |
| E2E-10 | Network failure recovery | Passed |
| E2E-11 | Incorrect password | Passed |
| E2E-12 | Protected booking history | Passed |
| E2E-13 | Mobile search and accommodation details navigation | Passed |
| E2E-14 | Unknown accommodation | Passed |

The tests are located in `Frontend/e2e/`.

Error recovery scenarios simulate server and network failures through Playwright request interception.

Booking scenarios use the real API and dedicated test database.

## 7. Recorded verification results

Local execution on 2026-11-30:

| Suite | Result |
|---|---|
| Backend unit tests | 37/37 passed |
| Backend API tests | 31/31 passed |
| PostgreSQL integration tests | 10/10 passed |
| Frontend automated tests | 127/127 passed |
| Playwright Chromium tests | 14/14 passed |
| Total | 219/219 passed |
| TypeScript validation | Passed |
| Frontend production build | Passed |

Playwright report:

- Duration: 17.4 seconds.
- Failed tests: 0.
- Flaky tests: 0.
- Skipped tests: 0.

The recorded run emitted a short HS512 key warning. The test-key configuration should use an appropriately sized random key, and the warning should be checked during subsequent verification.

The K1 review on 2026-12-06 additionally recorded 14/14 passing Playwright tests.

Reviewed application baseline:

`4f828fafef94ef40ce9702f6357ca283ce236309`

## 8. Continuous integration

The E2E workflow is defined in:

`.github/workflows/e2e-ci.yml`

The workflow uses:

- Ubuntu.
- Python 3.13.
- Node.js 24.
- PostgreSQL 17.
- Playwright Chromium.

The workflow runs on configured pushes, pull requests and manual dispatch.

HTML reports and failure artifacts are retained for 14 days.

The K1 review references the following successful E2E CI run:

https://github.com/Maxim-91/Accommodation-booking-service/actions/runs/46471076991/job/142032775032

The run's commit must be verified before using it as evidence for a particular release revision.

## 9. Test evidence and limitations

- The main integrated booking journey has been verified automatically.
- The suite covers booking persistence, ownership, cancellation and availability restoration.
- A separate complete manual full-stack regression result has not been established.
- Authentication tokens are held in memory.
- Historical booking prices are not stored.
- Chromium coverage does not establish cross-browser compatibility.
- Mobile navigation tests do not establish complete accessibility compliance.
- Sequential booking conflict tests do not establish concurrent booking protection.
- Visual improvements are tracked in Issue #34.

## 10. Related documentation

- [README](../README.md)
- [Backend Documentation](../BackendDoc.md)
- [Frontend Testing](frontend-testing.md)
- [API Contract](api-contract.md)
