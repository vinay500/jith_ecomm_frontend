import { useState, useEffect } from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useAdmin } from '@/context/AdminContext';
import Navbar from '@/components/Navbar';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Package, ShoppingCart, Users, TrendingUp, Truck, RotateCcw,
  Menu, X, ChevronRight
} from 'lucide-react';

const AdminLayout = () => {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const { orders, returnRequests, products, getProductStock } = useAdmin();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Badge counts — refresh every 30s
  const [badges, setBadges] = useState({ orders: 0, returns: 0, lowStock: 0 });

  const computeBadges = () => {
    const newOrders = orders.filter(o => o.status === 'confirmed').length;
    const pendingReturns = returnRequests.filter(r => r.status === 'pending').length;
    const lowStockCount = products.filter(p => (p.active !== false) && getProductStock(p.id) <= 5).length;
    setBadges({ orders: newOrders, returns: pendingReturns, lowStock: lowStockCount });
  };

  useEffect(() => {
    computeBadges();
    const interval = setInterval(computeBadges, 30000);
    return () => clearInterval(interval);
  }, [orders, returnRequests, products]);

  const navItems = [
    { label: 'Analytics', icon: LayoutDashboard, path: '/admin/dashboard', desc: 'Overview & Charts', badge: 0 },
    { label: 'Products', icon: Package, path: '/admin/productlist', desc: 'Manage catalog', badge: badges.lowStock },
    { label: 'Orders', icon: ShoppingCart, path: '/admin/orderlist', desc: 'Track & assign', badge: badges.orders },
    { label: 'Purchases', icon: TrendingUp, path: '/admin/purchaselist', desc: 'Inward & stock', badge: 0 },
    { label: 'Users & Roles', icon: Users, path: '/admin/userlist', desc: 'Create & assign', badge: 0 },
    { label: 'Delivery Team', icon: Truck, path: '/admin/delivery-team', desc: 'Manage crew', badge: 0 },
    { label: 'Returns', icon: RotateCcw, path: '/admin/returns', desc: 'Approve/reject', badge: badges.returns },
  ];

  const renderNavItem = (item: typeof navItems[0], isMobile = false) => {
    const active = pathname === item.path || (item.path !== '/admin/dashboard' && pathname.startsWith(item.path));
    return (
      <Link
        key={item.path}
        to={item.path}
        onClick={isMobile ? () => setMobileOpen(false) : undefined}
        className={`flex items-center gap-3 px-3 ${isMobile ? 'py-3' : 'py-2.5'} rounded-lg text-sm transition-all group relative
          ${active ? 'bg-brand/10 text-brand font-semibold' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}
        title={collapsed && !isMobile ? item.label : undefined}
      >
        <div className="relative shrink-0">
          <item.icon className={`h-4 w-4 ${active ? 'text-brand' : 'group-hover:text-foreground'}`} />
          {item.badge > 0 && (
            <span className="absolute -top-1.5 -right-1.5 h-4 min-w-[16px] px-0.5 rounded-full bg-destructive text-destructive-foreground text-[9px] font-bold flex items-center justify-center">
              {item.badge}
            </span>
          )}
        </div>
        {(!collapsed || isMobile) && (
          <div className="flex-1 min-w-0">
            <p className="truncate">{item.label}</p>
            {!active && !isMobile && <p className="text-[10px] text-muted-foreground truncate">{item.desc}</p>}
          </div>
        )}
        {(!collapsed || isMobile) && active && <ChevronRight className="h-3 w-3 shrink-0" />}
      </Link>
    );
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 flex">
        {/* Desktop Sidebar */}
        <aside className={`hidden lg:flex flex-col border-r border-border bg-card transition-all duration-300 ${collapsed ? 'w-[68px]' : 'w-[240px]'}`}>
          <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'} p-4 border-b border-border`}>
            {!collapsed && <h2 className="font-display font-bold text-sm">Admin Panel</h2>}
            <button onClick={() => setCollapsed(!collapsed)} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
              <Menu className="h-4 w-4" />
            </button>
          </div>
          <nav className="flex-1 py-2 space-y-0.5 px-2">
            {navItems.map(item => renderNavItem(item))}
          </nav>
          <div className="p-3 border-t border-border">
            {!collapsed ? (
              <div className="flex items-center gap-2 px-2">
                <div className="h-8 w-8 rounded-full bg-brand/10 flex items-center justify-center text-brand font-bold text-xs">
                  {user?.name?.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold truncate">{user?.name}</p>
                  <p className="text-[10px] text-muted-foreground">Admin</p>
                </div>
              </div>
            ) : (
              <div className="flex justify-center">
                <div className="h-8 w-8 rounded-full bg-brand/10 flex items-center justify-center text-brand font-bold text-xs">
                  {user?.name?.charAt(0)}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Mobile sidebar toggle */}
        <button onClick={() => setMobileOpen(true)} className="lg:hidden fixed bottom-6 left-6 z-40 h-12 w-12 rounded-full bg-brand text-primary-foreground shadow-brand flex items-center justify-center">
          <Menu className="h-5 w-5" />
          {(badges.orders + badges.returns) > 0 && (
            <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center">
              {badges.orders + badges.returns}
            </span>
          )}
        </button>

        {/* Mobile sidebar overlay */}
        <AnimatePresence>
          {mobileOpen && (
            <>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black/50 lg:hidden" onClick={() => setMobileOpen(false)} />
              <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} transition={{ type: 'spring', damping: 25 }}
                className="fixed left-0 top-0 bottom-0 z-50 w-[280px] bg-card border-r border-border flex flex-col lg:hidden">
                <div className="flex items-center justify-between p-4 border-b border-border">
                  <h2 className="font-display font-bold">Admin Panel</h2>
                  <button onClick={() => setMobileOpen(false)} className="p-1.5 rounded-lg hover:bg-muted"><X className="h-5 w-5" /></button>
                </div>
                <nav className="flex-1 py-2 space-y-0.5 px-2 overflow-y-auto">
                  {navItems.map(item => renderNavItem(item, true))}
                </nav>
                <div className="p-4 border-t border-border">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-brand/10 flex items-center justify-center text-brand font-bold text-sm">
                      {user?.name?.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate">{user?.name}</p>
                      <p className="text-xs text-muted-foreground">Admin</p>
                    </div>
                  </div>
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Main content */}
        <main className="flex-1 min-w-0 bg-background">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
