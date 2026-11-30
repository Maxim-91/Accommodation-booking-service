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

## Local setup (Windows PowerShell)

Requirements: Git, Python 3.13, Node.js 24 or later, npm and Docker Desktop.

From the repository root, copy `.env.example` to `.env` if it does not exist. Configure the PostgreSQL password, `DATABASE_URL` and JWT settings. Use a random secret of at least 64 bytes for HS512. Never commit local environment files.

```powershell
docker compose up -d db
cd Backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m uvicorn main:app --reload
```

In a second terminal, from the repository root:

```powershell
cd Frontend
npm ci
npm start
```

| Service | URL |
|---|---|
| Frontend | http://127.0.0.1:5173/ |
| Backend API documentation | http://127.0.0.1:8000/docs |
| Database health | http://127.0.0.1:8000/health/db |

Vite proxies `/api` requests to FastAPI. The application requires backend accommodation records; use synthetic data only. See the backend documentation for API usage.

## Testing

From `Frontend`:

```powershell
npm run lint
npm test
npm run build
```

For E2E testing, configure `.env.test` and the dedicated `accommodation_e2e_test` database as described in [End-to-End Testing](docs/e2e-testing.md). Stop the development servers, keep PostgreSQL running, then execute from `Frontend`:

```powershell
npx playwright install chromium
npm run test:e2e
```

Playwright starts and stops both application servers automatically.

Recorded local results (2026-11-30): 127 frontend tests, 37 backend unit tests, 31 API tests, 10 PostgreSQL integration tests and 14 Playwright tests passed (219 total). TypeScript validation and production build passed. See the testing documents for details and verification status.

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
