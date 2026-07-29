import { createContext, useContext, useState } from 'react';
import axiosClient from '../api/axiosClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });

  const login = async (email, password) => {
    const { data } = await axiosClient.post('/auth/login', { email, password });
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data));
    setUser(data);
    return data;
  };

  const register = async (fullName, email, password, phoneNumber) => {
    const { data } = await axiosClient.post('/auth/register', { fullName, email, password, phoneNumber });
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data));
    setUser(data);
    return data;
  };
  const refreshUser = async () => {
  const { data } = await axiosClient.get('/auth/profile');
  const updated = { ...user, ...data };
  localStorage.setItem('user', JSON.stringify(updated));
  setUser(updated);
  return updated;
};

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
  <AuthContext.Provider value={{ user, login, register, logout, refreshUser }}>
    {children}
  </AuthContext.Provider>
);
  
}

export function useAuth() {
  return useContext(AuthContext);
}