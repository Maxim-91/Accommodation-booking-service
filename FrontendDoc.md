# StayBooking — Frontend Documentation

## 1. Overview

StayBooking is a responsive accommodation booking web application developed using React, TypeScript and Vite.

The frontend is integrated with a FastAPI backend and PostgreSQL database.

The application supports accommodation search, user registration, authentication, booking creation, booking confirmation, booking history and cancellation.

The project is intended for educational use with synthetic data.

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| React | User interface components |
| TypeScript | Static type checking |
| Vite | Development server and production build |
| React Router | Client-side navigation |
| React Context API | Shared application state |
| React hooks | State and asynchronous operations |
| CSS | Styling and responsive layouts |
| Fetch API | HTTP communication |
| Node.js test runner | Automated frontend tests |
| Playwright | End-to-end testing |
| GitHub Actions | Continuous integration |

## 3. Installation and Running

### Prerequisites

- Node.js 24 or newer.
- npm.
- Running FastAPI backend.
- Running PostgreSQL database.
- Configured backend environment variables.

Follow the full-stack setup instructions in [README.md](README.md).

From the repository root:

```powershell
cd Frontend
npm ci
npm start
```

The frontend is available at:

http://127.0.0.1:5173

The backend is expected to be available at:

http://127.0.0.1:8000

The Vite development server proxies API requests to the backend.

## 4. Project Structure

### Main Application Modules

| Module | Responsibility |
|---|---|
| main.tsx | Application entry point, routing and shared views |
| AuthContext.tsx | Authentication state and user operations |
| BookingContext.tsx | Booking state and API operations |
| AccommodationContext.tsx | Accommodation catalog state |
| useAvailableAccommodations.ts | Availability-based accommodation loading |
| RequireAuth.tsx | Protected route handling |
| BookingForm.tsx | Booking form and validation |
| BookingConfirmation.tsx | Booking confirmation |
| MyBookings.tsx | Personal booking management |
| Login.tsx | User authentication |
| Register.tsx | User registration |
| api.ts | HTTP communication and API error handling |
| serverBooking.ts | Server booking data mapping |
| filters.ts | Search filter processing |
| data.ts | Accommodation data utilities and formatting |
| styles.css | Shared styling and responsive layouts |

## 5. Application Architecture

The frontend uses a component-based architecture with shared state managed through React Context.

```text
Application Views
       |
React Components and Hooks
       |
Context Providers
       |
API Client
       |
FastAPI REST API
       |
PostgreSQL
```

Responsibilities are separated between presentation, state management, data transformation and backend communication.

The frontend does not connect directly to PostgreSQL.

Business rules that protect persistent data are enforced by the backend.

## 6. Application Views

The application includes the following views:

| Route | Purpose | Access |
|---|---|---|
| `/` | Home and accommodation search | Public |
| `/accommodations` | Search results | Public |
| `/accommodations/:id` | Accommodation details | Public |
| `/accommodations/:id/book` | Booking form | Authenticated |
| `/booking-confirmation/:bookingId` | Booking confirmation | Authenticated |
| `/my-bookings` | Booking history | Authenticated |
| `/login` | Sign in | Public |
| `/register` | Create account | Public |

Unknown routes display a Not Found view.

Detailed view descriptions are available in [Frontend Views](docs/frontend-views.md).

## 7. API Integration

The frontend communicates with the backend using HTTP requests and JSON data.

The API client is responsible for:

- Constructing API requests.
- Sending request data.
- Adding authentication headers.
- Processing HTTP responses.
- Handling unsuccessful responses.
- Providing error information to application components.

The Vite proxy forwards requests beginning with `/api` to the FastAPI backend.

The API uses snake_case field names.

Frontend data mapping converts backend responses into structures suitable for presentation.

Accommodation mapping preserves the ordered `images` array returned by the REST API. When image data is unavailable, an empty array is used and the interface displays an appropriate image placeholder.

Runtime validation is implemented for selected response values. Complete runtime schema validation of all API responses is not implemented.

