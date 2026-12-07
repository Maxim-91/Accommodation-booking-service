# StayBooking — Frontend Views

## 1. Overview

This document describes the application views of the integrated StayBooking frontend.

The frontend uses React, TypeScript, React Router and shared application state.

Accommodation and booking data are retrieved from the FastAPI backend and stored in PostgreSQL.

## 2. Main User Journey

```text
Home
  |
Search Results
  |
Accommodation Details
  |
Authentication, if required
  |
Booking Form
  |
Booking Confirmation
  |
My Bookings
```

The application preserves relevant search information when navigating through the booking journey.

## 3. Home

### Purpose

Provide the starting point for accommodation search.

### Main Elements

- Shared navigation.
- Destination input.
- Check-in date.
- Check-out date.
- Guest selection.
- Search button.
- Accommodation-related content.

### Behavior

The search form validates the selected criteria.

Valid search criteria are transferred to the search results view using URL parameters.

Invalid criteria produce validation feedback.

## 4. Search Results

### Purpose

Display accommodation options matching the search criteria.

### Main Elements

- Search information.
- Accommodation listings.
- Accommodation titles.
- Location information.
- Nightly prices.
- Accommodation details links.
- Available filtering controls.

### Behavior

Accommodation availability is retrieved from the backend.

The frontend applies supported destination and presentation filters.

The view handles:

- Loading.
- Successful results.
- Empty results.
- API errors.

Users can select an accommodation and navigate to its details.

## 5. Accommodation Details

### Purpose

Provide information required to evaluate an accommodation before booking.

### Main Elements

- Accommodation title.
- Description.
- Location.
- Nightly price.
- Guest capacity.
- Amenities.
- Booking action.
- Navigation back to search results.

### Behavior

The view uses accommodation information retrieved from the backend.

Relevant search parameters are preserved when continuing to the booking form.

Missing or unavailable accommodation information is handled by the application.

## 6. Booking Form

### Purpose

Allow authenticated users to review and submit booking information.

### Main Elements

- Accommodation information.
- Check-in date.
- Check-out date.
- Guest count.
- Booking summary.
- Number of nights.
- Estimated total price.
- Booking acknowledgement.
- Confirmation button.

### Behavior

The frontend validates dates, guest capacity and required booking information.

Availability is checked before submission.

The confirmation action is disabled when required conditions are not satisfied.

The backend performs authoritative validation and creates the booking.

API errors are presented to the user.

Successful creation leads to the booking confirmation view.

## 7. Booking Confirmation

### Purpose

Display the result of a successfully created booking.

### Main Elements

- Booking reference.
- Booking status.
- Accommodation information.
- Booking dates.
- Guest count.
- User information.
- Estimated total price.
- Navigation to My Bookings.
- Navigation to Home.

### Behavior

Booking information is retrieved from the application's booking data.

The view handles loading, missing booking information and retrieval errors.

The confirmation view is protected by authentication.

## 8. My Bookings

### Purpose

Allow authenticated users to manage their personal bookings.

### Main Elements

- Booking statistics.
- Booking status filters.
- Booking cards.
- Booking details.
- Cancellation controls.
- Booking status messages.

### Behavior

Bookings are retrieved from the backend for the authenticated user.

Users can filter bookings by supported status values.

Eligible bookings can be cancelled after confirmation.

Cancellation updates the booking state.

Bookings remain stored in PostgreSQL after browser reloads.

The user must sign in again after reloading the application because authentication state is stored in memory.

## 9. Sign In

### Purpose

Authenticate an existing user.

### Main Elements

- Email address input.
- Password input.
- Password visibility control.
- Sign-in button.
- Registration navigation.
- Validation and error messages.

### Behavior

Credentials are submitted to the backend authentication API.

Successful authentication updates AuthContext.

The application supports returning the user to an appropriate protected route after authentication.

Invalid credentials produce error feedback.

## 10. Create Account

### Purpose

Register a new user.

### Main Elements

- Full name.
- Email address.
- Password.
- Password confirmation.
- Registration button.
- Navigation to sign in.
- Validation feedback.

### Behavior

Registration information is validated and submitted to the backend.

Passwords are hashed by the backend.

Successful registration updates the authentication flow.

Registration errors are presented to the user.

## 11. Not Found

### Purpose

Handle invalid frontend routes.

### Main Elements

- Not-found message.
- Navigation back to the application.

### Behavior

The user can return to an available application view.

## 12. Shared Navigation

The application provides shared navigation between its main views.

Navigation reflects the current authentication state.

Authenticated users can access personal booking functionality and sign out.

Unauthenticated users can access registration and sign-in functionality.

## 13. Application States

| State | Purpose |
|---|---|
| Loading | Communicate ongoing asynchronous operations |
| Empty | Explain that no matching data is available |
| Error | Present failed operations or unavailable data |
| Success | Confirm successful retrieval or completion |

Validation feedback is provided when user input does not satisfy application requirements.

## 14. Responsive Layout

The frontend uses responsive CSS layouts to support different screen sizes.

The historical responsive layout audit covered viewport widths from 320 to 1920 pixels.

Current layout verification must be repeated after relevant visual or functional changes.

## 15. Accessibility

Accessibility-oriented features include:

- Semantic HTML.
- Form labels.
- Keyboard navigation.
- Visible focus indicators.
- Descriptive accessible names.
- Status announcements.
- Error feedback.
- Reduced-motion support.

See [Accessibility Audit](accessibility-audit.md).

## 16. Implementation Status

The frontend is integrated with the FastAPI backend and PostgreSQL database.

Accommodation search, user registration, authentication, booking creation, booking confirmation, booking history and cancellation are implemented.

The main booking journey and selected error scenarios are covered by automated Playwright E2E tests.

Remaining visual improvements are tracked in Issue #34.

## 17. Related Documentation

- [Frontend Documentation](../FrontendDoc.md)
- [API Contract](api-contract.md)
- [Frontend Testing](frontend-testing.md)
- [End-to-End Testing](e2e-testing.md)
