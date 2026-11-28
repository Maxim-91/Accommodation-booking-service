# StayBooking — Frontend Documentation

## 1. Overview

StayBooking is a responsive accommodation booking frontend developed as part of the Accommodation Booking Service project.

The application allows users to search for accommodations, compare available options, view property details, create demonstration bookings, manage reservations, and use demonstration registration and login functionality.

The frontend currently operates independently of the backend using local mock accommodation data and temporary in-memory application state.

Backend API integration is planned for Issue #31.

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| React 19 | User interface development |
| TypeScript | Static typing and type validation |
| Vite 7 | Development server and production build |
| React Router 7 | Client-side routing |
| React Context API | Shared booking and authentication state |
| CSS | Responsive layouts and visual styling |
| Node.js 24 | Frontend development and testing environment |
| npm | Dependency management |
| Node.js Test Runner | Automated frontend testing |
| GitHub Actions | Continuous integration |

The frontend uses plain CSS and does not require an additional UI component framework.

## 3. Prerequisites

Before running the frontend, install:

- Git.
- Node.js 24.x.
- npm, included with Node.js.
- A modern web browser.
- A suitable source code editor or IDE.

PyCharm Community Edition or Visual Studio Code can be used for development.

Docker, PostgreSQL, and a running backend server are not required for the current standalone frontend.

Verify the installed versions:

```bash
node --version
npm --version
git --version
```

## 4. Installation

Clone the repository:

```bash
git clone https://github.com/Maxim-91/Accommodation-booking-service.git
```

Navigate to the frontend directory:

```bash
cd Accommodation-booking-service/Frontend
```

Install dependencies:

```bash
npm ci
```

The `npm ci` command installs dependencies using the committed `package-lock.json` file.

For an existing local repository, navigate directly to its `Frontend` directory.

## 5. Running the Frontend

Start the development server:

```bash
npm start
```

Open the application in a browser:

http://127.0.0.1:8080/

The development server supports automatic updates when source files are modified.

To stop the server, press `Ctrl+C` in the terminal.

An alternative development command is:

```bash
npm run dev
```

When using this command, open the URL displayed by Vite in the terminal.

## 6. Project Structure

The main frontend files and directories are organized as follows:

```text
Accommodation-booking-service/
├── .github/
│   └── workflows/
│       └── frontend-ci.yml
├── Backend/
├── Frontend/
│   ├── src/
│   │   ├── main.tsx
│   │   ├── styles.css
│   │   ├── data.ts
│   │   ├── mock.ts
│   │   ├── availability.ts
│   │   ├── filters.ts
│   │   ├── booking.ts
│   │   ├── BookingContext.tsx
│   │   ├── BookingForm.tsx
│   │   ├── BookingConfirmation.tsx
│   │   ├── MyBookings.tsx
│   │   ├── auth.ts
│   │   ├── AuthContext.tsx
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   ├── PasswordField.tsx
│   │   └── userJourney.test.ts
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   ├── accessibility-checklist.md
│   └── ai-use-log.md
├── docs/
│   ├── frontend-views.md
│   ├── frontend-testing.md
│   ├── accessibility-audit.md
│   └── api-contract.md
├── BackendDoc.md
├── FrontendDoc.md
├── CONTRIBUTING.md
└── README.md
```

The structure above lists the principal frontend files and is not an exhaustive repository listing.

### 6.1 Main Responsibilities

| File | Responsibility |
|---|---|
| `main.tsx` | Application entry point, routing, navigation, and accommodation discovery views |
| `styles.css` | Shared styling, responsive layouts, and accessibility-related styles |
| `data.ts` | Accommodation data types and shared utility functions |
| `mock.ts` | Demonstration accommodation data |
| `availability.ts` | Occupied periods and accommodation availability checks |
| `filters.ts` | Search criteria parsing, validation, and filtering |
| `booking.ts` | Booking validation, price calculation, creation, and cancellation logic |
| `BookingContext.tsx` | Shared in-memory booking state |
| `BookingForm.tsx` | Booking form and reservation creation |
| `BookingConfirmation.tsx` | Reservation confirmation and booking details |
| `MyBookings.tsx` | Booking history, status filtering, and cancellation |
| `auth.ts` | Demonstration registration, login, and credential validation |
| `AuthContext.tsx` | Shared demonstration authentication state |
| `Login.tsx` | Sign-in view |
| `Register.tsx` | Account registration view |
| `PasswordField.tsx` | Reusable password input and visibility control |
| `userJourney.test.ts` | Combined frontend business logic integration tests |

