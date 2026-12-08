import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  NavLink,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { getAccommodation, money } from "./data";
import {
  readFilters,
  validateFilters,
  filterAccommodations,
  todayLocal,
} from "./filters";
import type { Accommodation } from "./data";
import { BookingProvider } from "./BookingContext";
import { BookingForm } from "./BookingForm";
import { BookingConfirmation } from "./BookingConfirmation";
import { MyBookings } from "./MyBookings";
import { AuthProvider, useAuth } from "./AuthContext";
import { Login } from "./Login";
import { Register } from "./Register";
import "./styles.css";
import { AccommodationProvider, useAccommodations } from "./AccommodationContext";
import { AccommodationLoadState } from "./AccommodationLoadState";
import { RequireAuth } from "./RequireAuth";
import { useAvailableAccommodations } from "./useAvailableAccommodations";

function Photo({ src, alt }: { src?: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  React.useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    if (!alt) {
      return (
        <div className="photo-fallback" aria-hidden="true">
          Image unavailable
        </div>
      );
    }

    return (
      <div
        className="photo-fallback"
        role="img"
        aria-label={`${alt}. Image unavailable.`}
      >
        Image unavailable
      </div>
    );
  }

  return (
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
      />
  );
}

function SearchForm() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { search } = useLocation();
  const [error, setError] = useState("");
  const today = todayLocal();

  React.useEffect(() => {
    setError("");
  }, [search]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const query = new URLSearchParams(params);
    const fields = ["location", "checkIn", "checkOut", "guests"];

    for (const field of fields) {
      const value = String(formData.get(field) || "").trim();

      if (value) {
        query.set(field, value);
      } else {
        query.delete(field);
      }
    }

    const filters = readFilters(query);
    const validationError = validateFilters(filters);

    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");

    const queryString = query.toString();
    navigate("/accommodations" + (queryString ? `?${queryString}` : ""));
  }

  return (
    <form
      className="search"
      key={params.toString()}
      onSubmit={handleSubmit}
      aria-label="Search accommodations"
    >
      <label>
        Destination
        <input
          type="search"
          name="location"
          placeholder="Where are you going?"
          defaultValue={params.get("location") || ""}
        />
      </label>

      <label>
        Check-in
        <input
          type="date"
          name="checkIn"
          min={today}
          defaultValue={params.get("checkIn") || ""}
        />
      </label>

      <label>
        Check-out
        <input
          type="date"
          name="checkOut"
          min={today}
          defaultValue={params.get("checkOut") || ""}
        />
      </label>

      <label>
        Guests
        <select name="guests" defaultValue={params.get("guests") || ""}>
          <option value="">Any</option>
          {[1, 2, 3, 4, 5, 6].map((number) => (
            <option key={number} value={number}>
              {number} {number === 1 ? "guest" : "guests"}
            </option>
          ))}
        </select>
      </label>

      <button type="submit">Search</button>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}

function Home() {
  const {
    accommodations,
    loading,
    error: accommodationError,
    reload
  } = useAccommodations();

  const destinations = Array.from(
    new Set(
      accommodations
        .map(item => item.location.trim())
        .filter(location => location.length > 0)
    )
  ).sort((a, b) => a.localeCompare(b));

  return (
    <>
      <section className="hero">
        <p className="eyebrow">
          Discover your next destination
        </p>

        <h1>Find your next stay</h1>

        <p>Explore hotels, homes and much more.</p>

        <SearchForm />
      </section>

      <section className="section">
        <h2>Popular destinations</h2>

        <p>Find inspiration for your next trip.</p>

        {loading ? (
          <p role="status">
            Loading destinations...
          </p>
        ) : accommodationError ? (
          <div className="panel empty-state">
            <p role="alert">
              {accommodationError}
            </p>

            <button
              type="button"
              onClick={() => void reload()}
            >
              Try again
            </button>
          </div>
        ) : destinations.length > 0 ? (
          <div className="destinations">
            {destinations.map(location => (
              <Link
                className="destination"
                key={location}
                to={
                  "/accommodations?location=" +
                  encodeURIComponent(location)
                }
              >
                <Photo
                  src={
                    accommodations.find(
                      item =>
                        item.location.trim() === location &&
                        item.images.length > 0
                    )?.images[0]
                  }
                  alt={location}
                />

                <strong>{location}</strong>
              </Link>
            ))}
          </div>
        ) : (
          <div className="panel empty-state">
            <p>
              No destinations are currently available.
            </p>
          </div>
        )}
      </section>

      <section className="benefits">
        <article>
          <h2>Explore stays</h2>

          <p>
            Compare different types of accommodation.
          </p>
        </article>

        <article>
          <h2>Clear nightly prices</h2>

          <p>
            See the price before choosing a stay.
          </p>
        </article>

        <article>
          <h2>Simple booking journey</h2>

          <p>
            Browse details and choose your next destination.
          </p>
        </article>
      </section>
    </>
  );
}

