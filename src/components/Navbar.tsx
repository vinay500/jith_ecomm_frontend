import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, Menu, X, LogOut, Package, LayoutDashboard, Truck, ChevronDown, CreditCard } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import SearchAutocomplete from '@/components/SearchAutocomplete';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const { totalItems } = useCart();
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-secondary/95 backdrop-blur-xl">
      <div className="container flex h-16 items-center gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="h-9 w-9 rounded-xl bg-gradient-brand flex items-center justify-center font-display font-bold text-secondary text-sm shadow-brand group-hover:scale-105 transition-transform">NC</div>
          <div className="hidden sm:block">
            <span className="font-display font-bold text-lg text-secondary-foreground tracking-tight">Techvastra</span>
            <p className="text-[9px] text-secondary-foreground/40 font-medium -mt-1 tracking-wider">PREMIUM TECH</p>
          </div>
        </Link>

        {/* Search */}
        <SearchAutocomplete className="flex-1 max-w-2xl hidden md:block" />

        {/* Right actions */}
        <div className="flex items-center gap-1 sm:gap-2 ml-auto">
          <Link to="/cart" className="relative flex items-center gap-1.5 px-3 py-2 rounded-xl text-secondary-foreground hover:bg-sidebar-accent transition-colors">
            <ShoppingCart className="h-5 w-5" />
            <span className="hidden sm:inline text-sm font-medium">Cart</span>
            {totalItems > 0 && (
              <motion.span key={totalItems} initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-brand text-[10px] font-bold flex items-center justify-center text-primary-foreground animate-bounce-once shadow-brand">
                {totalItems}
              </motion.span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="relative">
              <button onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-secondary-foreground hover:bg-sidebar-accent transition-colors">
                <div className="h-7 w-7 rounded-full bg-brand/20 flex items-center justify-center text-brand text-xs font-bold">
                  {user?.name?.charAt(0)}
                </div>
                <span className="hidden sm:inline text-sm font-medium truncate max-w-[80px]">{user?.name?.split(' ')[0]}</span>
                <ChevronDown className="h-3 w-3 hidden sm:block" />
              </button>
              <AnimatePresence>
                {userMenuOpen && (
                  <motion.div initial={{ opacity: 0, y: -4, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4, scale: 0.97 }}
                    className="absolute right-0 top-full mt-2 w-52 rounded-2xl border border-border bg-card shadow-premium overflow-hidden z-50"
                    onMouseLeave={() => setUserMenuOpen(false)}>
                    <div className="px-4 py-3 border-b border-border bg-muted/50">
                      <p className="text-sm font-bold truncate">{user?.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                    </div>
                    <div className="py-1">
                      <Link to="/profile" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-muted transition-colors">
                        <User className="h-4 w-4 text-muted-foreground" /> Profile
                      </Link>
                      <Link to="/myorders" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-muted transition-colors">
                        <Package className="h-4 w-4 text-muted-foreground" /> My Orders
                      </Link>
                      <Link to="/mypayments" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-muted transition-colors">
                        <CreditCard className="h-4 w-4 text-muted-foreground" /> My Payments
                      </Link>
                      {user?.role === 'admin' && (
                        <Link to="/admin/dashboard" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-muted transition-colors text-brand">
                          <LayoutDashboard className="h-4 w-4" /> Admin Dashboard
                        </Link>
                      )}
                      {user?.role === 'admin' && (
                        <Link to="/admin/paymentlist" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-muted transition-colors text-brand">
                          <CreditCard className="h-4 w-4" /> All Payments
                        </Link>
                      )}
                      {user?.role === 'delivery' && (
                        <Link to="/delivery/dashboard" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-muted transition-colors text-brand">
                          <Truck className="h-4 w-4" /> Delivery Dashboard
                        </Link>
                      )}
                    </div>
                    <div className="border-t border-border py-1">
                      <button onClick={handleLogout} className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-destructive/10 transition-colors w-full text-left text-destructive">
                        <LogOut className="h-4 w-4" /> Sign Out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link to="/login" className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand/10 text-brand hover:bg-brand/20 transition-colors font-semibold text-sm">
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">Login</span>
            </Link>
          )}

          <button className="md:hidden p-2 text-secondary-foreground" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Category bar */}
      <div className="hidden md:block bg-secondary/50 border-t border-white/5">
        <div className="container flex items-center gap-8 h-10 text-sm">
          <Link to="/" className="flex items-center gap-1.5 text-secondary-foreground/60 hover:text-brand transition-colors font-medium">
            <Menu className="h-3.5 w-3.5" /> All
          </Link>
          <Link to="/?category=earphones" className="text-secondary-foreground/60 hover:text-brand transition-colors">🎧 Earphones</Link>
          <Link to="/?category=massagers" className="text-secondary-foreground/60 hover:text-brand transition-colors">💆 Massagers</Link>
          <Link to="/deals" className="text-brand font-semibold">🔥 Deals</Link>
          <Link to="/new-arrivals" className="text-secondary-foreground/60 hover:text-brand transition-colors">✨ New</Link>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden bg-secondary border-t border-white/5">
            <div className="p-4 space-y-3">
              <SearchAutocomplete onClose={() => setMobileMenuOpen(false)} />
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link to="/?category=earphones" className="flex items-center gap-2 px-4 py-3 rounded-xl bg-sidebar-accent text-secondary-foreground text-sm font-medium" onClick={() => setMobileMenuOpen(false)}>🎧 Earphones</Link>
                <Link to="/?category=massagers" className="flex items-center gap-2 px-4 py-3 rounded-xl bg-sidebar-accent text-secondary-foreground text-sm font-medium" onClick={() => setMobileMenuOpen(false)}>💆 Massagers</Link>
                <Link to="/deals" className="flex items-center gap-2 px-4 py-3 rounded-xl bg-sidebar-accent text-secondary-foreground text-sm font-medium" onClick={() => setMobileMenuOpen(false)}>🔥 Deals</Link>
                <Link to="/new-arrivals" className="flex items-center gap-2 px-4 py-3 rounded-xl bg-sidebar-accent text-secondary-foreground text-sm font-medium" onClick={() => setMobileMenuOpen(false)}>✨ New</Link>
              </div>
              {isAuthenticated && (
                <div className="space-y-1 pt-2 border-t border-white/5">
                  <Link to="/myorders" className="flex items-center gap-2 px-4 py-2.5 text-secondary-foreground text-sm rounded-xl hover:bg-sidebar-accent" onClick={() => setMobileMenuOpen(false)}>📦 My Orders</Link>
                  <Link to="/profile" className="flex items-center gap-2 px-4 py-2.5 text-secondary-foreground text-sm rounded-xl hover:bg-sidebar-accent" onClick={() => setMobileMenuOpen(false)}>👤 Profile</Link>
                  {user?.role === 'admin' && <Link to="/admin/dashboard" className="flex items-center gap-2 px-4 py-2.5 text-brand text-sm font-semibold rounded-xl hover:bg-sidebar-accent" onClick={() => setMobileMenuOpen(false)}>🛠️ Admin</Link>}
                  {user?.role === 'delivery' && <Link to="/delivery/dashboard" className="flex items-center gap-2 px-4 py-2.5 text-brand text-sm font-semibold rounded-xl hover:bg-sidebar-accent" onClick={() => setMobileMenuOpen(false)}>🚚 Delivery</Link>}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
