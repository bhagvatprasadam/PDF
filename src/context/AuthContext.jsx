"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load credentials from localStorage on startup
    const storedToken = localStorage.getItem('pdf_auth_token');
    const storedUser = localStorage.getItem('pdf_auth_user');

    if (storedToken && storedUser) {
      setToken(storedToken);
      try {
        setUser(JSON.parse(storedUser));
      } catch (err) {
        console.error('Failed to parse stored user:', err);
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      if (!email || !password) {
        throw new Error('Email and password are required');
      }
      const localToken = 'local_token_' + btoa(email);
      const localUser = {
        email,
        role: email.toLowerCase().includes('admin') ? 'admin' : 'user'
      };
      setToken(localToken);
      setUser(localUser);
      localStorage.setItem('pdf_auth_token', localToken);
      localStorage.setItem('pdf_auth_user', JSON.stringify(localUser));
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const register = async (email, password) => {
    try {
      if (!email || !password) {
        throw new Error('Email and password are required');
      }
      const localToken = 'local_token_' + btoa(email);
      const localUser = {
        email,
        role: email.toLowerCase().includes('admin') ? 'admin' : 'user'
      };
      setToken(localToken);
      setUser(localUser);
      localStorage.setItem('pdf_auth_token', localToken);
      localStorage.setItem('pdf_auth_user', JSON.stringify(localUser));
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('pdf_auth_token');
    localStorage.removeItem('pdf_auth_user');
  };

  const isAdmin = () => {
    return user && user.role === 'admin';
  };

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    isAdmin
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
