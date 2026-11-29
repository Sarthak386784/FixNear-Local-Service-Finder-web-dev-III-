import { useEffect, useState } from 'react';
import { api } from '../api';
import TrustBadge from '../components/TrustBadge';

export default function ProviderDashboard() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ serviceCategory: '', skills: '', area: '', hourlyRate: '', phone: '', bio: '' });
  const [jobs, setJobs] = useState([]);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const { provider } = await api('/providers/me/profile');
      setProfile(provider);
      setForm({
        serviceCategory: provider.serviceCategory || '', skills: (provider.skills || []).join(', '),
        area: provider.area || '', hourlyRate: provider.hourlyRate || '', phone: provider.phone || '', bio: provider.bio || '',
      });
      setJobs((await api('/requests/mine')).requests);
    } catch (e) { setError(e.message); }
  };
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault(); setMsg(''); setError('');
    try { await api('/providers/me/profile', { method: 'PUT', body: form }); setMsg('Profile saved ✔'); load(); }
    catch (err) { setError(err.message); }
  };
  const setStatus = async (id, status) => {
    try { await api(`/requests/${id}/status`, { method: 'PATCH', body: { status } }); load(); }
    catch (err) { setError(err.message); }
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="two-col">
      <section className="panel">
        <h2>My Provider Profile</h2>
        {profile && <TrustBadge p={profile} />}
        {!form.serviceCategory && <p className="warn">Complete your profile so customers can find you.</p>}
        {msg && <p className="success">{msg}</p>}
        {error && <p className="error">{error}</p>}
        <form onSubmit={save}>
          <label>Service category<input required placeholder="Plumber / Electrician / Tutor" value={form.serviceCategory} onChange={set('serviceCategory')} /></label>
          <label>Skills (comma separated)<input placeholder="pipe repair, geyser" value={form.skills} onChange={set('skills')} /></label>
          <label>Area<input required placeholder="Faridabad" value={form.area} onChange={set('area')} /></label>
          <label>Rate per hour (₹)<input type="number" min="0" value={form.hourlyRate} onChange={set('hourlyRate')} /></label>
          <label>Phone<input value={form.phone} onChange={set('phone')} /></label>
          <label>About you<textarea rows={3} value={form.bio} onChange={set('bio')} /></label>
          <button className="btn full">Save profile</button>
        </form>
      </section>

      <section className="panel">
        <h2>Incoming Jobs</h2>
        {jobs.length === 0 && <p className="muted">No job requests yet.</p>}
        {jobs.map((j) => (
          <div key={j._id} className="row-card col">
            <div>
              <b>{j.customer?.name}</b> <span className={`status ${j.status}`}>{j.status}</span>
              <p>{j.description}</p>
              <p className="muted">📍 {j.address}{j.preferredDate && ` · 📅 ${new Date(j.preferredDate).toLocaleDateString()}`}</p>
            </div>
            <div className="actions">
              {j.status === 'requested' && (<>
                <button className="btn small" onClick={() => setStatus(j._id, 'accepted')}>Accept</button>
                <button className="btn small danger" onClick={() => setStatus(j._id, 'rejected')}>Reject</button>
              </>)}
              {j.status === 'accepted' && <button className="btn small" onClick={() => setStatus(j._id, 'completed')}>Mark completed</button>}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
