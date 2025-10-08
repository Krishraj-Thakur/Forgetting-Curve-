import React, { createContext, useContext, useEffect, useState } from 'react';
import apiClient from '../utils/apiClient';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  // If token present on mount, optionally fetch user info (you can implement /auth/me)
  useEffect(() => {
    if (token) {

        apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      localStorage.setItem('token', token);

      // Optional: fetch user profile if backend supports /auth/me
      apiClient
        .get('/auth/me')
        .then((res) => setUser(res.data.user))
        .catch(() => logout());
    } else {
      delete apiClient.defaults.headers.common['Authorization'];
      localStorage.removeItem('token');
      setUser(null);
    }
      // set default header already handled by apiClient interceptor
      // optionally fetch user profile here if you have /auth/me
      // example:
      // apiClient.get('/auth/me').then(r => setUser(r.data.user)).catch(() => logout());
  }, [token]);

  const login = (tokenValue, userObj) => {
    localStorage.setItem('token', tokenValue);
    setToken(tokenValue);
    if (userObj) setUser(userObj);
    navigate('/dashboard');
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ token, user, setUser, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
