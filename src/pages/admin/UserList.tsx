import { useAdmin } from '@/context/AdminContext';
import PageWrapper from '@/components/PageWrapper';
import BackButton from '@/components/BackButton';
import { motion } from 'framer-motion';
import { User, Trash2 } from 'lucide-react';

const roleColors: Record<string, string> = {
  user: 'bg-info/10 text-info',
  admin: 'bg-brand/10 text-brand',
  delivery: 'bg-success/10 text-success',
};

const UserList = () => {
  const { users, updateUserRole, deleteUser } = useAdmin();

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Remove user "${name}"?`)) deleteUser(id);
  };

  return (
    <PageWrapper>
      <div className="container py-10">
        <BackButton label="Back to Dashboard" to="/admin/dashboard" />
        <h1 className="font-display text-2xl font-bold mb-6">Users ({users.length})</h1>
        <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border bg-muted/50 text-left text-muted-foreground">
                <th className="p-4 font-medium">User</th><th className="p-4 font-medium">Email</th><th className="p-4 font-medium">Role</th><th className="p-4 font-medium">Joined</th><th className="p-4 font-medium">Actions</th>
              </tr></thead>
              <tbody>
                {users.map((u, i) => (
                  <motion.tr key={u.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-brand/10 flex items-center justify-center"><User className="h-4 w-4 text-brand" /></div>
                      <span className="font-medium">{u.name}</span>
                    </td>
                    <td className="p-4 text-muted-foreground">{u.email}</td>
                    <td className="p-4">
                      <select value={u.role} onChange={e => updateUserRole(u.id, e.target.value as any)}
                        className={`text-xs font-bold px-2 py-1 rounded-lg border border-input bg-background focus:border-brand focus:outline-none capitalize`}>
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                        <option value="delivery">Delivery</option>
                      </select>
                    </td>
                    <td className="p-4">{new Date(u.joined).toLocaleDateString()}</td>
                    <td className="p-4">
                      <button onClick={() => handleDelete(u.id, u.name)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive transition-colors">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};

export default UserList;
