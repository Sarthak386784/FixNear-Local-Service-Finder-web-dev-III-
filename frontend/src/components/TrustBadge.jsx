import Stars from './Stars';

// Trust score = average rating + number of completed jobs (computed by backend aggregation)
export default function TrustBadge({ p }) {
  const level = p.trustScore >= 80 ? 'high' : p.trustScore >= 50 ? 'mid' : 'low';
  return (
    <div className="trust">
      <div className={`score ${level}`}>{p.trustScore}<small>trust</small></div>
      <div>
        <Stars value={p.avgRating} /> <b>{p.avgRating || '–'}</b> <span className="muted">({p.reviewCount} reviews)</span>
        <div className="muted">✔ {p.completedJobs} completed jobs</div>
      </div>
    </div>
  );
}
