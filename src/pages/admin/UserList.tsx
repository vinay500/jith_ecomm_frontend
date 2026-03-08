import { useState } from 'react';
import { Users as UsersIcon } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Trash2, Plus, X, Shield, Truck, UserCheck, Search, Mail, Phone } from 'lucide-react';
import { toast } from 'sonner';

const roleConfig: Record<string, { label: string; icon: any; color: string; bg: string }> = {
  user: { label: 'Customer', icon: UserCheck, color: 'text-info', bg: 'bg-info/10' },
  admin: { label: 'Admin', icon: Shield, color: 'text-brand', bg: 'bg-brand/10' },
  delivery: { label: 'Delivery', icon: Truck, color: 'text-success', bg: 'bg-success/10' },
};

const UserList = () => {
  const { users, addUser, updateUserRole, deleteUser } = useAdmin();
  const [showCreate, setShowCreate] = useState(false);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [form, setForm] = useState({ name: '', email: '', phone: '', role: 'delivery' as 'user' | 'admin' | 'delivery', password: '' });

  const filtered = users.filter(u => {
    if (roleFilter !== 'all' && u.role !== roleFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    }
    return true;
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email) { toast.error('Name and email required'); return; }
    if (users.find(u => u.email === form.email)) { toast.error('Email already exists'); return; }
    addUser({ name: form.name, email: form.email, phone: form.phone, role: form.role, joined: new Date().toISOString().split('T')[0] });
    setForm({ name: '', email: '', phone: '', role: 'delivery', password: '' });
    setShowCreate(false);
    toast.success(`${roleConfig[form.role].label} "${form.name}" created successfully`);
  };

  const handleDelete = (id: string, name: string, role: string) => {
    if (role === 'admin') { toast.error('Cannot delete admin users'); return; }
    if (window.confirm(`Remove "${name}"? This action cannot be undone.`)) deleteUser(id);
  };

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-[1200px]">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-xl md:text-2xl font-bold">Users & Role Management</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Create delivery personnel, assign roles, manage team</p>
        </div>
        <button onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand text-primary-foreground text-sm font-semibold hover:bg-brand-dark transition-colors shadow-brand">
          <Plus className="h-4 w-4" /> Create User
        </button>
      </div>

      {/* Role summary cards */}
      <div className="grid grid-cols-3 gap-3">
        {(['user', 'admin', 'delivery'] as const).map(role => {
          const config = roleConfig[role];
          const count = users.filter(u => u.role === role).length;
          const Icon = config.icon;
          return (
            <button key={role} onClick={() => setRoleFilter(roleFilter === role ? 'all' : role)}
              className={`bg-card rounded-xl border p-4 text-left transition-all ${roleFilter === role ? 'border-brand shadow-card-hover' : 'border-border shadow-card hover:shadow-card-hover'}`}>
              <div className={`h-8 w-8 rounded-lg ${config.bg} flex items-center justify-center mb-2`}>
                <Icon className={`h-4 w-4 ${config.color}`} />
              </div>
              <p className="font-display text-xl font-bold">{count}</p>
              <p className="text-xs text-muted-foreground">{config.label}s</p>
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email..."
          className="w-full h-10 pl-10 pr-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
      </div>

      {/* Users Table */}
      <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border bg-muted/50 text-left text-muted-foreground">
              <th className="p-4 font-medium">User</th>
              <th className="p-4 font-medium">Contact</th>
              <th className="p-4 font-medium">Role</th>
              <th className="p-4 font-medium">Joined</th>
              <th className="p-4 font-medium">Actions</th>
            </tr></thead>
            <tbody>
              {filtered.map((u, i) => {
                const config = roleConfig[u.role];
                const Icon = config.icon;
                return (
                  <motion.tr key={u.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className={`h-9 w-9 rounded-full ${config.bg} flex items-center justify-center`}>
                          <Icon className={`h-4 w-4 ${config.color}`} />
                        </div>
                        <div>
                          <p className="font-medium">{u.name}</p>
                          <p className="text-xs text-muted-foreground">{u.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="space-y-0.5">
                        <p className="text-xs flex items-center gap-1"><Mail className="h-3 w-3 text-muted-foreground" /> {u.email}</p>
                        <p className="text-xs flex items-center gap-1"><Phone className="h-3 w-3 text-muted-foreground" /> {u.phone || '—'}</p>
                      </div>
                    </td>
                    <td className="p-4">
                      <select value={u.role} onChange={e => updateUserRole(u.id, e.target.value as any)}
                        className={`text-xs font-bold px-3 py-1.5 rounded-lg border border-input bg-background focus:border-brand focus:outline-none capitalize cursor-pointer`}>
                        <option value="user">👤 Customer</option>
                        <option value="admin">🛡️ Admin</option>
                        <option value="delivery">🚚 Delivery</option>
                      </select>
                    </td>
                    <td className="p-4 text-xs text-muted-foreground">{new Date(u.joined).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                    <td className="p-4">
                      <button onClick={() => handleDelete(u.id, u.name, u.role)}
                        className="p-2 rounded-lg hover:bg-destructive/10 text-destructive/60 hover:text-destructive transition-colors"
                        title="Delete user">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <UsersIcon className="h-10 w-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm font-medium">No users found</p>
            </div>
          )}
        </div>
      </div>

      {/* Create User Modal */}
      <AnimatePresence>
        {showCreate && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowCreate(false)}>
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
              onClick={e => e.stopPropagation()}
              className="bg-card rounded-2xl border border-border shadow-2xl p-6 w-full max-w-md">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="font-display text-lg font-bold">Create New User</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">Add delivery personnel or team members</p>
                </div>
                <button onClick={() => setShowCreate(false)} className="p-1.5 rounded-lg hover:bg-muted"><X className="h-5 w-5" /></button>
              </div>
              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Full Name *</label>
                  <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    placeholder="e.g., Ramesh Kumar"
                    className="w-full h-11 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Email *</label>
                  <input required type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                    placeholder="e.g., ramesh@nctechvastra.com"
                    className="w-full h-11 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Phone</label>
                  <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                    placeholder="10-digit mobile number" maxLength={10}
                    className="w-full h-11 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Role *</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['user', 'admin', 'delivery'] as const).map(role => {
                      const config = roleConfig[role];
                      const Icon = config.icon;
                      return (
                        <button type="button" key={role} onClick={() => setForm(f => ({ ...f, role }))}
                          className={`p-3 rounded-lg border text-center transition-all ${form.role === role ? 'border-brand bg-brand/5 shadow-sm' : 'border-border hover:border-brand/50'}`}>
                          <Icon className={`h-5 w-5 mx-auto mb-1 ${form.role === role ? config.color : 'text-muted-foreground'}`} />
                          <p className="text-xs font-semibold">{config.label}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Password *</label>
                  <input required type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                    placeholder="Set initial password"
                    className="w-full h-11 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowCreate(false)}
                    className="flex-1 h-11 rounded-xl border border-border font-semibold text-sm hover:bg-muted transition-colors">Cancel</button>
                  <button type="submit"
                    className="flex-1 h-11 rounded-xl bg-brand text-primary-foreground font-semibold text-sm hover:bg-brand-dark transition-colors shadow-brand">
                    Create {roleConfig[form.role].label}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserList;
