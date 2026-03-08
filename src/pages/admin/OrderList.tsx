import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAdmin } from '@/context/AdminContext';
import PageWrapper from '@/components/PageWrapper';
import BackButton from '@/components/BackButton';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Truck } from 'lucide-react';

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
  const deliveryPersonnel = users.filter(u => u.role === 'delivery');

  return (
    <PageWrapper>
      <div className="container py-10">
        <BackButton label="Back to Dashboard" to="/admin/dashboard" />
        <h1 className="font-display text-2xl font-bold mb-6">All Orders ({orders.length})</h1>
        <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border bg-muted/50 text-left text-muted-foreground">
                <th className="p-4 font-medium">Order ID</th><th className="p-4 font-medium">Customer</th><th className="p-4 font-medium">Total</th><th className="p-4 font-medium">Payment</th><th className="p-4 font-medium">Status</th><th className="p-4 font-medium">Actions</th>
              </tr></thead>
              <tbody>
                {orders.map((o, i) => (
                  <motion.tr key={o.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                    className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4"><Link to={`/order/${o.id}`} className="font-mono text-xs text-brand hover:underline">{o.id}</Link></td>
                    <td className="p-4">{o.shippingAddress.fullName}</td>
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
                        <Truck className="h-3 w-3" /> {o.deliveryBoyId ? 'Reassign' : 'Assign'}
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Assign Delivery Modal */}
      <AnimatePresence>
        {assignModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className="bg-card rounded-2xl border border-border shadow-2xl p-6 w-full max-w-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display font-bold">Assign Delivery</h2>
                <button onClick={() => setAssignModal(null)} className="p-1 rounded-lg hover:bg-muted"><X className="h-5 w-5" /></button>
              </div>
              {deliveryPersonnel.length === 0 ? (
                <p className="text-sm text-muted-foreground">No delivery personnel found</p>
              ) : (
                <div className="space-y-2">
                  {deliveryPersonnel.map(d => (
                    <button key={d.id} onClick={() => { assignDeliveryBoy(assignModal, d.id); setAssignModal(null); }}
                      className="w-full text-left p-3 rounded-lg border border-border hover:border-brand hover:bg-brand/5 transition-all">
                      <p className="font-medium text-sm">{d.name}</p>
                      <p className="text-xs text-muted-foreground">{d.email}</p>
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageWrapper>
  );
};

export default OrderList;