Additional automated test files cover individual frontend business logic modules.

## 7. Application Views and Routes

The application contains six core booking views and two supporting authentication views.

| View | Route | Description |
|---|---|---|
| Home | `/` | Search for accommodations and browse featured destinations |
| Search Results | `/accommodations` | Browse and filter available accommodations |
| Accommodation Details | `/accommodations/:id` | View property information, images, amenities, and pricing |
| Booking Form | `/accommodations/:id/book` | Enter guest information and confirm a reservation |
| Booking Confirmation | `/booking-confirmation/:bookingId` | Review reservation details and booking reference |
| My Bookings | `/my-bookings` | View, filter, and cancel session bookings |
| Sign in | `/login` | Authenticate a demonstration account |
| Create account | `/register` | Register a demonstration account |

Unknown routes are handled by a Not Found view.

Detailed view specifications are available in [Frontend Views](docs/frontend-views.md).

## 8. Main User Journey

The main booking journey consists of the following steps:

1. Open the Home view.
2. Enter a destination, travel dates, and guest count.
3. Browse the Search Results view.
4. Apply additional filters when necessary.
5. Select an accommodation.
6. Review accommodation details.
7. Open the Booking Form.
8. Enter synthetic guest information.
9. Review the booking duration and total price.
10. Confirm the reservation.
11. Review the Booking Confirmation view.
12. Open My Bookings.
13. Review or cancel the reservation.

Users can also register a demonstration account, sign in, and sign out using the account navigation.

The current frontend does not require authentication to complete a demonstration booking.

## 9. Search and Filtering

The application supports filtering accommodations by:

- Destination or location.
- Check-in date.
- Check-out date.
- Number of guests.
- Minimum nightly price.
- Maximum nightly price.
- Accommodation availability.

Search criteria are represented using URL query parameters.

The filtering logic validates date ranges, guest counts, and price boundaries.

Accommodation availability is calculated using sample occupied periods and confirmed session bookings.

Cancelled bookings no longer block accommodation availability.

## 10. Booking Management

The booking functionality includes:

- Booking date validation.
- Guest capacity validation.
- Guest contact information validation.
- Booking duration calculation.
- Total price calculation.
- Overlapping booking prevention.
- Unique booking reference generation.
- Booking confirmation.
- Booking history.
- Confirmed and cancelled booking statuses.
- Booking cancellation.
- Availability restoration after cancellation.

Booking data is managed through React Context and stored temporarily in application memory.

Cancelled bookings remain visible in the booking history.

No real payments or reservations are processed.

## 11. Demonstration Authentication

The frontend provides account registration, sign-in, and sign-out functionality.

Registration includes:

- Full name.
- Email address.
- Password.
- Password confirmation.

The application validates registration input and prevents duplicate demonstration email addresses.

Password visibility controls allow users to show or hide password input.

Demonstration authentication state is managed through React Context.

The current implementation is intended for frontend development and testing only.

It does not provide production authentication, server-side authorization, persistent user accounts, or user-specific booking ownership enforcement.

Real backend authentication and JWT integration are planned for Issue #31.

## 12. Application State and Data

The current frontend uses three main types of state:

| State | Storage |
|---|---|
| Accommodation information | Local mock data |
| Search and filter criteria | URL query parameters |
| Bookings | React Context and application memory |
| Demonstration accounts and authentication | React Context and application memory |

Booking and authentication state is preserved during normal client-side navigation.

Reloading the application clears temporary booking and authentication data.

No database or backend API connection is required at the current implementation stage.

## 13. Responsive Design and Accessibility

The frontend is designed for mobile, tablet, and desktop screen sizes.

The responsive styling uses CSS media queries and flexible layouts.

Accessibility-related features include:

- Semantic HTML structure.
- Meaningful page titles.
- Keyboard navigation.
- Visible focus indicators.
- Skip-to-content navigation.
- Form labels and validation feedback.
- Accessible control names.
- Image text alternatives.
- Status messages.
- Reduced-motion support.

The accessibility target is selected WCAG 2.2 Level A and AA requirements.

Detailed verification results and limitations are documented in:

