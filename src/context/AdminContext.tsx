import React, { createContext, useContext, useState, useCallback } from 'react';
import { Product } from '@/types/product';
import { mockProducts } from '@/mockData/products';
import { mockOrders, Order } from '@/mockData/orders';
import { toast } from 'sonner';

export interface Purchase {
  id: string;
  productId: string;
  productName: string;
  supplier: string;
  qty: number;
  purchasePrice: number;
  date: string;
  invoice: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin' | 'delivery';
  joined: string;
  phone: string;
}

interface AdminContextType {
  products: Product[];
  addProduct: (p: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  orders: Order[];
  updateOrderStatus: (id: string, status: Order['status']) => void;
  assignDeliveryBoy: (orderId: string, deliveryBoyId: string) => void;
  purchases: Purchase[];
  addPurchase: (p: Omit<Purchase, 'id'>) => void;
  users: AdminUser[];
  updateUserRole: (id: string, role: AdminUser['role']) => void;
  deleteUser: (id: string) => void;
  getProductStock: (productId: string) => number;
  inventoryLogs: InventoryLog[];
}

export interface InventoryLog {
  id: string;
  productId: string;
  productName: string;
  changeType: 'INWARD' | 'ORDER' | 'CANCEL' | 'RETURN' | 'ADJUSTMENT';
  quantityChange: number;
  previousStock: number;
  newStock: number;
  date: string;
  notes: string;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

const initialUsers: AdminUser[] = [
  { id: 'u1', name: 'John Doe', email: 'user@demo.com', role: 'user', joined: '2026-01-15', phone: '9876543210' },
  { id: 'a1', name: 'Admin NC', email: 'admin@demo.com', role: 'admin', joined: '2025-06-01', phone: '9876543211' },
  { id: 'd1', name: 'Delivery Boy', email: 'delivery@demo.com', role: 'delivery', joined: '2025-12-10', phone: '9876543212' },
  { id: 'u2', name: 'Priya Sharma', email: 'priya@example.com', role: 'user', joined: '2026-02-20', phone: '9988776655' },
  { id: 'u3', name: 'Rahul Kumar', email: 'rahul@example.com', role: 'user', joined: '2026-03-01', phone: '9876512345' },
];

const initialPurchases: Purchase[] = [
  { id: 'PUR-001', productId: 'ep-001', productName: 'NC ProBass X1 Wireless Earbuds', supplier: 'TechParts India', qty: 500, purchasePrice: 800, date: '2026-02-10', invoice: 'INV-2026-001' },
  { id: 'PUR-002', productId: 'ms-001', productName: 'NC DeepRelief Massage Gun Pro', supplier: 'WellnessHub', qty: 200, purchasePrice: 1500, date: '2026-02-15', invoice: 'INV-2026-002' },
  { id: 'PUR-003', productId: 'ep-002', productName: 'NC SoundWave Neckband Pro', supplier: 'TechParts India', qty: 1000, purchasePrice: 350, date: '2026-03-01', invoice: 'INV-2026-003' },
];

const initialLogs: InventoryLog[] = [
  { id: 'LOG-001', productId: 'ep-001', productName: 'NC ProBass X1 Wireless Earbuds', changeType: 'INWARD', quantityChange: 500, previousStock: 0, newStock: 500, date: '2026-02-10', notes: 'Initial purchase from TechParts India' },
  { id: 'LOG-002', productId: 'ms-001', productName: 'NC DeepRelief Massage Gun Pro', changeType: 'INWARD', quantityChange: 200, previousStock: 0, newStock: 200, date: '2026-02-15', notes: 'Purchase from WellnessHub' },
  { id: 'LOG-003', productId: 'ep-001', productName: 'NC ProBass X1 Wireless Earbuds', changeType: 'ORDER', quantityChange: -1, previousStock: 500, newStock: 499, date: '2026-03-01', notes: 'Order ORD-2026-001' },
];

// Track stock separately from product.inStock boolean
const initialStockMap: Record<string, number> = {
  'ep-001': 499, 'ep-002': 1000, 'ep-003': 150, 'ep-004': 320, 'ep-005': 0,
  'ms-001': 199, 'ms-002': 85, 'ms-003': 60, 'ms-004': 450, 'ms-005': 0,
};

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(mockProducts);
  const [orders, setOrders] = useState<Order[]>(mockOrders);
  const [purchases, setPurchases] = useState<Purchase[]>(initialPurchases);
  const [users, setUsers] = useState<AdminUser[]>(initialUsers);
  const [inventoryLogs, setInventoryLogs] = useState<InventoryLog[]>(initialLogs);
  const [stockMap, setStockMap] = useState<Record<string, number>>(initialStockMap);

  const getProductStock = useCallback((productId: string) => stockMap[productId] ?? 0, [stockMap]);

  const addProduct = useCallback((p: Omit<Product, 'id'>) => {
    const id = `prod-${Date.now()}`;
    const newProduct = { ...p, id } as Product;
    setProducts(prev => [newProduct, ...prev]);
    setStockMap(prev => ({ ...prev, [id]: 0 }));
    toast.success(`Product "${p.name}" created`);
  }, []);

  const updateProduct = useCallback((id: string, updates: Partial<Product>) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
    toast.success('Product updated');
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    toast.success('Product deleted');
  }, []);

  const updateOrderStatus = useCallback((id: string, status: Order['status']) => {
    setOrders(prev => prev.map(o => {
      if (o.id !== id) return o;
      const updated = { ...o, status };
      if (status === 'delivered') {
        updated.isPaid = true;
        updated.deliveredAt = new Date().toISOString();
      }
      return updated;
    }));
    toast.success(`Order ${id} → ${status.replace(/_/g, ' ')}`);
  }, []);

  const assignDeliveryBoy = useCallback((orderId: string, deliveryBoyId: string) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, deliveryBoyId } : o));
    toast.success('Delivery personnel assigned');
  }, []);

  const addPurchase = useCallback((p: Omit<Purchase, 'id'>) => {
    const id = `PUR-${Date.now()}`;
    setPurchases(prev => [{ ...p, id }, ...prev]);
    // Update stock
    setStockMap(prev => {
      const oldStock = prev[p.productId] ?? 0;
      const newStock = oldStock + p.qty;
      // Log it
      setInventoryLogs(logs => [{
        id: `LOG-${Date.now()}`,
        productId: p.productId,
        productName: p.productName,
        changeType: 'INWARD',
        quantityChange: p.qty,
        previousStock: oldStock,
        newStock,
        date: p.date,
        notes: `Purchase from ${p.supplier} (${p.invoice})`,
      }, ...logs]);
      return { ...prev, [p.productId]: newStock };
    });
    // Mark product as inStock if it was out
    setProducts(prev => prev.map(prod => prod.id === p.productId ? { ...prod, inStock: true } : prod));
    toast.success(`Purchase recorded: ${p.qty} units of ${p.productName}`);
  }, []);

  const updateUserRole = useCallback((id: string, role: AdminUser['role']) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, role } : u));
    toast.success('User role updated');
  }, []);

  const deleteUser = useCallback((id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
    toast.success('User removed');
  }, []);

  return (
    <AdminContext.Provider value={{
      products, addProduct, updateProduct, deleteProduct,
      orders, updateOrderStatus, assignDeliveryBoy,
      purchases, addPurchase,
      users, updateUserRole, deleteUser,
      getProductStock, inventoryLogs,
    }}>
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used within AdminProvider');
  return ctx;
};
