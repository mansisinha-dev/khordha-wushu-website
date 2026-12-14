export default function SectionHead({ content }) {
  if (!content) return null;

  return (
    <div className="section-head">
      {content.eyebrow && <span className="eyebrow">{content.eyebrow}</span>}
      {content.title && <h2>{content.title}</h2>}
      {content.description && <p>{content.description}</p>}
    </div>
  );
}
