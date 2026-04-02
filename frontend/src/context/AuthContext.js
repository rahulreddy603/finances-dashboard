import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('finance_token');
    if (token) {
      authApi.me()
        .then(data => setUser(data.user))
        .catch(() => localStorage.removeItem('finance_token'))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const data = await authApi.login(email, password);
    localStorage.setItem('finance_token', data.token);
    setUser(data.user);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('finance_token');
    setUser(null);
  };

  const can = (action) => {
    if (!user) return false;
    const perms = {
      admin: ['read', 'create', 'update', 'delete', 'manage_users', 'analytics'],
      analyst: ['read', 'create', 'analytics'],
      viewer: ['read'],
    };
    return perms[user.role]?.includes(action) ?? false;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, can }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);