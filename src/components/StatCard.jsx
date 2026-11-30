export default function StatCard({ label, value, highlight }) {
  return (
    <div className={`card stat ${highlight ? 'stat-hl' : ''}`}>
      <span className="muted small">{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
