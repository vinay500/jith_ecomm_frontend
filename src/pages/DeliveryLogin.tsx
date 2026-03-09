import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Eye, EyeOff, Truck, LogIn } from 'lucide-react';
import { motion } from 'framer-motion';

const DeliveryLogin = () => {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (user?.role === 'delivery') { navigate('/delivery/dashboard', { replace: true }); return null; }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const ok = await login(email, password);
    setLoading(false);
    if (ok) {
      const stored = JSON.parse(localStorage.getItem('nc_user') || '{}');
      if (stored.role === 'delivery') {
        navigate('/delivery/dashboard', { replace: true });
      } else {
        setError('Access denied. Delivery personnel credentials required.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-secondary flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-card rounded-2xl border border-border shadow-2xl p-8 w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="h-16 w-16 mx-auto rounded-2xl bg-brand/10 flex items-center justify-center mb-4">
            <Truck className="h-8 w-8 text-brand" />
          </div>
          <h1 className="font-display text-2xl font-bold">Delivery Partner Login</h1>
          <p className="text-muted-foreground text-sm mt-1">NC Techvastra Delivery Portal</p>
        </div>

        {error && <p className="text-destructive text-sm text-center bg-destructive/10 p-2 rounded-lg">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1 block">Email</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
              className="w-full h-11 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" placeholder="delivery@demo.com" />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Password</label>
            <div className="relative">
              <input type={showPw ? 'text' : 'password'} required value={password} onChange={e => setPassword(e.target.value)}
                className="w-full h-11 px-4 pr-10 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" placeholder="••••••••" />
              <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-3 text-muted-foreground">
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading}
            className="w-full h-11 rounded-xl bg-brand text-primary-foreground font-semibold flex items-center justify-center gap-2 hover:bg-brand-dark transition-colors disabled:opacity-50">
            <LogIn className="h-4 w-4" /> {loading ? 'Signing in...' : 'Delivery Sign In'}
          </button>
        </form>

        <div className="text-center space-y-2">
          <div className="text-xs text-muted-foreground bg-muted rounded-lg p-3">
            <p className="font-semibold mb-1">Demo: delivery@demo.com / delivery123</p>
          </div>
          <Link to="/login" className="text-sm text-brand hover:underline">← Customer Login</Link>
        </div>
      </motion.div>
    </div>
  );
};

export default DeliveryLogin;