function Card({
  a,
  query
}: {
  a: Accommodation;
  query: string;
}) {
  const href =
    "/accommodations/" + a.id + query;

  return (
    <article className="property">
      <Link
        to={href}
        className="property-photo"
      >
        <Photo
          src={a.images[0]}
          alt={"Accommodation photo of " + a.title}
        />
      </Link>

      <div className="property-info">
        <p className="muted">
          {a.location}
        </p>

        <h2>
          <Link to={href}>
            {a.title}
          </Link>
        </h2>

        <p>
          {a.description ||
            "No description available."}
        </p>

        <ul className="tags">
          {a.amenities.map(item => (
            <li key={item.id}>
              {item.name}
            </li>
          ))}
        </ul>

        <p className="muted">
          Up to {a.max_guests} guests
        </p>
      </div>

      <div className="price">
        {a.review_count > 0 ? (
          <>
            <span className="rating">
              {a.rating.toFixed(1)} / 10
            </span>

            <small>
              {a.review_count} reviews
            </small>
          </>
        ) : (
          <small>Not rated yet</small>
        )}

        <strong>
          {money(a.price_per_night)}
        </strong>

        <small>per night</small>

        <Link
          className="button"
          to={href}
          aria-label={`View details for ${a.title}`}
        >
          View details
        </Link>
      </div>
    </article>
  );
}

function FilterSidebar() {
  const [params, setParams] = useSearchParams();
  const { search } = useLocation();
  const [error, setError] = useState("");

  React.useEffect(() => {
    setError("");
  }, [search]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const query = new URLSearchParams(params);

    for (const field of ["minPrice", "maxPrice"]) {
      const value = String(formData.get(field) || "").trim();

      if (value) {
        query.set(field, value);
      } else {
        query.delete(field);
      }
    }

    const validationError = validateFilters(readFilters(query));

    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setParams(query);
  }

  function clearPriceFilter() {
    const query = new URLSearchParams(params);
    query.delete("minPrice");
    query.delete("maxPrice");

    setError("");
    setParams(query);
  }

  function resetAllFilters() {
    setError("");
    setParams(new URLSearchParams());
  }

  return (
    <aside className="panel filter-panel" aria-labelledby="filter-heading">
      <h2 id="filter-heading">Filter by</h2>

      <form
        className="filter-form"
        key={params.toString()}
        onSubmit={handleSubmit}
      >
        <fieldset>
          <legend>Price per night</legend>

          <label>
            Minimum price (€)
            <input
              type="number"
              name="minPrice"
              min="0"
              step="0.01"
              placeholder="No minimum"
              defaultValue={params.get("minPrice") || ""}
            />
          </label>

          <label>
            Maximum price (€)
            <input
              type="number"
              name="maxPrice"
              min="0"
              step="0.01"
              placeholder="No maximum"
              defaultValue={params.get("maxPrice") || ""}
            />
          </label>
        </fieldset>

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        <button type="submit">Apply filters</button>

        <button
          type="button"
          className="button-secondary"
          onClick={clearPriceFilter}
        >
          Clear price filter
        </button>
      </form>

      <hr className="filter-divider" />

      <button
        type="button"
        className="button-secondary reset-button"
        onClick={resetAllFilters}
      >
        Reset all filters
      </button>

      <p className="filter-help">Prices are displayed in EUR per night.</p>

    </aside>
  );
}

