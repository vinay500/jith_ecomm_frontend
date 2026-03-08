import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth, validateEmail } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { Eye, EyeOff, LogIn, X, UserPlus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const LoginModal = () => {
  const { login, register, isAuthenticated } = useAuth();
  const { showLoginModal, setShowLoginModal, pendingProduct, setPendingProduct, addToCart } = useCart();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleClose = () => {
    setShowLoginModal(false);
    setPendingProduct(null);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const ok = await login(email, password);
    setLoading(false);
    if (ok) {
      if (pendingProduct) {
        addToCart(pendingProduct);
        setPendingProduct(null);
      }
      setShowLoginModal(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const ok = await register(name, email, phone, password);
    setLoading(false);
    if (ok) {
      if (pendingProduct) {
        addToCart(pendingProduct);
        setPendingProduct(null);
      }
      setShowLoginModal(false);
    }
  };

  if (!showLoginModal) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
        onClick={handleClose}
      >
        <motion.div
          initial={{ scale: 0.95, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.95, y: 20 }}
          onClick={e => e.stopPropagation()}
          className="bg-card rounded-2xl border border-border shadow-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-lg font-bold">
                {mode === 'login' ? 'Sign In to Continue' : 'Create Account'}
              </h2>
              {pendingProduct && (
                <p className="text-xs text-muted-foreground mt-0.5">
                  Sign in to add "{pendingProduct.name}" to your cart
                </p>
              )}
            </div>
            <button onClick={handleClose} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
              <X className="h-5 w-5" />
            </button>
          </div>

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Email</label>
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                  className="w-full h-11 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                  placeholder="you@example.com" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Password</label>
                <div className="relative">
                  <input type={showPw ? 'text' : 'password'} required value={password} onChange={e => setPassword(e.target.value)}
                    className="w-full h-11 px-4 pr-10 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                    placeholder="••••••••" />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-3 text-muted-foreground">
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <button type="submit" disabled={loading}
                className="w-full h-11 rounded-xl bg-brand text-primary-foreground font-semibold flex items-center justify-center gap-2 hover:bg-brand-dark transition-colors disabled:opacity-50">
                <LogIn className="h-4 w-4" /> {loading ? 'Signing in...' : 'Sign In'}
              </button>
              <p className="text-sm text-center text-muted-foreground">
                Don't have an account?{' '}
                <button type="button" onClick={() => setMode('register')} className="text-brand font-semibold hover:underline">
                  Register
                </button>
              </p>
              <div className="text-xs text-muted-foreground bg-muted rounded-lg p-2.5 text-center">
                Demo: user@demo.com / demo123
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-3">
              <div>
                <label className="text-sm font-medium mb-1 block">Full Name</label>
                <input type="text" required value={name} onChange={e => setName(e.target.value)}
                  className="w-full h-11 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Email</label>
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                  className="w-full h-11 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Mobile</label>
                <input type="tel" required value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  className="w-full h-11 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                  placeholder="10-digit number" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Password</label>
                <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
                  className="w-full h-11 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                  placeholder="Min 8 chars, 1 number, 1 special" />
              </div>
              <button type="submit" disabled={loading}
                className="w-full h-11 rounded-xl bg-brand text-primary-foreground font-semibold flex items-center justify-center gap-2 hover:bg-brand-dark transition-colors disabled:opacity-50">
                <UserPlus className="h-4 w-4" /> {loading ? 'Creating...' : 'Create & Continue'}
              </button>
              <p className="text-sm text-center text-muted-foreground">
                Already have an account?{' '}
                <button type="button" onClick={() => setMode('login')} className="text-brand font-semibold hover:underline">
                  Sign In
                </button>
              </p>
            </form>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default LoginModal;
