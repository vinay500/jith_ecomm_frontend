import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, User, Menu, X, LogOut, Package, LayoutDashboard, Truck, ChevronDown } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { mockProducts } from '@/mockData/products';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const { totalItems } = useCart();
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const suggestions = searchQuery.length > 1
    ? mockProducts.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 5)
    : [];

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    navigate('/');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setShowSuggestions(false);
      setMobileMenuOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-secondary">
      <div className="container flex h-16 items-center gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="h-8 w-8 rounded-lg bg-gradient-brand flex items-center justify-center font-display font-bold text-secondary text-sm">NC</div>
          <span className="font-display font-bold text-lg text-secondary-foreground hidden sm:block">Techvastra</span>
        </Link>

        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-2xl hidden md:block">
          <div className="relative flex items-center">
            <input
              type="text"
              placeholder="Search earphones, massagers & more..."
              className="w-full h-10 rounded-lg bg-surface-elevated pl-4 pr-10 text-sm text-foreground placeholder:text-muted-foreground border border-transparent focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 transition-all"
              value={searchQuery}
              onChange={e => { setSearchQuery(e.target.value); setShowSuggestions(true); }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
            />
            <button type="submit" className="absolute right-3 text-muted-foreground hover:text-brand transition-colors">
              <Search className="h-4 w-4" />
            </button>
          </div>
          <AnimatePresence>
            {showSuggestions && suggestions.length > 0 && (
              <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                className="absolute top-full mt-1 w-full rounded-lg border border-border bg-card shadow-card-hover overflow-hidden">
                {suggestions.map(p => (
                  <Link key={p.id} to={`/product/${p.id}`}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted transition-colors"
                    onClick={() => { setSearchQuery(''); setShowSuggestions(false); }}>
                    <img src={p.image} alt={p.name} className="h-8 w-8 rounded object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{p.name}</p>
                      <p className="text-xs text-muted-foreground">₹{p.sellingPrice.toLocaleString()}</p>
                    </div>
                  </Link>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </form>

        {/* Right actions */}
        <div className="flex items-center gap-1 sm:gap-2 ml-auto">
          <Link to="/cart" className="relative flex items-center gap-1.5 px-3 py-2 rounded-lg text-secondary-foreground hover:bg-sidebar-accent transition-colors">
            <ShoppingCart className="h-5 w-5" />
            <span className="hidden sm:inline text-sm font-medium">Cart</span>
            {totalItems > 0 && (
              <motion.span key={totalItems} initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-brand text-[10px] font-bold flex items-center justify-center text-primary-foreground">
                {totalItems}
              </motion.span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="relative">
              <button onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-secondary-foreground hover:bg-sidebar-accent transition-colors">
                <User className="h-5 w-5" />
                <span className="hidden sm:inline text-sm font-medium truncate max-w-[80px]">{user?.name?.split(' ')[0]}</span>
                <ChevronDown className="h-3 w-3 hidden sm:block" />
              </button>
              <AnimatePresence>
                {userMenuOpen && (
                  <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                    className="absolute right-0 top-full mt-1 w-48 rounded-lg border border-border bg-card shadow-card-hover overflow-hidden z-50"
                    onMouseLeave={() => setUserMenuOpen(false)}>
                    <div className="px-4 py-3 border-b border-border">
                      <p className="text-sm font-semibold truncate">{user?.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                    </div>
                    <Link to="/profile" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-muted transition-colors">
                      <User className="h-4 w-4" /> Profile
                    </Link>
                    <Link to="/myorders" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-muted transition-colors">
                      <Package className="h-4 w-4" /> My Orders
                    </Link>
                    {user?.role === 'admin' && (
                      <Link to="/admin/dashboard" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-muted transition-colors text-brand">
                        <LayoutDashboard className="h-4 w-4" /> Admin Dashboard
                      </Link>
                    )}
                    {user?.role === 'delivery' && (
                      <Link to="/delivery/dashboard" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-muted transition-colors text-brand">
                        <Truck className="h-4 w-4" /> Delivery Dashboard
                      </Link>
                    )}
                    <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-muted transition-colors w-full text-left text-destructive border-t border-border">
                      <LogOut className="h-4 w-4" /> Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link to="/login" className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-secondary-foreground hover:bg-sidebar-accent transition-colors">
              <User className="h-5 w-5" />
              <span className="hidden sm:inline text-sm font-medium">Login</span>
            </Link>
          )}

          <button className="md:hidden p-2 text-secondary-foreground" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Category bar */}
      <div className="hidden md:block bg-secondary border-t border-sidebar-border">
        <div className="container flex items-center gap-6 h-10 text-sm">
          <Link to="/" className="flex items-center gap-1 text-secondary-foreground/80 hover:text-brand transition-colors font-medium">
            <Menu className="h-3.5 w-3.5" /> All Categories
          </Link>
          <Link to="/?category=earphones" className="text-secondary-foreground/80 hover:text-brand transition-colors">🎧 Earphones</Link>
          <Link to="/?category=massagers" className="text-secondary-foreground/80 hover:text-brand transition-colors">💆 Massagers</Link>
          <Link to="/deals" className="text-secondary-foreground/80 hover:text-brand transition-colors">🔥 Today's Deals</Link>
          <Link to="/new-arrivals" className="text-secondary-foreground/80 hover:text-brand transition-colors">✨ New Arrivals</Link>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
            className="md:hidden overflow-hidden bg-secondary border-t border-sidebar-border">
            <div className="p-4 space-y-3">
              <form onSubmit={handleSearchSubmit} className="relative">
                <input type="text" placeholder="Search..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                  className="w-full h-10 rounded-lg bg-surface-elevated pl-4 pr-10 text-sm border border-transparent focus:border-brand focus:outline-none" />
                <button type="submit" className="absolute right-3 top-3 text-muted-foreground">
                  <Search className="h-4 w-4" />
                </button>
              </form>
              {/* Mobile search suggestions */}
              {searchQuery.length > 1 && suggestions.length > 0 && (
                <div className="rounded-lg border border-border bg-card overflow-hidden">
                  {suggestions.slice(0, 3).map(p => (
                    <Link key={p.id} to={`/product/${p.id}`}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted transition-colors border-b border-border last:border-0"
                      onClick={() => { setSearchQuery(''); setMobileMenuOpen(false); }}>
                      <img src={p.image} alt={p.name} className="h-8 w-8 rounded object-cover" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{p.name}</p>
                        <p className="text-xs text-muted-foreground">₹{p.sellingPrice.toLocaleString()}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
              <Link to="/?category=earphones" className="block py-2 text-secondary-foreground" onClick={() => setMobileMenuOpen(false)}>🎧 Earphones</Link>
              <Link to="/?category=massagers" className="block py-2 text-secondary-foreground" onClick={() => setMobileMenuOpen(false)}>💆 Massagers</Link>
              <Link to="/deals" className="block py-2 text-secondary-foreground" onClick={() => setMobileMenuOpen(false)}>🔥 Today's Deals</Link>
              <Link to="/new-arrivals" className="block py-2 text-secondary-foreground" onClick={() => setMobileMenuOpen(false)}>✨ New Arrivals</Link>
              {isAuthenticated && (
                <>
                  <Link to="/myorders" className="block py-2 text-secondary-foreground" onClick={() => setMobileMenuOpen(false)}>📦 My Orders</Link>
                  <Link to="/profile" className="block py-2 text-secondary-foreground" onClick={() => setMobileMenuOpen(false)}>👤 Profile</Link>
                  {user?.role === 'admin' && <Link to="/admin/dashboard" className="block py-2 text-brand font-semibold" onClick={() => setMobileMenuOpen(false)}>🛠️ Admin Dashboard</Link>}
                  {user?.role === 'delivery' && <Link to="/delivery/dashboard" className="block py-2 text-brand font-semibold" onClick={() => setMobileMenuOpen(false)}>🚚 Delivery Dashboard</Link>}
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
