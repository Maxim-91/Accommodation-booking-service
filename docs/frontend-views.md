# Frontend Review and Application Views

## 1. Purpose

This document provides a technical review of the frontend architecture, tracks the incremental implementation milestones (Issues #22–#30), and specifies the application views for the **Accommodation Booking Service** (a frontend application modeled after a Booking.com-style web interface).

The goal of the frontend application is to provide a fast, accessible, and responsive browser interface where users can search for accommodations, filter options, inspect property details, simulate a reservation, and manage their bookings using local mock data and in-memory application state.

Frontend installation, configuration, architecture, usage, testing, and build instructions are available in [Frontend Documentation](../FrontendDoc.md).

---

## 2. Initial Starter Project Baseline

Prior to feature development, the repository consisted of a minimal, framework-free starter template designed to verify CI linting, testing, and build workflows:

- **Core Stack:** Vanilla JavaScript (ES Modules `.mjs`), HTML5, and plain CSS (`styles.css`).
- **Tooling:** Custom Node.js scripts (`build.mjs`, `server.mjs`, `lint.mjs`) and unit test runner (`app.test.mjs`).
- **Limitations:** No UI framework, bundler, client-side routing, state management, or application views existed in the initial baseline.

---

## 3. Incremental Implementation History

### 3.1 Foundation & Core Views (Issue #22)
- Migrated the application from Vanilla JavaScript to **React, TypeScript, and Vite**.
- Configured **React Router** for client-side navigation and established the **Serene Stay System** visual styling in plain CSS.
- Implemented the initial three discovery views (`/`, `/accommodations`, and `/accommodations/:id`) powered by local mock datasets and URL query parameters.

### 3.2 Search & Filtering Engine (Issue #23)
- Implemented multi-criteria filtering across the Home and Search Results views:
  - Case-insensitive, partial destination/location matching.
  - Inclusive minimum and maximum nightly price boundaries.
  - Check-in/check-out date availability and overlap checks against occupied periods (`Frontend/src/availability.ts`).
  - Guest capacity validation.
- Separated pure filtering logic into `Frontend/src/filters.ts` with automated unit coverage in `Frontend/src/filters.test.ts`.
- Added dynamic result counts, active filter badges, individual/global filter resets, and URL query state persistence across navigation.

### 3.3 Booking Flow & State Management (Issue #24)
- Implemented the **Booking Form** (`/accommodations/:id/book`) and **Booking Confirmation** (`/booking-confirmation/:bookingId`) views.
- Introduced centralized session state management via React Context API (`BookingProvider` in `BookingContext.tsx`), storing bookings in memory and combining confirmed reservations with sample occupied periods to prevent double-booking.
- Added automated night calculation, total price computation, and input validation for dates, guest counts, contact details, and special requests.

### 3.4 Reservation Management & Cancellation (Issue #25)
- Implemented the **My Bookings** view (`/my-bookings`) to review and manage session reservations.
- Added reservation statistics (Total, Confirmed, Cancelled), status filtering, detailed booking cards, and a confirmation dialog prior to cancellation.
- Configured non-destructive cancellation: cancelling updates a booking's status from `confirmed` to `cancelled`, preserves the record in history, and immediately releases the occupied dates for future bookings.

### 3.5 Registration & Authentication UI (Issue #26)

- Implemented the Sign in (`/login`) and Create account (`/register`) views.
- Introduced shared authentication state through React Context (`AuthProvider` in `AuthContext.tsx`).
- Added registration and login validation in `auth.ts`.
- Implemented temporary demonstration account registration and credential verification.
- Added password confirmation and reusable password visibility controls.
- Added duplicate email validation and authentication error feedback.
- Updated the main navigation to display account actions and the signed-in user's name.
- Implemented sign-out functionality.
- Added automated tests for registration, login, validation, and demonstration account handling.
- Preserved the existing booking state and public accommodation browsing functionality.

Authentication currently uses temporary frontend state. Backend API integration and server-side authorization are planned for Issue #31.

### 3.6 Responsive Layout and Accessibility Verification (Issue #27)

The responsive layouts and core accessibility requirements of the StayBooking frontend are reviewed across all six core booking views and two supporting authentication views.

The verification covers:

- Mobile, tablet, and desktop layouts.
- Layout breakpoint behaviour.
- Text enlargement and content reflow.
- Keyboard navigation and visible focus indicators.
- Semantic HTML and meaningful page titles.
- Accessible navigation, buttons, and links.
- Form labels, validation feedback, and status messages.
- Image text alternatives.
- Text and non-text color contrast.
- Accessible password visibility controls.
- Reduced-motion preferences.
- Automated accessibility audits using Lighthouse and axe DevTools.
- Manual keyboard and basic screen reader testing.

Detailed verification results, identified issues, resolutions, and limitations are documented in [Accessibility Audit](accessibility-audit.md).

Supporting evidence is stored in `docs/evidence/issue-27/`.

The audit targets selected WCAG 2.2 Level A and AA requirements and does not constitute a complete WCAG conformance certification.

### 3.7 Main Frontend User Journey Testing (Issue #28)

The main StayBooking user journey is covered by automated business logic integration tests and manual browser verification.

The verification covers:

- Demonstration account registration and login.
- Accommodation search and filtering.
- Accommodation selection.
- Booking creation and confirmation.
- Booking duration and total price calculation.
- Booking history and cancellation.
- Overlapping booking prevention.
- Availability restoration after cancellation.
- Repeated booking.
- Invalid input and empty search results.

Automated tests are implemented in `Frontend/src/userJourney.test.ts` using the built-in Node.js Test Runner.

Detailed testing instructions and verification results are documented in [Frontend Testing](frontend-testing.md).

Backend integration and full end-to-end verification are planned for Issues #31 and #32.

### 3.8 Frontend Continuous Integration (Issue #29)

- Configured a dedicated frontend GitHub Actions workflow in `.github/workflows/frontend-ci.yml`.
- Configured an Ubuntu runner with Node.js 24 and npm dependency caching.
- Added reproducible dependency installation using `npm ci`.
- Added automated TypeScript validation, test execution, and production build verification.
- Configured relevant push and pull request triggers.
- Enabled manual workflow execution.
- Preserved the existing backend CI configuration.

Frontend CI runs independently of backend services.

Detailed CI configuration and verification instructions are documented in [Frontend Testing](frontend-testing.md).

### 3.9 Frontend Documentation (Issue #30)

- Added the main frontend documentation file, `FrontendDoc.md`.
- Documented frontend installation and development environment requirements.
- Documented application startup and production build commands.
- Documented the frontend architecture and principal source files.
- Documented application routes and the main user journey.
- Documented search, filtering, booking, cancellation, and demonstration authentication functionality.
- Documented frontend state management and current implementation limitations.
- Documented testing, accessibility, and continuous integration.
- Updated the project README and related documentation references.

The main frontend developer and usage guide is available in [Frontend Documentation](../FrontendDoc.md).

Backend API integration and full end-to-end verification are planned for Issues #31 and #32.

---

## 4. Application Views & Current Status

Following **Concept A (Traditional Search & Card-List Flow)**, the application comprises 6 core booking views and 2 supporting authentication views covering the complete end-to-end booking journey:

| # | View | Route                              | Status                 | Primary Purpose |
|---|---|------------------------------------|------------------------|---|
| 1 | **Home & Search** | `/`                                | Implemented (#22, #23) | Entry point to search by destination, dates, and guests, plus browse featured stays |
| 2 | **Search Results** | `/accommodations`                  | Implemented (#22, #23) | Browse and filter matching accommodations in a structured card list |
| 3 | **Accommodation Details** | `/accommodations/:id`              | Implemented (#22, #23) | Inspect full property details, gallery, amenities, and calculated stay pricing |
| 4 | **Booking Form** | `/accommodations/:id/book`         | Implemented (#24)      | Enter synthetic guest details, review price breakdown, and confirm a reservation |
| 5 | **Booking Confirmation** | `/booking-confirmation/:bookingId` | Implemented (#24)      | Display unique booking reference, reservation summary, and navigation actions |
| 6 | **My Bookings** | `/my-bookings`                     | Implemented (#25)      | View reservation history, filter by status, and cancel active bookings |
| 7 | **Sign in** | `/login`                           | Implemented (#26)      | Authenticate a demonstration account |
| 8 | **Create account** | `/register`                     | Implemented (#26)      | Register a demonstration account |
---

## 5. Detailed View Specifications

### 5.1 Home & Search (`/`)
- Provides a search bar for **destination/location**, **check-in/check-out dates**, and **guest count** with inline input validation.
- Displays featured destinations and quick-exploration cards.
- Transfers validated search parameters to Search Results via URL query strings.

### 5.2 Search Results (`/accommodations`)
- Displays matching properties as a keyboard-accessible **card list** (per architectural decision ADR-1).
- Supports simultaneous filtering by **location**, **minimum/maximum price**, **available dates**, and **guest capacity**.
- Displays active filter indicators, dynamic match counts, empty-state recovery actions, and one-click filter resets.

### 5.3 Accommodation Details (`/accommodations/:id`)
- Presents property title, location, guest rating, description, photo gallery (with image error fallbacks), and amenities.
- Automatically calculates total stay cost based on selected dates and nightly rate.
- Provides a **"Book Now"** action that forwards selected dates and guest counts to the Booking Form.

### 5.4 Booking Form (`/accommodations/:id/book`)
- Displays a sticky reservation summary alongside input fields for synthetic guest details (first name, last name, email, and optional special requests).
- Validates date availability, guest limits, and required fields with clear inline feedback.
- Simulates reservation submission without real payment processing and records the booking in `BookingContext`.

### 5.5 Booking Confirmation (`/booking-confirmation/:bookingId`)
- Confirms reservation creation (or displays current cancelled status) with a unique uppercase **booking reference ID**.
- Summarizes property details, stay dates, guest information, and total price.
- Provides direct navigation to **My Bookings**, **Search Results**, or **Home**.

### 5.6 My Bookings (`/my-bookings`)
- Displays summary counters (**Total**, **Confirmed**, **Cancelled**) and status filter controls.
- Lists all session bookings sorted chronologically with thumbnails, stay details, prices, and status badges.
- Allows users to inspect confirmation details, cancel confirmed bookings after an explicit confirmation prompt, or rebook cancelled properties.

### 5.7 Sign in (`/login`)

- Provides email and password input fields.
- Validates required credentials before submission.
- Supports password visibility controls.
- Authenticates temporary accounts created during the current application session.
- Displays clear feedback for invalid credentials.
- Displays a temporary submitting state.
- Redirects successfully authenticated users to Home.
- Provides navigation to the Create account view.

### 5.8 Create account (`/register`)

- Provides full name, email, password, and password confirmation fields.
- Validates name length, email format, password length, and matching passwords.
- Prevents duplicate email registration.
- Creates temporary demonstration accounts.
- Automatically signs in newly registered users.
- Provides navigation to the Sign in view.
- Uses responsive layouts and accessible form controls.

### Authentication limitations

Authentication state and demonstration accounts are stored temporarily in application memory.
Refreshing the page clears all temporary accounts and the current authentication state.
No real personal information should be entered.
The frontend authentication prototype does not enforce booking ownership or server-side access control. Real JWT authentication, persistent accounts, and user-specific booking authorization will be integrated with the backend in Issue #31.

---

## 6. Shared UI Components & Interface States

### Reusable Components
- **Header & Navigation:** Brand identity, primary links (`Home`, `Accommodations`, `My Bookings`), and active route indicators.
- **Footer:** Prototype disclaimer notice and secondary links.
- **Buttons & Links:** Primary, secondary, danger (cancellation), and disabled states.
- **Form Controls:** Accessible inputs, date pickers, guest selectors, and checkboxes with focus rings and error messaging.
- **Accommodation & Booking Cards:** Responsive media containers with fallback placeholders, metadata lists, and contextual actions.
- **Filter Panel:** Price range inputs, validation notices, and reset controls.
- **Feedback Banners:** Accessible live-region alerts (`role="status"` and `role="alert"`) for confirmations, cancellations, and validation errors.

### Handled UI States
- **Success:** Clear presentation of search matches, property data, and confirmed reservations.
- **Empty:** Informative guidance and recovery buttons when no accommodations match filters or when no bookings exist.
- **Validation & Error:** Field-level and banner-level alerts preventing invalid dates, double-bookings, or incomplete forms.
- **Fallback:** Graceful placeholder rendering when external property images fail to load.

---

## 7. Primary User Journey & Exception Flows

### Primary User Journey
1. **Home & Search (`/`):** User enters destination, dates, and guests.
2. **Search Results (`/accommodations`):** User compares property cards, refines price/date filters, and selects an accommodation.
3. **Accommodation Details (`/accommodations/:id`):** User inspects amenities and total cost, then clicks **Book Now**.
4. **Booking Form (`/accommodations/:id/book`):** User enters test guest details and confirms the booking.
5. **Booking Confirmation (`/booking-confirmation/:bookingId`):** User reviews the generated booking reference and summary.
6. **My Bookings (`/my-bookings`):** User monitors active reservations, filters history, or cancels a booking to release its dates.

### Exception Flows
- **No Search Results / Empty Bookings:** Displays a clear empty state with quick actions to reset filters or browse stays.
- **Invalid Dates or Form Inputs:** Blocks submission and displays specific validation explanations.
- **Overlapping Dates:** Prevents double-booking when dates conflict with sample occupied periods or active session reservations.
- **Missing Booking ID:** Displays a helpful recovery screen on the confirmation page if a session was refreshed.

---

## 8. Non-Functional Requirements

- **Visual System & Contrast:** Light surfaces (`#f8f9ff`, `#ffffff`) paired with high-contrast dark typography (`#0b1c30`) and primary blue accents (`#006194`), targeting **WCAG 2.2 AA** contrast standards.
- **Responsive Layout:** Adapts across desktop (`>1024px`), tablet (`≤1024px`), mobile (`≤767px`), and compact mobile (`≤420px`) viewports using CSS Grid and Flexbox.
- **Accessibility & Motion:** Uses semantic HTML5 landmarks (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`), explicit `<label>` associations, ARIA attributes (`aria-current`, `aria-live`, `aria-pressed`), visible keyboard focus outlines, and support for `prefers-reduced-motion`.

---

## 9. Scope Boundaries & Current Limitations

- **In Scope:** Client-side search, multi-criteria filtering, property inspection, simulated booking creation, in-memory state management, and non-destructive booking cancellation.
- **Out of Scope:** Real payment gateways, bank authentication, email delivery, administrative dashboards, and real personal data (only synthetic test data is permitted).
- **Current Limitations & Next Steps:**
  - Booking state is currently stored in React memory (`BookingContext`) and resets upon full page refresh.
  - Persistent storage, user authentication, and backend API integration are scheduled for **Issue #31**.

---

## 10. Conclusion

The frontend has evolved from a minimal Vanilla JavaScript skeleton into a complete, six-view React and TypeScript prototype implementing **Concept A**. All core discovery, filtering, validation, booking simulation, and cancellation workflows (Issues #22–#28) are operational and covered by automated unit tests, establishing a solid client-side foundation ahead of backend API integration (Issue #31).
