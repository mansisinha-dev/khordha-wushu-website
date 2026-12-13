import { getSiteSettings } from "../../services/siteService";
import { useAsyncData } from "../../hooks/useAsyncData";

export default function Footer({ onNavigate }) {
  const { data: settings } = useAsyncData(getSiteSettings);
  const linkProps = (route) => ({
    href: `#${route}`,
    onClick: (e) => {
      e.preventDefault();
      onNavigate(route);
    },
  });

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div>
            <div className="brand" style={{ marginBottom: "0.75rem" }}>
              {settings?.logo && (
                <img
                  src={settings.logo}
                  alt="Khurda Wushu Logo"
                  className="brand__logo"
                />
              )}
              <div className="brand__text">
                <span className="brand__title" style={{ color: "#fff" }}>
                  KHURDA DISTRICT WUSHU ASSOCIATION
                </span>
                <span className="brand__sub">
                  Affiliated to WAO &amp; WAI · State HQ Hub
                </span>
              </div>
            </div>
            <p
              style={{
                fontSize: "0.88rem",
                color: "#9ca3af",
                maxWidth: "420px",
              }}
            >
              Promoting disciplined Taolu &amp; Sanda Wushu across Bhubaneswar,
              Khordha Town, Jatni, and Balugaon.
            </p>
          </div>

          <div>
            <h3
              style={{
                fontSize: "0.95rem",
                color: "#fff",
                marginBottom: "0.65rem",
              }}
            >
              Quick Navigation
            </h3>
            <div className="footer__links">
              <a {...linkProps("/about")}>
                About Association &amp; Core Values
              </a>
              <a {...linkProps("/dojos")}>Explore Affiliated Dojos</a>
              <a {...linkProps("/events")}>Events, Camps &amp; Calendar</a>
              <a {...linkProps("/gallery")}>Photo Albums &amp; Videos</a>
            </div>
          </div>

          <div>
            <h3
              style={{
                fontSize: "0.95rem",
                color: "#fff",
                marginBottom: "0.65rem",
              }}
            >
              Governance &amp; Support
            </h3>
            <div className="footer__links">
              <a {...linkProps("/members")}>Members Hierarchy</a>
              <a {...linkProps("/recognitions")}>
                Official Recognitions &amp; Docs
              </a>
              <a {...linkProps("/faqs")}>FAQs &amp; Ask a Question</a>
              <a {...linkProps("/contact")}>
                Contact Us &amp; Feature Your Dojo
              </a>
            </div>
          </div>
        </div>

        <div className="footer__bottom">
          <span>
            © 2026{" "}
            {settings?.districtName || "Khurda District Wushu Association"} ·{" "}
            {settings?.contactInfo?.footerLocation || ""}
          </span>
          <span>Affiliated to WAO &amp; WAI · Public Portal</span>
        </div>
      </div>
    </footer>
  );
}
