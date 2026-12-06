import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { refreshAccessToken, setAccessToken, setAuthFailureHandler } from '../services/api';
import * as authService from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading');

  const clear = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    setStatus('anonymous');
  }, []);

  useEffect(() => {
    setAuthFailureHandler(clear);
    refreshAccessToken()
      .then(() => authService.getMe())
      .then((me) => {
        setUser(me);
        setStatus('authenticated');
      })
      .catch(clear);
  }, [clear]);

  const login = useCallback(async (username, password) => {
    const data = await authService.login(username, password);
    setAccessToken(data.access_token);
    setUser(data.user);
    setStatus('authenticated');
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      clear();
    }
  }, [clear]);

  const value = useMemo(
    () => ({ user, status, isAdmin: user?.role === 'admin', login, logout, setUser }),
    [user, status, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
