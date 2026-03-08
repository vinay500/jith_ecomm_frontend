import PageWrapper from '@/components/PageWrapper';
import { motion } from 'framer-motion';
import { User } from 'lucide-react';

const mockUsers = [
  { id: 'u1', name: 'John Doe', email: 'user@demo.com', role: 'user', joined: '2026-01-15' },
  { id: 'a1', name: 'Admin NC', email: 'admin@demo.com', role: 'admin', joined: '2025-06-01' },
  { id: 'd1', name: 'Delivery Boy', email: 'delivery@demo.com', role: 'delivery', joined: '2025-12-10' },
  { id: 'u2', name: 'Priya Sharma', email: 'priya@example.com', role: 'user', joined: '2026-02-20' },
  { id: 'u3', name: 'Rahul Kumar', email: 'rahul@example.com', role: 'user', joined: '2026-03-01' },
];

const UserList = () => (
  <PageWrapper>
    <div className="container py-10">
      <h1 className="font-display text-2xl font-bold mb-6">Users</h1>
      <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border bg-muted/50 text-left text-muted-foreground">
              <th className="p-4 font-medium">User</th><th className="p-4 font-medium">Email</th><th className="p-4 font-medium">Role</th><th className="p-4 font-medium">Joined</th>
            </tr></thead>
            <tbody>
              {mockUsers.map((u, i) => (
                <motion.tr key={u.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                  className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="p-4 flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-brand/10 flex items-center justify-center"><User className="h-4 w-4 text-brand" /></div>
                    <span className="font-medium">{u.name}</span>
                  </td>
                  <td className="p-4 text-muted-foreground">{u.email}</td>
                  <td className="p-4"><span className="px-2 py-0.5 rounded-full text-xs font-bold bg-brand/10 text-brand capitalize">{u.role}</span></td>
                  <td className="p-4">{new Date(u.joined).toLocaleDateString()}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </PageWrapper>
);

export default UserList;
