# StayBooking - End-to-End Testing

Issue #32 - Verify end-to-end accommodation booking journey.

## Environment

Playwright runs Chromium against React, FastAPI and PostgreSQL. `Backend/e2e_server.py` validates the E2E database name, configures JWT authentication, applies Alembic migrations and starts FastAPI. Playwright starts and stops both application servers.

| Environment | Database | Configuration |
|---|---|---|
| Development | `accommodation_db` | `.env` / `DATABASE_URL` |
| Integration tests | `accommodation_db_test` | `.env.test` / `TEST_DATABASE_URL` |
| E2E tests | `accommodation_e2e_test` | `.env.test` / `E2E_DATABASE_URL` |

Never use the development database for tests. Local test data is synthetic, uses unique identifiers and dynamic dates, and remains in the dedicated E2E database between runs. CI uses a temporary PostgreSQL service.

## Local setup (Windows PowerShell)

Requirements: Node.js 24 or later, Python backend virtual environment with dependencies installed, Docker Desktop and PostgreSQL.

From the repository root:

```powershell
docker compose up -d db
docker exec accommodation-postgres psql -U accommodation_user -d postgres -c "\l"
```

If the E2E database does not exist, create it:

```powershell
docker exec accommodation-postgres psql -U accommodation_user -d postgres -c "CREATE DATABASE accommodation_e2e_test;"
```

Create `.env.test` from `.env.test.example` if needed. Configure `E2E_DATABASE_URL` with the correct local credentials and database name. Configure `TEST_DATABASE_URL` separately for integration tests. Use `TOKEN_ALGORITHM=HS512` and a dedicated random test key. Generate a key from `Backend`:

```powershell
.\.venv\Scripts\python.exe -c "import secrets; print(secrets.token_hex(64))"
```

Set the generated value as `TOKEN_KEY` in `.env.test`. Existing process environment variables take precedence. Do not commit `.env.test`.

Stop existing frontend and backend servers before testing. Keep PostgreSQL running. From `Frontend`:

```powershell
npm ci
npx playwright install chromium
npm run test:e2e
```

| Command | Purpose |
|---|---|
| `npm run test:e2e:headed` | Visible browser |
| `npm run test:e2e:ui` | Interactive runner |
| `npm run test:e2e:report` | HTML report |
| `npx playwright test environment.spec.ts` | Environment smoke test |

Frontend: `http://127.0.0.1:5173`; backend: `http://127.0.0.1:8000`. The E2E-only `/health/e2e` endpoint verifies the actual database connection.

## Automated scenarios

| ID | Scenario | Result |
|---|---|---|
| E2E-01 | Frontend, backend and PostgreSQL connectivity | Pass |
| E2E-02 | Registration, search, login, booking, persistence, history, cancellation and restored availability | Pass |
| E2E-03 | Invalid search dates | Pass |
| E2E-04 | Guest capacity filtering | Pass |
| E2E-05 | Overlapping and adjacent bookings | Pass |
| E2E-06 | Invalid and unauthorized booking requests | Pass |
| E2E-07 | Booking ownership validation | Pass |
| E2E-08 | Repeated cancellation | Pass |
| E2E-09 | Server error recovery | Pass |
| E2E-10 | Network failure recovery | Pass |
| E2E-11 | Incorrect password | Pass |
| E2E-12 | Protected booking history | Pass |
| E2E-13 | Mobile search and details navigation | Pass |
| E2E-14 | Unknown accommodation | Pass |

Tests are located in `Frontend/e2e/`. Error recovery scenarios simulate failures using Playwright request interception; other booking scenarios use the real API and test database.

## Recorded results

Local execution on 2026-11-30:

| Suite | Result |
|---|---|
| Backend unit | 37/37 passed |
| Backend API | 31/31 passed |
| PostgreSQL integration | 10/10 passed |
| Frontend automated | 127/127 passed |
| Playwright Chromium | 14/14 passed |
| Total | 219/219 passed |
| TypeScript validation | Passed |
| Frontend production build | Passed |
| Manual full-stack verification | Not recorded |
| Issue #32 GitHub Actions | Not recorded |

Playwright report: 17.4 seconds, 0 failed, 0 flaky, 0 skipped. The recorded run emitted a short HS512 key warning; use the key generation procedure above and rerun before merge.

## Continuous integration

`.github/workflows/e2e-ci.yml` runs on pushes to main, pull requests targeting main and manual dispatch. It uses Ubuntu, Python 3.13, Node.js 24, PostgreSQL 17 and Chromium. HTML reports and failure artifacts are uploaded for 14 days. Backend and frontend CI workflows remain independent.

## Limitations

- JWT tokens are held in memory; reload requires re-authentication.
- Booking totals use current accommodation prices; historical prices are not stored.
- Chromium coverage and mobile navigation do not establish cross-browser or accessibility compliance.
- Sequential conflict tests do not establish protection against concurrent booking requests.
- Visual improvements are tracked in Issue #34.
