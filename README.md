# Accommodation booking service - StayBooking

An educational full-stack application for finding accommodation and managing bookings using synthetic data.

This project is developed as one shared project for three courses:

* **Full Stack -sovelluskehitys: Frontend**  
  *(Full Stack Application Development: Frontend)*
* **Full Stack -sovelluskehitys: Backend**  
  *(Full Stack Application Development: Backend)*
* **Web-ohjelmointi ja sovelluskehykset**  
  *(Web Programming and Application Frameworks)*

Each course focuses on a different part of the same application and adds its own requirements.

---

## Documentation

- [Frontend setup, architecture and usage](FrontendDoc.md)
- [Backend setup, migrations, API and tests](BackendDoc.md)
- [Contributing and Git workflow](CONTRIBUTING.md)
- [Frontend views](docs/frontend-views.md)
- [Frontend testing and CI](docs/frontend-testing.md)
- [End-to-end testing](docs/e2e-testing.md)
- [Responsive layout and accessibility audit](docs/accessibility-audit.md)
- [API contract](docs/api-contract.md)

---

## Fast local setup (Windows PowerShell)

### Step 1 — Prerequisites

Make sure the following software is installed:

- Git
- Python 3.13
- Node.js 24+
- Docker Desktop with Docker Compose

Start Docker Desktop before proceeding.

### Step 2 — Clone the repository

Open PowerShell and run:

```powershell
git clone https://github.com/Maxim-91/Accommodation-booking-service.git
cd Accommodation-booking-service
```

### Step 3 — Configure environment variables

From the repository root, create the local environment file:

```powershell
Copy-Item .env.example .env
```

Generate a JWT signing key:

```powershell
python -c "import secrets; print(secrets.token_hex(64))"
```

Open `.env` and configure the required variables:

```dotenv
POSTGRES_PASSWORD=your_local_password
DATABASE_URL=postgresql+psycopg://accommodation_user:your_local_password@127.0.0.1:5432/accommodation_db
TOKEN_KEY=your_generated_key
TOKEN_ALGORITHM=HS512
```

Replace the placeholder values with your local password and generated JWT key.

The PostgreSQL password must match the password in `DATABASE_URL`.

If `.env` already exists, preserve the existing configuration.

### Step 4 — Start PostgreSQL

From the repository root:

```powershell
docker compose up -d db
docker compose ps
```

Wait until PostgreSQL is running and healthy.

### Step 5 — Set up and start the Backend (Terminal 1)

From the repository root:

```powershell
cd Backend

python -m venv .venv

.\.venv\Scripts\python.exe -m pip install --upgrade pip

.\.venv\Scripts\python.exe -m pip install -r requirements.txt

.\.venv\Scripts\python.exe -m alembic upgrade head

.\.venv\Scripts\python.exe -m uvicorn main:app --reload
```

Keep this terminal running.

### Step 6 — Set up and start the Frontend (Terminal 2)

Open a new PowerShell terminal in the repository root:

```powershell
cd Frontend

npm ci

npm start
```

Keep this terminal running.

### Step 7 — Open the application

| Service | URL |
|---|---|
| Frontend | http://127.0.0.1:5173 |
| Backend API | http://127.0.0.1:8000 |
| Swagger UI | http://127.0.0.1:8000/docs |
| ReDoc | http://127.0.0.1:8000/redoc |
| Backend health check | http://127.0.0.1:8000/health |
| Database health check | http://127.0.0.1:8000/health/db |

The frontend communicates with the backend through the Vite API proxy.

### Step 8 — Prepare demonstration data

A newly initialized database may not contain accommodation records.

To test the complete booking journey, open Swagger UI, register and authenticate a demonstration user, and create accommodation records using `POST /api/accommodations/`.

Use synthetic data only.

Register a separate traveller account through the frontend to test accommodation search, booking creation and cancellation.

### Subsequent startup

After the initial setup, use the following commands to restart the application.

**Terminal 1 — PostgreSQL and Backend:**

```powershell
docker compose up -d db

cd Backend

.\.venv\Scripts\python.exe -m alembic upgrade head

.\.venv\Scripts\python.exe -m uvicorn main:app --reload
```

**Terminal 2 — Frontend:**

```powershell
cd Frontend

npm start
```

Both terminals must initially be opened in the repository root.

### Stop the application

Press `Ctrl+C` in both terminals.

From the repository root:

```powershell
docker compose stop db
```

PostgreSQL data is preserved in the persistent Docker volume.

### Additional documentation

Detailed frontend and backend documentation, architecture descriptions, API specifications, testing instructions and troubleshooting guides are available in the [docs/](docs/) directory.

