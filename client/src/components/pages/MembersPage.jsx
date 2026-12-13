import { getMembersHierarchy } from "../../services/membersService";
import { useAsyncData } from "../../hooks/useAsyncData";
import AsyncState from "../common/AsyncState";
import PageHero from "../common/PageHero";
import SampleBadge from "../common/SampleBadge";

function MemberCard({ member, isTop = false, onSelect }) {
  return (
    <article
      className={`member-node${isTop ? " member-node--top" : ""}`}
      onClick={() => onSelect(member.id)}
    >
      <div className="member-node__top">
        <div className="member-avatar">{member.initials}</div>
        <div
          style={{
            display: "flex",
            gap: "0.35rem",
            flexWrap: "wrap",
            justifyContent: "flex-end",
          }}
        >
          <SampleBadge show={member.sample} />
          <span className="pill pill--gold">{member.tenure}</span>
        </div>
      </div>
      <div>
        <div className="member-node__role">{member.role}</div>
        <h3 style={{ fontSize: "1.05rem", marginTop: "0.18rem" }}>
          {member.name}
        </h3>
      </div>
      <p className="member-node__cred">{member.credentials}</p>
      <div className="member-node__foot">
        <span>📍 {member.location}</span>
        <span
          style={{
            color: "var(--accent)",
            fontWeight: 700,
            whiteSpace: "nowrap",
            flexShrink: 0,
          }}
        >
          Profile ↗
        </span>
      </div>
    </article>
  );
}

export default function MembersPage({ onOpenMember, onNavigate }) {
  const {
    data: hierarchy,
    loading,
    error,
    retry,
  } = useAsyncData(getMembersHierarchy);
  const tier1 = hierarchy?.tier1 || [];
  const tier2 = hierarchy?.tier2 || [];
  const tier3 = hierarchy?.tier3 || [];

  return (
    <>
      <PageHero
        crumb="Association Members"
        title="Association Leadership Hierarchy"
        subtitle="Executive committee, technical officials, and head coaches leading Khurda District Wushu."
        bgImage="/assets/taolu-action.webp"
        onNavigate={onNavigate}
      />

      <section
        className="section section--bg"
        style={{ backgroundImage: "url('/assets/hero-wushu.webp')" }}
      >
        <div className="container">
          {loading || error ? (
            <AsyncState loading={loading} error={error} onRetry={retry} />
          ) : (
            <div className="org-tree">
              <span className="org-tier-label">Tier 1 · Executive Head</span>
              <div className="org-apex">
                {tier1.map((m) => (
                  <MemberCard
                    key={m.id}
                    member={m}
                    isTop
                    onSelect={onOpenMember}
                  />
                ))}
              </div>

              <div className="org-stem" />
              <span className="org-tier-label" style={{ marginBottom: 0 }}>
                Tier 2 · Core Office Bearers
              </span>
              <div className="org-stem" style={{ height: "14px" }} />
              <div className="org-row">
                {tier2.map((m) => (
                  <MemberCard key={m.id} member={m} onSelect={onOpenMember} />
                ))}
              </div>

              <div className="org-stem" />
              <span className="org-tier-label" style={{ marginBottom: 0 }}>
                Tier 3 · Technical &amp; District Coordinators
              </span>
              <div className="org-stem" style={{ height: "14px" }} />
              <div className="org-row">
                {tier3.map((m) => (
                  <MemberCard key={m.id} member={m} onSelect={onOpenMember} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
