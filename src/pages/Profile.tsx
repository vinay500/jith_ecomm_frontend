import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import PageWrapper from '@/components/PageWrapper';
import BackButton from '@/components/BackButton';
import { motion } from 'framer-motion';
import { User, Mail, Phone, Shield, Save } from 'lucide-react';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');

  if (!user) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ name, phone });
  };

  return (
    <PageWrapper>
      <div className="container max-w-lg py-10">
        <BackButton label="Back" />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-2xl border border-border shadow-card p-8 space-y-6">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-brand/10 flex items-center justify-center">
              <User className="h-8 w-8 text-brand" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold">{user.name}</h1>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-brand/10 text-brand capitalize">{user.role}</span>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 flex items-center gap-1"><User className="h-3.5 w-3.5" /> Name</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)}
                className="w-full h-11 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 flex items-center gap-1"><Mail className="h-3.5 w-3.5" /> Email</label>
              <input type="email" value={user.email} disabled
                className="w-full h-11 px-4 rounded-lg border border-input bg-muted text-sm text-muted-foreground cursor-not-allowed" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 flex items-center gap-1"><Phone className="h-3.5 w-3.5" /> Phone</label>
              <input type="tel" value={phone} onChange={e => setPhone(e.target.value)}
                className="w-full h-11 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 flex items-center gap-1"><Shield className="h-3.5 w-3.5" /> Role</label>
              <input type="text" value={user.role} disabled
                className="w-full h-11 px-4 rounded-lg border border-input bg-muted text-sm text-muted-foreground cursor-not-allowed capitalize" />
            </div>
            <button type="submit" className="w-full h-11 rounded-xl bg-brand text-primary-foreground font-semibold flex items-center justify-center gap-2 hover:bg-brand-dark transition-colors">
              <Save className="h-4 w-4" /> Save Changes
            </button>
          </form>
        </motion.div>
      </div>
    </PageWrapper>
  );
};

export default Profile;
