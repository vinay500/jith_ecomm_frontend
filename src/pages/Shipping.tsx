import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageWrapper from '@/components/PageWrapper';
import BackButton from '@/components/BackButton';
import CheckoutSteps from '@/components/CheckoutSteps';
import { motion } from 'framer-motion';
import { MapPin } from 'lucide-react';

const Shipping = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', address: '', city: '', state: '', pincode: '', phone: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('nc_shipping', JSON.stringify(form));
    navigate('/payment');
  };

  const update = (key: string, val: string) => setForm(prev => ({ ...prev, [key]: val }));

  return (
    <PageWrapper>
      <div className="container max-w-lg py-10">
        <BackButton label="Back to Cart" to="/cart" />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-2xl border border-border shadow-card p-8 space-y-6">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-brand" />
            <h1 className="font-display text-xl font-bold">Shipping Address</h1>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              { key: 'fullName', label: 'Full Name', type: 'text' },
              { key: 'address', label: 'Address', type: 'text' },
              { key: 'city', label: 'City', type: 'text' },
              { key: 'state', label: 'State', type: 'text' },
              { key: 'pincode', label: 'PIN Code', type: 'text' },
              { key: 'phone', label: 'Phone Number', type: 'tel' },
            ].map(f => (
              <div key={f.key}>
                <label className="text-sm font-medium mb-1 block">{f.label}</label>
                <input type={f.type} required value={form[f.key as keyof typeof form]} onChange={e => update(f.key, e.target.value)}
                  className="w-full h-11 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
              </div>
            ))}
            <button type="submit" className="w-full h-11 rounded-xl bg-brand text-primary-foreground font-semibold hover:bg-brand-dark transition-colors">
              Continue to Payment
            </button>
          </form>
        </motion.div>
      </div>
    </PageWrapper>
  );
};

export default Shipping;
