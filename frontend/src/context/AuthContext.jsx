import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';
const Ctx = createContext();
export const useAuth = () => useContext(Ctx);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!localStorage.getItem('token'));
  useEffect(() => {
    if (!ready) api.get('/auth/me').then(r => setUser(r.data)).catch(() => {}).finally(() => setReady(true));
  }, []);
  const signIn = async (path, data) => {
    const res = await api.post(`/auth/${path}`, data);
    localStorage.setItem('token', res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };
  const logout = () => { localStorage.removeItem('token'); setUser(null); };
  return <Ctx.Provider value={{ user, ready, signIn, logout }}>{children}</Ctx.Provider>;
}
