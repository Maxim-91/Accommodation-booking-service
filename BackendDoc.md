# Backend Documentation - StayBooking

Technical documentation for the backend of the Accommodation Booking Service.

For initial installation and full-stack startup, follow the **Fast local setup (Windows PowerShell)** section in [README.md](../README.md).

## 1. Technology Stack

| Technology | Purpose |
|---|---|
| Python 3.13, FastAPI, Uvicorn | Backend and REST API |
| SQLAlchemy | Database access and ORM |
| PostgreSQL | Persistent data storage |
| Alembic | Database migrations |
| Pydantic | Request validation and serialization |
| Argon2 | Password hashing |
| PyJWT | JWT authentication |
| python-dotenv | Environment configuration |
| unittest, coverage.py | Automated testing and code coverage |
| Docker Compose | Local database environment |
| GitHub Actions | Continuous integration |

Dependencies are defined in `Backend/requirements.txt` and `Backend/requirements-dev.txt`.

## 2. Architecture and Project Structure

The backend uses a layered architecture with dependency injection and centralized exception handling.

```text
React Frontend
      |
      v
REST API / Controllers
      |
      v
Services / Business Logic
      |
      v
SQLAlchemy ORM
      |
      v
PostgreSQL
```

### Project structure

| File / Directory | Responsibility |
|---|---|
| `Backend/main.py` | FastAPI application and exception handlers |
| `Backend/database.py` | Database engine and sessions |
| `Backend/controllers/` | REST API endpoints |
| `Backend/services/` | Business logic and authorization |
| `Backend/models/` | Database entities and relationships |
| `Backend/dtos/` | Request and response schemas |
| `Backend/factories/` | Dependency construction and injection |
| `Backend/tools/` | Password and JWT utilities |
| `Backend/alembic/` | Database migrations |
| `Backend/tests/unit/` | Unit tests |
| `Backend/tests/api/` | API tests |
| `Backend/tests/integration/` | PostgreSQL integration tests |
| `Backend/e2e_server.py` | Isolated backend startup for E2E tests |

### Service layer

- **UserService** — registration and authentication.
- **AccommodationService** — accommodation management, ownership and availability.
- **BookingService** — booking creation, validation, retrieval and cancellation.

Controllers delegate business operations to services. FastAPI dependency injection and factories provide database sessions, services and authentication dependencies.

## 3. Environment Configuration

Environment files are located in the repository root.

| File | Purpose | Tracked by Git |
|---|---|---|
| `.env.example` | Development configuration template | Yes |
| `.env` | Local development configuration | No |
| `.env.test.example` | Testing configuration template | Yes |
| `.env.test` | Local testing configuration | No |

### 3.1. Development environment

From the repository root:

```powershell
if (-not (Test-Path .env)) {
    Copy-Item .env.example .env
}
```

Configure `.env`:

```dotenv
POSTGRES_PASSWORD=YOUR_PASSWORD
DATABASE_URL=postgresql+psycopg://accommodation_user:YOUR_PASSWORD@127.0.0.1:5432/accommodation_db
TOKEN_KEY=YOUR_GENERATED_KEY
TOKEN_ALGORITHM=HS512
```

### 3.2. Testing environment

From the repository root:

```powershell
if (-not (Test-Path .env.test)) {
    Copy-Item .env.test.example .env.test
}
```

Configure `.env.test`:

```dotenv
TEST_DATABASE_URL=postgresql+psycopg2://accommodation_user:YOUR_PASSWORD@127.0.0.1:5432/accommodation_db_test
E2E_DATABASE_URL=postgresql+psycopg2://accommodation_user:YOUR_PASSWORD@127.0.0.1:5432/accommodation_e2e_test
TOKEN_KEY=YOUR_TEST_KEY
TOKEN_ALGORITHM=HS512
```

Replace placeholders with local credentials. The database passwords must match the PostgreSQL configuration. URL-encode special characters in connection strings when necessary.

Generate a random JWT signing key:

```powershell
python -c "import secrets; print(secrets.token_hex(64))"
```

Use separate development and testing keys.

**Important:** The integration test helper reads `TEST_DATABASE_URL` from the process environment. The `unittest` runner does not automatically load `.env.test`.

Existing environment variables may override dotenv configuration.

## 4. PostgreSQL and Database Migrations

### 4.1. Database environments

| Database | Purpose |
|---|---|
| `accommodation_db` | Local development |
| `accommodation_db_test` | PostgreSQL integration tests |
| `accommodation_e2e_test` | Playwright E2E tests |

Local PostgreSQL configuration:

| Setting | Value |
|---|---|
| PostgreSQL version | 17 |
| Docker service | `db` |
| Container | `accommodation-postgres` |
| Host | `127.0.0.1` |
| Port | `5432` |
| Username | `accommodation_user` |

Start PostgreSQL from the repository root:

```powershell
docker compose up -d db
docker compose ps
```

List existing databases:

