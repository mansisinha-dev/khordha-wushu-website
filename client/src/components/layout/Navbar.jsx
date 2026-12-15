import { useEffect, useRef, useState } from "react";
import { getNavigation } from "../../services/siteService";
import { useAsyncData } from "../../hooks/useAsyncData";
import SiteImage from "../common/SiteImage";
import Icon from "../common/Icon";

export default function Navbar({
  activeRoute,
  theme,
  onToggleTheme,
  onShare,
  onNavigate,
}) {
  const { data: navData, error } = useAsyncData(getNavigation);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef(null);
  const moreButtonRef = useRef(null);
  const settings = navData?.settings;
  const primaryLinks = navData?.primary || [];
  const moreLinks = navData?.more || [];

  useEffect(() => {
    const handleOutside = (e) => {
      if (moreRef.current && !moreRef.current.contains(e.target)) {
        setMoreOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        if (moreOpen) {
          setMoreOpen(false);
          moreButtonRef.current?.focus();
        }
        if (mobileOpen) setMobileOpen(false);
      }
    };
    document.addEventListener("click", handleOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("click", handleOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [moreOpen, mobileOpen]);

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
          {settings?.logo && (
            <SiteImage
              src={settings.logo}
              alt="Khurda Wushu Emblem"
              className="brand__logo"
              priority
            />
          )}
          <span className="brand__text">
            <span className="brand__title">{settings?.shortName || ""}</span>
            <span className="brand__sub">{settings?.hqBadge || ""}</span>
          </span>
        </a>

        <nav
          className={`nav-links${mobileOpen ? " is-open" : ""}`}
          aria-label="Primary Navigation"
        >
          {error && primaryLinks.length === 0 && (
            <>
              <a
                href="#/"
                className={`nav-link${activeRoute === "/" ? " is-active" : ""}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick("/");
                }}
              >
                Home
              </a>
              <span className="text-xs text-muted">
                Menu unavailable right now
              </span>
            </>
          )}

          {primaryLinks.map((item) => (
            <a
              key={item.id || item.route}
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

          {moreLinks.length > 0 && (
            <div
              ref={moreRef}
              className={`nav-dropdown${moreOpen ? " is-open" : ""}`}
            >
              <button
                ref={moreButtonRef}
                type="button"
                className={`nav-link${
                  moreLinks.some((m) => m.route === activeRoute)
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
                {moreLinks.map((item) => (
                  <a
                    key={item.id || item.route}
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
          )}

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
            <Icon name={theme === "dark" ? "sun" : "moon"} size={16} />
          </button>
          <button
            type="button"
            className="icon-btn"
            title="Share Website"
            aria-label="Share Website"
            onClick={onShare}
          >
            <Icon name="link" size={16} />
          </button>
          <button
            type="button"
            className="icon-btn nav-burger"
            title="Menu"
            aria-label="Open Navigation Menu"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            <Icon name={mobileOpen ? "close" : "menu"} size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
