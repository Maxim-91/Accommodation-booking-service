# StayBooking — API Contract

## 1. Purpose

This document describes the REST API used by the integrated StayBooking application.

The backend is implemented using FastAPI, Pydantic, SQLAlchemy and PostgreSQL.

The generated OpenAPI specification is the authoritative reference for exact request schemas, response schemas and endpoint definitions.

## 2. Base URLs

| Environment | URL |
|---|---|
| Local backend | http://127.0.0.1:8000 |
| Local frontend | http://127.0.0.1:5173 |
| Swagger UI | http://127.0.0.1:8000/docs |
| OpenAPI JSON | http://127.0.0.1:8000/openapi.json |

The frontend sends relative requests beginning with `/api`.

The Vite proxy forwards these requests to the backend.

The implemented API does not use the previously planned `/api/v1` prefix.

## 3. General Conventions

- HTTP is used for local development.
- JSON is used for structured request and response data.
- Backend field names use snake_case.
- Dates are represented in ISO format: `YYYY-MM-DD`.
- Database identifiers are numeric.
- Authentication uses JWT bearer tokens.
- Protected operations require backend authorization.
- Prices are represented using backend decimal values and converted as necessary for frontend calculations.

The frontend must not assume that all API responses are valid solely because TypeScript types are defined.

## 4. Authentication

### Endpoint Summary

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| POST | `/api/auth/register` | Register a user | Public |
| POST | `/api/auth/login` | Authenticate a user | Public |
| GET | `/api/auth/me` | Retrieve the current user | Authenticated |

### Registration

```http
POST /api/auth/register
```

Creates a user account using the registration request schema defined in OpenAPI.

Registration data includes user identification and credentials.

Successful registration returns HTTP 201.

Passwords are hashed by the backend.

### Login

```http
POST /api/auth/login
```

Authenticates a registered user.

Successful authentication returns JWT token information.

The frontend uses the returned token for authenticated requests.

Invalid credentials are rejected.

### Current User

```http
GET /api/auth/me
Authorization: Bearer <access_token>
```

Returns information about the authenticated user.

### Authentication Header

Protected API requests use:

```http
Authorization: Bearer <access_token>
```

The frontend stores the access token in application memory.

The backend validates the token and associated user identity.

## 5. Accommodations

### Endpoint Summary

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| GET | `/api/accommodations/` | List accommodations | Public |
| GET | `/api/accommodations/{accommodation_id}` | Retrieve accommodation details | Public |
| POST | `/api/accommodations/` | Create accommodation | Authenticated |
| PUT | `/api/accommodations/{accommodation_id}` | Update accommodation | Owner |
| DELETE | `/api/accommodations/{accommodation_id}` | Delete accommodation | Owner |

Accommodation creation, modification and deletion require authentication and applicable authorization.

### List Accommodations

```http
GET /api/accommodations/
```

Returns accommodation data.

Supported availability query parameters include:

| Parameter | Type | Purpose |
|---|---|---|
| check_in | Date | Requested arrival date |
| check_out | Date | Requested departure date |
| guests | Integer | Required guest capacity |

Example:

```http
GET /api/accommodations/?check_in=2027-01-15&check_out=2027-01-18&guests=2
```

When dates are supplied, both dates must be present.

Check-out must be later than check-in. Past check-in dates are rejected.

Guest count must be at least one.

The backend filters accommodation availability and capacity. Overlapping non-cancelled bookings exclude unavailable accommodations.

Destination and price presentation filters are handled by the frontend rather than unsupported API query parameters.

### Accommodation response

| Field | Type |
|---|---|
| `id` | integer |
| `owner_id` | integer |
| `title` | string |
| `description` | string or null |
| `location` | string |
| `price_per_night` | decimal |
| `max_guests` | integer |
| `amenities` | array |
| `images` | array of strings |
| `is_active` | boolean |
| `created_at` | datetime |

Each amenity contains `id` and `name`.

