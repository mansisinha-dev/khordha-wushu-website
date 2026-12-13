export default function EmptyState({ icon, title, message }) {
  return (
    <div className="empty-card">
      <div className="empty-card__icon">{icon}</div>
      <h3>{title}</h3>
      <p>{message}</p>
    </div>
  );
}
