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
| OpenAPI specification | http://127.0.0.1:8000/openapi.json |
| Backend health check | http://127.0.0.1:8000/health |
| Database health check | http://127.0.0.1:8000/health/db |

The frontend communicates with the backend through the Vite API proxy.

### Step 8 — Prepare Demonstration Data

A newly initialized database may not contain accommodation records.

To populate the database and test the complete booking journey:

1. Open the frontend at http://localhost:5173.
2. Register a demonstration owner account or use an existing account.
3. Open a separate terminal and run:

```powershell
cd Backend
.\.venv\Scripts\python.exe seed_demo_data.py
```

4. Enter `DEMO` to confirm the operation.
5. Enter the demonstration owner's email address and password.
6. Register a separate demonstration traveller account.
7. Search for accommodation and create a booking.

The script creates 100 fictional accommodations across 12 destinations, including image galleries and amenities.

For detailed instructions and dataset information, see [Demonstration Data](#demonstration-data).

Use synthetic data only.

---

## Subsequent Startup

### Terminal 1 — PostgreSQL and Backend

From the repository root:

```powershell
docker compose up -d db

cd Backend

.\.venv\Scripts\python.exe -m alembic upgrade head

.\.venv\Scripts\python.exe -m uvicorn main:app --reload
```

### Terminal 2 — Frontend

From the repository root:

```powershell
cd Frontend

npm start
```

### Stop the Application

Press `Ctrl+C` in both terminals.

From the repository root:

```powershell
docker compose stop db
```

PostgreSQL data is preserved in the persistent Docker volume.


### Additional documentation

Detailed frontend and backend documentation, architecture descriptions, API specifications, testing instructions and troubleshooting guides are available in the [docs/](docs/) directory.

---

## Demonstration Data

StayBooking provides an automated database seeding script (`Backend/seed_demo_data.py`) that creates 100 fictional accommodations across 12 international destinations, including photographs and amenities.

### 1. Populate the demonstration database

Run the following commands from the project root using PowerShell.

**Start PostgreSQL:**

```powershell
docker compose up -d db
```

**Apply database migrations and start the backend:**

```powershell
cd Backend
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m uvicorn main:app --reload
```

**Start the frontend in a separate terminal:**

```powershell
cd Frontend
npm ci
npm start
```

Open [http://localhost:5173](http://localhost:5173) and register a demonstration owner account or use an existing account.

**Run the seeding script in another terminal:**

```powershell
cd Backend
.\.venv\Scripts\python.exe seed_demo_data.py
```

Enter the requested information:

| Terminal prompt | Input |
|---|---|
| `Type DEMO to continue:` | Enter `DEMO` to confirm the operation. |
| `Existing demo owner email:` | Enter the email address of the registered demonstration owner. |
| `Password:` | Enter the password associated with this account. |

Password characters may not be displayed while typing. This is normal terminal behaviour.

**Expected output on the first successful run with no existing demonstration records or amenities:**

```text
Amenities created: 15
Created: 100
Updated: 0
Skipped: 0
Completed.
```

**Expected output when updating 100 previously seeded accommodations without amenities:**

```text
Amenities created: 15
Created: 0
Updated: 100
Skipped: 0
Completed.
```

**Expected output on subsequent runs when all demonstration records are complete:**

```text
Amenities created: 0
Created: 0
Updated: 0
Skipped: 100
Completed.
```

The script preserves existing accommodation records, prices, photographs and bookings. Missing amenities and image galleries are added without creating duplicate accommodations. The number of newly created amenities depends on the existing database contents.

When updating previously seeded accommodations, use the original demonstration owner account.

The script is restricted to the local PostgreSQL database `accommodation_db`.

### 2. Demonstration dataset

| Parameter | Value |
|---|---|
| Accommodations | 100 |
| Destinations | 12 |
| Countries | 5 |
| Accommodation types | 8 |
| Unique photographs | 30 |
| Photographs per accommodation | 3–5 |
| Available amenities | 15 |
| Amenities per new accommodation | 6–9 |
| Guest capacity | 1–6 guests |
| Nightly price range | €25–€210 |
| Accommodation status | Active |
| Currency | EUR |

### 3. Destinations

| Country | City | Accommodations | Price per night |
|---|---|---:|---:|
| Finland | Helsinki | 12 | €85–€200 |
| Finland | Rovaniemi | 10 | €75–€180 |
| Finland | Oulu | 8 | €60–€140 |
| Finland | Kemi | 6 | €55–€110 |
| Ukraine | Kyiv | 10 | €35–€95 |
| Ukraine | Konotop | 6 | €25–€65 |
| Ukraine | Sumy | 6 | €30–€75 |
| Spain | Valencia | 8 | €60–€150 |
| Spain | Madrid | 8 | €70–€180 |
| Spain | Barcelona | 8 | €75–€190 |
| Japan | Tokyo | 10 | €80–€210 |
| Mexico | Mexico City | 8 | €45–€130 |
| **Total** | **12 destinations** | **100** | **€25–€210** |

### 4. Accommodation types

| Type | Guest capacity |
|---|---:|
| Cozy Studio | 1–2 |
| Modern City Apartment | 2–4 |
| Family Apartment | 4–6 |
| Bright Loft | 2–3 |
| Quiet Retreat | 1–3 |
| Executive Apartment | 2–4 |
| Compact Apartment | 1–2 |
| Premium Residence | 3–6 |

Each accommodation includes a unique title, description, destination, nightly price, guest capacity, owner, active status, image gallery and amenities.

### 5. Accommodation images

The project contains 30 compressed JPG photographs stored in:

```text
Frontend/public/images/
```

Files are named sequentially from `accommodation-01.jpg` to `accommodation-30.jpg`.

Each accommodation receives three to five different photographs:

- One main photograph for accommodation cards.
- Two to four additional photographs for the accommodation details gallery.

Photographs are reused across demonstration listings without duplicate images within individual galleries.

Image paths are stored in PostgreSQL and delivered to the frontend through the REST API.

**Image source:** [Unsplash](https://unsplash.com/).

**Image licence:** [Unsplash License](https://unsplash.com/license).

### 6. Accommodation amenities

The seeding script creates a catalogue of 15 amenities and assigns six to nine amenities to each new demonstration accommodation.

| Category | Amenities |
|---|---|
| Essentials | Wi-Fi, Kitchen, Private bathroom |
| Comfort | Heating, Air conditioning, TV |
| Household | Washing machine, Dishwasher, Microwave, Coffee machine |
| Facilities | Free parking, Balcony, Elevator |
| Additional | Sauna, Workspace |

Every demonstration accommodation receives Wi-Fi, a kitchen and a private bathroom. Additional amenities vary by accommodation and destination.

Heating or air conditioning is assigned according to the destination. Sauna is available as an optional amenity for accommodations in Finland.

Amenities are stored in PostgreSQL using the existing many-to-many relationship between accommodations and amenities.

### 7. Implementation and purpose

The seeding script uses the existing REST API and JWT authentication to verify the demonstration owner. Accommodations, image paths and amenities are saved through SQLAlchemy in a single database transaction.

No additional Python dependencies or manual SQL inserts are required.

The demonstration dataset supports:

- Accommodation search and guest capacity filtering.
- Accommodation cards and image galleries.
- Accommodation details and amenities.
- Booking creation and confirmation.
- Booking history and cancellation.

All accommodation listings, descriptions and prices are fictional and intended for educational and demonstration purposes. Photographs are illustrative and do not represent actual bookable properties.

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

## Testing and Continuous Integration

The project includes:

- Frontend automated tests.
- TypeScript validation.
- Backend unit tests.
- Backend API tests.
- PostgreSQL integration tests.
- Playwright end-to-end tests.
- GitHub Actions workflows.

The previously documented test results from 2026-11-30 are:

| Test suite | Passed |
|---|---:|
| Frontend tests | 127 |
| Backend unit tests | 37 |
| Backend API tests | 31 |
| PostgreSQL integration tests | 10 |
| Playwright E2E tests | 14 |
| Total | 219 |

These are historical documented results. Current results must be verified for the final project revision.

### Frontend Checks

From the `Frontend` directory:

```powershell
npm run lint
npm test
npm run build
```

The lint script performs TypeScript validation.

### End-to-End Tests

From the `Frontend` directory:

```powershell
npm run test:e2e
```

Before running E2E tests, stop manually started frontend and backend servers and configure the dedicated test database.

See the detailed testing documentation for prerequisites and database configuration.

### Continuous Integration

The repository includes separate workflows for:

- Frontend CI.
- Backend CI.
- End-to-End CI.

Workflow results are available in [GitHub Actions](https://github.com/Maxim-91/Accommodation-booking-service/actions).

---

## Security and Privacy

The project is intended for educational use with synthetic data.

Implemented security measures include:

- Password hashing.
- JWT authentication.
- Backend authorization.
- Ownership checks.
- Input validation.
- Environment-based configuration.
- Separate development and testing databases.

JWT tokens are stored in frontend application memory.

Reloading the page requires the user to authenticate again. Accommodation and booking data remain stored in PostgreSQL.

Dependency security checks must be evaluated separately. The implemented security measures do not constitute a complete production security assessment.

---

## Known Limitations

- No real payment processing.
- No real email notifications.
- No map-based accommodation search.
- No user review system.
- No commercial production infrastructure.
- JWT authentication is not persisted across page reloads.
- API response runtime validation is partial.
- Backend dependency versions are not fully locked.
- Historical booking prices are not stored separately.
- Concurrent booking requests require additional verification.
- Playwright E2E testing currently focuses on Chromium.
- Final accessibility and performance verification must be recorded for the evaluated project revision.
- Accommodation photographs are locally stored illustrative assets.
- Dynamic accommodation image uploading and management are not implemented.

---

## Release and Handover

A release candidate must be identified by its Git commit SHA.

Before accepting a release candidate:

1. Verify the required automated tests.
2. Review the corresponding GitHub Actions results.
3. Verify the main booking journey.
4. Review accessibility and performance evidence.
5. Evaluate dependency security findings.
6. Confirm documentation accuracy.
7. Record known limitations and the release decision.

For rollback, identify a previously verified commit, review database migration compatibility, preserve required database data, restore the selected source revision, reinstall dependencies and repeat the required verification.

The rollback procedure is a documented recovery plan and must not be described as successfully tested without actual verification.

---

## Development Status

The frontend, backend and PostgreSQL database are integrated.

The application supports accommodation search, image galleries, amenities, user registration, authentication, booking creation, booking confirmation, booking history and cancellation.

The frontend interface was restored and improved after backend integration in Issue #66.

Issue #69 introduced 30 locally stored accommodation photographs and automated database seeding for 100 fictional accommodations across 12 international destinations, including image galleries and varied amenities.

The documented full-stack verification on 2026-11-30 recorded 219 passing automated tests.

The project includes automated CI workflows and technical documentation covering installation, architecture, API integration, database migrations, demonstration data, testing and accessibility.

Current limitations are documented in the Known Limitations section.

---

## Author

© Maksym Kotlubaiev

Personal educational project.
