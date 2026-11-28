# Tekoälyn käytön ja validoinnin loki (AI Use and Validation Log)

## 1. Käytön rajat ja periaatteet (Boundaries & Guidelines)

- **Tietoturva:** Älä syötä henkilötietoja, asiakastietoja, salasanoja, API-avaimia, suljettua lähdekoodia tai toimeksiantajan luottamuksellista aineistoa ulkoisiin tekoälypalveluihin.
- **Laadunvarmistus:** Tarkista aina tuotettu koodi, teksti, saavutettavuus, lisenssit ja tietoturva ennen käyttöönottoa.
- **Kriittinen harkinta:** Kirjaa myös merkittävät tilanteet, joissa päätit olla käyttämättä tekoälyä tai hylkäsit sen ehdotuksen.

---

## 2. Yhteenvetotaulukko (Summary Log)

| Issue / Päivä | Työkalu / malli | Käyttötarkoitus | Syötteen tietoluokka | Tuotos | Validointitapa | Päätös |
| --- | --- | --- | --- | --- | --- | --- |
| **Issue #22** | ChatGPT | Frontend-arkkitehtuuri, migraatio (JS → React + TS) ja responsiiviset näkymät | julkinen / sisäinen (projektikoodi & vaatimukset) | React-komponentit, reititys, TS-rajapinnat, mock-data, CSS ja yksikkötestit | Koodikatselmointi, sovelluksen ajo, automaattitestit ja selaintestaus | muokattu |
| **Issue #23** | ChatGPT | Majoituskohteiden suodatuslogiikka (sijainti, hinta, päivät, henkilömäärä) | julkinen / sisäinen (projektikoodi & mock-data) | Suodatusfunktiot, saatavuusdata, validointi, CSS ja yksikkötestit | Koodikatselmointi, automaattitestit ja hakutoimintojen manuaalinen testaus | muokattu |
| **Issue #24** | ChatGPT | Varausprosessi, tilanhallinta (Context API), hinnanlaskenta ja vahvistusnäkymä | julkinen / sisäinen (projektikoodi & suunnittelukonsepti) | Tietomallit, liiketoimintalogiikka, `BookingContext`, lomake- ja vahvistusnäkymät, CSS ja testit | Koodikatselmointi, automaattitestit, tuotantokoonti (build) ja varauspolun testaus | muokattu |
| **Issue #25** | ChatGPT | Omat varaukset -näkymä (`/my-bookings`), peruutuslogiikka ja tilastot | julkinen / sisäinen (projektikoodi & vaatimukset) | `BookingContext`-laajennus, peruutuslogiikka, tilasuodattimet, CSS ja yksikkötestit | Koodikatselmointi, integraatio, automaattitestit ja selainkäyttäytymisen varmistus | muokattu |

---

## 3. Yksityiskohtaiset lokimerkinnät (Detailed Entries)

### Issue #22 — Responsive Accommodation Listing and Details

- **AI Tool:** ChatGPT
- **Purpose:** Assistance with frontend architecture, migration from Vanilla JavaScript to React and TypeScript, implementation of responsive application views, and preparation of automated tests.
- **Input Materials:** Existing project source code, frontend requirements, backend accommodation DTOs, and Stitch design concepts (no sensitive or personal data).
- **AI-Assisted Output:** React components, React Router configuration, TypeScript interfaces, mock accommodation data, responsive CSS, and automated unit tests.
- **Human Verification:** Reviewed generated code structure, integrated components, ran automated build/lint/test checks, and verified responsive layouts across desktop and mobile viewports in the browser.

---

### Issue #23 — Accommodation Filtering

- **AI Tool:** ChatGPT
- **Purpose:** Assistance with implementing multi-criteria accommodation filtering by location, price range, check-in/check-out dates, and guest capacity.
- **Input Materials:** Current project source code, existing React/TypeScript frontend implementation, project requirements, and accommodation mock data.
- **AI-Assisted Output:** Pure filtering functions (`filters.ts`), temporary availability dataset (`availability.ts`), updated UI components, input validation logic, responsive CSS, and automated test cases (`filters.test.ts`).
- **Human Verification:** Reviewed code logic, executed automated test suites, and manually verified edge cases (overlapping dates, price boundaries, filter resets) in the browser.

---

### Issue #24 — Booking Flow and Booking State Management

- **AI Tool:** ChatGPT
- **Purpose:** Assistance with implementing the end-to-end booking flow, booking confirmation view, centralized session state management, price calculation, and availability updates.
- **Input Materials:** Existing frontend codebase, Issue #23 filtering implementation, mock data, project requirements, and UI design concepts.
- **AI-Assisted Output:** Booking data models, business logic (`booking.ts`), React Context provider (`BookingContext.tsx`), Booking Form and Booking Confirmation components, responsive CSS, and automated unit tests.
- **Human Verification:** Reviewed generated logic, ran automated tests, verified the production build, and manually tested the complete booking journey and double-booking prevention in the browser.

---

### Issue #25 — My Bookings View and Cancellation

