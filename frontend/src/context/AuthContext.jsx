import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/index.js';
import { setUnauthorizedHandler } from '../api/client.js';

export const AuthContext = createContext(null);

// Mantiene al usuario de la sesión. La sesión real vive en una cookie HTTP-only:
// el navegador nunca guarda el token en localStorage ni lo expone a JavaScript.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    authApi.me()
      .then((d) => alive && setUser(d.user))
      .catch(() => alive && setUser(null))
      .finally(() => alive && setLoading(false));
    setUnauthorizedHandler(() => setUser(null));
    return () => { alive = false; setUnauthorizedHandler(null); };
  }, []);

  const login = useCallback(async (email, password) => {
    const d = await authApi.login({ email, password });
    setUser(d.user);
    return d.user;
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout().catch(() => {});
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, setUser, loading, login, logout }), [user, loading, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