See [API Contract](docs/api-contract.md).

## 8. Authentication and Authorization

Authentication is managed through AuthContext.

The authentication process includes:

1. User registration or login.
2. Sending credentials to the backend.
3. Receiving a JWT access token.
4. Retrieving authenticated user information.
5. Updating frontend authentication state.
6. Adding the token to protected API requests.

Protected API requests use:

```http
Authorization: Bearer <access_token>
```

The JWT token is stored in application memory.

The token is not persisted across browser reloads.

After reloading the application, the user must sign in again.

RequireAuth protects booking-related frontend routes.

Frontend route protection improves the user experience but does not replace backend authorization.

The backend remains responsible for validating authentication and ownership.

## 9. Accommodation Search and Filtering

Accommodation data is retrieved from the backend API.

The search process supports:

- Destination.
- Check-in date.
- Check-out date.
- Number of guests.

Search parameters are represented in the URL to support navigation between search results, accommodation details and the booking form.

The backend filters accommodation availability using booking dates and guest capacity.

Frontend filtering and presentation utilities process the returned accommodation data.

Invalid search criteria are handled through validation feedback.

The accommodation listing supports:

- Loading state.
- Empty results.
- API error state.
- Successful results.

### Accommodation Images and Galleries

Accommodation images are stored locally in `Frontend/public/images/`.

The frontend uses image paths retrieved from the backend API:

- Home: destination photographs derived from the accommodation catalogue.
- Search results: the main photograph of each accommodation.
- Accommodation details: a responsive gallery displaying up to five photographs.
- Accommodation details: amenities retrieved from the backend.

The demonstration dataset includes 30 compressed JPG photographs, with three to five photographs and six to nine amenities assigned to each new accommodation.

Accommodation records without photographs display an appropriate placeholder.

