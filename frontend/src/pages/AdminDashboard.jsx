import { useEffect, useState } from 'react';
import { api } from '../api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [providers, setProviders] = useState([]);
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setStats(await api('/admin/stats'));
      setUsers((await api('/admin/users')).users);
      setProviders((await api('/admin/providers')).providers);
      setRequests((await api('/admin/requests')).requests);
    } catch (e) { setError(e.message); }
  };
  useEffect(() => { load(); }, []);

  const del = async (id) => {
    if (!confirm('Delete this user?')) return;
    try { await api(`/admin/users/${id}`, { method: 'DELETE' }); load(); } catch (e) { setError(e.message); }
  };
  const toggle = async (id) => { try { await api(`/admin/providers/${id}/toggle`, { method: 'PATCH' }); load(); } catch (e) { setError(e.message); } };

  return (
    <>
      <h2>Admin Dashboard</h2>
      {error && <p className="error">{error}</p>}
      {stats && (
        <div className="stats">
          {Object.entries(stats).map(([k, v]) => <div key={k} className="stat"><b>{v}</b><span>{k}</span></div>)}
        </div>
      )}

      <h3>Users</h3>
      <div className="table-wrap"><table>
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th></th></tr></thead>
        <tbody>{users.map((u) => (
          <tr key={u._id}><td>{u.name}</td><td>{u.email}</td><td><span className="tag">{u.role}</span></td>
            <td>{u.role !== 'admin' && <button className="btn small danger" onClick={() => del(u._id)}>Delete</button>}</td></tr>
        ))}</tbody>
      </table></div>

      <h3>Providers</h3>
      <div className="table-wrap"><table>
        <thead><tr><th>Name</th><th>Service</th><th>Area</th><th>Listing</th><th></th></tr></thead>
        <tbody>{providers.map((p) => (
          <tr key={p._id}><td>{p.user?.name}</td><td>{p.serviceCategory || '—'}</td><td>{p.area || '—'}</td>
            <td>{p.isActive ? 'Active' : 'Hidden'}</td>
            <td><button className="btn small ghost" onClick={() => toggle(p._id)}>{p.isActive ? 'Hide' : 'Show'}</button></td></tr>
        ))}</tbody>
      </table></div>

      <h3>All job requests</h3>
      <div className="table-wrap"><table>
        <thead><tr><th>Customer</th><th>Provider</th><th>Service</th><th>Status</th><th>Date</th></tr></thead>
        <tbody>{requests.map((r) => (
          <tr key={r._id}><td>{r.customer?.name}</td><td>{r.provider?.user?.name}</td><td>{r.serviceType}</td>
            <td><span className={`status ${r.status}`}>{r.status}</span></td><td>{new Date(r.createdAt).toLocaleDateString()}</td></tr>
        ))}</tbody>
      </table></div>
    </>
  );
}
