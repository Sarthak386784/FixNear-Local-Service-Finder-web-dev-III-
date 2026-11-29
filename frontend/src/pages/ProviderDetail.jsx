import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import TrustBadge from '../components/TrustBadge';
import Stars from '../components/Stars';

export default function ProviderDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [p, setP] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({ description: '', address: '', preferredDate: '' });

  useEffect(() => {
    (async () => {
      try {
        setP((await api(`/providers/${id}`, { auth: false })).provider);
        setReviews((await api(`/reviews/provider/${id}`, { auth: false })).reviews);
      } catch (e) { setError(e.message); }
    })();
  }, [id]);

  const submit = async (e) => {
    e.preventDefault(); setError(''); setMsg('');
    try {
      await api('/requests', { method: 'POST', body: { providerId: id, serviceType: p.serviceCategory, ...form } });
      setMsg('Job request sent! Track it in "My Requests".');
      setForm({ description: '', address: '', preferredDate: '' });
    } catch (err) { setError(err.message); }
  };

  if (error && !p) return <p className="error">{error}</p>;
  if (!p) return <p className="empty">Loading…</p>;

  return (
    <div className="two-col">
      <section className="panel">
        <h2>{p.name}</h2>
        <p className="tag">{p.serviceCategory}</p>
        <p className="muted">📍 {p.area} · ₹{p.hourlyRate}/hr {p.phone && `· 📞 ${p.phone}`}</p>
        <p>{p.bio || 'No bio added yet.'}</p>
        <div className="chips">{p.skills?.map((s) => <span key={s} className="chip">{s}</span>)}</div>
        <TrustBadge p={p} />
        <h3>Reviews</h3>
        {reviews.length === 0 ? <p className="muted">No reviews yet.</p> : reviews.map((r) => (
          <div key={r._id} className="review">
            <Stars value={r.rating} /> <b>{r.customer?.name}</b>
            <p>{r.comment || '—'}</p>
          </div>
        ))}
      </section>

      <section className="panel">
        <h3>Send a job request</h3>
        {!user && <p>Please <Link to="/login">login</Link> as a customer to send a request.</p>}
        {user && user.role !== 'customer' && <p className="muted">Only customers can send job requests.</p>}
        {user?.role === 'customer' && (
          <form onSubmit={submit}>
            {error && <p className="error">{error}</p>}
            {msg && <p className="success">{msg}</p>}
            <label>Describe the job<textarea required rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
            <label>Address<input required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></label>
            <label>Preferred date<input type="date" value={form.preferredDate} onChange={(e) => setForm({ ...form, preferredDate: e.target.value })} /></label>
            <button className="btn full">Send request</button>
          </form>
        )}
      </section>
    </div>
  );
}
