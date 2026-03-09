import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, Address } from '@/context/AuthContext';
import PageWrapper from '@/components/PageWrapper';
import BackButton from '@/components/BackButton';
import CheckoutSteps from '@/components/CheckoutSteps';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Plus, Home, Briefcase, X } from 'lucide-react';

const Shipping = () => {
  const navigate = useNavigate();
  const { user, addAddress } = useAuth();
  const [selectedAddrId, setSelectedAddrId] = useState<string>(user?.addresses.find(a => a.isDefault)?.id || user?.addresses[0]?.id || '');
  const [showNewForm, setShowNewForm] = useState(false);
  const [form, setForm] = useState({ fullName: user?.name || '', address: '', city: '', state: '', pincode: '', phone: user?.phone || '', type: 'home' as 'home' | 'work' });

  const handleSelectAddr = (addr: Address) => {
    setSelectedAddrId(addr.id);
    localStorage.setItem('nc_shipping', JSON.stringify(addr));
  };

  const handleContinue = () => {
    const addr = user?.addresses.find(a => a.id === selectedAddrId);
    if (addr) {
      localStorage.setItem('nc_shipping', JSON.stringify(addr));
      navigate('/payment');
    }
  };

  const handleNewAddr = (e: React.FormEvent) => {
    e.preventDefault();
    addAddress({ ...form, isDefault: (user?.addresses.length || 0) === 0 });
    setShowNewForm(false);
    // Select the newly added address after a tick
    setTimeout(() => {
      const stored = JSON.parse(localStorage.getItem('nc_user') || '{}');
      const last = stored.addresses?.[stored.addresses.length - 1];
      if (last) { setSelectedAddrId(last.id); localStorage.setItem('nc_shipping', JSON.stringify(last)); }
    }, 100);
  };

  const handleSubmitManual = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('nc_shipping', JSON.stringify(form));
    navigate('/payment');
  };

  return (
    <PageWrapper>
      <div className="container max-w-lg py-8 md:py-10">
        <BackButton label="Back to Cart" to="/cart" />
        <CheckoutSteps currentStep={2} />
        
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <MapPin className="h-5 w-5 text-brand" />
            <h1 className="font-display text-xl font-bold">Delivery Address</h1>
          </div>

          {/* Saved addresses */}
          {user && user.addresses.length > 0 && (
            <div className="space-y-3">
              {user.addresses.map(addr => (
                <button key={addr.id} onClick={() => handleSelectAddr(addr)}
                  className={`w-full text-left p-4 rounded-xl border transition-all ${selectedAddrId === addr.id ? 'border-brand ring-2 ring-brand/20 bg-brand/5' : 'border-border hover:border-brand/50 bg-card'}`}>
                  <div className="flex items-center gap-2 mb-1">
                    {addr.type === 'home' ? <Home className="h-3.5 w-3.5 text-brand" /> : <Briefcase className="h-3.5 w-3.5 text-brand" />}
                    <span className="text-sm font-bold capitalize">{addr.type}</span>
                    {addr.isDefault && <span className="text-[10px] px-2 py-0.5 rounded-full bg-brand/10 text-brand font-bold">Default</span>}
                  </div>
                  <p className="text-sm font-medium">{addr.fullName}</p>
                  <p className="text-sm text-muted-foreground">{addr.address}, {addr.city}, {addr.state} - {addr.pincode}</p>
                  <p className="text-xs text-muted-foreground mt-1">Phone: {addr.phone}</p>
                </button>
              ))}
              
              <button onClick={() => setShowNewForm(true)} className="w-full flex items-center justify-center gap-2 h-11 rounded-xl border-2 border-dashed border-brand/30 text-brand text-sm font-semibold hover:border-brand hover:bg-brand/5 transition-colors">
                <Plus className="h-4 w-4" /> Add New Address
              </button>

              {selectedAddrId && (
                <button onClick={handleContinue} className="w-full h-11 rounded-xl bg-brand text-primary-foreground font-semibold hover:bg-brand-dark transition-colors">
                  Continue to Payment
                </button>
              )}
            </div>
          )}

          {/* New address form */}
          {(showNewForm || !user || user.addresses.length === 0) && (
            <AnimatePresence>
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="bg-card rounded-2xl border border-border shadow-card p-6">
                {showNewForm && (
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display font-bold text-sm">New Address</h2>
                    <button onClick={() => setShowNewForm(false)} className="p-1 rounded-lg hover:bg-muted"><X className="h-4 w-4" /></button>
                  </div>
                )}
                <form onSubmit={user ? handleNewAddr : handleSubmitManual} className="space-y-3">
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
                      <input type={f.type} required value={form[f.key as keyof typeof form]} onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                        className="w-full h-10 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
                    </div>
                  ))}
                  <button type="submit" className="w-full h-11 rounded-xl bg-brand text-primary-foreground font-semibold hover:bg-brand-dark transition-colors">
                    {user ? 'Save & Continue' : 'Continue to Payment'}
                  </button>
                </form>
              </motion.div>
            </AnimatePresence>
          )}
        </motion.div>
      </div>
    </PageWrapper>
  );
};

export default Shipping;
