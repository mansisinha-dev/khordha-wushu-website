import { getSiteSettings } from "../../services/siteService";
import { useAsyncData } from "../../hooks/useAsyncData";
import SiteImage from "../common/SiteImage";

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer({ onNavigate }) {
  const { data: settings, error, retry } = useAsyncData(getSiteSettings);
  const year = CURRENT_YEAR;
  const footer = settings?.footer || {};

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
            <div className="brand footer__brand">
              {settings?.logo && (
                <SiteImage
                  src={settings.logo}
                  alt="Khurda Wushu Logo"
                  className="brand__logo"
                />
              )}
              <div className="brand__text">
                <span className="brand__title footer__brand-title">
                  {footer.brandTitle || ""}
                </span>
                <span className="brand__sub">{footer.brandSub || ""}</span>
              </div>
            </div>
            <p className="footer__desc">{footer.summary || ""}</p>
          </div>

          <div>
            <h3 className="footer__heading">Quick Navigation</h3>
            <div className="footer__links">
              <a {...linkProps("/")}>Home</a>
              <a {...linkProps("/about")}>
                About Association &amp; Core Values
              </a>
              <a {...linkProps("/dojos")}>Explore Affiliated Dojos</a>
              <a {...linkProps("/events")}>Events, Camps &amp; Calendar</a>
              <a {...linkProps("/gallery")}>Photo Albums &amp; Videos</a>
            </div>
          </div>

          <div>
            <h3 className="footer__heading">Governance &amp; Support</h3>
            <div className="footer__links">
              <a {...linkProps("/members")}>Members Hierarchy</a>
              <a {...linkProps("/recognitions")}>
                Affiliations &amp; Recognitions
              </a>
              <a {...linkProps("/faqs")}>FAQs &amp; Ask a Question</a>
              <a {...linkProps("/contact")}>
                Contact Us &amp; Feature Your Dojo
              </a>
              <a {...linkProps("/admin/login")}>Admin &amp; Staff Sign In</a>
            </div>
          </div>
        </div>

        {error && (
          <div className="footer__bottom" role="status">
            <span>Portal summary details unavailable right now.</span>
            <button
              type="button"
              className="btn btn--sm btn--outline"
              onClick={retry}
            >
              Retry
            </button>
          </div>
        )}

        <div className="footer__bottom">
          <span>
            © {year} {settings?.districtName || ""}
            {settings?.contactInfo?.footerLocation
              ? ` · ${settings.contactInfo.footerLocation}`
              : ""}
            {settings?.contactInfo?.districtPhone
              ? ` · Tel: ${settings.contactInfo.districtPhone}`
              : ""}
          </span>
          <span>{footer.rightNote || ""}</span>
        </div>
      </div>
    </footer>
  );
}
