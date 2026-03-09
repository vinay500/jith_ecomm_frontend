import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Eye, EyeOff, Mail, KeyRound, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import BackButton from '@/components/BackButton';

type Step = 'email' | 'otp' | 'reset';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const { forgotPassword, verifyOTP, resetPassword } = useAuth();
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const ok = await forgotPassword(email);
    setLoading(false);
    if (ok) setStep('otp');
  };

  const handleOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const ok = await verifyOTP(email, otp);
    setLoading(false);
    if (ok) setStep('reset');
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPw) { setError('Passwords do not match'); return; }
    if (password.length < 8) { setError('Password must be at least 8 characters'); return; }
    setLoading(true);
    const ok = await resetPassword(email, password);
    setLoading(false);
    if (ok) {
      setTimeout(() => navigate('/login'), 1500);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-card rounded-2xl border border-border shadow-card p-8 w-full max-w-md space-y-6">
        <BackButton label="Back to Login" to="/login" />
        
        <div className="text-center">
          <div className="h-14 w-14 mx-auto rounded-2xl bg-brand/10 flex items-center justify-center mb-3">
            {step === 'email' && <Mail className="h-7 w-7 text-brand" />}
            {step === 'otp' && <KeyRound className="h-7 w-7 text-brand" />}
            {step === 'reset' && <ShieldCheck className="h-7 w-7 text-brand" />}
          </div>
          <h1 className="font-display text-xl font-bold">
            {step === 'email' && 'Forgot Password'}
            {step === 'otp' && 'Verify OTP'}
            {step === 'reset' && 'Set New Password'}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {step === 'email' && 'Enter your email to receive a verification code'}
            {step === 'otp' && `Enter the OTP sent to ${email}`}
            {step === 'reset' && 'Create a strong new password'}
          </p>
        </div>

        {/* Progress */}
        <div className="flex items-center justify-center gap-2">
          {['email', 'otp', 'reset'].map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`h-2 w-8 rounded-full transition-colors ${['email', 'otp', 'reset'].indexOf(step) >= i ? 'bg-brand' : 'bg-muted'}`} />
            </div>
          ))}
        </div>

        {error && <p className="text-destructive text-sm text-center bg-destructive/10 p-2 rounded-lg">{error}</p>}

        <AnimatePresence mode="wait">
          {step === 'email' && (
            <motion.form key="email" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
              onSubmit={handleEmail} className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Email Address</label>
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                  className="w-full h-11 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" placeholder="you@example.com" />
              </div>
              <button type="submit" disabled={loading}
                className="w-full h-11 rounded-xl bg-brand text-primary-foreground font-semibold hover:bg-brand-dark transition-colors disabled:opacity-50">
                {loading ? 'Sending...' : 'Send OTP'}
              </button>
            </motion.form>
          )}

          {step === 'otp' && (
            <motion.form key="otp" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
              onSubmit={handleOTP} className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Verification Code</label>
                <input type="text" required value={otp} onChange={e => setOtp(e.target.value)} maxLength={6}
                  className="w-full h-11 px-4 rounded-lg border border-input bg-background text-sm text-center tracking-[0.5em] font-mono text-lg focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" placeholder="000000" />
                <p className="text-xs text-muted-foreground mt-2">Demo OTP: <span className="font-mono font-bold text-brand">123456</span></p>
              </div>
              <button type="submit" disabled={loading}
                className="w-full h-11 rounded-xl bg-brand text-primary-foreground font-semibold hover:bg-brand-dark transition-colors disabled:opacity-50">
                {loading ? 'Verifying...' : 'Verify OTP'}
              </button>
            </motion.form>
          )}

          {step === 'reset' && (
            <motion.form key="reset" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
              onSubmit={handleReset} className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">New Password</label>
                <div className="relative">
                  <input type={showPw ? 'text' : 'password'} required value={password} onChange={e => setPassword(e.target.value)}
                    className="w-full h-11 px-4 pr-10 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-3 text-muted-foreground">
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Confirm New Password</label>
                <input type="password" required value={confirmPw} onChange={e => setConfirmPw(e.target.value)}
                  className="w-full h-11 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
              </div>
              <button type="submit" disabled={loading}
                className="w-full h-11 rounded-xl bg-brand text-primary-foreground font-semibold hover:bg-brand-dark transition-colors disabled:opacity-50">
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        <p className="text-sm text-center text-muted-foreground">
          Remember your password? <Link to="/login" className="text-brand font-semibold hover:underline">Sign In</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default ForgotPassword;
