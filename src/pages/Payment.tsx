import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageWrapper from '@/components/PageWrapper';
import BackButton from '@/components/BackButton';
import CheckoutSteps from '@/components/CheckoutSteps';
import { motion } from 'framer-motion';
import { CreditCard, Banknote } from 'lucide-react';

const Payment = () => {
  const navigate = useNavigate();
  const [method, setMethod] = useState<'online' | 'cod'>('online');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('nc_payment', method);
    navigate('/placeorder');
  };

  return (
    <PageWrapper>
      <div className="container max-w-lg py-10">
        <BackButton label="Back to Shipping" to="/shipping" />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-2xl border border-border shadow-card p-8 space-y-6">
          <h1 className="font-display text-xl font-bold">Payment Method</h1>
          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              { value: 'online' as const, label: 'Online Payment (Razorpay)', desc: 'UPI, Cards, Netbanking', icon: CreditCard },
              { value: 'cod' as const, label: 'Cash on Delivery', desc: 'Pay when you receive', icon: Banknote },
            ].map(opt => (
              <label key={opt.value} className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all ${method === opt.value ? 'border-brand bg-brand/5 ring-2 ring-brand/20' : 'border-border hover:border-brand/50'}`}>
                <input type="radio" name="payment" value={opt.value} checked={method === opt.value} onChange={() => setMethod(opt.value)} className="accent-brand" />
                <opt.icon className="h-5 w-5 text-brand shrink-0" />
                <div>
                  <p className="font-semibold text-sm">{opt.label}</p>
                  <p className="text-xs text-muted-foreground">{opt.desc}</p>
                </div>
              </label>
            ))}
            <button type="submit" className="w-full h-11 rounded-xl bg-brand text-primary-foreground font-semibold hover:bg-brand-dark transition-colors">
              Continue to Review
            </button>
          </form>
        </motion.div>
      </div>
    </PageWrapper>
  );
};

export default Payment;
