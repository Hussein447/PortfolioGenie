export default function ChoiceGroup({ name, options, value, onChange, variant = 'plain' }) {
  return (
    <div className={`choices ${variant}`}>
      {options.map((o) => (
        <label key={o.id} className={`choice ${value === o.id ? 'on' : ''}`}>
          <input type="radio" name={name} checked={value === o.id} onChange={() => onChange(o.id)} />
          <span className={`radio ${value === o.id ? 'on' : ''}`} />
          {o.color && <i className="swatch" style={{ background: o.color }} />}
          <span><strong>{o.name}</strong>{o.note && <small className="muted">{o.note}</small>}</span>
        </label>
      ))}
    </div>
  );
}
