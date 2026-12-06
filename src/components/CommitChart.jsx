export default function CommitChart({ data }) {
  const hasActivity = data.some((value) => value > 0);
  const max = Math.max(...data, 1);
  return (
    <div className="card">
      <h3>Commit activity</h3>
      {hasActivity ? <div className="chart">
        {data.map((v, i) => (
          <span key={i} className={i >= data.length - 3 ? 'bar bar-hot' : 'bar'} style={{ height: `${(v / max) * 100}%`, opacity: 0.4 + (v / max) * 0.6 }} />
        ))}
      </div> : <p className="muted small">Commit activity is not available from the current GitHub sync.</p>}
      <div className="chart-axis mono"><span>Nov</span><span>Oct</span></div>
      <p className="muted small">Your busiest months are the most recent ones. The portfolio will lead with your latest work.</p>
    </div>
  );
}
