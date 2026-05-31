import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { toast } from 'sonner';
import api from '../services/api';

export interface Address {
  id: number;
  fullName: string;
  phone: string;
  pincode: string;
  city: string;
  state: string;
  addressLine1: string;
  addressLine2?: string;
  landmark?: string;
  type: string;
  isDefault: boolean;
}

export interface User {
  id: number;
  mobile: string;
  name?: string;
  email?: string;
  role: 'customer' | 'admin' | 'delivery';
  avatar?: string;
  createdAt: string;
  addresses: Address[];
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  requestOtp: (mobile: string) => Promise<{ success: boolean; otp?: string }>;
  verifyOtp: (mobile: string, otp: string) => Promise<boolean>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<boolean>;
  addAddress: (address: Omit<Address, 'id'>) => Promise<boolean>;
  updateAddress: (id: number, updates: Partial<Address>) => Promise<boolean>;
  deleteAddress: (id: number) => Promise<boolean>;
  setDefaultAddress: (id: number) => Promise<boolean>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const validatePhone = (phone: string) => /^[0-9]{10}$/.test(phone);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = useCallback(async () => {
    try {
      const res = await api.get('/auth/me');
      if (res.data.success) {
        const u = res.data.data;

        let addresses: Address[] = [];
        try {
          const addrRes = await api.get('/auth/addresses');
          if (addrRes.data.success) {
            addresses = addrRes.data.data.map((a: any) => ({
              id: a.id,
              fullName: a.name || 'User',
              phone: a.phone || '',
              pincode: a.pincode,
              city: a.city,
              state: a.state,
              addressLine1: a.address_line1,
              addressLine2: a.address_line2,
              landmark: a.landmark,
              type: a.type?.name || 'home',
              isDefault: a.is_default,
            }));
          }
        } catch (addrErr) {
          console.error("Failed to fetch addresses", addrErr);
        }

        // Map backend User & Role models to frontend
        setUser({
          id: u.id,
          mobile: u.mobile_number,
          role: u.role_id === 1 ? 'admin' : u.role_id === 2 ? 'customer' : 'delivery',
          createdAt: u.created_at || new Date().toISOString(),
          addresses,
        });
      }
    } catch (err) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const requestOtp = useCallback(async (mobile: string): Promise<{ success: boolean; otp?: string }> => {
    try {
      const res = await api.post('/auth/otp/request', { mobile });
      toast.success('OTP sent successfully');
      return { success: true, otp: res.data.otp };
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
      return { success: false };
    }
  }, []);

  const verifyOtp = useCallback(async (mobile: string, otp: string): Promise<boolean> => {
    try {
      const res = await api.post('/auth/otp/verify', { mobile, otp });
      if (res.data.success) {
        localStorage.setItem('accessToken', res.data.accessToken);
        await fetchMe();
        toast.success(`Welcome back!`);
        return true;
      }
      return false;
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
      return false;
    }
  }, [fetchMe]);

  const logout = useCallback(async () => {
    try {
      await api.get('/auth/logout');
    } catch (e) {
      // ignore
    }
    setUser(null);
    localStorage.removeItem('accessToken');
    toast.info('Logged out successfully');
  }, []);

  const updateProfile = useCallback(async (updates: Partial<User>) => {
    toast.info('Profile updates are currently disabled');
    return false;
  }, []);

  const addAddress = useCallback(async (address: Omit<Address, 'id'>) => {
    try {
      const backendAddress = {
        fullName: address.fullName,
        phone: address.phone,
        pincode: address.pincode,
        city: address.city,
        state: address.state,
        addressLine1: address.addressLine1,
        addressLine2: address.addressLine2,
        landmark: address.landmark,
        type: address.type,
        isDefault: address.isDefault
      };
      await api.post('/auth/addresses', backendAddress);
      await fetchMe();
      toast.success('Address saved successfully');
      return true;
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save address');
      return false;
    }
  }, [fetchMe]);

  const updateAddress = useCallback(async (id: number, updates: Partial<Address>) => {
    toast.info('Address updates are currently disabled');
    return false;
  }, []);

  const deleteAddress = useCallback(async (id: number) => {
    toast.info('Address updates are currently disabled');
    return false;
  }, []);

  const setDefaultAddress = useCallback(async (id: number) => {
    toast.info('Address updates are currently disabled');
    return false;
  }, []);

  return (
    <AuthContext.Provider value={{
      user, isAuthenticated: !!user, requestOtp, verifyOtp, logout,
      updateProfile, addAddress, updateAddress, deleteAddress, setDefaultAddress,
      loading
    }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
