import { useState } from 'react';
import { useAuth, validatePhone } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { LogIn, X, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const LoginModal = () => {
  const { requestOtp, verifyOtp, isAuthenticated } = useAuth();
  const { showLoginModal, setShowLoginModal, pendingProduct, setPendingProduct, addToCart } = useCart();

  const [step, setStep] = useState<'request' | 'verify'>('request');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleClose = () => {
    setShowLoginModal(false);
    setPendingProduct(null);
  };

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validatePhone(mobile)) {
      setError('Enter a valid 10-digit mobile number');
      return;
    }

    setLoading(true);
    const result = await requestOtp(mobile);
    setLoading(false);

    if (result.success) {
      if (result.otp) {
        window.alert(`[SMS Gateway] Your OTP is: ${result.otp}`);
      }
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
    const success = await verifyOtp(mobile, otp);
    setLoading(false);

    if (success) {
      if (pendingProduct) {
        addToCart(pendingProduct);
        setPendingProduct(null);
      }
      setShowLoginModal(false);
      setStep('request'); // reset for next time
    }
  };

  if (!showLoginModal || isAuthenticated) return null;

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
                {step === 'request' ? 'Sign In to Continue' : 'Verify Mobile'}
              </h2>
              {pendingProduct && step === 'request' && (
                <p className="text-xs text-muted-foreground mt-0.5">
                  Sign in or register to add "{pendingProduct.name}" to your cart
                </p>
              )}
            </div>
            <button onClick={handleClose} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
              <X className="h-5 w-5" />
            </button>
          </div>

          {step === 'request' ? (
            <form onSubmit={handleRequestOtp} className="space-y-4">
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

              <div className="text-xs text-muted-foreground bg-muted rounded-lg p-2.5 text-center mt-3">
                Demo: Any 10 digit number. OTP is 123456
              </div>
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

              <div className="text-center pt-2">
                <button type="button" onClick={() => setStep('request')} className="text-xs text-muted-foreground hover:text-foreground">
                  Change Mobile Number
                </button>
              </div>
            </form>
          )}

        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default LoginModal;
