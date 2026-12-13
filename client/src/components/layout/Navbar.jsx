import { useEffect, useRef, useState } from "react";
import { NAV_MORE, NAV_PRIMARY, SITE_SETTINGS } from "../../data/siteConfig";

export default function Navbar({
  activeRoute,
  theme,
  onToggleTheme,
  onShare,
  onNavigate,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (moreRef.current && !moreRef.current.contains(e.target)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener("click", handleOutside);
    return () => document.removeEventListener("click", handleOutside);
  }, []);

  const handleLinkClick = (route) => {
    setMobileOpen(false);
    setMoreOpen(false);
    onNavigate(route);
  };

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <a
          href="#/"
          className="brand"
          aria-label="Khurda District Wushu Association Home"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick("/");
          }}
        >
          <img
            src={SITE_SETTINGS.logo}
            alt="Khurda Wushu Emblem"
            className="brand__logo"
          />
          <span className="brand__text">
            <span className="brand__title">{SITE_SETTINGS.shortName}</span>
            <span className="brand__sub">{SITE_SETTINGS.hqBadge}</span>
          </span>
        </a>

        <nav
          className={`nav-links${mobileOpen ? " is-open" : ""}`}
          aria-label="Primary Navigation"
        >
          {NAV_PRIMARY.map((item) => (
            <a
              key={item.route}
              href={`#${item.route}`}
              className={`nav-link${activeRoute === item.route ? " is-active" : ""}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(item.route);
              }}
            >
              {item.label}
            </a>
          ))}

          <div
            ref={moreRef}
            className={`nav-dropdown${moreOpen ? " is-open" : ""}`}
          >
            <button
              type="button"
              className={`nav-link${
                NAV_MORE.some((m) => m.route === activeRoute)
                  ? " is-active"
                  : ""
              }`}
              aria-expanded={moreOpen}
              onClick={(e) => {
                e.stopPropagation();
                setMoreOpen((prev) => !prev);
              }}
            >
              More ▾
            </button>
            <div className="nav-dropdown__menu">
              {NAV_MORE.map((item) => (
                <a
                  key={item.route}
                  href={`#${item.route}`}
                  className={activeRoute === item.route ? "is-active" : ""}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.route);
                  }}
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>

          <a
            href="#/contact"
            className={`nav-link${activeRoute === "/contact" ? " is-active" : ""}`}
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick("/contact");
            }}
          >
            Contact Us
          </a>
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="icon-btn"
            title="Toggle Light / Dark Mode"
            aria-label="Toggle Light or Dark Mode"
            onClick={onToggleTheme}
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
          <button
            type="button"
            className="icon-btn"
            title="Share Website"
            aria-label="Share Website"
            onClick={onShare}
          >
            🔗
          </button>
          <button
            type="button"
            className="icon-btn nav-burger"
            title="Menu"
            aria-label="Open Navigation Menu"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            ☰
          </button>
        </div>
      </div>
    </header>
  );
}
