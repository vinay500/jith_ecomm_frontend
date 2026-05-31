import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth, validatePhone } from '@/context/AuthContext';
import { LogIn, ArrowRight } from 'lucide-react';
import PageWrapper from '@/components/PageWrapper';
import { motion } from 'framer-motion';

const Login = () => {
  const { requestOtp, verifyOtp, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  const [step, setStep] = useState<'request' | 'verify'>('request');
  const [mobile, setMobile] = useState('');
  const [lastRequestedMobile, setLastRequestedMobile] = useState(''); // NEW: Remember target number
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    if (user?.role === 'admin') { navigate('/admin/dashboard', { replace: true }); return null; }
    if (user?.role === 'delivery') { navigate('/delivery/dashboard', { replace: true }); return null; }
    navigate(redirect, { replace: true }); return null;
  }

  const handleRequestOtp = async (inputMobile: string) => {
    setError('');

    if (!validatePhone(inputMobile)) {
      setError('Enter a valid 10-digit mobile number');
      return;
    }

    setLoading(true);
    const result = await requestOtp(inputMobile);
    setLoading(false);

    if (result.success) {
      if (result.otp) {
        window.alert(`[SMS Gateway] Your OTP is: ${result.otp}`);
      }
      setLastRequestedMobile(inputMobile); // Remember for verification
      setMobile(''); // Clear input mobile
      setOtp(''); // Clear input otp
      setStep('verify');
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (otp.length !== 6) {
      setError('Enter a valid 6-digit OTP');
      return;
    }

    setLoading(true);
    const success = await verifyOtp(lastRequestedMobile, otp);
    setLoading(false);
    if (!success) {
      setOtp(''); // Clear OTP on failure too
    }
  };

  return (
    <PageWrapper>
      <div className="container max-w-md py-12 md:py-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-2xl border border-border shadow-card p-6 md:p-8 space-y-6">
          <div className="text-center">
            <h1 className="font-display text-2xl font-bold">
              {step === 'request' ? 'Welcome Back' : 'Verify Mobile'}
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              {step === 'request' ? 'Sign in or register to NC Techvastra' : `Enter the OTP sent to +91 ${lastRequestedMobile}`}
            </p>
          </div>

          {step === 'request' ? (
            <form onSubmit={(e) => { e.preventDefault(); handleRequestOtp(mobile); }} className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Mobile Number</label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 border border-r-0 border-input rounded-l-lg bg-muted text-muted-foreground text-sm">+91</span>
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={e => { const v = e.target.value.replace(/\D/g, '').slice(0, 10); setMobile(v); setError(''); }}
                    className={`w-full h-11 px-4 rounded-r-lg border bg-background text-sm focus:outline-none focus:ring-2 transition-colors ${error ? 'border-destructive focus:ring-destructive/20' : 'border-input focus:border-brand focus:ring-brand/20'}`}
                    placeholder="9000000000"
                  />
                </div>
                {error && <p className="text-xs text-destructive mt-1">{error}</p>}
              </div>

              <button type="submit" disabled={loading}
                className="w-full h-11 rounded-xl bg-brand text-primary-foreground font-semibold flex items-center justify-center gap-2 hover:bg-brand-dark transition-colors disabled:opacity-50">
                {loading ? 'Sending OTP...' : 'Send OTP'} <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">One Time Password (OTP)</label>
                <input
                  type="text"
                  required
                  value={otp}
                  onChange={e => { const v = e.target.value.replace(/\D/g, '').slice(0, 6); setOtp(v); setError(''); }}
                  className={`w-full h-11 px-4 text-center tracking-[0.5em] text-lg rounded-lg border bg-background focus:outline-none focus:ring-2 transition-colors ${error ? 'border-destructive focus:ring-destructive/20' : 'border-input focus:border-brand focus:ring-brand/20'}`}
                  placeholder="------"
                />
                {error && <p className="text-xs text-destructive mt-1">{error}</p>}
              </div>

              <button type="submit" disabled={loading}
                className="w-full h-11 rounded-xl bg-brand text-primary-foreground font-semibold flex items-center justify-center gap-2 hover:bg-brand-dark transition-colors disabled:opacity-50">
                <LogIn className="h-4 w-4" /> {loading ? 'Verifying...' : 'Verify & Sign In'}
              </button>

              <div className="flex items-center justify-between pt-2">
                <button type="button" onClick={() => { setStep('request'); setMobile(''); setOtp(''); }} className="text-xs text-muted-foreground hover:text-foreground">
                  Change Mobile Number
                </button>
                <button type="button" onClick={() => handleRequestOtp(lastRequestedMobile)} disabled={loading} className="text-xs text-brand font-semibold hover:text-brand-dark disabled:opacity-50">
                  Resend OTP
                </button>
              </div>
            </form>
          )}

          <div className="text-center space-y-3 pt-4 border-t border-border">
            <div className="text-xs text-muted-foreground bg-muted rounded-lg p-3 space-y-1">
              <p className="font-semibold">Demo Information:</p>
              <p>Type any 10-digit number to register/login.</p>
              <p>The OTP is always `123456` in local environments.</p>
            </div>
          </div>
        </motion.div>
      </div>
    </PageWrapper>
  );
};

export default Login;