The `images` field contains an ordered array of image paths. The first element represents the main accommodation photograph.

Example:

```json
"images": [
  "/images/accommodation-01.jpg",
  "/images/accommodation-02.jpg",
  "/images/accommodation-03.jpg"
]
```

An accommodation without photographs returns an empty `images` array.

Exact field requirements and nullable values are defined in OpenAPI.

### Create Accommodation

```http
POST /api/accommodations/
Authorization: Bearer <access_token>
Content-Type: application/json
```

Illustrative request:

```json
{
  "title": "Demo Apartment",
  "description": "Synthetic accommodation for testing",
  "location": "Helsinki",
  "price_per_night": 100.00,
  "max_guests": 4,
  "amenity_ids": [],
  "images": [
    "/images/accommodation-01.jpg",
    "/images/accommodation-02.jpg",
    "/images/accommodation-03.jpg"
  ],
  "is_active": true
}
```
The `images` field is optional and accepts up to five image paths. If omitted, it defaults to an empty array.

The `amenity_ids` field contains identifiers of existing amenities. An empty array creates an accommodation without assigned amenities.

Successful creation returns HTTP 201.

Successful update: HTTP 200.

Successful deletion: HTTP 204.

Accommodation ownership is checked by the backend for modification and deletion.

### Retrieve Accommodation

```http
GET /api/accommodations/1
```

Returns the requested accommodation if it exists.

### Update Accommodation

```http
PUT /api/accommodations/1
Authorization: Bearer <access_token>
```

Updates an accommodation subject to the backend request schema and authorization rules.

Image update behaviour:

- An `images` array replaces the existing image paths.
- An empty `images` array removes all existing image paths.
- Omitting `images` or providing `null` preserves existing image paths.
- A maximum of five image paths is accepted.

### Delete Accommodation

```http
DELETE /api/accommodations/1
Authorization: Bearer <access_token>
```

Deletes an accommodation subject to authorization and backend constraints.

Successful deletion returns HTTP 204.

## 6. Bookings

### Endpoint Summary

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| POST | `/api/bookings/` | Create booking | Authenticated |
| GET | `/api/bookings/` | List the current user's bookings | Authenticated |
| DELETE | `/api/bookings/{booking_id}` | Cancel booking | Booking owner |

All booking operations require authentication.

### Create Booking

```http
POST /api/bookings/
Authorization: Bearer <access_token>
Content-Type: application/json
```

Illustrative request:

```json
{
  "accommodation_id": 1,
  "check_in": "2027-01-15",
  "check_out": "2027-01-18",
  "guests": 2
}
```

The accommodation identifier must refer to an existing accommodation.

The example dates must be replaced with valid future dates when necessary.

The backend validates:

- Authentication.
- Accommodation existence.
- Accommodation active status.
- Check-in and check-out dates.
- Guest capacity.
- Availability.
- Overlapping bookings.

Successful booking creation returns HTTP 201.

### Booking response

| Field | Type |
|---|---|
| `id` | integer |
| `user_id` | integer |
| `accommodation_id` | integer |
| `check_in` | date |
| `check_out` | date |
| `guests` | integer |
| `status` | string |
| `created_at` | datetime |

The frontend recognizes pending, confirmed and cancelled booking statuses.

Booking prices are not stored in this response. The frontend calculates estimated totals using current accommodation prices.

The exact response schema is defined in OpenAPI.

### Booking history

```http
GET /api/bookings/
Authorization: Bearer <access_token>
```

Returns bookings belonging to the authenticated user.

The backend determines the user identity from authentication information.

The client does not select another user's booking history through a user identifier.

Successful response: HTTP 200.

### Cancel Booking

```http
DELETE /api/bookings/{booking_id}
Authorization: Bearer <access_token>
```

Cancels an eligible booking belonging to the authenticated user.

Cancellation updates the booking status rather than permanently removing the booking record.

Successful response: HTTP 200 with the updated booking.

