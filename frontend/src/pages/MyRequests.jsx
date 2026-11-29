import { useEffect, useState } from 'react';
import { api } from '../api';
import Stars from '../components/Stars';

function RateForm({ job, onDone }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    try { await api('/reviews', { method: 'POST', body: { requestId: job._id, rating, comment } }); onDone(); }
    catch (err) { setError(err.message); }
  };
  return (
    <form className="inline-form" onSubmit={submit}>
      {error && <p className="error">{error}</p>}
      <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
        {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} ★</option>)}
      </select>
      <input placeholder="Write a short review" value={comment} onChange={(e) => setComment(e.target.value)} />
      <button className="btn small">Submit rating</button>
    </form>
  );
}

export default function MyRequests() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try { setList((await api('/requests/mine')).requests); } catch (e) { setError(e.message); }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  if (loading) return <p className="empty">Loading…</p>;
  return (
    <>
      <h2>My Job Requests</h2>
      {error && <p className="error">{error}</p>}
      {list.length === 0 && <p className="empty">You haven't sent any requests yet.</p>}
      {list.map((j) => (
        <div key={j._id} className="row-card">
          <div>
            <b>{j.provider?.user?.name}</b> <span className="tag">{j.serviceType}</span>
            <p>{j.description}</p>
            <p className="muted">📍 {j.address} · {new Date(j.createdAt).toLocaleDateString()}</p>
          </div>
          <div className="right">
            <span className={`status ${j.status}`}>{j.status}</span>
            {j.status === 'completed' && (j.review
              ? <div><Stars value={j.review.rating} /> <span className="muted">rated</span></div>
              : <RateForm job={j} onDone={load} />)}
          </div>
        </div>
      ))}
    </>
  );
}