```powershell
docker exec accommodation-postgres psql -U accommodation_user -d postgres -c "\l"
```

Create the testing databases if they do not already exist:

```powershell
docker exec accommodation-postgres psql -U accommodation_user -d postgres -c "CREATE DATABASE accommodation_db_test;"

docker exec accommodation-postgres psql -U accommodation_user -d postgres -c "CREATE DATABASE accommodation_e2e_test;"
```

The development database is initialized by Docker Compose. Database contents are preserved in a persistent Docker volume.

Never run automated database tests against the development database.

### 4.2. Database models and relationships

The main database entities are `User`, `Accommodation`, `Booking` and `Amenity`.

| Relationship | Type |
|---|---|
| User → Accommodation | One-to-many |
| User → Booking | One-to-many |
| Accommodation → Booking | One-to-many |
| Accommodation ↔ Amenity | Many-to-many |

The accommodation service uses SQLAlchemy's `selectinload()` to load related amenities and avoid separate amenity queries for each accommodation in the relevant listing query.

### 4.3. Alembic migrations

Run the following commands from the `Backend` directory.

Apply migrations:

```powershell
.\.venv\Scripts\python.exe -m alembic upgrade head
```

Inspect the migration state:

```powershell
.\.venv\Scripts\python.exe -m alembic current
.\.venv\Scripts\python.exe -m alembic history
.\.venv\Scripts\python.exe -m alembic heads
```

Generate a migration after modifying database models:

```powershell
.\.venv\Scripts\python.exe -m alembic revision --autogenerate -m "describe schema changes"
```

Roll back the latest migration if necessary:

```powershell
.\.venv\Scripts\python.exe -m alembic downgrade -1
```

Review generated migrations before applying them. Verify that `DATABASE_URL` points to the intended database before performing migration operations.

## 5. Running the Backend

Complete the initial setup described in [README.md](../README.md) and make sure PostgreSQL is running.

From the `Backend` directory:

```powershell
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m uvicorn main:app --reload
```

| Service | URL |
|---|---|
| Backend | http://127.0.0.1:8000 |
| Swagger UI | http://127.0.0.1:8000/docs |
| ReDoc | http://127.0.0.1:8000/redoc |
| OpenAPI | http://127.0.0.1:8000/openapi.json |
| Application health | http://127.0.0.1:8000/health |
| Database health | http://127.0.0.1:8000/health/db |

Press `Ctrl+C` to stop the backend.

## 6. REST API

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Authenticated |

### Accommodations

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/accommodations/` | Public |
| GET | `/api/accommodations/{id}` | Public |
| POST | `/api/accommodations/` | Authenticated |
| PUT | `/api/accommodations/{id}` | Authorized |
| DELETE | `/api/accommodations/{id}` | Authorized |

Availability and capacity filters: `check_in`, `check_out`, `guests`.

### Bookings

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/bookings/` | Authenticated |
| POST | `/api/bookings/` | Authenticated |
| DELETE | `/api/bookings/{id}` | Booking owner |

Cancelling a booking changes its status instead of permanently deleting the record.

### Manual API verification

Use Swagger UI to verify the following workflow:

1. Register and authenticate a demonstration accommodation owner.
2. Create an accommodation using `POST /api/accommodations/`.
3. Register and authenticate a separate traveller.
4. Search for available accommodation.
5. Create a booking using `POST /api/bookings/`.
6. Retrieve and cancel the booking.
7. Verify that the accommodation is available again.

Protected requests require:

```http
Authorization: Bearer <access_token>
```

Use synthetic data and future booking dates.

The generated OpenAPI documentation is the primary reference for implemented endpoints and request schemas.

## 7. Authentication and Authorization

Passwords are hashed using Argon2. Successful authentication returns a JWT access token.

The backend provides two implementations of the abstract token interface:

| Implementation | Algorithm | Key type |
|---|---|---|
| `SymmetricTokenTool` | HS512 | Shared secret |
| `AsymmetricTokenTool` | RS256 | RSA key pair |

The token factory selects the implementation using `TOKEN_ALGORITHM`. HS512 is the default configuration. RS256 requires separate RSA key configuration.

Authorization is enforced by the backend:

- Protected endpoints require a valid access token.
- Accommodation modification and deletion require appropriate permissions.
- Users can retrieve and cancel only their own bookings.
- Resource ownership is determined from authenticated identity.

Frontend route protection does not replace backend authorization.

Never commit environment files, database credentials or private signing keys.

## 8. Business Rules and Error Handling

### 8.1. Booking validation

The backend rejects:

- Check-in dates in the past.
- Invalid date ranges.
- Non-positive guest counts.
- Guest counts exceeding accommodation capacity.
- Bookings for nonexistent or inactive accommodations.
- Overlapping non-cancelled bookings.
- Unauthorized cancellation.
- Repeated cancellation of cancelled bookings.

Request structure is validated through Pydantic DTOs. Domain-specific rules are enforced in the service layer.

Cancelled bookings no longer block accommodation availability.