---

## Full Stack -sovelluskehitys: Frontend
*(Full Stack Application Development: Frontend)*

The frontend part of the project will include:

* **Responsive views:** The application will have 5-7 functional and responsive views.
* **Accommodation filtering:** Users can filter accommodations by criteria such as location, price, or dates.
* **Booking:** Users can make a booking through the application.
* **Booking data:** Booking information is stored in application memory.
* **My bookings:** Users can view and cancel their own bookings, where applicable.
* **Main user flow:** Users can complete the main user flow without unnecessary guidance.
* **Responsive user interface:** The user interface works across different screen sizes.
* **Accessibility:** The user interface follows key WCAG accessibility principles.
* **CI build:** The project can be built in a CI environment, such as GitHub Actions.

---

## Full Stack -sovelluskehitys: Backend
*(Full Stack Application Development: Backend)*

The backend part of the project will include:

* **REST API:** Provides endpoints for searching and managing accommodations, bookings, and user accounts.
* **User management and authentication:** Users can register and log in, their identity can be verified, and access rights can be checked.
* **Booking system:** Users can create, view, and cancel their bookings, while booking business rules and data validation are handled by the backend.
* **Database:** A relational database is used and its structure is managed through database migrations.
* **Security:** Passwords are handled securely and sensitive information is protected.
* **Testing:** The project includes unit tests for business logic, controller/API tests, and integration tests using the database.
* **CI and version control:** GitHub, feature branches, Pull Requests, and automated tests are used in the CI environment.
* **Documentation:** The project includes installation and usage instructions.

---

## Web-ohjelmointi ja sovelluskehykset
*(Web Programming and Application Frameworks)*

The project will include the following main requirements:

* **Authentication and JWT:** Users can register and log in, passwords are securely hashed, and JWT tokens are used for protected API requests.
* **Database migrations:** The relational database schema is created and updated through version-controlled migrations instead of being created manually.
* **One-to-many relationship and eager loading:** An accommodation can have multiple related rooms or bookings, and related data is loaded efficiently without N+1 query problems.
* **Many-to-many relationship:** Accommodations can have multiple services or features, such as Wi-Fi, sauna, and parking, and the same service can belong to multiple accommodations.
* **Service layer:** At least three business rules that prevent an operation are implemented in the service layer rather than in controllers. For example, bookings cannot be made for past dates, overlapping bookings cannot be made for the same room, and a booking cannot be modified without the required permission.
* **Ownership-based authorization:** Users can modify or delete only their own accommodations and bookings, while an administrator can have broader permissions.
* **Interface with two implementations:** An interface-based dependency has two alternative implementations, and the implementation is selected through dependency injection registration.
* **Centralized error handling:** API errors are handled centrally without repetitive `try/catch` blocks in controllers, and the original server exception message is not returned directly to the client.
* **Documentation:** The project includes installation and usage instructions.

---

## Out of Scope

The following features and capabilities are outside the scope of the entire project:

* Real payment services and bank authentication.
* Real personal data.
* Real email notifications.
* Separate mobile application.
* Complex cloud storage.
* Production infrastructure and external commercial services.
* Large-scale administration dashboard.
* Custom policies or route guards.
* Additional unit testing requirements.

---

## Project purpose

The application helps users find suitable accommodation, compare available options, and manage their bookings in one place. Users should be able to search and filter accommodations, view accommodation details, create bookings, and manage their own bookings.

## Target users

**Travellers** - people who want to find accommodation that matches their location, price, and date preferences.

## Success criteria

The project will be considered successful when:

- Users can browse accommodation listings and view accommodation details.
- Users can filter accommodations using supported search criteria.
- Users can register and log in.
- Authenticated users can create, view, and cancel their own bookings.
- The application prevents invalid bookings and unauthorized access.
- The main booking journey can be completed without unnecessary guidance.
- The interface works on different screen sizes and follows key accessibility principles.
- The frontend and backend can be started, tested, and built using the documented instructions.

---

### End-to-end testing

StayBooking uses Playwright to verify the complete accommodation booking journey across the frontend, backend and PostgreSQL database.

End-to-end tests require a dedicated PostgreSQL database named `accommodation_e2e_test`.

Configure the test environment using `.env.test.example` as a template for `.env.test`.

From the Frontend directory:

```bash
npm ci
npx playwright install chromium
npm run test:e2e
```

The frontend and backend servers are started automatically by Playwright.

See [End-to-End Testing](docs/e2e-testing.md) for environment configuration, test scenarios and execution instructions.

---
