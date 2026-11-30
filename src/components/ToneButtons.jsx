const TONES = ['professional', 'friendly', 'concise'];

export default function ToneButtons({ value, onChange }) {
  return (
    <div className="row">
      {TONES.map((t) => (
        <button key={t} className={`pill ${value === t ? 'pill-active' : ''}`} onClick={() => onChange(t)}>
          {t[0].toUpperCase() + t.slice(1)}
        </button>
      ))}
    </div>
  );
}
