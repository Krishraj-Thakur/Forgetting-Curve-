// src/context/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from 'react';
import apiClient from '../utils/apiClient';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      const savedToken = localStorage.getItem('token');
      if (savedToken) {
        setToken(savedToken);
        try {
          // optional: if you have /auth/me route, fetch user data
          // const res = await apiClient.get('/auth/me');
          // setUser(res.data.user);
        } catch {
          logout();
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, [token, navigate]);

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
    navigate('/');
  };

  if (loading) return null; // wait until auth check finishes

  return (
    <AuthContext.Provider value={{ token, user, setUser, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
