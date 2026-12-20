export const CATEGORIES = ['Electronics', 'ID & Cards', 'Books', 'Clothing', 'Keys', 'Other'];

export const getSession = () => JSON.parse(localStorage.getItem('session'));

// Single place for API calls: adds the token and turns failures into Errors.
export async function api(path, { method = 'GET', body } = {}) {
  const session = getSession();
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (session) headers.Authorization = `Bearer ${session.token}`;

  let res;
  try {
    res = await fetch(`/api${path}`, { method, headers, body: body && JSON.stringify(body) });
  } catch {
    throw new Error('Cannot reach the server. Check your connection.');
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    // An expired token: clear the session and ask the user to log in again.
    if (res.status === 401 && session) {
      localStorage.removeItem('session');
      window.location.assign('/login');
    }
    throw new Error(data?.message || 'Request failed. Is the server running?');
  }
  return data;
}
