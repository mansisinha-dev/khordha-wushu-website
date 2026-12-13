export default function SampleBadge({ show }) {
  if (!show) return null;
  return <span className="pill pill--sample">Sample content</span>;
}