- **AI Tool:** ChatGPT
- **Purpose:** Assistance with implementing the My Bookings view (`/my-bookings`), non-destructive booking cancellation logic, shared state updates, responsive styling, and automated tests.
- **Input Materials:** Existing `BookingContext` and booking models, Issue #24 implementation, and project requirements.
- **AI-Assisted Output:**
  - Extended `BookingContext` with a `cancelBooking` method.
  - Implemented the `MyBookings` component with reservation statistics and status filters (*All*, *Confirmed*, *Cancelled*).
  - Added responsive card layouts and confirmation prompts for destructive cancellation actions.
  - Prepared automated unit tests covering cancellation state transitions and date release logic.
- **Human Verification:** Reviewed and adapted the suggested TypeScript/React code, integrated it into the project, ran automated unit tests, and manually verified cancellation and availability updates in the browser.
- **Scope & Limitations:** Uses temporary in-memory React state; user authentication, persistent database storage, and backend API integration are outside the scope of this issue (planned for Issue #31).

### Issue #26 — Implement registration and login UI

**AI tool:** ChatGPT

**Purpose:** Assistance with implementing responsive registration and login views, form validation, demonstration authentication logic, shared authentication state, and automated tests.

**AI contribution:**

- Reviewed the existing frontend architecture and backend authentication DTOs.
- Suggested authentication data models and validation rules.
- Provided example React and TypeScript implementation.
- Suggested temporary account handling and React Context-based authentication state.
- Provided reusable password visibility controls.
- Suggested registration and login routes and account navigation.
- Provided responsive CSS and automated test examples.
- Identified differences between the planned API contract and implemented backend endpoints.

**Human verification:**

The developer reviews the implementation, integrates the code into the existing project, runs automated checks, and verifies registration, login, logout, navigation, and responsive behaviour.

**Scope and limitations:**

Authentication is implemented as a frontend demonstration using temporary application state. Real JWT authentication, persistent accounts, and server-side authorization are outside the scope of this issue and will be addressed during backend integration.

### Issue #27 — Verify responsive layouts and core WCAG accessibility

**AI tool:** ChatGPT

**Purpose:** Assistance with responsive layout verification, core WCAG accessibility review, accessibility improvements, and audit documentation.

**AI contribution:**

- Suggested a responsive testing matrix for all application views.
- Identified relevant WCAG 2.2 accessibility requirements.
- Suggested responsive CSS improvements.
- Provided keyboard focus and navigation improvements.
- Suggested meaningful document titles and semantic structure improvements.
- Provided accessible image, link, and password control examples.
- Suggested form accessibility and status message improvements.
- Provided guidance for Lighthouse, axe DevTools, and manual screen reader testing.
- Prepared accessibility checklist and audit report templates.

**Human verification:**

The developer reviews the suggested changes, verifies the application in the browser, performs automated and manual accessibility testing, resolves confirmed issues, and records the actual results.

**Scope and limitations:**

Automated accessibility scores do not establish complete WCAG conformance. Manual testing and documented limitations are required.

Final verification results are recorded in `docs/accessibility-audit.md`.

### Issue #28 — Test the main frontend user journey

**AI tool:** ChatGPT

**Purpose:** Assistance with automated frontend user journey testing and testing documentation.

**AI contribution:**

- Suggested a combined frontend business logic integration testing approach.
- Generated six automated user journey tests.
- Provided positive and negative test scenarios.
- Prepared a manual browser testing checklist.
- Prepared frontend testing documentation.

**Human verification:**

The developer reviews the generated tests, executes the automated test suite, performs manual browser testing, and records the actual verification results.

**Scope and limitations:**

Automated tests verify frontend business logic integration using demonstration data. React views and browser interactions are verified manually.

Full end-to-end verification is planned for Issue #32.

### Issue #29 — Configure frontend CI build and checks

**AI tool:** ChatGPT

**Purpose:** Assistance with configuring frontend continuous integration using GitHub Actions.

**AI contribution:**

- Generated the frontend CI workflow configuration.
- Suggested Node.js version and npm dependency caching.
- Configured push, pull request, and manual workflow triggers.
- Configured TypeScript validation, automated tests, and production build checks.
- Provided local and GitHub Actions verification instructions.
- Prepared CI documentation.

**Human verification:**

The developer reviews the workflow configuration, runs the checks locally, pushes the changes to GitHub, and verifies the GitHub Actions workflow results.

**Scope and limitations:**

Frontend CI runs independently of backend services and does not perform application deployment or full end-to-end testing.

### Issue #30 — Frontend Documentation

**AI tool:** ChatGPT

**Purpose:** Assistance with preparing and consolidating frontend technical and usage documentation.

**AI contribution:**

- Reviewed the existing frontend project structure and documentation.
- Prepared the main frontend documentation file, `FrontendDoc.md`.
- Documented development environment requirements and installation instructions.
- Documented application startup, testing, and production build commands.
- Described frontend architecture, application routes, and state management.
- Documented accommodation search, booking, cancellation, and demonstration authentication functionality.
- Documented accessibility features, continuous integration, and current limitations.
- Prepared updates to the project README and existing frontend documentation.

**Human verification:**

The developer reviews the generated documentation, verifies its consistency with the current implementation, checks documentation links, and executes the documented frontend commands.

**Scope and limitations:**

The documentation describes the standalone frontend implementation before backend API integration.

No production authentication, persistent booking storage, or full end-to-end integration is claimed.

The documentation will be updated during Issues #31–33 as the application is integrated and verified.
