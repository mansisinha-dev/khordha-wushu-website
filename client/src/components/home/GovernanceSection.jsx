export default function GovernanceSection({ onNavigate }) {
  const linkAction = (route) => ({
    href: `#${route}`,
    onClick: (e) => {
      e.preventDefault();
      onNavigate(route);
    },
  });

  return (
    <section
      id="sec-governance"
      className="section section--bg"
      style={{ backgroundImage: "url('/assets/athlete-crimson.webp')" }}
    >
      <div className="container">
        <div className="grid grid--3">
          <div className="panel" style={{ textAlign: "center" }}>
            <span className="eyebrow">Governance</span>
            <h3>Association Members</h3>
            <p
              style={{
                fontSize: "0.88rem",
                color: "var(--text-muted)",
                margin: "0.5rem 0 1rem",
              }}
            >
              View Khurda&apos;s 3-tier leadership &amp; coaching hierarchy
              tree.
            </p>
            <a {...linkAction("/members")} className="btn btn--sm btn--outline">
              View Hierarchy →
            </a>
          </div>

          <div className="panel" style={{ textAlign: "center" }}>
            <span className="eyebrow">Affiliations</span>
            <h3>Official Recognitions</h3>
            <p
              style={{
                fontSize: "0.88rem",
                color: "var(--text-muted)",
                margin: "0.5rem 0 1rem",
              }}
            >
              View confirmed WAO and WAI affiliation details for Khurda
              District.
            </p>
            <a
              {...linkAction("/recognitions")}
              className="btn btn--sm btn--outline"
            >
              View Affiliations →
            </a>
          </div>

          <div className="panel" style={{ textAlign: "center" }}>
            <span className="eyebrow">Questions &amp; Dojos</span>
            <h3>FAQs &amp; Contact HQ</h3>
            <p
              style={{
                fontSize: "0.88rem",
                color: "var(--text-muted)",
                margin: "0.5rem 0 1rem",
              }}
            >
              Get your dojo featured, view maps, or ask any Wushu question.
            </p>
            <a {...linkAction("/contact")} className="btn btn--sm btn--primary">
              Contact Us →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
