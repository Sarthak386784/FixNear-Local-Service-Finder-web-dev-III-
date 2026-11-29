// Fetch API wrapper with automatic JWT refresh
const BASE = import.meta.env.VITE_API_URL || '/api';
let tokens = JSON.parse(localStorage.getItem('fixnear_tokens') || 'null');

export const setTokens = (t) => {
  tokens = t;
  if (t) localStorage.setItem('fixnear_tokens', JSON.stringify(t));
  else localStorage.removeItem('fixnear_tokens');
};
export const hasTokens = () => !!tokens;

const send = (path, method, body, withAuth) =>
  fetch(BASE + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(withAuth && tokens ? { Authorization: `Bearer ${tokens.accessToken}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

export async function api(path, { method = 'GET', body, auth = true } = {}) {
  let res = await send(path, method, body, auth);
  if (res.status === 401 && auth && tokens?.refreshToken && path !== '/auth/refresh') {
    const r = await send('/auth/refresh', 'POST', { refreshToken: tokens.refreshToken }, false);
    if (r.ok) {
      setTokens(await r.json());
      res = await send(path, method, body, auth);
    } else {
      setTokens(null);
      window.dispatchEvent(new Event('fixnear-logout'));
    }
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}