Image source and licence: [Unsplash License](https://unsplash.com/license).

## 10. Booking Management

### Booking Creation

The booking form allows authenticated users to select booking dates and the number of guests.

The frontend checks:

- Required booking information.
- Valid date ranges.
- Guest capacity.
- Accommodation availability.
- Booking acknowledgement.

The estimated total price is calculated from the accommodation price per night and the number of nights.

The backend performs authoritative validation before creating a booking.

### Booking Confirmation

After successful booking creation, the application displays booking confirmation information.

The confirmation includes booking identification, accommodation information, dates, guests, booking status and estimated price.

### Personal Bookings

The My Bookings view retrieves bookings belonging to the authenticated user.

Users can:

- View personal bookings.
- Review booking information.
- Filter bookings by status.
- Cancel eligible bookings.

Bookings are stored in PostgreSQL and remain available after browser reloads and subsequent authentication.

## 11. Application State and Data Flow

Shared state is managed using React Context and hooks.

### Authentication State

AuthContext manages authenticated user information, the JWT token and authentication operations.

### Accommodation State

AccommodationContext manages accommodation catalog data.

Availability-related requests are handled through the accommodation availability hook.

### Booking State

BookingContext manages booking retrieval, creation and cancellation.

### Booking Data Flow

```text
User selects accommodation
          |
User completes booking form
          |
Frontend validates input
          |
BookingContext
          |
POST /api/bookings/
          |
Backend validation and persistence
          |
API response
          |
Frontend data mapping
          |
Booking confirmation
```

The application provides loading and error feedback during asynchronous operations.

The backend is the authoritative source of persistent accommodation and booking data.

## 12. Responsive Design and Accessibility

The frontend uses responsive CSS layouts and accessibility-oriented interface components.

Implemented accessibility features include:

- Semantic HTML.
- Form labels.
- Keyboard navigation.
- Visible focus indicators.
- Skip navigation.
- Descriptive accessible names.
- Validation feedback.
- Status announcements.
- Reduced-motion support.
- Responsive layouts.

A historical accessibility audit was completed for Issue #27 on 2026-11-28.

The audit evaluated selected WCAG 2.2 Level A and AA requirements.

The historical audit does not independently establish accessibility compliance for the current integrated application.

Current regression verification must be documented separately.

See [Accessibility Audit](docs/accessibility-audit.md).

## 13. Automated Testing and Continuous Integration

Frontend automated tests cover selected application utilities, validation, API communication and data processing.

From the Frontend directory:

```powershell
npm run lint
npm test
npm run build
```

The lint script performs TypeScript validation rather than a separate ESLint analysis.

The previously documented frontend test result is 127 passed tests.

The integrated application also includes 14 documented Playwright E2E tests.

The E2E tests cover the main booking journey and selected validation, authorization and error scenarios.

GitHub Actions provides automated frontend and E2E verification.

The documented frontend verification on 2026-12-06 recorded 127 passing automated logic tests and 14 passing Playwright end-to-end tests.

See:

- [Frontend Testing](docs/frontend-testing.md)
- [End-to-End Testing](docs/e2e-testing.md)

## 14. Production Build

From the Frontend directory:

```powershell
npm run build
```

The build process performs TypeScript validation and generates optimized frontend assets in the `dist` directory.

To preview the production build locally:

```powershell
npx vite preview
```

The backend must remain available for API-dependent application functionality.

Production build size and browser performance measurements are separate forms of evidence.

The production build completed successfully on 2026-12-06 in 1.06 seconds.

## 15. Security and Privacy

The frontend uses JWT-based authentication and protected routes.

Sensitive configuration is managed by the backend environment.

The frontend does not store backend database credentials or private signing keys.

The application is intended for synthetic demonstration data.

No real payment information is processed.

Dependency security findings must be reviewed separately using appropriate audit tools.

## 16. Known Limitations

- Authentication is not persisted across page reloads.
- Runtime validation of API responses is partial.
- Historical booking prices are not stored separately.
- No map-based search.
- No user review system.
- No real payment processing.
- No separate commercial production deployment.
- No independent ESLint configuration.
- E2E browser coverage currently focuses on Chromium.
- Current accessibility and performance regression results require final verification.
- Accommodation photographs are locally stored illustrative assets.
- Dynamic image uploading and image management are not implemented.
- Demonstration photographs may be reused across multiple accommodations.

## 17. Troubleshooting

### Frontend Does Not Start

Verify the Node.js version and install dependencies:

```powershell
node --version
npm ci
npm start
```

### Port 5173 Is Already in Use

Check the running processes:

```powershell
Get-NetTCPConnection -LocalPort 5173 -State Listen
```

Stop the existing development server if it is no longer required.

### API Requests Fail

Verify that:

- PostgreSQL is running.
- Backend environment variables are configured.
- Database migrations have been applied.
- FastAPI is running on port 8000.
- The Vite proxy configuration is correct.

Check:

http://127.0.0.1:8000/health/db

### No Accommodation Is Displayed

Verify that the database contains active accommodation records.

If the local database is empty, run the demonstration seeding script from the `Backend` directory:

```powershell
.\.venv\Scripts\python.exe seed_demo_data.py
```

Follow the instructions in [Demonstration Data](README.md#demonstration-data).

Review the selected search criteria and availability.

### Accommodation Images Are Missing

Verify that the JPG files exist in `Frontend/public/images/` and that the accommodation API response contains valid image paths.

Ensure that the latest database migrations have been applied and that the demonstration seeding script has been executed successfully.

### Authentication Is Lost After Reload

This is expected because the JWT token is stored in application memory.

Sign in again to retrieve persistent personal bookings.

## 18. Related Documentation

- [README.md](README.md)
- [Backend Documentation](BackendDoc.md)
- [API Contract](docs/api-contract.md)
- [Frontend Views](docs/frontend-views.md)
- [Frontend Testing](docs/frontend-testing.md)
- [End-to-End Testing](docs/e2e-testing.md)
- [Accessibility Audit](docs/accessibility-audit.md)
- [Course Requirements and Project Overview](README.md)
- [Contributing](CONTRIBUTING.md)
