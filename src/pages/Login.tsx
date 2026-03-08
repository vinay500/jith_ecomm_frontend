import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import PageWrapper from '@/components/PageWrapper';
import { motion } from 'framer-motion';

const Login = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    navigate(redirect, { replace: true });
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const ok = await login(email, password);
    setLoading(false);
    if (ok) navigate(redirect, { replace: true });
  };

  return (
    <PageWrapper>
      <div className="container max-w-md py-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-2xl border border-border shadow-card p-8 space-y-6">
          <div className="text-center">
            <h1 className="font-display text-2xl font-bold">Welcome Back</h1>
            <p className="text-muted-foreground text-sm mt-1">Sign in to your NC Techvastra account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Email</label>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                className="w-full h-11 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" placeholder="you@example.com" />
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
          </div>
        </motion.div>
      </div>
    </PageWrapper>
  );
};

export default Login;
