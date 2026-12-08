# StayBooking — Frontend Views and User Journeys

## 1. Purpose

The StayBooking frontend provides a responsive interface for searching accommodations, inspecting property details, authenticating users and managing persistent bookings.

The application is integrated with the FastAPI backend and PostgreSQL database.

## 2. Implementation history

| Issue | Implementation |
|---|---|
| #22 | Frontend foundation and core views |
| #23 | Search and filtering |
| #24 | Booking flow and state management |
| #25 | Booking management and cancellation |
| #26 | Registration and authentication views |
| #27 | Responsive layout and accessibility |
| #28 | Frontend automated testing |
| #29 | Frontend continuous integration |
| #30 | Frontend documentation |
| #31 | Frontend-backend integration |
| #32 | Integrated end-to-end testing |
| #33 | Course requirement and documentation review |
| #34 | Visual interface improvements |
| #66 | Frontend UI restoration after backend integration |
| #69 | Accommodation images and demonstration database seeding |

The initial standalone frontend used demonstration data. Issues #31 and #32 established the integrated application and its automated end-to-end verification.

Issue #66 restored and improved the frontend interface after backend integration.

Issue #69 introduced locally stored accommodation photographs, image galleries and automated database seeding with 100 fictional accommodations and varied amenities.

## 3. Application views

| View | Route | Access |
|---|---|---|
| Home | `/` | Public |
| Search results | `/accommodations` | Public |
| Accommodation details | `/accommodations/:id` | Public |
| Booking form | `/accommodations/:id/book` | Authenticated |
| Booking confirmation | `/booking-confirmation/:bookingId` | Authenticated |
| My bookings | `/my-bookings` | Authenticated |
| Sign in | `/login` | Public |
| Create account | `/register` | Public |
| Not Found | Unknown route | Public |

## 4. Home and search

The home view introduces the accommodation search service.

Search controls include:

- Destination.
- Check-in date.
- Check-out date.
- Guest count.

The search form validates input and navigates to the accommodation results view.

Search criteria are represented in URL parameters.

Destination information is retrieved from the accommodation catalogue.

Destination cards display a main photograph selected from the available accommodation images. A placeholder is displayed when no photograph is available.

## 5. Search results

The results view presents accommodations that match the search criteria.

Backend availability and capacity filtering is combined with frontend presentation filtering.

Accommodation cards display the main accommodation photograph, property information, guest capacity, nightly price and navigation to the details view.

The first image returned by the accommodation API is used as the main photograph. Accommodations without images display a placeholder.

Supported interface states:

- Loading.
- No properties found.
- API or network error.
- Successful search results.

Retry functionality is provided for supported loading failures.

## 6. Accommodation details

The details view presents the selected accommodation's title, location, description, capacity, amenities and nightly price.

A responsive image gallery displays up to five accommodation photographs. Demonstration accommodations include three to five photographs and six to nine amenities.

Image paths and amenities are retrieved from the backend API. Accommodations without photographs display an appropriate placeholder.

The user can return to the search results while retaining the search context.

The Book now action navigates to the protected booking form.

Unknown accommodation identifiers are handled through an appropriate error or not-found state.

## 7. Booking form

The booking form allows authenticated users to select booking dates and guest count.

The booking summary displays:

- Accommodation information.
- Nightly price.
- Number of nights.
- Guest count.
- Estimated total.

The user must acknowledge the booking information before submitting the request.

Submission is prevented when the form is invalid, availability has not been established or a booking request is already in progress.

The backend performs authoritative validation and persists successful bookings.

## 8. Booking confirmation

The confirmation view presents the booking reference, booking status and relevant booking information.

It provides navigation to booking history and the home view.

Loading, error and unavailable booking states are handled.

The displayed estimated total uses current accommodation pricing.

## 9. My bookings

The booking history view retrieves bookings belonging to the authenticated user.

It displays booking status, dates, guest count and estimated totals.

Bookings can be filtered by status.

Users can open booking details and cancel eligible bookings.

Cancellation requires confirmation and updates the booking status through the backend API.

Cancelled bookings remain visible in booking history.

## 10. Sign in

The sign-in view accepts an email address and password.

Authentication is performed by the backend.

Successful authentication establishes the frontend authentication state and supports returning to the requested protected view.

Invalid credentials produce an error message.

## 11. Create account

The registration view accepts:

- Full name.
- Email address.
- Password.
- Password confirmation.

The frontend validates the form before submitting the registration request.

The backend validates the request and stores the user with a hashed password.

Authentication state is established through the implemented registration and login flow.

## 12. Shared interface elements

The application includes shared navigation, search controls, form elements, status messages, accommodation cards and booking information.

The navigation reflects the current authentication state.

Semantic elements, accessible labels, visible focus and route-related focus management support keyboard and assistive technology use.

## 13. Primary user journey

```text
Home
  |
Search results
  |
Accommodation details
  |
Authentication
  |
Booking form
  |
Booking confirmation
  |
My bookings
  |
Cancellation
```

The integrated user journey is verified by Playwright against the real backend and an isolated PostgreSQL database.

## 14. Exception flows

The application handles:

- Invalid search dates.
- Insufficient accommodation capacity.
- Unavailable accommodations.
- Overlapping bookings.
- Incorrect authentication credentials.
- Unauthorized booking requests.
- Booking ownership violations.
- Repeated cancellation.
- API failures.
- Network failures.
- Unknown accommodation identifiers.

The recorded E2E suite includes 14 passing scenarios.

## 15. Prototype Evaluation

Two accommodation search concepts were evaluated:

- Concept A: list-based accommodation search.
- Concept C: map-based accommodation search.

The list-based concept was selected for the final application because it supports the main accommodation booking journey and the full-stack project architecture.

The evaluation identified opportunities to improve accommodation images, descriptions, location presentation and booking information.

The improvements identified in [Issue #34](https://github.com/Maxim-91/Accommodation-booking-service/issues/34) informed further development:

- [Issue #66](https://github.com/Maxim-91/Accommodation-booking-service/issues/66): frontend UI restoration and responsive layout improvements.
- [Issue #69](https://github.com/Maxim-91/Accommodation-booking-service/issues/69): accommodation photographs, image galleries, amenities and demonstration database seeding.

## 16. Responsive design and accessibility

The accessibility audit on 2026-11-28 covered viewport widths from 320 to 1920 pixels, nine application views, keyboard navigation, screen-reader use and browser zoom.

The integrated E2E suite additionally includes mobile search and accommodation details navigation.

The historical accessibility audit does not independently establish full accessibility compliance for the integrated application.

See [Accessibility Audit](accessibility-audit.md).

## 17. Known limitations

- Accommodation photographs are illustrative and may be reused across demonstration listings.
- Dynamic image uploading and image management are not implemented.
- No map-based search or user reviews.
- No payment processing.
- Authentication is held in memory.
- Historical booking prices are not stored.
- Automated browser coverage targets Chromium.
- Complete runtime validation of API responses is not implemented.

## 18. Related documentation

- [Frontend Documentation](../FrontendDoc.md)
- [API Contract](api-contract.md)
- [Frontend Testing](frontend-testing.md)
- [End-to-End Testing](e2e-testing.md)
- [Accessibility Audit](accessibility-audit.md)
