export default function CommitChart({ data }) {
  const max = Math.max(...data);
  return (
    <div className="card">
      <h3>Commit activity</h3>
      <div className="chart">
        {data.map((v, i) => (
          <span key={i} className={i >= data.length - 3 ? 'bar bar-hot' : 'bar'} style={{ height: `${(v / max) * 100}%`, opacity: 0.4 + (v / max) * 0.6 }} />
        ))}
      </div>
      <div className="chart-axis mono"><span>Nov</span><span>Oct</span></div>
      <p className="muted small">Your busiest months are the most recent ones. The portfolio will lead with your latest work.</p>
    </div>
  );
}
