export default function LanguageBar({ languages }) {
  return (
    <div className="card">
      <h3>Languages</h3>
      {!languages.length && <p className="muted small">Language data is not available for these repositories.</p>}
      <div className="lang-bar">
        {languages.map((l) => <span key={l.name} style={{ width: `${l.pct}%`, background: l.color }} />)}
      </div>
      <ul className="lang-list">
        {languages.map((l) => (
          <li key={l.name}>
            <span><i className="dot" style={{ background: l.color }} />{l.name}</span>
            <span className="muted">{l.pct}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
