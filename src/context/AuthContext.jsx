import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  getCurrentUser,
  getStoredToken,
  loginUser,
  registerUser,
  setStoredToken,
} from '@/services/api';
import { registerUnauthorizedHandler } from '@/services/axiosClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(() => Boolean(getStoredToken()));
  const [sessionMessage, setSessionMessage] = useState('');

  const logout = useCallback((reason = '') => {
    setStoredToken('');
    setToken('');
    setUser(null);
    setSessionMessage(reason);
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler((msg) => {
      setToken('');
      setUser(null);
      setSessionMessage(msg || 'Sesi berakhir. Silakan login kembali.');
    });
    return () => registerUnauthorizedHandler(null);
  }, []);

  useEffect(() => {
    if (!token) {
      setUser(null);
      setAuthLoading(false);
      return;
    }

    const controller = new AbortController();
    setAuthLoading(true);

    getCurrentUser(controller.signal)
      .then((profile) => {
        setUser(profile);
        setAuthLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setStoredToken('');
        setToken('');
        setUser(null);
        setAuthLoading(false);
      });

    return () => controller.abort();
  }, [token]);

  async function login(credentials) {
    setSessionMessage('');
    const result = await loginUser(credentials);
    if (!result?.token) {
      throw new Error('Gagal masuk ke akun. Silakan coba lagi.');
    }
    setStoredToken(result.token);
    setToken(result.token);

    try {
      const profile = await getCurrentUser();
      setUser(profile);
      return profile;
    } catch {
      const fallbackUser = result.user || null;
      setUser(fallbackUser);
      return fallbackUser;
    }
  }

  async function register(payload) {
    setSessionMessage('');
    return registerUser(payload);
  }

  const value = {
    token,
    user,
    authLoading,
    sessionMessage,
    clearSessionMessage: () => setSessionMessage(''),
    isAuthenticated: Boolean(token && user),
    isAdmin: user?.role === 'admin',
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus dipakai di dalam AuthProvider');
  }
  return ctx;
}
