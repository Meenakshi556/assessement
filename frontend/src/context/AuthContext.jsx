import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

const getErrorMessage = (error, fallback) => {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.response?.data?.errors?.[0]?.message) return error.response.data.errors[0].message;
  if (error?.message) return error.message;
  return fallback;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('amivel_token'));

  useEffect(() => {
    const savedUser = localStorage.getItem('amivel_user');
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  const login = async (email, password) => {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      const payload = data.data;
      localStorage.setItem('amivel_token', payload.token);
      localStorage.setItem('amivel_user', JSON.stringify(payload.user));
      setToken(payload.token);
      setUser(payload.user);
      return payload.user;
    } catch (error) {
      throw new Error(getErrorMessage(error, 'Login failed. Check that the backend is running and your credentials are correct.'));
    }
  };

  const register = async (payload) => {
    try {
      const { data } = await api.post('/auth/register', payload);
      const session = data.data;
      localStorage.setItem('amivel_token', session.token);
      localStorage.setItem('amivel_user', JSON.stringify(session.user));
      setToken(session.token);
      setUser(session.user);
      return session.user;
    } catch (error) {
      throw new Error(getErrorMessage(error, 'Registration failed. Check that the backend and database are running.'));
    }
  };

  const logout = () => {
    localStorage.removeItem('amivel_token');
    localStorage.removeItem('amivel_user');
    setToken(null);
    setUser(null);
  };

  const value = useMemo(() => ({ user, token, login, register, logout, isAuthenticated: Boolean(token) }), [user, token]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
