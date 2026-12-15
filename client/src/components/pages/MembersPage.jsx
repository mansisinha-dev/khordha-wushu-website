import { getMembersHierarchy } from "../../services/membersService";
import { useAsyncData } from "../../hooks/useAsyncData";
import { usePageContent } from "../../hooks/usePageContent";
import AsyncState from "../common/AsyncState";
import Icon from "../common/Icon";
import PageHero from "../common/PageHero";
import SampleBadge from "../common/SampleBadge";
import SectionBackground from "../common/SectionBackground";

function MemberCard({ member, isTop = false, onSelect }) {
  return (
    <article className={`member-node${isTop ? " member-node--top" : ""}`}>
      <div className="member-node__top">
        <div className="member-avatar">{member.initials}</div>
        <div className="flex-end-wrap">
          <SampleBadge show={member.sample} />
          <span className="pill pill--gold">{member.tenure}</span>
        </div>
      </div>
      <div>
        <div className="member-node__role">{member.role}</div>
        <h3 className="text-md mt-xs">{member.name}</h3>
      </div>
      <p className="member-node__cred">{member.credentials}</p>
      <div className="member-node__foot">
        <span>
          <Icon name="mapPin" size={13} /> {member.location}
        </span>
        <button
          type="button"
          className="btn btn--sm btn--outline"
          onClick={() => onSelect(member.id)}
        >
          Profile ↗
        </button>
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
  const { data: content } = usePageContent("members");
  const hero = content?.hero;
  const listSection = content?.sections?.list;
  const tier1 = hierarchy?.tier1 || [];
  const tier2 = hierarchy?.tier2 || [];
  const tier3 = hierarchy?.tier3 || [];

  return (
    <>
      <PageHero
        id="sec-members-top"
        crumb={hero?.crumb}
        title={hero?.title}
        subtitle={hero?.subtitle}
        bgImage={hero?.bgImage}
        onNavigate={onNavigate}
      />

      <SectionBackground id="sec-members-tree" bgImage={listSection?.bgImage}>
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
            <span className="org-tier-label mb-0">
              Tier 2 · Core Office Bearers
            </span>
            <div className="org-stem org-stem--sm" />
            <div className="org-row">
              {tier2.map((m) => (
                <MemberCard key={m.id} member={m} onSelect={onOpenMember} />
              ))}
            </div>

            <div className="org-stem" />
            <span className="org-tier-label mb-0">
              Tier 3 · Technical &amp; District Coordinators
            </span>
            <div className="org-stem org-stem--sm" />
            <div className="org-row">
              {tier3.map((m) => (
                <MemberCard key={m.id} member={m} onSelect={onOpenMember} />
              ))}
            </div>
          </div>
        )}
      </SectionBackground>
    </>
  );
}