Repeated cancellation of an already cancelled booking is rejected.

## 7. Validation and Business Rules

### Accommodation Validation

Accommodation data must satisfy the backend DTO requirements.

Validation includes positive prices, valid guest capacity and supported field values.

Accommodation creation and update requests accept a maximum of five image paths. Requests exceeding this limit return HTTP 422.

The backend stores image paths as strings. Image file existence and image content are not validated by the accommodation DTO.

### Booking Validation

Booking requests must satisfy the following conditions:

- Accommodation identifier is valid.
- Check-in is not in the past.
- Check-out is later than check-in.
- Guest count is positive.
- Guest capacity is not exceeded.
- Accommodation is active.
- Requested dates do not overlap an existing non-cancelled booking.

The frontend provides preliminary validation for usability.

The backend performs authoritative validation before modifying persistent data.

### Ownership

Authenticated users can retrieve and cancel their own bookings.

Accommodation modification and deletion are subject to backend authorization.

## 8. HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 204 | Successful request without response body |
| 401 | Authentication required or invalid |
| 403 | Operation forbidden |
| 404 | Resource not found |
| 409 | Conflict with current application state |
| 422 | Request validation failed |
| 500 | Unexpected internal server error |
| 503 | Service unavailable, including database health failure |

The applicable status codes depend on the endpoint and failure condition.

## 9. Error Responses

The backend uses centralized exception handling.

Application errors provide structured HTTP error information.

FastAPI request validation errors may contain detailed field-level validation information.

The frontend API client processes unsuccessful responses and presents appropriate feedback.

Clients must not assume that every error response uses an identical data structure.

The frontend should provide a fallback message when the response cannot be interpreted.

## 10. Frontend Data Mapping

The backend uses snake_case field names.

Frontend mapping utilities convert API data into frontend application structures.

Examples:

| Backend field | Frontend representation |
|---|---|
| accommodation_id | accommodationId |
| check_in | checkIn |
| check_out | checkOut |
| price_per_night | pricePerNight |
| max_guests | maxGuests |
| images | images |

Price values are converted into numbers when required for frontend calculations.

Accommodation image paths retain their original order during frontend data mapping. Missing image data defaults to an empty array.

Booking status values are checked during server booking data mapping.

Runtime validation is partial and does not cover every response field.

## 11. Application States

API-dependent frontend views support appropriate application states:

- Loading.
- Successful data retrieval.
- Empty results.
- Validation errors.
- Network or API errors.
- Retry functionality where implemented.

The frontend must not present unsuccessful booking requests as successful bookings.

## 12. Health Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /health | Backend health |
| GET | /health/db | Database connectivity |
| GET | /health/e2e | Dedicated E2E server health |

The E2E health endpoint belongs to the dedicated E2E startup environment.

## 13. Security and Privacy

- Passwords are hashed by the backend.
- Protected operations require JWT authentication.
- Authorization is enforced by the backend.
- Secret keys are configured through environment variables.
- Synthetic data is used for educational testing.
- Real payment information is not processed.

## 14. Known Limitations

- Complete runtime validation of all frontend API responses is not implemented.
- JWT authentication is not persisted across browser reloads.
- Historical booking prices are not stored separately.
- Concurrent booking request behavior requires additional verification.
- The application does not implement a commercial production API deployment.

## 15. Contract Verification

This document replaces the earlier planned mock API contract.

The contract must be checked against:

- Backend controllers.
- Backend DTOs.
- Backend services.
- Frontend API client.
- Generated OpenAPI specification.

The generated OpenAPI specification provides the current runtime API contract and is available at http://127.0.0.1:8000/openapi.json.

## 16. Related Documentation

- [README](../README.md)
- [Frontend Documentation](../FrontendDoc.md)
- [Backend Documentation](../BackendDoc.md)
- [Frontend Testing](frontend-testing.md)
- [End-to-End Testing](e2e-testing.md)
