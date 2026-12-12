import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkLoggedInUser();
  }, []);

  const checkLoggedInUser = async () => {
    const token = localStorage.getItem('civiclens_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await api.get('/auth/me');
      setUser(res.data.user);
    } catch (err) {
      console.warn('Session check failed:', err.message);
      localStorage.removeItem('civiclens_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('civiclens_token', res.data.token);
    setUser(res.data.user);
    return res.data;
  };

  const demoLogin = async (role) => {
    const res = await api.get(`/auth/demo-login/${role}`);
    localStorage.setItem('civiclens_token', res.data.token);
    setUser(res.data.user);
    return res.data;
  };

  const register = async (full_name, email, password, role = 'citizen') => {
    const res = await api.post('/auth/register', { full_name, email, password, role });
    localStorage.setItem('civiclens_token', res.data.token);
    setUser(res.data.user);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('civiclens_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, demoLogin, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
