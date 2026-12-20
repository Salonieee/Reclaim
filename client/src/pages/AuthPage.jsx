import { useState } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useAuth } from '../auth.jsx';

export default function AuthPage() {
  const { user, authenticate } = useAuth();
  const location = useLocation();
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isRegister = mode === 'register';

  if (user) return <Navigate to={location.state?.from || '/'} replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await authenticate(mode, Object.fromEntries(new FormData(event.target)));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h1>{isRegister ? 'Create an account' : 'Log in'}</h1>
      {isRegister && (
        <label>
          Name
          <input name="name" required maxLength={60} />
        </label>
      )}
      <label>
        Email
        <input name="email" type="email" required />
      </label>
      <label>
        Password
        <input name="password" type="password" required minLength={isRegister ? 8 : undefined} />
      </label>
      {error && <p className="error">{error}</p>}
      <button disabled={busy}>{isRegister ? 'Sign up' : 'Log in'}</button>
      <button type="button" className="link" onClick={() => { setMode(isRegister ? 'login' : 'register'); setError(''); }}>
        {isRegister ? 'Already have an account? Log in' : 'New here? Create an account'}
      </button>
    </form>
  );
}
