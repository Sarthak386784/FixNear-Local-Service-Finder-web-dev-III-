import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'customer' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      const u = await register(form);
      nav(u.role === 'provider' ? '/dashboard' : '/');
    } catch (err) { setError(err.message); }
    setBusy(false);
  };

  return (
    <form className="form-card" onSubmit={submit}>
      <h2>Create your account</h2>
      {error && <p className="error">{error}</p>}
      <label>Full name<input required value={form.name} onChange={set('name')} /></label>
      <label>Email<input type="email" required value={form.email} onChange={set('email')} /></label>
      <label>Password (min 6 chars)<input type="password" minLength={6} required value={form.password} onChange={set('password')} /></label>
      <label>I am a
        <select value={form.role} onChange={set('role')}>
          <option value="customer">Customer – I need a service</option>
          <option value="provider">Provider – I offer a service</option>
        </select>
      </label>
      <button className="btn full" disabled={busy}>{busy ? 'Creating…' : 'Sign up'}</button>
      <p className="muted">Already registered? <Link to="/login">Login</Link></p>
    </form>
  );
}
