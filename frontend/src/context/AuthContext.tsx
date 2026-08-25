import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { getClient } from '../lib/graphql';
import { LOGIN_MUTATION, ME_QUERY, REGISTER_MUTATION } from '../graphql/operations';

export interface User {
  id: string;
  username: string;
  email: string;
  createdAt: string;
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('typing_token'));
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const data = await getClient(token).request<{ me: User | null }>(ME_QUERY);
        if (data.me) setUser(data.me);
        else logout();
      } catch {
        logout();
      } finally {
        setLoading(false);
      }
    }
    void loadUser();
  }, [token]);

  async function login(email: string, password: string) {
    const data = await getClient().request<{ login: { token: string; user: User } }>(LOGIN_MUTATION, { email, password });
    localStorage.setItem('typing_token', data.login.token);
    setToken(data.login.token);
    setUser(data.login.user);
  }

  async function register(username: string, email: string, password: string) {
    const data = await getClient().request<{ register: { token: string; user: User } }>(REGISTER_MUTATION, { username, email, password });
    localStorage.setItem('typing_token', data.register.token);
    setToken(data.register.token);
    setUser(data.register.user);
  }

  function logout() {
    localStorage.removeItem('typing_token');
    setToken(null);
    setUser(null);
  }

  const value = useMemo(() => ({ user, token, loading, login, register, logout }), [user, token, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
