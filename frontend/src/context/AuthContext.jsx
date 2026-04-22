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
  const [token, setToken] = useState(localStorage.getItem('hms_token'));

  useEffect(() => {
    const savedUser = localStorage.getItem('hms_user');
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  const login = async (email, password) => {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      const payload = data.data;
      localStorage.setItem('hms_token', payload.token);
      localStorage.setItem('hms_user', JSON.stringify(payload.user));
      setToken(payload.token);
      setUser(payload.user);
      return payload.user;
    } catch (error) {
      throw new Error(getErrorMessage(error, 'Login failed. Check that the backend is running and your credentials are correct.'));
    }
  };

  const register = async (payload) => {
    try {
      return await api.post('/auth/register', payload);
    } catch (error) {
      throw new Error(getErrorMessage(error, 'Registration failed. Check that the backend and database are running.'));
    }
  };

  const logout = () => {
    localStorage.removeItem('hms_token');
    localStorage.removeItem('hms_user');
    setToken(null);
    setUser(null);
  };

  const value = useMemo(() => ({ user, token, login, register, logout, isAuthenticated: Boolean(token) }), [user, token]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
