import { useEffect, useState } from 'react';
import { api } from '../api';
import ProviderCard from '../components/ProviderCard';

const POPULAR = ['Plumber', 'Electrician', 'Tutor'];

export default function Home() {
  const [service, setService] = useState('');
  const [area, setArea] = useState('');
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const search = async (s = service, a = area) => {
    setLoading(true); setError('');
    try {
      const q = new URLSearchParams({ service: s, area: a }).toString();
      setProviders((await api(`/providers?${q}`, { auth: false })).providers);
    } catch (e) { setError(e.message); }
    setLoading(false);
  };
  useEffect(() => { search('', ''); }, []);

  return (
    <>
      <section className="hero">
        <h1>Find trusted plumbers, electricians & tutors nearby</h1>
        <p>Every provider carries a transparent <b>trust score</b> – average rating plus completed jobs.</p>
        <form className="searchbar" onSubmit={(e) => { e.preventDefault(); search(); }}>
          <input placeholder="Service (e.g. plumber)" value={service} onChange={(e) => setService(e.target.value)} />
          <input placeholder="Area (e.g. Faridabad)" value={area} onChange={(e) => setArea(e.target.value)} />
          <button className="btn">Search</button>
        </form>
        <div className="chips center">
          {POPULAR.map((s) => (
            <button key={s} className="chip click" onClick={() => { setService(s); search(s, area); }}>{s}</button>
          ))}
        </div>
      </section>

      {error && <p className="error">{error}</p>}
      {loading ? <p className="empty">Searching…</p> : providers.length === 0 ? (
        <p className="empty">No providers found. Try a different service or area.</p>
      ) : (
        <div className="grid">{providers.map((p) => <ProviderCard key={p._id} p={p} />)}</div>
      )}
    </>
  );
}
