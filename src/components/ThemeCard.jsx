export default function ThemeCard({ theme, selected, onSelect }) {
  return (
    <button className={`theme-card ${selected ? 'selected' : ''}`} onClick={() => onSelect(theme.id)}>
      <div className={`theme-thumb t-${theme.id}`}>
        <i className="l1" /><i className="l2" /><i className="l3" /><i className="chipbar" />
      </div>
      <div className="between">
        <div><strong>{theme.name}</strong><div className="muted small">{theme.note}</div></div>
        <span className={`radio ${selected ? 'on' : ''}`} />
      </div>
    </button>
  );
}
