import React, { createContext, useContext, useState, useCallback } from 'react';
import { toast } from 'sonner';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'user' | 'admin' | 'delivery';
  avatar?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, phone: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock users for demo
const MOCK_USERS: (User & { password: string })[] = [
  { id: 'u1', name: 'John Doe', email: 'user@demo.com', phone: '9876543210', role: 'user', password: 'demo123' },
  { id: 'a1', name: 'Admin NC', email: 'admin@demo.com', phone: '9876543211', role: 'admin', password: 'admin123' },
  { id: 'd1', name: 'Delivery Boy', email: 'delivery@demo.com', phone: '9876543212', role: 'delivery', password: 'delivery123' },
];

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('nc_user');
    return stored ? JSON.parse(stored) : null;
  });

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    const found = MOCK_USERS.find(u => u.email === email && u.password === password);
    if (found) {
      const { password: _, ...userData } = found;
      setUser(userData);
      localStorage.setItem('nc_user', JSON.stringify(userData));
      toast.success(`Welcome back, ${userData.name}!`);
      return true;
    }
    toast.error('Invalid email or password');
    return false;
  }, []);

  const register = useCallback(async (name: string, email: string, phone: string, _password: string): Promise<boolean> => {
    const newUser: User = { id: `u${Date.now()}`, name, email, phone, role: 'user' };
    setUser(newUser);
    localStorage.setItem('nc_user', JSON.stringify(newUser));
    toast.success('Account created successfully!');
    return true;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('nc_user');
    toast.info('Logged out');
  }, []);

  const updateProfile = useCallback((updates: Partial<User>) => {
    setUser(prev => {
      if (!prev) return null;
      const updated = { ...prev, ...updates };
      localStorage.setItem('nc_user', JSON.stringify(updated));
      toast.success('Profile updated');
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
