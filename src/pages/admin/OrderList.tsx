import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAdmin } from '@/context/AdminContext';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Truck, Search, Filter } from 'lucide-react';

const statusOptions: Array<{ value: string; label: string; color: string }> = [
  { value: 'confirmed', label: 'Confirmed', color: 'bg-info/10 text-info' },
  { value: 'processing', label: 'Processing', color: 'bg-warning/10 text-warning' },
  { value: 'shipped', label: 'Shipped', color: 'bg-info/10 text-info' },
  { value: 'out_for_delivery', label: 'Out for Delivery', color: 'bg-brand/10 text-brand' },
  { value: 'delivered', label: 'Delivered', color: 'bg-success/10 text-success' },
  { value: 'cancelled', label: 'Cancelled', color: 'bg-destructive/10 text-destructive' },
];

const OrderList = () => {
  const { orders, updateOrderStatus, assignDeliveryBoy, users } = useAdmin();
  const [assignModal, setAssignModal] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const deliveryPersonnel = users.filter(u => u.role === 'delivery');

  const filtered = orders.filter(o => {
    if (statusFilter !== 'all' && o.status !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return o.id.toLowerCase().includes(q) || o.shippingAddress.fullName.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-[1200px]">
      <div>
        <h1 className="font-display text-xl md:text-2xl font-bold">Order Management</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Track, update, and assign delivery for all orders</p>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by order ID or customer..."
            className="w-full h-10 pl-10 pr-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="h-10 px-3 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none capitalize">
          <option value="all">All Statuses</option>
          {statusOptions.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border bg-muted/50 text-left text-muted-foreground">
              <th className="p-4 font-medium">Order ID</th><th className="p-4 font-medium">Customer</th><th className="p-4 font-medium">Total</th><th className="p-4 font-medium">Payment</th><th className="p-4 font-medium">Status</th><th className="p-4 font-medium">Delivery</th>
            </tr></thead>
            <tbody>
              {filtered.map((o, i) => {
                const assignedPerson = deliveryPersonnel.find(d => d.id === o.deliveryBoyId);
                return (
                  <motion.tr key={o.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                    className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4"><Link to={`/order/${o.id}`} className="font-mono text-xs text-brand hover:underline font-bold">{o.id}</Link></td>
                    <td className="p-4">
                      <p className="font-medium text-sm">{o.shippingAddress.fullName}</p>
                      <p className="text-xs text-muted-foreground">{o.shippingAddress.city}</p>
                    </td>
                    <td className="p-4 font-bold">₹{o.totalPrice.toLocaleString()}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${o.isPaid ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'}`}>
                        {o.isPaid ? 'Paid' : o.paymentMethod === 'cod' ? 'COD' : 'Pending'}
                      </span>
                    </td>
                    <td className="p-4">
                      <select value={o.status} onChange={e => updateOrderStatus(o.id, e.target.value as any)}
                        className="text-xs font-bold px-2 py-1 rounded-lg border border-input bg-background focus:border-brand focus:outline-none capitalize">
                        {statusOptions.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                      </select>
                    </td>
                    <td className="p-4">
                      <button onClick={() => setAssignModal(o.id)}
                        className="flex items-center gap-1 text-xs font-semibold text-brand hover:underline">
                        <Truck className="h-3 w-3" />
                        {assignedPerson ? assignedPerson.name : 'Assign'}
                      </button>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <p className="text-sm font-medium">No orders found</p>
            </div>
          )}
        </div>
      </div>

      {/* Assign Delivery Modal */}
      <AnimatePresence>
        {assignModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setAssignModal(null)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} onClick={e => e.stopPropagation()}
              className="bg-card rounded-2xl border border-border shadow-2xl p-6 w-full max-w-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display font-bold">Assign Delivery</h2>
                <button onClick={() => setAssignModal(null)} className="p-1 rounded-lg hover:bg-muted"><X className="h-5 w-5" /></button>
              </div>
              {deliveryPersonnel.length === 0 ? (
                <div className="text-center py-6">
                  <p className="text-sm text-muted-foreground mb-3">No delivery personnel found</p>
                  <Link to="/admin/userlist" className="text-sm text-brand font-semibold hover:underline">+ Create Delivery Person</Link>
                </div>
              ) : (
                <div className="space-y-2">
                  {deliveryPersonnel.map(d => (
                    <button key={d.id} onClick={() => { assignDeliveryBoy(assignModal, d.id); setAssignModal(null); }}
                      className="w-full text-left p-3 rounded-lg border border-border hover:border-brand hover:bg-brand/5 transition-all">
                      <p className="font-medium text-sm">{d.name}</p>
                      <p className="text-xs text-muted-foreground">{d.email} • {d.phone || 'No phone'}</p>
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default OrderList;