function Listing() {
  const { search } = useLocation();

  const [params, setParams] =
    useSearchParams();

  const filters = readFilters(params);

  const error = validateFilters(filters);

  const {
      accommodations,
      loading,
      error: accommodationError,
      reload
    } = useAvailableAccommodations(
      filters.checkIn,
      filters.checkOut,
      filters.guests,
      !error
    );

  const items = error
      ? []
      : filterAccommodations(
          accommodations,
          filters,
          []
        );

  const hasFilters = Boolean(
    filters.location ||
    filters.checkIn ||
    filters.checkOut ||
    filters.guests !== null ||
    filters.minPrice !== null ||
    filters.maxPrice !== null
  );

  const previousSearch =
    React.useRef(search);

  React.useEffect(() => {
    if (previousSearch.current !== search) {
      document
        .getElementById("results-heading")
        ?.focus();
    }

    previousSearch.current = search;
  }, [search]);

  function resetFilters() {
    setParams(new URLSearchParams());
  }

  if (loading || accommodationError) {
    return (
      <>
        <SearchForm />

        <AccommodationLoadState
          loading={loading}
          error={accommodationError}
          reload={reload}
        />
      </>
    );
  }

  return (
    <>
      <SearchForm />

      <div className="listing">
        <FilterSidebar />

        <section
          className="results-section"
          aria-labelledby="results-heading"
        >
          <h1
            id="results-heading"
            tabIndex={-1}
          >
            {filters.location
              ? `Stays in ${filters.location}`
              : "Search results"}
          </h1>

          <p
            className="results-count"
            role="status"
          >
            {error
              ? "Search criteria need attention."
              : `${items.length} ${
                  items.length === 1
                    ? "property"
                    : "properties"
                } found`}
          </p>

          {hasFilters && !error && (
            <div
              className="active-filters"
              aria-label="Active filters"
            >
              {filters.location && (
                <span className="filter-tag">
                  {filters.location}
                </span>
              )}

              {filters.checkIn &&
                filters.checkOut && (
                  <span className="filter-tag">
                    {filters.checkIn}
                    {" – "}
                    {filters.checkOut}
                  </span>
                )}

              {filters.guests !== null && (
                <span className="filter-tag">
                  {filters.guests}{" "}
                  {filters.guests === 1
                    ? "guest"
                    : "guests"}
                </span>
              )}

              {filters.minPrice !== null && (
                <span className="filter-tag">
                  From {money(filters.minPrice)}
                </span>
              )}

              {filters.maxPrice !== null && (
                <span className="filter-tag">
                  Up to {money(filters.maxPrice)}
                </span>
              )}
            </div>
          )}

          <p className="notice">
            Availability is checked using current
            reservations in the booking system.
            Final availability is verified when
            you submit your booking.
          </p>

          {error ? (
            <div
              className="panel empty-state"
              role="alert"
            >
              <h2>Invalid search criteria</h2>

              <p>{error}</p>

              <button
                type="button"
                onClick={resetFilters}
              >
                Reset filters
              </button>
            </div>
          ) : items.length > 0 ? (
            items.map(accommodation => (
              <Card
                key={accommodation.id}
                a={accommodation}
                query={search}
              />
            ))
          ) : (
            <div className="panel empty-state">
              <h2>No properties found</h2>

              <p>
                We couldn't find any accommodations
                matching your search criteria.
              </p>

              <p>
                Try another destination, different
                dates, or a wider price range.
              </p>

              <button
                type="button"
                onClick={resetFilters}
              >
                Reset filters
              </button>

              <Link
                className="back-home-link"
                to="/"
              >
                Back to home
              </Link>
            </div>
          )}
        </section>
      </div>
    </>
  );
}

