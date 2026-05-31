import { useState, useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Package, ShoppingCart, Users, Warehouse, Truck, RotateCcw, Menu, X, KeyRound, Layers
} from 'lucide-react';
import api from '../../services/api';

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/admin/dashboard' },
  { label: 'Products', icon: Package, path: '/admin/productlist' },
  { label: 'Categories', icon: Layers, path: '/admin/categories' },
  { label: 'Orders', icon: ShoppingCart, path: '/admin/orderlist' },
  { label: 'Users', icon: Users, path: '/admin/userlist' },
  { label: 'Warehouses', icon: Warehouse, path: '/admin/warehouses' },
  { label: 'Purchase', icon: LayoutDashboard, path: '/admin/purchaselist' }, // Changed icon to distinguish from Warehouse
  { label: 'Delivery Team', icon: Truck, path: '/admin/delivery-team' },
  { label: 'Returns', icon: RotateCcw, path: '/admin/returns' },
  { label: 'OTPs', icon: KeyRound, path: '/admin/otps' },
];

const AdminLayout = () => {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickStats, setQuickStats] = useState({ orders: 0, lowStock: 0 });

  useEffect(() => {
    api.get('/dashboard/stats').then(res => {
      if (res.data?.success) {
        setQuickStats({
          orders: res.data.data.orders || 0,
          lowStock: res.data.data.lowStock || 0,
        });
      }
    }).catch(() => { });
  }, []);

  const Sidebar = () => (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-border">
        <Link to="/admin/dashboard" className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-gradient-brand flex items-center justify-center font-display font-bold text-secondary text-sm">NC</div>
          <span className="font-display font-bold text-base">Admin Panel</span>
        </Link>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map(item => {
          const active = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${active ? 'bg-brand text-primary-foreground shadow-brand' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
              {item.label === 'Orders' && quickStats.orders > 0 && (
                <span className="ml-auto text-[10px] font-bold bg-brand/20 text-brand px-1.5 py-0.5 rounded-full">{quickStats.orders}</span>
              )}
              {item.label === 'Purchase' && quickStats.lowStock > 0 && (
                <span className="ml-auto text-[10px] font-bold bg-destructive/20 text-destructive px-1.5 py-0.5 rounded-full">{quickStats.lowStock}</span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-border">
        <Link to="/" className="text-xs text-muted-foreground hover:text-brand transition-colors">← Back to Store</Link>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-60 border-r border-border bg-card shrink-0">
        <Sidebar />
      </aside>

      {/* Mobile header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 h-14 bg-card border-b border-border flex items-center px-4">
        <button onClick={() => setMobileOpen(true)} className="p-2 -ml-2">
          <Menu className="h-5 w-5" />
        </button>
        <span className="ml-3 font-display font-bold text-sm">Admin</span>
      </div>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="w-60 bg-card border-r border-border relative z-10">
            <button onClick={() => setMobileOpen(false)} className="absolute top-3 right-3 p-1">
              <X className="h-5 w-5" />
            </button>
            <Sidebar />
          </div>
          <div onClick={() => setMobileOpen(false)} className="flex-1 bg-black/40" />
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-auto md:pt-0 pt-14">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
