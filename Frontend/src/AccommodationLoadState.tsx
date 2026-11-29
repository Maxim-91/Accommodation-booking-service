interface AccommodationLoadStateProps {
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

export function AccommodationLoadState({
  loading,
  error,
  reload
}: AccommodationLoadStateProps) {
  if (loading) {
    return (
      <section className="panel empty-state">
        <h1>Loading accommodations</h1>

        <p role="status">
          Please wait while we retrieve accommodation data.
        </p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="panel empty-state">
        <h1>Unable to load accommodations</h1>

        <p role="alert">{error}</p>

        <button
          type="button"
          onClick={() => void reload()}
        >
          Try again
        </button>
      </section>
    );
  }

  return null;
}
