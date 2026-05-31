import { useState, useEffect } from 'react';
import { Users, Loader2, Shield } from 'lucide-react';
import { toast } from 'sonner';
import api from '../../services/api';

interface UserItem {
  id: number;
  mobile_number: string;
  role_id: number;
  status_id: number;
  created_at: string;
  Role: { role_name: string };
  UserStatus: { status_name: string };
}

const ROLES = ['customer', 'admin', 'delivery'];
const STATUSES = ['active', 'suspended'];

const UserList = () => {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/auth/users');
      if (res.data.success) setUsers(res.data.data);
    } catch (err) {
      console.error('Failed to load users', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const updateUser = async (userId: number, data: { role_name?: string; status_name?: string }) => {
    try {
      await api.put(`/auth/users/${userId}`, data);
      toast.success(`User updated`);
      fetchUsers();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to update user');
    }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-brand" /></div>;

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-[1400px]">
      <div className="flex items-center gap-3 mb-6">
        <div className="h-10 w-10 rounded-xl bg-brand/10 flex items-center justify-center">
          <Shield className="h-5 w-5 text-brand" />
        </div>
        <div>
          <h1 className="font-display text-xl md:text-2xl font-bold">User Management</h1>
          <p className="text-xs text-muted-foreground">{users.length} users from database</p>
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left p-3 font-semibold text-xs text-muted-foreground">ID</th>
              <th className="text-left p-3 font-semibold text-xs text-muted-foreground">MOBILE</th>
              <th className="text-left p-3 font-semibold text-xs text-muted-foreground">ROLE</th>
              <th className="text-left p-3 font-semibold text-xs text-muted-foreground">STATUS</th>
              <th className="text-left p-3 font-semibold text-xs text-muted-foreground">JOINED</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                <td className="p-3 font-mono text-xs text-muted-foreground">{u.id}</td>
                <td className="p-3 font-semibold">{u.mobile_number}</td>
                <td className="p-3">
                  <select
                    value={u.Role?.role_name || 'customer'}
                    onChange={e => updateUser(u.id, { role_name: e.target.value })}
                    className="px-2 py-1 rounded-lg border border-input bg-background text-xs focus:border-brand focus:outline-none capitalize"
                  >
                    {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </td>
                <td className="p-3">
                  <select
                    value={u.UserStatus?.status_name || 'active'}
                    onChange={e => updateUser(u.id, { status_name: e.target.value })}
                    className={`px-2 py-1 rounded-lg border text-xs focus:outline-none capitalize ${u.UserStatus?.status_name === 'active' ? 'border-success/30 text-success' : 'border-destructive/30 text-destructive'
                      }`}
                  >
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
                <td className="p-3 text-xs text-muted-foreground">
                  {new Date(u.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">No users found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserList;
