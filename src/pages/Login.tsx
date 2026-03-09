import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth, validateEmail } from '@/context/AuthContext';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import PageWrapper from '@/components/PageWrapper';
import { motion } from 'framer-motion';

const Login = () => {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (isAuthenticated) {
    if (user?.role === 'admin') { navigate('/admin/dashboard', { replace: true }); return null; }
    if (user?.role === 'delivery') { navigate('/delivery/dashboard', { replace: true }); return null; }
    navigate(redirect, { replace: true }); return null;
  }

  const validate = () => {
    const e: Record<string, string> = {};
    if (!validateEmail(email)) e.email = 'Enter a valid email address';
    if (!password) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    const ok = await login(email, password, rememberMe);
    setLoading(false);
    if (ok) {
      const stored = JSON.parse(localStorage.getItem('nc_user') || '{}');
      if (stored.role === 'admin') navigate('/admin/dashboard', { replace: true });
      else if (stored.role === 'delivery') navigate('/delivery/dashboard', { replace: true });
      else navigate(redirect, { replace: true });
    }
  };

  return (
    <PageWrapper>
      <div className="container max-w-md py-12 md:py-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-2xl border border-border shadow-card p-6 md:p-8 space-y-6">
          <div className="text-center">
            <h1 className="font-display text-2xl font-bold">Welcome Back</h1>
            <p className="text-muted-foreground text-sm mt-1">Sign in to your NC Techvastra account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Email</label>
              <input type="email" required value={email} onChange={e => { setEmail(e.target.value); setErrors(p => ({ ...p, email: '' })); }}
                className={`w-full h-11 px-4 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 transition-colors ${errors.email ? 'border-destructive focus:ring-destructive/20' : 'border-input focus:border-brand focus:ring-brand/20'}`}
                placeholder="you@example.com" />
              {errors.email && <p className="text-xs text-destructive mt-1">{errors.email}</p>}
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-sm font-medium">Password</label>
                <Link to="/forgot-password" className="text-xs text-brand hover:underline">Forgot Password?</Link>
              </div>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} required value={password} onChange={e => { setPassword(e.target.value); setErrors(p => ({ ...p, password: '' })); }}
                  className={`w-full h-11 px-4 pr-10 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 transition-colors ${errors.password ? 'border-destructive focus:ring-destructive/20' : 'border-input focus:border-brand focus:ring-brand/20'}`}
                  placeholder="••••••••" />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-3 text-muted-foreground hover:text-foreground transition-colors">
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-destructive mt-1">{errors.password}</p>}
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={rememberMe} onChange={e => setRememberMe(e.target.checked)} className="rounded border-border accent-brand" />
              <span className="text-sm">Remember me</span>
            </label>

            <button type="submit" disabled={loading}
              className="w-full h-11 rounded-xl bg-brand text-primary-foreground font-semibold flex items-center justify-center gap-2 hover:bg-brand-dark transition-colors disabled:opacity-50">
              <LogIn className="h-4 w-4" /> {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="text-center space-y-3">
            <p className="text-sm text-muted-foreground">
              Don't have an account? <Link to="/register" className="text-brand font-semibold hover:underline">Register</Link>
            </p>
            <div className="text-xs text-muted-foreground bg-muted rounded-lg p-3 space-y-1">
              <p className="font-semibold">Demo Credentials:</p>
              <p>User: user@demo.com / demo123</p>
              <p>Admin: admin@demo.com / admin123</p>
              <p>Delivery: delivery@demo.com / delivery123</p>
            </div>
            <div className="flex gap-2 justify-center text-xs">
              <Link to="/admin/login" className="text-brand hover:underline">Admin Login →</Link>
              <span className="text-muted-foreground">|</span>
              <Link to="/delivery/login" className="text-brand hover:underline">Delivery Login →</Link>
            </div>
          </div>
        </motion.div>
      </div>
    </PageWrapper>
  );
};

export default Login;