### 8.2. Centralized exception handling

Application exception handlers are configured in `main.py`.

| HTTP status | Meaning |
|---|---|
| 200 | Successful operation |
| 201 | Resource created |
| 204 | Successful operation without response body |
| 401 | Missing or invalid authentication |
| 403 | Insufficient permissions |
| 404 | Resource not found |
| 409 | Business-rule or booking conflict |
| 422 | Request validation failure |
| 500 | Unexpected internal error |

API errors use the `detail` response field. FastAPI validation errors may contain structured validation information.

## 9. Automated Testing and Code Coverage

The backend uses Python's built-in `unittest` framework.

### 9.1. Run backend tests

Execute the following commands from the `Backend` directory.

Unit tests:

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests/unit -v
```

API tests:

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests/api -v
```

PostgreSQL integration tests:

Before running integration tests, start PostgreSQL, create `accommodation_db_test` and configure `.env.test` as described in Sections 3 and 4.

Load the testing environment explicitly and execute the integration suite:

```powershell
.\.venv\Scripts\python.exe -c "import unittest; from dotenv import load_dotenv; load_dotenv('../.env.test', override=True); suite = unittest.defaultTestLoader.discover('tests/integration'); result = unittest.TextTestRunner(verbosity=2).run(suite); raise SystemExit(not result.wasSuccessful())"
```

The integration test helper checks that the database name ends with `_test` and applies the required migrations.

Verify that the required integration tests are executed rather than skipped.

### 9.2. Recorded test results

Local verification recorded on 2026-11-30:

| Test category | Result |
|---|---:|
| Backend unit tests | 37/37 passed |
| Backend API tests | 31/31 passed |
| PostgreSQL integration tests | 10/10 passed |
| **Backend total** | **78/78 passed** |
| Playwright E2E tests | 14/14 passed |

E2E tests verify the complete booking journey across the frontend, backend and PostgreSQL.

See [e2e-testing.md](e2e-testing.md) for E2E configuration and execution instructions.

### 9.3. Code coverage

From the `Backend` directory:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe -m coverage erase
```

Collect coverage from unit and API tests:

```powershell
.\.venv\Scripts\python.exe -m coverage run --source=services,controllers,tools,factories -m unittest discover -s tests/unit -v

.\.venv\Scripts\python.exe -m coverage run --append --source=services,controllers,tools,factories -m unittest discover -s tests/api -v
```

Generate coverage reports:

```powershell
.\.venv\Scripts\python.exe -m coverage report -m
.\.venv\Scripts\python.exe -m coverage html
Start-Process .\htmlcov\index.html
```

This report measures the selected backend packages using unit and API tests. It does not include integration or E2E coverage.

## 10. Continuous Integration

GitHub Actions workflow definitions are located in `.github/workflows/`.

| Workflow | Verification |
|---|---|
| Backend CI | Unit, API and PostgreSQL integration tests |
| Frontend CI | TypeScript validation, frontend tests and build |
| End-to-End CI | Playwright booking journey tests |

The CI environment uses dedicated test database configuration and does not depend on local environment files.

Current results are available in [GitHub Actions](https://github.com/Maxim-91/Accommodation-booking-service/actions).

Development conventions are described in [CONTRIBUTING.md](../CONTRIBUTING.md).

## 11. Troubleshooting

| Problem | Solution |
|---|---|
| PostgreSQL connection refused | Start Docker Desktop and check `docker compose ps`. |
| Database authentication failed | Verify credentials and database URLs. |
| Alembic migration fails | Check `DATABASE_URL` and run `alembic current` using the virtual environment. |
| Missing Python dependencies | Reinstall `requirements.txt` using the virtual environment. |
| Integration tests skipped | Configure `TEST_DATABASE_URL` and verify the test database. |
| E2E startup fails | Check `.env.test`, the E2E database and occupied ports. |
| HTTP 401 | Authenticate again and use a valid JWT. |
| HTTP 409 | Check booking dates, availability and booking status. |
| Empty accommodation list | Create synthetic accommodation records through the API. |

Changing `POSTGRES_PASSWORD` in `.env` does not automatically update the password of an existing PostgreSQL database.

Do not remove the Docker database volume unless an intentional data reset is required.

## 12. Known Limitations

- The application is intended for educational use, not production deployment.
- JWT refresh token functionality is outside the current scope.
- Booking prices are not stored as immutable historical price snapshots.
- Sequential booking conflict validation does not guarantee concurrent booking safety.
- Only synthetic data should be used.

## 13. Related Documentation

- [README.md](../README.md) — project overview and full-stack setup.
- [FrontendDoc.md](FrontendDoc.md) — frontend documentation.
- [api-contract.md](api-contract.md) — API reference.
- [frontend-testing.md](frontend-testing.md) — frontend testing.
- [e2e-testing.md](e2e-testing.md) — end-to-end testing.
- [CONTRIBUTING.md](../CONTRIBUTING.md) — development workflow.
- 