import React, { createContext, useContext, useState, useCallback } from 'react';
import { Product } from '@/types/product';
import { mockProducts } from '@/mockData/products';
import { mockOrders, Order } from '@/mockData/orders';
import { toast } from 'sonner';
import { generateOrderId, getExpectedDeliveryDate } from '@/utils/orderUtils';
import { sendSMS } from '@/services/smsService';

export interface Purchase {
  id: string;
  productId: string;
  productName: string;
  supplier: string;
  supplierContact: string;
  supplierEmail?: string;
  supplierGST?: string;
  qty: number;
  purchasePrice: number;
  date: string;
  invoice: string;
  invoiceFile?: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin' | 'delivery';
  joined: string;
  phone: string;
  active: boolean;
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
  performedBy: string;
}

export interface ReturnRequest {
  id: string;
  orderId: string;
  reason: string;
  photos?: string[];
  status: 'pending' | 'approved' | 'rejected';
  adminNotes?: string;
  createdAt: string;
}

interface AdminContextType {
  products: Product[];
  addProduct: (p: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  toggleProductActive: (id: string) => void;
  orders: Order[];
  updateOrderStatus: (id: string, status: Order['status']) => void;
  assignDeliveryBoy: (orderId: string, deliveryBoyId: string) => void;
  placeNewOrder: (order: Order) => void;
  purchases: Purchase[];
  addPurchase: (p: Omit<Purchase, 'id'>) => void;
  users: AdminUser[];
  addUser: (u: Omit<AdminUser, 'id'>) => void;
  updateUserRole: (id: string, role: AdminUser['role']) => void;
  deleteUser: (id: string) => void;
  toggleUserActive: (id: string) => void;
  getProductStock: (productId: string) => number;
  inventoryLogs: InventoryLog[];
  returnRequests: ReturnRequest[];
  handleReturn: (id: string, action: 'approved' | 'rejected', notes?: string) => void;
  requestReturn: (orderId: string, reason: string, photos?: string[]) => void;
  markDelivered: (orderId: string, proof?: string) => void;
  markFailedDelivery: (orderId: string, reason: string) => void;
  markCODCollected: (orderId: string) => void;
  cancelOrder: (orderId: string, reason: string) => void;
  generateNewOrderId: () => string;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

const initialUsers: AdminUser[] = [
  { id: 'u1', name: 'John Doe', email: 'user@demo.com', role: 'user', joined: '2026-01-15', phone: '9876543210', active: true },
  { id: 'a1', name: 'Admin NC', email: 'admin@demo.com', role: 'admin', joined: '2025-06-01', phone: '9876543211', active: true },
  { id: 'd1', name: 'Ravi Kumar', email: 'delivery@demo.com', role: 'delivery', joined: '2025-12-10', phone: '9876543212', active: true },
  { id: 'u2', name: 'Priya Sharma', email: 'priya@example.com', role: 'user', joined: '2026-02-20', phone: '9988776655', active: true },
  { id: 'u3', name: 'Rahul Kumar', email: 'rahul@example.com', role: 'user', joined: '2026-03-01', phone: '9876512345', active: true },
  { id: 'd2', name: 'Suresh Patil', email: 'suresh@demo.com', role: 'delivery', joined: '2026-01-05', phone: '9876549999', active: true },
];

const initialPurchases: Purchase[] = [
  { id: 'PUR-001', productId: 'ep-001', productName: 'NC ProBass X1 Wireless Earbuds', supplier: 'TechParts India', supplierContact: '9876500001', qty: 500, purchasePrice: 800, date: '2026-02-10', invoice: 'INV-2026-001' },
  { id: 'PUR-002', productId: 'ms-001', productName: 'NC DeepRelief Massage Gun Pro', supplier: 'WellnessHub', supplierContact: '9876500002', qty: 200, purchasePrice: 1500, date: '2026-02-15', invoice: 'INV-2026-002' },
  { id: 'PUR-003', productId: 'ep-002', productName: 'NC SoundWave Neckband Pro', supplier: 'TechParts India', supplierContact: '9876500001', qty: 1000, purchasePrice: 350, date: '2026-03-01', invoice: 'INV-2026-003' },
];

const initialLogs: InventoryLog[] = [
  { id: 'LOG-001', productId: 'ep-001', productName: 'NC ProBass X1 Wireless Earbuds', changeType: 'INWARD', quantityChange: 500, previousStock: 0, newStock: 500, date: '2026-02-10', notes: 'Initial purchase from TechParts India', performedBy: 'Admin NC' },
  { id: 'LOG-002', productId: 'ms-001', productName: 'NC DeepRelief Massage Gun Pro', changeType: 'INWARD', quantityChange: 200, previousStock: 0, newStock: 200, date: '2026-02-15', notes: 'Purchase from WellnessHub', performedBy: 'Admin NC' },
  { id: 'LOG-003', productId: 'ep-001', productName: 'NC ProBass X1 Wireless Earbuds', changeType: 'ORDER', quantityChange: -1, previousStock: 500, newStock: 499, date: '2026-03-01', notes: 'Order NCT-20260301-00001', performedBy: 'System' },
];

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
  const [returnRequests, setReturnRequests] = useState<ReturnRequest[]>([]);

  const getProductStock = useCallback((productId: string) => stockMap[productId] ?? 0, [stockMap]);

  // Helper to get customer name from order
  const getOrderCustomerName = (order: Order) => order.shippingAddress?.fullName || 'Customer';
  const getOrderCustomerPhone = (order: Order) => order.shippingAddress?.phone || '9876543210';

  const generateNewOrderId = useCallback(() => generateOrderId(), []);

  const addProduct = useCallback((p: Omit<Product, 'id'>) => {
    const id = `prod-${Date.now()}`;
    setProducts(prev => [{ ...p, id, active: true } as Product, ...prev]);
    setStockMap(prev => ({ ...prev, [id]: 0 }));
    toast.success(`Product "${p.name}" created with 0 stock`);
  }, []);

  const updateProduct = useCallback((id: string, updates: Partial<Product>) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
    toast.success('Product updated');
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, active: false } : p));
    toast.success('Product deactivated');
  }, []);

  const toggleProductActive = useCallback((id: string) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, active: !(p.active ?? true) } : p));
    toast.success('Product status updated');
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
    const order = orders.find(o => o.id === id);
    if (order) {
      const mobile = getOrderCustomerPhone(order);
      const name = getOrderCustomerName(order);
      const expectedDate = getExpectedDeliveryDate().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
      const expectedDate = getExpectedDeliveryDate().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

      const smsMap: Record<string, () => void> = {
        shipped: () => sendSMS('order_shipped', { customerName: name, mobile, orderId: id, expectedDate }),
        out_for_delivery: () => sendSMS('out_for_delivery', { customerName: name, mobile, orderId: id }),
        delivered: () => sendSMS('delivered', { customerName: name, mobile, orderId: id }),
      };
      smsMap[status]?.();
    }
    toast.success(`Order ${id} → ${status.replace(/_/g, ' ')}`);
  }, [orders, users]);

  const assignDeliveryBoy = useCallback((orderId: string, deliveryBoyId: string) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, deliveryBoyId } : o));
    toast.success('Delivery personnel assigned');
  }, []);

  const placeNewOrder = useCallback((order: Order) => {
    setOrders(prev => [order, ...prev]);
    order.items.forEach(item => {
      setStockMap(prev => {
        const oldStock = prev[item.productId] ?? 0;
        const newStock = Math.max(0, oldStock - item.quantity);
        setInventoryLogs(logs => [{
          id: `LOG-${Date.now()}-${item.productId}`,
          productId: item.productId,
          productName: item.name,
          changeType: 'ORDER',
          quantityChange: -item.quantity,
          previousStock: oldStock,
          newStock,
          date: new Date().toISOString(),
          notes: `Order ${order.id}`,
          performedBy: 'System',
        }, ...logs]);
        return { ...prev, [item.productId]: newStock };
      });
    });
  }, []);

  const addPurchase = useCallback((p: Omit<Purchase, 'id'>) => {
    const id = `PUR-${Date.now()}`;
    setPurchases(prev => [{ ...p, id }, ...prev]);
    setStockMap(prev => {
      const oldStock = prev[p.productId] ?? 0;
      const newStock = oldStock + p.qty;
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
        performedBy: 'Admin',
      }, ...logs]);
      return { ...prev, [p.productId]: newStock };
    });
    setProducts(prev => prev.map(prod => prod.id === p.productId ? { ...prod, inStock: true } : prod));
    toast.success(`Purchase recorded: ${p.qty} units of ${p.productName}`);
  }, []);

  const addUser = useCallback((u: Omit<AdminUser, 'id'>) => {
    setUsers(prev => [{ ...u, id: `u-${Date.now()}`, active: true }, ...prev]);
    toast.success(`User "${u.name}" added`);
  }, []);

  const updateUserRole = useCallback((id: string, role: AdminUser['role']) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, role } : u));
    toast.success('User role updated');
  }, []);

  const deleteUser = useCallback((id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
    toast.success('User removed');
  }, []);

  const toggleUserActive = useCallback((id: string) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, active: !u.active } : u));
    toast.success('User status updated');
  }, []);

  const requestReturn = useCallback((orderId: string, reason: string, photos?: string[]) => {
    setReturnRequests(prev => [{ id: `RET-${Date.now()}`, orderId, reason, photos, status: 'pending', createdAt: new Date().toISOString() }, ...prev]);
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'returned' as const } : o));
    toast.success('Return request submitted. We will review within 24-48 hours.');
  }, []);

  const handleReturn = useCallback((id: string, action: 'approved' | 'rejected', notes?: string) => {
    setReturnRequests(prev => prev.map(r => r.id === id ? { ...r, status: action, adminNotes: notes } : r));
    if (action === 'approved') {
      const req = returnRequests.find(r => r.id === id);
      if (req) {
        setOrders(prev => prev.map(o => o.id === req.orderId ? { ...o, status: 'returned' } : o));
        const order = orders.find(o => o.id === req.orderId);
        order?.items.forEach(item => {
          setStockMap(prev => {
            const oldStock = prev[item.productId] ?? 0;
            const newStock = oldStock + item.quantity;
            setInventoryLogs(logs => [{
              id: `LOG-${Date.now()}-ret`,
              productId: item.productId,
              productName: item.name,
              changeType: 'RETURN',
              quantityChange: item.quantity,
              previousStock: oldStock,
              newStock,
              date: new Date().toISOString(),
              notes: `Return approved for order ${req.orderId}`,
              performedBy: 'Admin',
            }, ...logs]);
            return { ...prev, [item.productId]: newStock };
          });
        });
        if (order) {
          const customer = users.find(u => u.id === order.userId || u.name === order.customerName);
          sendSMS('return_approved', {
            customerName: order.customerName || customer?.name || 'Customer',
            mobile: customer?.phone || '9876543210',
            orderId: req.orderId,
            amount: order.totalPrice,
          });
        }
      }
    } else {
      const req = returnRequests.find(r => r.id === id);
      if (req) {
        const order = orders.find(o => o.id === req.orderId);
        const customer = users.find(u => u.id === order?.userId || u.name === order?.customerName);
        sendSMS('return_rejected', {
          customerName: order?.customerName || customer?.name || 'Customer',
          mobile: customer?.phone || '9876543210',
          orderId: req.orderId,
        });
      }
    }
    toast.success(`Return ${action}`);
  }, [returnRequests, orders, users]);

  const markDelivered = useCallback((orderId: string, proof?: string) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'delivered' as const, deliveredAt: new Date().toISOString(), isPaid: true, deliveryProof: proof } : o));
    const order = orders.find(o => o.id === orderId);
    const customer = users.find(u => u.id === order?.userId || u.name === order?.customerName);
    sendSMS('delivered', {
      customerName: order?.customerName || customer?.name || 'Customer',
      mobile: customer?.phone || '9876543210',
      orderId,
    });
    toast.success(`Order ${orderId} marked as delivered`);
  }, [orders, users]);

  const markFailedDelivery = useCallback((orderId: string, reason: string) => {
    toast.error(`Delivery failed for ${orderId}: ${reason}`);
  }, []);

  const markCODCollected = useCallback((orderId: string) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, isPaid: true, paidAt: new Date().toISOString() } : o));
    toast.success(`COD payment collected for ${orderId}`);
  }, []);

  const cancelOrder = useCallback((orderId: string, reason: string) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'cancelled' as const } : o));
    const order = orders.find(o => o.id === orderId);
    order?.items.forEach(item => {
      setStockMap(prev => {
        const oldStock = prev[item.productId] ?? 0;
        const newStock = oldStock + item.quantity;
        setInventoryLogs(logs => [{
          id: `LOG-${Date.now()}-cancel`,
          productId: item.productId,
          productName: item.name,
          changeType: 'CANCEL',
          quantityChange: item.quantity,
          previousStock: oldStock,
          newStock,
          date: new Date().toISOString(),
          notes: `Cancelled order ${orderId}: ${reason}`,
          performedBy: 'System',
        }, ...logs]);
        return { ...prev, [item.productId]: newStock };
      });
    });
    if (order) {
      const customer = users.find(u => u.id === order.userId || u.name === order.customerName);
      sendSMS('cancelled', {
        customerName: order.customerName || customer?.name || 'Customer',
        mobile: customer?.phone || '9876543210',
        orderId,
        amount: order.totalPrice,
        isOnlinePayment: order.paymentMethod === 'online' && order.isPaid,
      });
    }
    toast.success(`Order ${orderId} cancelled`);
  }, [orders, users]);

  return (
    <AdminContext.Provider value={{
      products, addProduct, updateProduct, deleteProduct, toggleProductActive,
      orders, updateOrderStatus, assignDeliveryBoy, placeNewOrder,
      purchases, addPurchase,
      users, addUser, updateUserRole, deleteUser, toggleUserActive,
      getProductStock, inventoryLogs,
      returnRequests, handleReturn, requestReturn,
      markDelivered, markFailedDelivery, markCODCollected, cancelOrder,
      generateNewOrderId,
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
