import { createContext, useContext, useState } from 'react';
import { api, getSession } from './api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(getSession);

  async function authenticate(mode, form) {
    const data = await api(`/auth/${mode}`, { method: 'POST', body: form });
    localStorage.setItem('session', JSON.stringify(data));
    setSession(data);
  }

  function logout() {
    localStorage.removeItem('session');
    setSession(null);
  }

  return (
    <AuthContext.Provider value={{ user: session?.user ?? null, authenticate, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