function Details() {
  const { id } = useParams();

  const { search } = useLocation();

  const {
    accommodations,
    loading,
    error: accommodationError,
    reload
  } = useAccommodations();

  const a = getAccommodation(
    accommodations,
    id || ""
  );

  if (loading || accommodationError) {
    return (
      <AccommodationLoadState
        loading={loading}
        error={accommodationError}
        reload={reload}
      />
    );
  }

  if (!a) {
    return <NotFound />;
  }

  return (
    <>
      <Link
        className="back"
        to={"/accommodations" + search}
      >
        ← Back to search results
      </Link>

      <div className="detail-title">
        <div>
          <p className="eyebrow">
            Accommodation details
          </p>

          <h1>{a.title}</h1>

          <p>{a.location}</p>
        </div>

        {a.review_count > 0 ? (
          <span className="rating">
            {a.rating.toFixed(1)} / 10
          </span>
        ) : (
          <span className="muted">
            Not rated yet
          </span>
        )}
      </div>

      <div
        className="gallery"
        key={a.id}
      >
        {a.images.length > 0 ? (
          a.images.slice(0, 5).map((src, i) => (
            <Photo
              key={i}
              src={src}
              alt={
                "Accommodation view " +
                (i + 1) +
                " of " +
                a.title
              }
            />
          ))
        ) : (
          <Photo
            alt={"Accommodation photo of " + a.title}
          />
        )}
      </div>

      <div className="detail-layout">
          <section className="panel property-description">
            <h2>About this property</h2>

          <p>
            {a.description ||
              "No description available."}
          </p>

          <p>
            Up to {a.max_guests} guests
          </p>

          <h2>Amenities</h2>

          {a.amenities.length > 0 ? (
            <ul className="tags">
              {a.amenities.map(item => (
                <li key={item.id}>
                  {item.name}
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">
              No amenities listed.
            </p>
          )}

          <h2>Location</h2>

          <p>{a.location}</p>
        </section>

        <aside className="panel booking">
          <h2>Starting from</h2>

          <strong className="big-price">
            {money(a.price_per_night)}
          </strong>
          {" / night"}

          <p>
            Select your dates and complete
            your reservation.
          </p>

          <Link
            className="button"
            to={
              `/accommodations/${a.id}/book${search}`
            }
          >
            Book now
          </Link>

          <p className="muted">
            No real payment required.
          </p>
        </aside>
      </div>
    </>
  );
}

function NotFound() {
  React.useEffect(() => {
    document.title = "Page not found | StayBooking";
  }, []);

  return (
    <section className="panel">
      <h1>Page or accommodation not found</h1>
      <p>The requested page or accommodation is unavailable.</p>
      <Link className="button" to="/accommodations">
        Browse stays
      </Link>
    </section>
  );
}

function AuthNavigation() {
  const { user, logout } = useAuth();

  if (user) {
    return (
      <div className="auth-navigation">
        <span className="auth-user" role="status">
          Signed in as <strong>{user.full_name}</strong>
        </span>
        <button type="button" className="button-secondary" onClick={logout}>
          Sign out
        </button>
      </div>
    );
  }

  return (
    <nav className="auth-navigation" aria-label="Account navigation">
      <NavLink className="auth-login-link" to="/login">
        Sign in
      </NavLink>
      <NavLink className="button auth-register-link" to="/register">
        Create account
      </NavLink>
    </nav>
  );
}

function getPageTitle(pathname: string): string {
  if (pathname === "/") {
    return "Home";
  }

  if (pathname === "/accommodations") {
    return "Search results";
  }

  if (pathname === "/my-bookings") {
    return "My bookings";
  }

  if (pathname === "/login") {
    return "Sign in";
  }

  if (pathname === "/register") {
    return "Create account";
  }

  if (/^\/accommodations\/[^/]+\/book\/?$/.test(pathname)) {
    return "Booking form";
  }

  if (/^\/accommodations\/[^/]+\/?$/.test(pathname)) {
    return "Accommodation details";
  }

  if (/^\/booking-confirmation\/[^/]+\/?$/.test(pathname)) {
    return "Booking confirmation";
  }

  return "Page not found";
}

function App() {
  const { pathname, search } = useLocation();
  const previousPathname = React.useRef(pathname);

  React.useEffect(() => {
    const heading = document.querySelector("#main h1")?.textContent?.trim();

    document.title = `${heading || getPageTitle(pathname)} | StayBooking`;

    if (previousPathname.current !== pathname) {
      window.scrollTo(0, 0);

      document
        .getElementById("main")
        ?.focus({ preventScroll: true });
    }

    previousPathname.current = pathname;
  }, [pathname, search]);

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>

      <header>
        <div className="header-inner">
          <Link className="brand" to="/">
            ▣ StayBooking
          </Link>
          <nav aria-label="Main navigation">
            <NavLink to="/" end>
              Home
            </NavLink>
            <NavLink to="/accommodations">Find stays</NavLink>
            <NavLink to="/my-bookings">My Bookings</NavLink>
          </nav>

          <div className="header-account">
            <span className="muted">EUR · EN</span>
            <AuthNavigation />
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/accommodations" element={<Listing />} />
          <Route path="/accommodations/:id" element={<Details />} />
          <Route path="/accommodations/:id/book" element={ <RequireAuth> <BookingForm /> </RequireAuth> } />
          <Route path="/booking-confirmation/:bookingId" element={ <RequireAuth> <BookingConfirmation /> </RequireAuth> } />
          <Route path="/my-bookings" element={ <RequireAuth> <MyBookings /> </RequireAuth> } />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <footer>
        <strong>StayBooking</strong>
        <span>Student project - Educational booking service</span>
      </footer>
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <AuthProvider>
      <AccommodationProvider>
        <BookingProvider>
          <App />
        </BookingProvider>
      </AccommodationProvider>
    </AuthProvider>
  </BrowserRouter>
);
