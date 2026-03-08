import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ShoppingCart, User, Menu, X, ChevronDown } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { mockProducts } from '@/mockData/products';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const { totalItems } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const suggestions = searchQuery.length > 1
    ? mockProducts.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 5)
    : [];

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-secondary">
      <div className="container flex h-16 items-center gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="h-8 w-8 rounded-lg bg-gradient-brand flex items-center justify-center font-display font-bold text-secondary text-sm">NC</div>
          <span className="font-display font-bold text-lg text-secondary-foreground hidden sm:block">
            Techvastra
          </span>
        </Link>

        {/* Search */}
        <div className="relative flex-1 max-w-2xl hidden md:block">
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
            <Search className="absolute right-3 h-4 w-4 text-muted-foreground" />
          </div>
          <AnimatePresence>
            {showSuggestions && suggestions.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="absolute top-full mt-1 w-full rounded-lg border border-border bg-card shadow-card-hover overflow-hidden"
              >
                {suggestions.map(p => (
                  <Link
                    key={p.id}
                    to={`/product/${p.id}`}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted transition-colors"
                    onClick={() => { setSearchQuery(''); setShowSuggestions(false); }}
                  >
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
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-1 sm:gap-2 ml-auto">
          <Link
            to="/cart"
            className="relative flex items-center gap-1.5 px-3 py-2 rounded-lg text-secondary-foreground hover:bg-sidebar-accent transition-colors"
          >
            <ShoppingCart className="h-5 w-5" />
            <span className="hidden sm:inline text-sm font-medium">Cart</span>
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-brand text-[10px] font-bold flex items-center justify-center text-primary-foreground">
                {totalItems}
              </span>
            )}
          </Link>
          <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-secondary-foreground hover:bg-sidebar-accent transition-colors">
            <User className="h-5 w-5" />
            <span className="hidden sm:inline text-sm font-medium">Login</span>
          </button>
          <button
            className="md:hidden p-2 text-secondary-foreground"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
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
          <span className="text-secondary-foreground/60">Today's Deals</span>
          <span className="text-secondary-foreground/60">New Arrivals</span>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            className="md:hidden overflow-hidden bg-secondary border-t border-sidebar-border"
          >
            <div className="p-4 space-y-3">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search..."
                  className="w-full h-10 rounded-lg bg-surface-elevated pl-4 pr-10 text-sm border border-transparent focus:border-brand focus:outline-none"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                />
                <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
              </div>
              <Link to="/?category=earphones" className="block py-2 text-secondary-foreground" onClick={() => setMobileMenuOpen(false)}>🎧 Earphones</Link>
              <Link to="/?category=massagers" className="block py-2 text-secondary-foreground" onClick={() => setMobileMenuOpen(false)}>💆 Massagers</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
