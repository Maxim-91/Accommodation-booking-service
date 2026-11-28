# StayBooking — Frontend User Journey Testing

## 1. Purpose

This document describes the main frontend user journey verification and continuous integration configuration implemented in Issues #28 and #29.

The objective is to verify that accommodation search, filtering, booking, cancellation, and demonstration authentication work together correctly.

## 2. Testing approach

The frontend uses the built-in Node.js Test Runner and assertion library.

The automated user journey tests combine existing frontend business logic functions.

Manual browser testing complements the automated tests by verifying React views, navigation, form interactions, and shared application state.

## 3. Automated tests

Test file: `Frontend/src/userJourney.test.ts`

| Test scenario                                                            | Result |
| ------------------------------------------------------------------------ |--------|
| Registration, login, search, booking, cancellation, and repeated booking | Pass   |
| Invalid search dates                                                     | Pass   |
| Booking above guest capacity                                             | Pass   |
| Unknown destination and empty search results                             | Pass   |
| Incorrect login password                                                 | Pass   |
| Repeated booking cancellation                                            | Pass   |

The successful user journey also verifies:

- Search criteria validation.
- Accommodation filtering.
- Booking duration and total price.
- Unique booking references.
- Booking confirmation data.
- Booking history data.
- Overlapping booking prevention.
- Availability updates after booking creation.
- Availability restoration after cancellation.

## 4. Manual browser testing

| Scenario                           | Result |
| ---------------------------------- |--------|
| Home page and navigation           | Pass   |
| Account registration               | Pass   |
| Sign out and repeated sign in      | Pass   |
| Accommodation search and filtering | Pass   |
| Accommodation details              | Pass   |
| Booking form and price calculation | Pass   |
| Booking confirmation               | Pass   |
| My Bookings                        | Pass   |
| Availability update after booking  | Pass   |
| Booking cancellation               | Pass   |
| Availability restoration           | Pass   |
| Repeated booking                   | Pass   |
| Final sign out                     | Pass   |

## 5. Running the tests

Run the following commands from the Frontend directory:

```bash
npm test
npm run lint
npm run build
```

To run only the user journey tests:

```bash
node --experimental-strip-types --test src/userJourney.test.ts
```

## 6. Regression testing

- [x] All existing automated tests pass.
- [x] All six new user journey tests pass.
- [x] TypeScript validation passes.
- [x] Production build succeeds.
- [x] Main browser user journey passes.

## 7. Scope and limitations

Automated user journey tests verify frontend business logic integration using controlled demonstration data.

They do not render React components or automate browser interactions.

Browser interactions are verified manually.

Authentication and booking data are stored temporarily in frontend application memory.

Backend API integration is planned for Issue #31.

Full end-to-end verification is planned for Issue #32.

## 8. Frontend Continuous Integration (Issue #29)

Frontend continuous integration is configured using GitHub Actions.

Workflow file: `.github/workflows/frontend-ci.yml`

### Workflow triggers

- Push events affecting frontend files or the frontend workflow.
- Pull requests targeting the main branch and affecting frontend files or the frontend workflow.
- Manual workflow execution.

### CI environment

| Component          | Configuration |
| ------------------ | ------------- |
| Runner             | Ubuntu        |
| Node.js            | 24.x          |
| Package manager    | npm           |
| Working directory  | Frontend      |
| Dependency caching | npm cache     |

### Automated checks

| Step                  | Command         |
| --------------------- | --------------- |
| Install dependencies  | `npm ci`        |
| TypeScript validation | `npm run lint`  |
| Automated tests       | `npm test`      |
| Production build      | `npm run build` |

The workflow fails if any required command returns a non-zero exit code.

Frontend CI runs independently of the backend, database, and Docker services.

Workflow results are available in the GitHub Actions tab and in the corresponding pull request checks.

### CI verification

- [x] Frontend CI workflow executes successfully.
- [x] Dependencies are installed successfully.
- [x] TypeScript validation passes.
- [x] All automated tests pass.
- [x] Production build succeeds.
- [x] Pull request checks are displayed correctly.

## 9. Conclusion

The main frontend user journey was successfully verified through automated business logic integration tests and manual browser testing.

Frontend continuous integration was configured using GitHub Actions.

Dependency installation, TypeScript validation, automated tests, and production build checks were completed successfully according to the recorded verification results.

The frontend testing and CI configuration support regression verification during further development.

Issues #28 and #29 are complete.

Frontend installation, usage, architecture, and development instructions are available in [Frontend Documentation](../FrontendDoc.md).

Backend API integration and full end-to-end verification are planned for Issues #31 and #32.

Related issues: #28, #29, #30.
