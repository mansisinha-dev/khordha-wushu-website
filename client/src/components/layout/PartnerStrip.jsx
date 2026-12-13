import { useState } from "react";
import { getPartners } from "../../services/siteService";
import { useAsyncData } from "../../hooks/useAsyncData";

export default function PartnerStrip({ isHome }) {
  const [collapsed, setCollapsed] = useState(false);
  const { data: partners } = useAsyncData(getPartners, []);
  const isCollapsed = !isHome && collapsed;

  return (
    <div
      className={`partner-strip${isCollapsed ? " partner-strip--collapsed" : ""}`}
    >
      <div className="container partner-strip__inner">
        <div className="partner-strip__label">
          <span className="partner-strip__kicker">Official Affiliations</span>
          <span className="partner-strip__sub">
            {isCollapsed
              ? "Affiliation banner hidden on this page"
              : "Khurda District Wushu Association · Pending partner confirmations"}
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
                <img src={partner.logo} alt={`${partner.name} logo`} />
              </span>
            ))}
          </div>
        )}

        {isHome ? (
          <span
            className="pill"
            style={{
              background: "#faf9f6",
              color: "#525b6c",
              borderColor: "rgba(20,24,32,0.12)",
            }}
          >
            Affiliated: WAO &amp; WAI (Additional logos pending permission)
          </span>
        ) : (
          <button
            type="button"
            className="partner-toggle-btn"
            onClick={() => setCollapsed((prev) => !prev)}
          >
            {isCollapsed ? "👁 Show Partners Strip" : "✕ Hide White Strip"}
          </button>
        )}
      </div>
    </div>
  );
}
