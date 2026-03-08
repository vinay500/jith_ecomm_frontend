import { useState } from 'react';
import { useAuth, validatePhone, validatePassword, Address } from '@/context/AuthContext';
import PageWrapper from '@/components/PageWrapper';
import BackButton from '@/components/BackButton';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Mail, Phone, Shield, Save, MapPin, Plus, Edit, Trash2, X, Eye, EyeOff, Calendar, Home, Briefcase, Check } from 'lucide-react';
import { toast } from 'sonner';

const Profile = () => {
  const { user, updateProfile, changePassword, addAddress, updateAddress, deleteAddress, setDefaultAddress } = useAuth();
  const [tab, setTab] = useState<'info' | 'password' | 'addresses'>('info');
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showAddrModal, setShowAddrModal] = useState(false);
  const [editingAddr, setEditingAddr] = useState<Address | null>(null);
  const [addrForm, setAddrForm] = useState({ fullName: '', phone: '', pincode: '', city: '', state: '', address: '', type: 'home' as 'home' | 'work', isDefault: false });

  if (!user) return null;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validatePhone(phone)) { toast.error('Enter a valid 10-digit phone'); return; }
    updateProfile({ name, phone });
  };

  const handleChangePw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validatePassword(newPw)) { toast.error('Password must be 8+ chars with number and special character'); return; }
    if (newPw !== confirmPw) { toast.error('Passwords do not match'); return; }
    const ok = await changePassword(currentPw, newPw);
    if (ok) { setCurrentPw(''); setNewPw(''); setConfirmPw(''); }
  };

  const handleSaveAddr = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingAddr) {
      updateAddress(editingAddr.id, addrForm);
    } else {
      addAddress(addrForm);
    }
    setShowAddrModal(false);
    setEditingAddr(null);
    setAddrForm({ fullName: '', phone: '', pincode: '', city: '', state: '', address: '', type: 'home', isDefault: false });
  };

  const openEditAddr = (addr: Address) => {
    setEditingAddr(addr);
    setAddrForm(addr);
    setShowAddrModal(true);
  };

  const openNewAddr = () => {
    setEditingAddr(null);
    setAddrForm({ fullName: user.name, phone: user.phone, pincode: '', city: '', state: '', address: '', type: 'home', isDefault: user.addresses.length === 0 });
    setShowAddrModal(true);
  };

  const tabs = [
    { id: 'info' as const, label: 'Profile', icon: User },
    { id: 'password' as const, label: 'Password', icon: Shield },
    { id: 'addresses' as const, label: 'Addresses', icon: MapPin },
  ];

  return (
    <PageWrapper>
      <div className="container max-w-2xl py-8 md:py-10">
        <BackButton label="Back" />
        <div className="flex items-center gap-4 mb-6">
          <div className="h-16 w-16 rounded-full bg-brand/10 flex items-center justify-center">
            <User className="h-8 w-8 text-brand" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold">{user.name}</h1>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="px-2 py-0.5 rounded-full bg-brand/10 text-brand text-xs font-bold capitalize">{user.role}</span>
              <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> Member since {new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-muted rounded-lg p-1">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md text-sm font-medium transition-colors ${tab === t.id ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
              <t.icon className="h-3.5 w-3.5" /> {t.label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {tab === 'info' && (
            <motion.form key="info" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onSubmit={handleSaveProfile}
              className="bg-card rounded-2xl border border-border shadow-card p-6 space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 flex items-center gap-1"><User className="h-3.5 w-3.5" /> Name</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)}
                  className="w-full h-11 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 flex items-center gap-1"><Mail className="h-3.5 w-3.5" /> Email</label>
                <input type="email" value={user.email} disabled className="w-full h-11 px-4 rounded-lg border border-input bg-muted text-sm text-muted-foreground cursor-not-allowed" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 flex items-center gap-1"><Phone className="h-3.5 w-3.5" /> Phone</label>
                <input type="tel" value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  className="w-full h-11 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
              </div>
              <button type="submit" className="w-full h-11 rounded-xl bg-brand text-primary-foreground font-semibold flex items-center justify-center gap-2 hover:bg-brand-dark transition-colors">
                <Save className="h-4 w-4" /> Save Changes
              </button>
            </motion.form>
          )}

          {tab === 'password' && (
            <motion.form key="password" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onSubmit={handleChangePw}
              className="bg-card rounded-2xl border border-border shadow-card p-6 space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Current Password</label>
                <input type="password" required value={currentPw} onChange={e => setCurrentPw(e.target.value)}
                  className="w-full h-11 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">New Password</label>
                <div className="relative">
                  <input type={showPw ? 'text' : 'password'} required value={newPw} onChange={e => setNewPw(e.target.value)}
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
              <button type="submit" className="w-full h-11 rounded-xl bg-brand text-primary-foreground font-semibold hover:bg-brand-dark transition-colors">
                Change Password
              </button>
            </motion.form>
          )}

          {tab === 'addresses' && (
            <motion.div key="addresses" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
              <button onClick={openNewAddr} className="w-full flex items-center justify-center gap-2 h-12 rounded-xl border-2 border-dashed border-brand/30 text-brand font-semibold hover:border-brand hover:bg-brand/5 transition-colors">
                <Plus className="h-4 w-4" /> Add New Address
              </button>
              {user.addresses.map(addr => (
                <div key={addr.id} className={`bg-card rounded-xl border p-4 space-y-2 ${addr.isDefault ? 'border-brand ring-2 ring-brand/20' : 'border-border'}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {addr.type === 'home' ? <Home className="h-4 w-4 text-brand" /> : <Briefcase className="h-4 w-4 text-brand" />}
                      <span className="text-sm font-bold capitalize">{addr.type}</span>
                      {addr.isDefault && <span className="text-[10px] px-2 py-0.5 rounded-full bg-brand/10 text-brand font-bold">Default</span>}
                    </div>
                    <div className="flex gap-1">
                      {!addr.isDefault && <button onClick={() => setDefaultAddress(addr.id)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground"><Check className="h-3.5 w-3.5" /></button>}
                      <button onClick={() => openEditAddr(addr)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground"><Edit className="h-3.5 w-3.5" /></button>
                      <button onClick={() => { if (confirm('Delete this address?')) deleteAddress(addr.id); }} className="p-1.5 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </div>
                  <p className="text-sm font-medium">{addr.fullName}</p>
                  <p className="text-sm text-muted-foreground">{addr.address}, {addr.city}, {addr.state} - {addr.pincode}</p>
                  <p className="text-sm text-muted-foreground">Phone: {addr.phone}</p>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Address Modal */}
      <AnimatePresence>
        {showAddrModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className="bg-card rounded-2xl border border-border shadow-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display font-bold">{editingAddr ? 'Edit Address' : 'New Address'}</h2>
                <button onClick={() => setShowAddrModal(false)} className="p-1 rounded-lg hover:bg-muted"><X className="h-5 w-5" /></button>
              </div>
              <form onSubmit={handleSaveAddr} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Full Name *</label>
                    <input required value={addrForm.fullName} onChange={e => setAddrForm(f => ({ ...f, fullName: e.target.value }))}
                      className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Mobile *</label>
                    <input required value={addrForm.phone} onChange={e => setAddrForm(f => ({ ...f, phone: e.target.value.replace(/\D/g, '').slice(0, 10) }))}
                      className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Full Address *</label>
                  <textarea required value={addrForm.address} onChange={e => setAddrForm(f => ({ ...f, address: e.target.value }))} rows={2}
                    className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none resize-none" />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-sm font-medium mb-1 block">City *</label>
                    <input required value={addrForm.city} onChange={e => setAddrForm(f => ({ ...f, city: e.target.value }))}
                      className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">State *</label>
                    <input required value={addrForm.state} onChange={e => setAddrForm(f => ({ ...f, state: e.target.value }))}
                      className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">PIN Code *</label>
                    <input required value={addrForm.pincode} onChange={e => setAddrForm(f => ({ ...f, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) }))}
                      className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none" />
                  </div>
                </div>
                <div className="flex gap-3">
                  <label className="text-sm font-medium">Type:</label>
                  {(['home', 'work'] as const).map(t => (
                    <label key={t} className="flex items-center gap-1.5 cursor-pointer">
                      <input type="radio" checked={addrForm.type === t} onChange={() => setAddrForm(f => ({ ...f, type: t }))} className="accent-brand" />
                      <span className="text-sm capitalize">{t}</span>
                    </label>
                  ))}
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={addrForm.isDefault} onChange={e => setAddrForm(f => ({ ...f, isDefault: e.target.checked }))} className="accent-brand rounded" />
                  <span className="text-sm">Set as default address</span>
                </label>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowAddrModal(false)} className="flex-1 h-10 rounded-xl border border-border font-semibold text-sm hover:bg-muted">Cancel</button>
                  <button type="submit" className="flex-1 h-10 rounded-xl bg-brand text-primary-foreground font-semibold text-sm hover:bg-brand-dark">Save Address</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageWrapper>
  );
};

export default Profile;
