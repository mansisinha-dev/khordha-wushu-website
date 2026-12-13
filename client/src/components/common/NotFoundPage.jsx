import EmptyState from "./EmptyState";
import PageHero from "./PageHero";

export default function NotFoundPage({ onNavigate }) {
  return (
    <>
      <PageHero
        crumb="Not Found"
        title="Page Not Found"
        subtitle="The page you requested does not exist or may have moved."
        onNavigate={onNavigate}
      />
      <section className="section">
        <div className="container text-center">
          <EmptyState
            icon="🧭"
            title="Route Not Found (404)"
            message="Use the navigation bar or return to the Khurda District Wushu home page."
          />
          <div className="mt-lg">
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => onNavigate("/")}
            >
              Return to Home →
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
