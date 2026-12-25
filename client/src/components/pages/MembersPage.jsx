import { getMembersHierarchy } from "../../services/membersService";
import { useAsyncData } from "../../hooks/useAsyncData";
import { usePageContent } from "../../hooks/usePageContent";
import { safeUrl } from "../../utils/safeUrl";
import AsyncState from "../common/AsyncState";
import Icon from "../common/Icon";
import PageHero from "../common/PageHero";
import SampleBadge from "../common/SampleBadge";
import SectionBackground from "../common/SectionBackground";

function MemberCard({ member, tierClass = "", onSelect }) {
  const photoUrl = member.photo ? safeUrl(member.photo, "") : "";
  return (
    <article className={`member-node ${tierClass}`}>
      <div className="member-node__header">
        <div className="member-avatar">
          {photoUrl ? (
            <img
              src={photoUrl}
              alt={member.name}
              className="member-avatar__img"
            />
          ) : (
            member.initials
          )}
        </div>
        <div className="member-node__titles">
          <div className="member-node__role">{member.role}</div>
          <h3 className="member-node__name">{member.name}</h3>
        </div>
      </div>

      <div className="member-node__badges">
        <span className="pill pill--gold">{member.tenure}</span>
        <SampleBadge show={member.sample} />
      </div>

      {member.credentials && (
        <p className="member-node__cred">{member.credentials}</p>
      )}

      <div className="member-node__foot">
        <span>
          <Icon name="mapPin" size={13} /> {member.location}
        </span>
        <button
          type="button"
          className="btn btn--sm btn--outline"
          onClick={() => onSelect(member.id)}
        >
          View Profile
        </button>
      </div>
    </article>
  );
}

function getRowModifier(count) {
  if (count <= 1) return "org-row--one";
  if (count === 2) return "org-row--two";
  return "org-row--three";
}

function TreeBranchSection({
  tierLabel,
  members,
  tierClass,
  onSelect,
  hasParentStem = true,
}) {
  if (!members.length) return null;
  return (
    <>
      {hasParentStem && <div className="org-stem" />}
      <span className="org-tier-label">
        <span>{tierLabel}</span>
        <span className="org-tier-count">{members.length}</span>
      </span>
      <div className="org-stem org-stem--sm" />
      <div className={`org-row ${getRowModifier(members.length)}`}>
        {members.map((m) => (
          <MemberCard
            key={m.id}
            member={m}
            tierClass={tierClass}
            onSelect={onSelect}
          />
        ))}
      </div>
    </>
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
            <TreeBranchSection
              tierLabel="Tier 1 · Executive Head"
              members={tier1}
              tierClass="member-node--top"
              onSelect={onOpenMember}
              hasParentStem={false}
            />
            <TreeBranchSection
              tierLabel="Tier 2 · Core Office Bearers"
              members={tier2}
              tierClass="member-node--core"
              onSelect={onOpenMember}
            />
            <TreeBranchSection
              tierLabel="Tier 3 · Technical & District Coordinators"
              members={tier3}
              tierClass="member-node--coord"
              onSelect={onOpenMember}
            />
          </div>
        )}
      </SectionBackground>
    </>
  );
}
