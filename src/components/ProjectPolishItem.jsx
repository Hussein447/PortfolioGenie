export default function ProjectPolishItem({ repo, status, onAccept, onSkip }) {
  const accepted = status === 'accepted';
  return (
    <div className="polish-item">
      <strong className="mono">{repo.name}</strong>
      <div className="muted small strike">{repo.description}</div>
      <div className={`suggest ${status === 'skipped' ? 'faded' : ''}`}>{repo.ai}</div>
      <div className="row">
        <button className={`btn btn-sm ${accepted ? 'btn-primary' : 'btn-dark'}`} onClick={onAccept}>{accepted ? 'Accepted' : 'Accept'}</button>
        <button className="btn btn-sm btn-outline" onClick={onSkip}>{status === 'skipped' ? 'Skipped' : 'Skip'}</button>
      </div>
    </div>
  );
}
