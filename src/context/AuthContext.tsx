import React, { createContext, useContext, useState, useCallback } from 'react';
import { toast } from 'sonner';

export interface Address {
  id: string;
  fullName: string;
  phone: string;
  pincode: string;
  city: string;
  state: string;
  address: string;
  type: 'home' | 'work';
  isDefault: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'user' | 'admin' | 'delivery';
  avatar?: string;
  createdAt: string;
  addresses: Address[];
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<boolean>;
  register: (name: string, email: string, phone: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => void;
  changePassword: (currentPassword: string, newPassword: string) => Promise<boolean>;
  addAddress: (address: Omit<Address, 'id'>) => void;
  updateAddress: (id: string, updates: Partial<Address>) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  forgotPassword: (email: string) => Promise<boolean>;
  verifyOTP: (email: string, otp: string) => Promise<boolean>;
  resetPassword: (email: string, newPassword: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const MOCK_USERS: (User & { password: string })[] = [
  { id: 'u1', name: 'John Doe', email: 'user@demo.com', phone: '9876543210', role: 'user', password: 'demo123', createdAt: '2026-01-15T00:00:00Z', addresses: [
    { id: 'addr-1', fullName: 'John Doe', phone: '9876543210', pincode: '560001', city: 'Bengaluru', state: 'Karnataka', address: '123 MG Road, Indiranagar', type: 'home', isDefault: true },
    { id: 'addr-2', fullName: 'John Doe', phone: '9876543210', pincode: '560001', city: 'Bengaluru', state: 'Karnataka', address: '456 Brigade Road, Office', type: 'work', isDefault: false },
  ] },
  { id: 'a1', name: 'Admin NC', email: 'admin@demo.com', phone: '9876543211', role: 'admin', password: 'admin123', createdAt: '2025-06-01T00:00:00Z', addresses: [] },
  { id: 'd1', name: 'Ravi Kumar', email: 'delivery@demo.com', phone: '9876543212', role: 'delivery', password: 'delivery123', createdAt: '2025-12-10T00:00:00Z', addresses: [] },
];

export const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
export const validatePhone = (phone: string) => /^[0-9]{10}$/.test(phone);
export const validatePassword = (pw: string) => pw.length >= 8 && /[0-9]/.test(pw) && /[!@#$%^&*(),.?":{}|<>]/.test(pw);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('nc_user');
    return stored ? JSON.parse(stored) : null;
  });

  const login = useCallback(async (email: string, password: string, _rememberMe?: boolean): Promise<boolean> => {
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
    if (MOCK_USERS.find(u => u.email === email)) {
      toast.error('Email already registered');
      return false;
    }
    const newUser: User = { id: `u${Date.now()}`, name, email, phone, role: 'user', createdAt: new Date().toISOString(), addresses: [] };
    setUser(newUser);
    localStorage.setItem('nc_user', JSON.stringify(newUser));
    toast.success('Welcome to NC Techvastra!');
    return true;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('nc_user');
    toast.info('Logged out successfully');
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

  const changePassword = useCallback(async (currentPassword: string, _newPassword: string): Promise<boolean> => {
    const found = MOCK_USERS.find(u => u.id === user?.id);
    if (found && found.password === currentPassword) {
      toast.success('Password changed successfully');
      return true;
    }
    toast.error('Current password is incorrect');
    return false;
  }, [user]);

  const addAddress = useCallback((address: Omit<Address, 'id'>) => {
    setUser(prev => {
      if (!prev) return null;
      const newAddr = { ...address, id: `addr-${Date.now()}` };
      if (address.isDefault) {
        prev.addresses.forEach(a => a.isDefault = false);
      }
      const updated = { ...prev, addresses: [...prev.addresses, newAddr] };
      localStorage.setItem('nc_user', JSON.stringify(updated));
      toast.success('Address added');
      return updated;
    });
  }, []);

  const updateAddress = useCallback((id: string, updates: Partial<Address>) => {
    setUser(prev => {
      if (!prev) return null;
      const updated = { ...prev, addresses: prev.addresses.map(a => a.id === id ? { ...a, ...updates } : a) };
      localStorage.setItem('nc_user', JSON.stringify(updated));
      toast.success('Address updated');
      return updated;
    });
  }, []);

  const deleteAddress = useCallback((id: string) => {
    setUser(prev => {
      if (!prev) return null;
      const updated = { ...prev, addresses: prev.addresses.filter(a => a.id !== id) };
      localStorage.setItem('nc_user', JSON.stringify(updated));
      toast.success('Address removed');
      return updated;
    });
  }, []);

  const setDefaultAddress = useCallback((id: string) => {
    setUser(prev => {
      if (!prev) return null;
      const updated = { ...prev, addresses: prev.addresses.map(a => ({ ...a, isDefault: a.id === id })) };
      localStorage.setItem('nc_user', JSON.stringify(updated));
      toast.success('Default address updated');
      return updated;
    });
  }, []);

  const forgotPassword = useCallback(async (email: string): Promise<boolean> => {
    const found = MOCK_USERS.find(u => u.email === email);
    if (found) {
      toast.success('OTP sent to your email (Demo: use 123456)');
      return true;
    }
    toast.error('Email not found');
    return false;
  }, []);

  const verifyOTP = useCallback(async (_email: string, otp: string): Promise<boolean> => {
    if (otp === '123456') {
      toast.success('OTP verified');
      return true;
    }
    toast.error('Invalid OTP');
    return false;
  }, []);

  const resetPassword = useCallback(async (_email: string, _newPassword: string): Promise<boolean> => {
    toast.success('Password reset successfully! Please login.');
    return true;
  }, []);

  return (
    <AuthContext.Provider value={{
      user, isAuthenticated: !!user, login, register, logout, updateProfile, changePassword,
      addAddress, updateAddress, deleteAddress, setDefaultAddress,
      forgotPassword, verifyOTP, resetPassword,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
