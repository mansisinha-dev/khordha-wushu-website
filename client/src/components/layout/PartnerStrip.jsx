import { useState } from "react";
import { getPartners } from "../../services/siteService";
import { useAsyncData } from "../../hooks/useAsyncData";
import { usePageContent } from "../../hooks/usePageContent";
import SiteImage from "../common/SiteImage";
import Icon from "../common/Icon";

export default function PartnerStrip({ isHome }) {
  const [collapsed, setCollapsed] = useState(false);
  const { data: partners } = useAsyncData(getPartners, []);
  const { data: stripContent } = usePageContent("partnerStrip");
  const isCollapsed = !isHome && collapsed;

  return (
    <div
      className={`partner-strip${isCollapsed ? " partner-strip--collapsed" : ""}`}
    >
      <div className="container partner-strip__inner">
        <div className="partner-strip__label">
          <span className="partner-strip__kicker">
            {stripContent?.kicker || ""}
          </span>
          <span className="partner-strip__sub">
            {isCollapsed
              ? stripContent?.collapsedSub || ""
              : stripContent?.openSub || ""}
          </span>
        </div>

        {!isCollapsed && (
          <div className="partner-logos">
            {(partners || []).map((partner) => (
              <span
                key={partner.id || partner.code}
                className="partner-logo-card"
                title={`${partner.name} — ${partner.role}`}
              >
                <SiteImage src={partner.logo} alt={`${partner.name} logo`} />
                <span className="partner-logo-card__info">
                  <strong className="partner-logo-card__code">
                    {partner.code}
                  </strong>
                  <span className="partner-logo-card__role">
                    {partner.sample ? "Sample Sponsor" : partner.role}
                  </span>
                </span>
              </span>
            ))}
          </div>
        )}

        {isHome ? (
          stripContent?.homeBadge && (
            <span className="pill pill--light-bar">
              {stripContent.homeBadge}
            </span>
          )
        ) : (
          <button
            type="button"
            className="partner-toggle-btn"
            onClick={() => setCollapsed((prev) => !prev)}
          >
            <Icon name={isCollapsed ? "eye" : "close"} size={14} />{" "}
            {isCollapsed ? "Show Partners & Sponsors" : "Hide White Strip"}
          </button>
        )}
      </div>
    </div>
  );
}
