import { createContext, useContext, useEffect, useState } from 'react';
import { api, setTokens, hasTokens } from '../api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const onLogout = () => setUser(null);
    window.addEventListener('fixnear-logout', onLogout);
    (async () => {
      if (hasTokens()) {
        try { setUser((await api('/auth/me')).user); } catch { setTokens(null); }
      }
      setLoading(false);
    })();
    return () => window.removeEventListener('fixnear-logout', onLogout);
  }, []);

  const handle = (data) => {
    setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
    setUser(data.user);
    return data.user;
  };
  const login = async (email, password) => handle(await api('/auth/login', { method: 'POST', body: { email, password }, auth: false }));
  const register = async (form) => handle(await api('/auth/register', { method: 'POST', body: form, auth: false }));
  const logout = async () => {
    try { await api('/auth/logout', { method: 'POST' }); } catch {}
    setTokens(null);
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}
