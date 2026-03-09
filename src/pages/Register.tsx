import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, validateEmail, validatePhone, validatePassword } from '@/context/AuthContext';
import { Eye, EyeOff, UserPlus, Check, X } from 'lucide-react';
import PageWrapper from '@/components/PageWrapper';
import { motion } from 'framer-motion';

const Register = () => {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (isAuthenticated) { navigate('/', { replace: true }); return null; }

  const pwChecks = [
    { label: 'At least 8 characters', valid: password.length >= 8 },
    { label: 'Contains a number', valid: /[0-9]/.test(password) },
    { label: 'Contains a special character', valid: /[!@#$%^&*(),.?":{}|<>]/.test(password) },
  ];

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'Name is required';
    if (!validateEmail(email)) e.email = 'Enter a valid email';
    if (!validatePhone(phone)) e.phone = 'Enter a valid 10-digit number';
    if (!validatePassword(password)) e.password = 'Password does not meet requirements';
    if (password !== confirmPw) e.confirmPw = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    const ok = await register(name, email, phone, password);
    setLoading(false);
    if (ok) navigate('/');
  };

  return (
    <PageWrapper>
      <div className="container max-w-md py-12 md:py-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-2xl border border-border shadow-card p-6 md:p-8 space-y-6">
          <div className="text-center">
            <h1 className="font-display text-2xl font-bold">Create Account</h1>
            <p className="text-muted-foreground text-sm mt-1">Join NC Techvastra today</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Full Name *</label>
              <input type="text" required value={name} onChange={e => { setName(e.target.value); setErrors(p => ({ ...p, name: '' })); }}
                className={`w-full h-11 px-4 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 ${errors.name ? 'border-destructive focus:ring-destructive/20' : 'border-input focus:border-brand focus:ring-brand/20'}`} />
              {errors.name && <p className="text-xs text-destructive mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Email *</label>
              <input type="email" required value={email} onChange={e => { setEmail(e.target.value); setErrors(p => ({ ...p, email: '' })); }}
                className={`w-full h-11 px-4 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 ${errors.email ? 'border-destructive focus:ring-destructive/20' : 'border-input focus:border-brand focus:ring-brand/20'}`} />
              {errors.email && <p className="text-xs text-destructive mt-1">{errors.email}</p>}
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Mobile Number *</label>
              <input type="tel" required value={phone} onChange={e => { const v = e.target.value.replace(/\D/g, '').slice(0, 10); setPhone(v); setErrors(p => ({ ...p, phone: '' })); }}
                className={`w-full h-11 px-4 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 ${errors.phone ? 'border-destructive focus:ring-destructive/20' : 'border-input focus:border-brand focus:ring-brand/20'}`}
                placeholder="10-digit mobile number" />
              {errors.phone && <p className="text-xs text-destructive mt-1">{errors.phone}</p>}
              {phone && <p className={`text-xs mt-1 ${validatePhone(phone) ? 'text-success' : 'text-muted-foreground'}`}>{validatePhone(phone) ? '✓ Valid number' : `${10 - phone.length} more digits needed`}</p>}
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Password *</label>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} required value={password} onChange={e => { setPassword(e.target.value); setErrors(p => ({ ...p, password: '' })); }}
                  className={`w-full h-11 px-4 pr-10 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 ${errors.password ? 'border-destructive focus:ring-destructive/20' : 'border-input focus:border-brand focus:ring-brand/20'}`} />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-3 text-muted-foreground">
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {password && (
                <div className="mt-2 space-y-1">
                  {pwChecks.map(c => (
                    <div key={c.label} className={`flex items-center gap-1.5 text-xs ${c.valid ? 'text-success' : 'text-muted-foreground'}`}>
                      {c.valid ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                      {c.label}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Confirm Password *</label>
              <input type="password" required value={confirmPw} onChange={e => { setConfirmPw(e.target.value); setErrors(p => ({ ...p, confirmPw: '' })); }}
                className={`w-full h-11 px-4 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 ${errors.confirmPw ? 'border-destructive focus:ring-destructive/20' : 'border-input focus:border-brand focus:ring-brand/20'}`} />
              {errors.confirmPw && <p className="text-xs text-destructive mt-1">{errors.confirmPw}</p>}
              {confirmPw && password === confirmPw && <p className="text-xs text-success mt-1">✓ Passwords match</p>}
            </div>
            <button type="submit" disabled={loading}
              className="w-full h-11 rounded-xl bg-brand text-primary-foreground font-semibold flex items-center justify-center gap-2 hover:bg-brand-dark transition-colors disabled:opacity-50">
              <UserPlus className="h-4 w-4" /> {loading ? 'Creating...' : 'Create Account'}
            </button>
          </form>
          <p className="text-sm text-center text-muted-foreground">
            Already have an account? <Link to="/login" className="text-brand font-semibold hover:underline">Sign In</Link>
          </p>
        </motion.div>
      </div>
    </PageWrapper>
  );
};

export default Register;
