# StayBooking — Backend Documentation

## 1. Overview

The StayBooking backend provides a REST API for accommodation management, user authentication and booking management.

The backend is implemented using Python, FastAPI, SQLAlchemy and PostgreSQL.

It is responsible for persistent data storage, authentication, authorization, input validation and business rules.

The backend supports the integrated React and TypeScript frontend.

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| Python 3.13 | Programming language |
| FastAPI | REST API framework |
| Pydantic | Request and response data validation |
| SQLAlchemy | Object-relational mapping |
| PostgreSQL | Relational database |
| Alembic | Database migrations |
| PyJWT | JWT authentication |
| Argon2 | Password hashing |
| Docker Compose | Local database environment |
| unittest | Automated backend testing |
| coverage.py | Code coverage |
| GitHub Actions | Continuous integration |

## 3. Backend Architecture

The backend uses a layered architecture.

```text
HTTP Request
     |
Controller
     |
DTO Validation
     |
Service Layer
     |
SQLAlchemy ORM
     |
PostgreSQL
```

Controllers define API endpoints and delegate application operations to services.

Services implement business rules, authorization checks and database operations.

DTOs define structured request and response data.

Database models define persistent entities and relationships.

Centralized exception handling converts application errors into HTTP responses.

## 4. Project Structure

```text
Backend/
├── alembic/
├── controllers/
├── dtos/
├── factories/
├── models/
├── services/
├── tools/
├── tests/
├── database.py
├── main.py
├── e2e_server.py
├── seed_demo_data.py
├── alembic.ini
├── requirements.txt
└── requirements-dev.txt
```

| Component | Responsibility |
|---|---|
| controllers | HTTP endpoints |
| dtos | Request and response validation |
| factories | Service construction and dependency configuration |
| models | Database entities and relationships |
| services | Business logic and database operations |
| tools | Authentication and supporting implementations |
| tests | Unit, API and integration testing |
| alembic | Database migration history |
| database.py | Database configuration and sessions |
| main.py | Application initialization and error handling |
| e2e_server.py | Dedicated E2E backend startup |
| seed_demo_data.py | Local demonstration database seeding |

## 5. Installation and Running

### Prerequisites

- Python 3.13.
- Docker Desktop.
- Docker Compose.
- Configured root `.env` file.

Follow the environment configuration instructions in [README.md](README.md).

From the repository root:

```powershell
docker compose up -d db
cd Backend

python -m venv .venv

.\.venv\Scripts\python.exe -m pip install --upgrade pip

.\.venv\Scripts\python.exe -m pip install -r requirements.txt

.\.venv\Scripts\python.exe -m alembic upgrade head

.\.venv\Scripts\python.exe -m uvicorn main:app --reload
```

### Service URLs

| Service | URL |
|---|---|
| Backend | http://127.0.0.1:8000 |
| Swagger UI | http://127.0.0.1:8000/docs |
| ReDoc | http://127.0.0.1:8000/redoc |
| OpenAPI | http://127.0.0.1:8000/openapi.json |
| Health check | http://127.0.0.1:8000/health |
| Database health check | http://127.0.0.1:8000/health/db |

## 6. Database and Migrations

PostgreSQL provides persistent application storage.

The database contains entities for users, accommodations, bookings and amenities.

Accommodation records also contain an ordered JSON array of image paths. The first image is used as the main accommodation photograph, while the remaining images are displayed in the accommodation details gallery.

Image files are stored locally in `Frontend/public/images/`. PostgreSQL stores image paths rather than binary image files.

### Relationships

The database implements one-to-many relationships between users, accommodations and bookings.

An accommodation can have multiple bookings.

A user can have multiple bookings.

Accommodations and amenities have a many-to-many relationship.

SQLAlchemy manages database relationships and queries.

### Eager Loading

Accommodation queries use `selectinload` to load related amenities.

This approach avoids issuing a separate lazy-loading query for each accommodation when retrieving related amenities.

### Migrations

Database schema changes are managed through Alembic.

Apply existing migrations:

```powershell
.\.venv\Scripts\python.exe -m alembic upgrade head
```

Inspect the current migration:

```powershell
.\.venv\Scripts\python.exe -m alembic current
```

Inspect migration history:

```powershell
.\.venv\Scripts\python.exe -m alembic history
```

Database migrations must be reviewed before restoring an earlier application revision.

### Demonstration Database Seeding

The `Backend/seed_demo_data.py` script populates the local PostgreSQL database with synthetic demonstration data.

The dataset includes:

- 100 fictional accommodations across 12 destinations in five countries.
- Eight accommodation types with varied prices and guest capacities.
- Three to five photographs per accommodation.
- A catalogue of 15 amenities.
- Six to nine amenities per new accommodation.

The script authenticates an existing demonstration owner through the REST API and JWT authentication. Database records are created or supplemented through SQLAlchemy in a single transaction.

Existing accommodation records, prices, photographs and bookings are preserved. Repeated sequential execution does not create duplicate demonstration accommodations.

Execution is restricted to the local PostgreSQL database `accommodation_db`.

Detailed setup instructions are available in the [Demonstration Data](README.md#demonstration-data) section of the README.

## 7. Authentication and Authorization

The backend provides registration, login and authenticated user information.

Passwords are hashed using Argon2.

Authentication uses JWT access tokens.

Protected requests include:

```http
Authorization: Bearer <access_token>
```

The backend supports symmetric and asymmetric token implementations.

The token algorithm is selected through environment configuration and service construction.

The standard local configuration uses HS512.

Secret signing keys are configured outside committed source code.

Authorization is enforced by backend services.

Users can retrieve and cancel their own bookings.

Accommodation modification and deletion are subject to ownership and applicable authorization rules.

Frontend route protection is not treated as a security boundary.

## 8. REST API and Business Rules

### Authentication Endpoints

| Method | Endpoint |
|---|---|
| POST | /api/auth/register |
| POST | /api/auth/login |
| GET | /api/auth/me |

### Accommodation Endpoints

| Method | Endpoint |
|---|---|
| GET | /api/accommodations/ |
| GET | /api/accommodations/{id} |
| POST | /api/accommodations/ |
| PUT | /api/accommodations/{id} |
| DELETE | /api/accommodations/{id} |

### Booking Endpoints

| Method | Endpoint |
|---|---|
| POST | /api/bookings/ |
| GET | /api/bookings/ |
| DELETE | /api/bookings/{id} |

The generated OpenAPI specification is the authoritative reference for exact request and response schemas.

See [API Contract](docs/api-contract.md).

### Business Rules

The service layer enforces rules including:

- Booking dates must be valid.
- Bookings cannot start in the past.
- Check-out must occur after check-in.
- Guest capacity must not be exceeded.
- The selected accommodation must be available.
- Overlapping active bookings are rejected.
- Users cannot access or cancel bookings belonging to other users.
- Cancelled bookings cannot be cancelled repeatedly.

Accommodation availability is filtered using database queries.

The booking service validates availability again before creating a booking.

Sequential overlap prevention is implemented and tested. Concurrent booking requests require additional verification.

### Error Handling

Centralized exception handlers provide HTTP error responses for invalid operations.

Typical response codes include:

- 401 Unauthorized.
- 403 Forbidden.
- 404 Not Found.
- 409 Conflict.
- 422 Unprocessable Entity.
- 500 Internal Server Error.

Unexpected internal exceptions are not intended to expose sensitive server details to clients.

## 9. Automated Testing

### 9.1 Backend Test Suites

The backend includes:

- Unit tests for application logic.
- API tests for HTTP behavior.
- PostgreSQL integration tests.

Install development dependencies:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
```

Run unit tests:

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests/unit -v
```

Run API tests:

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests/api -v
```

### PostgreSQL Integration Tests

Integration tests require a dedicated PostgreSQL test database.

Configure `.env.test` using the provided example file.

Verify that `TEST_DATABASE_URL` refers to the dedicated test database rather than the development database.

From the Backend directory:

```powershell
.\.venv\Scripts\python.exe -c "import unittest; from dotenv import load_dotenv; load_dotenv('../.env.test', override=True); suite = unittest.defaultTestLoader.discover('tests/integration'); result = unittest.TextTestRunner(verbosity=2).run(suite); raise SystemExit(not result.wasSuccessful())"
```

Previously documented backend test results:

| Test suite | Passed |
|---|---:|
| Unit tests | 37 |
| API tests | 31 |
| PostgreSQL integration tests | 10 |
| Total | 78 |

These are historical results from the documented test run on 2026-11-30.

The documented backend verification on 2026-11-30 recorded 78 passing tests, including 37 unit tests, 31 API tests and 10 PostgreSQL integration tests.

### 9.2 End-to-End Testing

The integrated application includes Playwright E2E tests.

The E2E environment uses a dedicated PostgreSQL database and backend startup script.

The tests cover the main booking journey and selected validation, authorization and resilience scenarios.

See [End-to-End Testing](docs/e2e-testing.md).

### 9.3 Code Coverage

Code coverage can be collected for selected backend modules using coverage.py.

From the Backend directory:

```powershell
.\.venv\Scripts\python.exe -m coverage erase

.\.venv\Scripts\python.exe -m coverage run --source=services,controllers,tools,factories -m unittest discover -s tests/unit -v

.\.venv\Scripts\python.exe -m coverage run --append --source=services,controllers,tools,factories -m unittest discover -s tests/api -v

.\.venv\Scripts\python.exe -m coverage report -m
```

Generate an HTML report:

```powershell
.\.venv\Scripts\python.exe -m coverage html
Start-Process .\htmlcov\index.html
```

The resulting percentage describes the selected backend modules exercised by the included test suites.

Current coverage percentage: not yet recorded for the final documentation revision.

## 10. Continuous Integration

GitHub Actions provides automated backend verification.

The backend CI workflow includes Python setup, dependency installation, PostgreSQL configuration and automated test execution.

A separate E2E workflow verifies the integrated application.

CI results are available in:

https://github.com/Maxim-91/Accommodation-booking-service/actions

Development uses feature branches and Pull Requests.

See [CONTRIBUTING.md](CONTRIBUTING.md).

## 11. Security and Dependency Management

Implemented security measures include:

- Password hashing.
- JWT authentication.
- Authorization and ownership checks.
- Input validation.
- Centralized error handling.
- Environment-based secret configuration.
- Separate development and test databases.

Backend dependencies are defined in:

- `requirements.txt`
- `requirements-dev.txt`

Not all backend dependency versions are fully locked.

Dependency security checks can be performed using pip-audit.

```powershell
.\.venv\Scripts\python.exe -m pip install pip-audit

.\.venv\Scripts\python.exe -m pip_audit
```

A requirements-based audit can also be performed:

```powershell
.\.venv\Scripts\python.exe -m pip_audit -r requirements.txt
```

The environment audit and requirements-based audit have different scopes.

The backend dependency audit performed using `pip-audit` on 2026-12-06 identified 14 known vulnerabilities across three installed Python packages.

The affected dependencies are documented in the dependency security results below.

The findings require evaluation of affected versions, dependency usage, available updates and application impact.

Current audit results and remediation status must be recorded after final verification.

The project must not be described as free of known vulnerabilities without supporting evidence.

## 12. Verification Results

### Automated tests

The documented full-stack verification on 2026-11-30 recorded the following results:

| Test suite | Result |
|---|---|
| Backend unit tests | 37/37 passed |
| Backend API tests | 31/31 passed |
| PostgreSQL integration tests | 10/10 passed |
| Total backend tests | 78/78 passed |
| Frontend automated tests | 127/127 passed |
| Playwright E2E tests | 14/14 passed |
| Total application tests | 219/219 passed |

### Dependency security

The dependency audit performed on 2026-12-06 identified 14 known vulnerabilities affecting the following installed packages:

| Package | Installed version |
|---|---|
| dnspython | 2.9.0 |
| opentelemetry-api | 1.45.1 |
| pip | 25.0.1 |

Dependency assessment and remediation are included in further backend development.

## 13. Related Documentation

- [README.md](README.md)
- [Frontend Documentation](FrontendDoc.md)
- [API Contract](docs/api-contract.md)
- [Frontend Testing](docs/frontend-testing.md)
- [End-to-End Testing](docs/e2e-testing.md)
- [Accessibility Audit](docs/accessibility-audit.md)
- [Course Requirements and Project Overview](README.md)
- [CONTRIBUTING.md](CONTRIBUTING.md)
