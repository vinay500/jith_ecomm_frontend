import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, Address } from '@/context/AuthContext';
import PageWrapper from '@/components/PageWrapper';
import BackButton from '@/components/BackButton';
import CheckoutSteps from '@/components/CheckoutSteps';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Plus, Home, Briefcase, X, CheckCircle2, AlertCircle, Loader2, Clock } from 'lucide-react';
import api from '@/services/api';
import { INDIA_STATES } from '@/constants/indiaStates';

const Shipping = () => {
  const navigate = useNavigate();
  const { user, addAddress } = useAuth();
  const [selectedAddrId, setSelectedAddrId] = useState<number | ''>(user?.addresses.find(a => a.isDefault)?.id || user?.addresses[0]?.id || '');
  const [showNewForm, setShowNewForm] = useState(false);
  const [form, setForm] = useState({
    fullName: user?.name || '',
    phone: user?.mobile || '',
    addressLine1: '',
    addressLine2: '',
    landmark: '',
    city: '',
    state: '',
    pincode: '',
    type: 'home' as string
  });

  const [serviceability, setServiceability] = useState<{ serviceable: boolean; message: string; loading: boolean; expectedDelivery?: string } | null>(null);

  const checkServiceability = async (pincode: string) => {
    if (pincode.length !== 6) {
      setServiceability(null);
      return;
    }

    setServiceability({ serviceable: false, message: '', loading: true });
    try {
      const res = await api.get(`/shipments/pincode/${pincode}`);
      if (res.data.success) {
        setServiceability({
          serviceable: res.data.data.serviceable,
          message: res.data.data.message || (res.data.data.serviceable ? 'Standard Delivery Available' : 'Delivery not possible to this area'),
          expectedDelivery: res.data.data.expected_delivery_date,
          loading: false
        });
      }
    } catch (err) {
      setServiceability({
        serviceable: false,
        message: 'Could not verify serviceability',
        loading: false
      });
    }
  };

  useEffect(() => {
    // Check serviceability for the initially selected address
    const defaultAddr = user?.addresses.find(a => a.id === selectedAddrId);
    if (defaultAddr) {
      checkServiceability(defaultAddr.pincode);
    }
  }, []);

  const handleSelectAddr = (addr: Address) => {
    setSelectedAddrId(addr.id);
    localStorage.setItem('nc_shipping', JSON.stringify(addr));
    checkServiceability(addr.pincode);
  };

  const handleContinue = () => {
    const addr = user?.addresses.find(a => a.id === selectedAddrId);
    if (addr && serviceability?.serviceable) {
      localStorage.setItem('nc_shipping', JSON.stringify(addr));
      navigate('/payment');
    }
  };

  const handleNewAddr = (e: React.FormEvent) => {
    e.preventDefault();
    const finalType = form.type === 'other' ? (form as any).customTag || 'Other' : form.type;
    addAddress({ ...form, type: finalType as any, isDefault: (user?.addresses.length || 0) === 0 });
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
    if (!serviceability?.serviceable) return;
    const finalType = form.type === 'other' ? (form as any).customTag || 'Other' : form.type;
    localStorage.setItem('nc_shipping', JSON.stringify({ ...form, type: finalType }));
    navigate('/payment');
  };

  const handlePinChange = (val: string) => {
    setForm(prev => ({ ...prev, pincode: val }));
    if (val.length === 6) {
      checkServiceability(val);
    } else {
      setServiceability(null);
    }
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
                <div key={addr.id} className="relative">
                  <button onClick={() => handleSelectAddr(addr)}
                    className={`w-full text-left p-4 rounded-xl border transition-all ${selectedAddrId === addr.id ? 'border-brand ring-2 ring-brand/20 bg-brand/5' : 'border-border hover:border-brand/50 bg-card'}`}>
                    <div className="flex items-center gap-2 mb-1">
                      {addr.type === 'home' ? <Home className="h-3.5 w-3.5 text-brand" /> : addr.type === 'work' ? <Briefcase className="h-3.5 w-3.5 text-brand" /> : <MapPin className="h-3.5 w-3.5 text-brand" />}
                      <span className="text-sm font-bold capitalize">{addr.type}</span>
                      {addr.isDefault && <span className="text-[10px] px-2 py-0.5 rounded-full bg-brand/10 text-brand font-bold">Default</span>}
                    </div>
                    <p className="text-sm font-medium">{addr.fullName}</p>
                    <p className="text-sm text-muted-foreground">
                      {addr.addressLine1}, {addr.addressLine2 && `${addr.addressLine2}, `}
                      {addr.landmark && `Landmark: ${addr.landmark}, `}
                      {addr.city}, {addr.state} - {addr.pincode}
                    </p>
                    <p className="text-sm text-muted-foreground font-medium">Phone: {addr.phone}</p>

                    {selectedAddrId === addr.id && serviceability && !serviceability.loading && (
                      <div className="mt-2 space-y-1">
                        <div className={`flex items-center gap-1.5 text-[10px] font-bold ${serviceability.serviceable ? 'text-green-600' : 'text-destructive'}`}>
                          {serviceability.serviceable ? <CheckCircle2 className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
                          {serviceability.message}
                        </div>
                        {serviceability.serviceable && serviceability.expectedDelivery && (
                          <div className="flex items-center gap-1.5 text-[10px] font-bold text-success">
                            <Clock className="h-3 w-3" />
                            Expected delivery by {new Date(serviceability.expectedDelivery).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}
                          </div>
                        )}
                      </div>
                    )}
                  </button>
                </div>
              ))}

              <button onClick={() => setShowNewForm(true)} className="w-full flex items-center justify-center gap-2 h-11 rounded-xl border-2 border-dashed border-brand/30 text-brand text-sm font-semibold hover:border-brand hover:bg-brand/5 transition-colors">
                <Plus className="h-4 w-4" /> Add New Address
              </button>

              {selectedAddrId && (
                <button
                  onClick={handleContinue}
                  disabled={!serviceability?.serviceable || serviceability.loading}
                  className="w-full h-11 rounded-xl bg-brand text-primary-foreground font-semibold hover:bg-brand-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                  {serviceability?.loading ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : 'Continue to Payment'}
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
                    <button onClick={() => { setShowNewForm(false); setServiceability(null); }} className="p-1 rounded-lg hover:bg-muted"><X className="h-4 w-4" /></button>
                  </div>
                )}
                <form onSubmit={user ? handleNewAddr : handleSubmitManual} className="space-y-3">
                  {[
                    { key: 'fullName', label: 'Full Name', type: 'text', placeholder: 'Enter your full name' },
                    { key: 'phone', label: 'Mobile Number', type: 'tel', placeholder: '10-digit mobile number' },
                  ].map(f => (
                    <div key={f.key}>
                      <label className="text-sm font-medium mb-1 block">{f.label} *</label>
                      <input
                        type={f.type}
                        required
                        value={form[f.key as keyof typeof form]}
                        onChange={e => {
                          const val = f.type === 'tel' ? e.target.value.replace(/\D/g, '').slice(0, 10) : e.target.value;
                          setForm(prev => ({ ...prev, [f.key]: val }));
                        }}
                        placeholder={f.placeholder}
                        className="w-full h-10 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                      />
                    </div>
                  ))}

                  <div>
                    <label className="text-sm font-medium mb-1 block">Flat, House no., Building, Company, Apartment *</label>
                    <input
                      type="text"
                      required
                      value={form.addressLine1}
                      onChange={e => setForm(prev => ({ ...prev, addressLine1: e.target.value }))}
                      placeholder="e.g. Flat 101, Sunbeam Apartments"
                      className="w-full h-10 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-1 block">Area, Street, Sector, Village *</label>
                    <input
                      type="text"
                      required
                      value={form.addressLine2}
                      onChange={e => setForm(prev => ({ ...prev, addressLine2: e.target.value }))}
                      placeholder="e.g. Sector 45, Near Huda City Center"
                      className="w-full h-10 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-1 block">Landmark</label>
                    <input
                      type="text"
                      value={form.landmark}
                      onChange={e => setForm(prev => ({ ...prev, landmark: e.target.value }))}
                      placeholder="e.g. Opposite SBI Bank"
                      className="w-full h-10 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-1 block">City *</label>
                    <input
                      type="text"
                      required
                      value={form.city}
                      onChange={e => setForm(prev => ({ ...prev, city: e.target.value }))}
                      placeholder="Enter city"
                      className="w-full h-10 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-1 block">State</label>
                    <select
                      required
                      value={form.state}
                      onChange={e => setForm(prev => ({ ...prev, state: e.target.value }))}
                      className="w-full h-10 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                    >
                      <option value="">Select State</option>
                      {INDIA_STATES.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-1 block">PIN Code</label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        maxLength={6}
                        value={form.pincode}
                        onChange={e => handlePinChange(e.target.value.replace(/\D/g, ''))}
                        className={`w-full h-10 px-4 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 ${serviceability ? (serviceability.serviceable ? 'border-green-500 focus:border-green-500' : 'border-destructive focus:border-destructive') : 'border-input focus:border-brand'}`}
                      />
                      {serviceability?.loading && <div className="absolute right-3 top-3"><Loader2 className="h-4 w-4 animate-spin text-brand" /></div>}
                    </div>
                    {serviceability && !serviceability.loading && (
                      <div className="mt-1 space-y-1">
                        <p className={`text-[10px] font-bold flex items-center gap-1 ${serviceability.serviceable ? 'text-green-600' : 'text-destructive'}`}>
                          {serviceability.serviceable ? <CheckCircle2 className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
                          {serviceability.message}
                        </p>
                        {serviceability.serviceable && serviceability.expectedDelivery && (
                          <p className="text-[10px] font-bold text-success flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            Expected delivery by {new Date(serviceability.expectedDelivery).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-1 block">Address Tag</label>
                    <div className="flex gap-3 mb-3">
                      {['home', 'work', 'other'].map(type => (
                        <label key={type} className={`flex-1 flex items-center justify-center h-10 rounded-lg border cursor-pointer transition-colors ${form.type === type ? 'border-brand bg-brand/5 text-brand font-bold' : 'border-input hover:border-brand/50 text-muted-foreground font-medium'}`}>
                          <input type="radio" name="addressType" value={type} checked={form.type === type} onChange={() => setForm(prev => ({ ...prev, type: type as any }))} className="hidden" />
                          <span className="capitalize text-sm">{type}</span>
                        </label>
                      ))}
                    </div>
                    {form.type === 'other' && (
                      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
                        <input
                          type="text"
                          placeholder="e.g. School, Gym, Parent's House"
                          required
                          value={form.type === 'other' ? (form as any).customTag || '' : ''}
                          onChange={e => setForm(prev => ({ ...prev, customTag: e.target.value } as any))}
                          className="w-full h-10 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
                        />
                      </motion.div>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={!serviceability?.serviceable || serviceability.loading}
                    className="w-full h-11 rounded-xl bg-brand text-primary-foreground font-semibold hover:bg-brand-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                    {serviceability?.loading ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : (user ? 'Save & Continue' : 'Continue to Payment')}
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

