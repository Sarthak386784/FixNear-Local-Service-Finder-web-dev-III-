import { Link } from 'react-router-dom';
import TrustBadge from './TrustBadge';

export default function ProviderCard({ p }) {
  return (
    <div className="card">
      <h3>{p.name}</h3>
      <p className="tag">{p.serviceCategory}</p>
      <p className="muted">📍 {p.area || 'Area not set'} · ₹{p.hourlyRate}/hr</p>
      <div className="chips">{p.skills?.slice(0, 4).map((s) => <span key={s} className="chip">{s}</span>)}</div>
      <TrustBadge p={p} />
      <Link to={`/providers/${p._id}`} className="btn full">View & Request</Link>
    </div>
  );
}