- [Accessibility Audit](docs/accessibility-audit.md)
- [Accessibility Checklist](Frontend/accessibility-checklist.md)

The project does not claim complete WCAG conformance certification.

## 14. Automated Testing

The frontend uses the built-in Node.js Test Runner.

Automated tests cover:

- Accommodation data utilities.
- Search and filtering logic.
- Booking validation.
- Booking duration and price calculation.
- Accommodation availability.
- Booking cancellation.
- Demonstration authentication.
- Main frontend business logic integration scenarios.

Run all automated tests:

```bash
npm test
```

Run only the main user journey tests:

```bash
node --experimental-strip-types --test src/userJourney.test.ts
```

Manual browser testing complements automated tests by verifying navigation, React views, form interactions, and shared application state.

Detailed testing instructions and results are available in [Frontend Testing](docs/frontend-testing.md).

## 15. TypeScript Validation

Run TypeScript validation:

```bash
npm run lint
```

This command executes TypeScript compiler checks without generating JavaScript output.

It does not run a separate ESLint configuration.

TypeScript validation must complete successfully before changes are integrated into the main branch.

## 16. Production Build

Create a production build:

```bash
npm run build
```

The build command performs TypeScript validation and generates the production application using Vite.

Generated build files are stored in:

```text
Frontend/dist/
```

To preview the production build locally, stop any development server using port 8080 and run:

```bash
npx vite preview --host 127.0.0.1 --port 8080
```

Open:

http://127.0.0.1:8080/

The preview server is intended for local verification and is not a production deployment solution.

## 17. Continuous Integration

Frontend continuous integration is configured using GitHub Actions.

Workflow file:

```text
.github/workflows/frontend-ci.yml
```

The workflow uses an Ubuntu runner and Node.js 24.

The following commands are executed from the `Frontend` directory:

```bash
npm ci
npm run lint
npm test
npm run build
```

The workflow runs automatically on relevant push events and pull requests targeting the main branch.

Manual workflow execution is also supported.

The frontend workflow runs independently of backend services.

CI results are available in the GitHub Actions tab and pull request checks.

## 18. Troubleshooting

| Problem | Recommended solution |
|---|---|
| Node.js or npm is not recognized | Install Node.js and restart the terminal |
| Dependency installation fails | Verify Node.js version and package-lock.json consistency |
| Port 8080 is already in use | Stop the existing server or use an alternative available port |
| TypeScript validation fails | Run `npm run lint` and review the reported errors |
| Automated tests fail | Run `npm test` and inspect the failed test output |
| Production build fails | Run `npm run build` and review the build output |
| Bookings disappear after reload | Expected behavior for temporary in-memory state |
| Demonstration accounts disappear after reload | Expected behavior for temporary authentication state |
| External accommodation images are unavailable | Check the network connection; image fallback content may be displayed |
| GitHub Actions reports module import errors | Verify file names, import paths, and letter casing |

## 19. Current Limitations

The current frontend is a standalone demonstration application.

The following limitations apply:

- Accommodation information is provided by local mock data.
- Booking information is not stored in a database.
- Demonstration accounts are not persistent.
- Production authentication and JWT integration are not implemented in the frontend.
- User-specific booking ownership is not enforced by the frontend prototype.
- No real payment processing is available.
- No real personal information should be used.
- Automated business logic tests do not replace full browser end-to-end testing.
- The accessibility review does not constitute complete WCAG certification.

Backend API integration is planned for Issue #31.

Full end-to-end verification is planned for Issue #32.

Final project review and documentation updates are planned for Issue #33.

## 20. Related Documentation

- [Project README](README.md)
- [Backend Documentation](BackendDoc.md)
- [Frontend Views and Architecture](docs/frontend-views.md)
- [Frontend Testing and CI](docs/frontend-testing.md)
- [Accessibility Audit](docs/accessibility-audit.md)
- [Accessibility Checklist](Frontend/accessibility-checklist.md)
- [API Contract](docs/api-contract.md)
- [Contributing and Git Workflow](CONTRIBUTING.md)
- [AI Use Log](Frontend/ai-use-log.md)

## 21. Documentation Status

This document describes the standalone StayBooking frontend after the implementation of Issues #22–29 and is prepared as part of Issue #30.

The documentation will be updated when backend API integration and full end-to-end verification are completed.

Related issue: #30.
