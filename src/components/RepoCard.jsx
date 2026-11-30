import { langColor } from '../data/mockData';

export default function RepoCard({ repo, selected, onToggle }) {
  return (
    <label className={`repo-card ${selected ? 'selected' : ''}`}>
      <div className="between">
        <strong className="mono">{repo.name}</strong>
        <input type="checkbox" checked={selected} onChange={() => onToggle(repo.name)} />
      </div>
      <p className="muted small">{repo.description}</p>
      <div className="small muted row">
        <span><i className="dot" style={{ background: langColor[repo.language] }} />{repo.language}</span>
        <span>{repo.stars} stars</span>
      </div>
    </label>
  );
}
