import { useState } from 'react';
import { useAdmin } from '@/context/AdminContext';
import { useAuth } from '@/context/AuthContext';
import PageWrapper from '@/components/PageWrapper';
import BackButton from '@/components/BackButton';
import { motion, AnimatePresence } from 'framer-motion';
import { Truck, CheckCircle, Clock, MapPin, Phone, Camera, X, AlertTriangle, DollarSign, Package } from 'lucide-react';
import { toast } from 'sonner';

const DeliveryDashboard = () => {
  const { user } = useAuth();
  const { orders, markDelivered, markFailedDelivery, markCODCollected } = useAdmin();
  const [filter, setFilter] = useState<'all' | 'pending' | 'delivered' | 'failed'>('all');
  const [failModal, setFailModal] = useState<string | null>(null);
  const [failReason, setFailReason] = useState('');

  const assignedOrders = orders.filter(o => o.deliveryBoyId === user?.id);
  const filtered = filter === 'all' ? assignedOrders : assignedOrders.filter(o => {
    if (filter === 'pending') return !['delivered', 'cancelled', 'returned'].includes(o.status);
    if (filter === 'delivered') return o.status === 'delivered';
    return false;
  });

  const deliveredToday = assignedOrders.filter(o => o.status === 'delivered' && o.deliveredAt && new Date(o.deliveredAt).toDateString() === new Date().toDateString()).length;
  const pendingCount = assignedOrders.filter(o => !['delivered', 'cancelled', 'returned'].includes(o.status)).length;

  const handleFail = () => {
    if (failModal && failReason) {
      markFailedDelivery(failModal, failReason);
      setFailModal(null);
      setFailReason('');
    }
  };

  const statusColor = (status: string) => {
    const colors: Record<string, string> = { confirmed: 'bg-info/10 text-info', processing: 'bg-warning/10 text-warning', shipped: 'bg-info/10 text-info', out_for_delivery: 'bg-brand/10 text-brand', delivered: 'bg-success/10 text-success', cancelled: 'bg-destructive/10 text-destructive' };
    return colors[status] || 'bg-muted text-muted-foreground';
  };

  return (
    <PageWrapper>
      <div className="container max-w-3xl py-8 md:py-10 space-y-6">
        <BackButton label="Back to Home" to="/" />
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h1 className="font-display text-xl md:text-2xl font-bold flex items-center gap-2"><Truck className="h-6 w-6 text-brand" /> Delivery Dashboard</h1>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-brand/10 text-brand">{user?.name}</span>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-card rounded-xl border border-border p-4 text-center">
            <p className="font-display text-2xl font-bold">{assignedOrders.length}</p>
            <p className="text-[10px] text-muted-foreground">Total Assigned</p>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 text-center">
            <p className="font-display text-2xl font-bold text-success">{deliveredToday}</p>
            <p className="text-[10px] text-muted-foreground">Delivered Today</p>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 text-center">
            <p className="font-display text-2xl font-bold text-warning">{pendingCount}</p>
            <p className="text-[10px] text-muted-foreground">Pending</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          {(['all', 'pending', 'delivered'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${filter === f ? 'bg-brand text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-brand/10'}`}>
              {f}
            </button>
          ))}
        </div>

        {/* Orders */}
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <Truck className="h-12 w-12 mx-auto mb-2 opacity-30" />
            <p className="font-medium">No deliveries</p>
          </div>
        ) : (
          filtered.map((order, i) => (
            <motion.div key={order.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="bg-card rounded-xl border border-border shadow-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-display font-bold text-sm">{order.id}</p>
                  <p className="text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${statusColor(order.status)}`}>
                  {order.status.replace(/_/g, ' ')}
                </span>
              </div>

              {/* Customer info */}
              <div className="flex items-start gap-3 bg-muted/50 rounded-lg p-3">
                <MapPin className="h-4 w-4 text-brand mt-0.5 shrink-0" />
                <div className="text-sm space-y-0.5">
                  <p className="font-medium">{order.shippingAddress.fullName}</p>
                  <p className="text-muted-foreground">{order.shippingAddress.address}, {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}</p>
                  <a href={`tel:${order.shippingAddress.phone}`} className="text-brand flex items-center gap-1 font-medium">
                    <Phone className="h-3 w-3" /> {order.shippingAddress.phone}
                  </a>
                  <a href={`https://maps.google.com/?q=${encodeURIComponent(order.shippingAddress.address + ', ' + order.shippingAddress.city)}`}
                    target="_blank" rel="noopener noreferrer" className="text-xs text-brand hover:underline">
                    📍 Open in Google Maps
                  </a>
                </div>
              </div>

              {/* Items */}
              <div className="flex items-center gap-2 text-sm">
                <Package className="h-4 w-4 text-muted-foreground" />
                <span>{order.items.length} item{order.items.length > 1 ? 's' : ''}</span>
                <span className="text-muted-foreground">•</span>
                <span className="font-display font-bold">₹{order.totalPrice.toLocaleString()}</span>
              </div>

              {/* Payment info */}
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span className="capitalize font-medium">{order.paymentMethod === 'cod' ? 'COD' : 'Online'}</span>
                  {order.paymentMethod === 'cod' && (
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${order.isPaid ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'}`}>
                      {order.isPaid ? '✓ Collected' : `Collect ₹${order.totalPrice.toLocaleString()}`}
                    </span>
                  )}
                </div>
              </div>

              {/* Actions */}
              {order.status !== 'delivered' && order.status !== 'cancelled' && (
                <div className="flex gap-2 flex-wrap">
                  <button onClick={() => markDelivered(order.id)}
                    className="flex-1 h-10 rounded-lg bg-success text-primary-foreground text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity">
                    <CheckCircle className="h-4 w-4" /> Mark Delivered
                  </button>
                  {order.paymentMethod === 'cod' && !order.isPaid && (
                    <button onClick={() => markCODCollected(order.id)}
                      className="h-10 px-4 rounded-lg bg-brand text-primary-foreground text-sm font-semibold flex items-center gap-2 hover:bg-brand-dark transition-colors">
                      <DollarSign className="h-4 w-4" /> COD Collected
                    </button>
                  )}
                  <button onClick={() => setFailModal(order.id)}
                    className="h-10 px-4 rounded-lg border border-destructive text-destructive text-sm font-semibold hover:bg-destructive/10 transition-colors">
                    Failed
                  </button>
                </div>
              )}
            </motion.div>
          ))
        )}
      </div>

      {/* Failed Delivery Modal */}
      <AnimatePresence>
        {failModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setFailModal(null)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} onClick={e => e.stopPropagation()}
              className="bg-card rounded-2xl border border-border shadow-2xl p-6 w-full max-w-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display font-bold flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-destructive" /> Failed Delivery</h2>
                <button onClick={() => setFailModal(null)} className="p-1 rounded-lg hover:bg-muted"><X className="h-5 w-5" /></button>
              </div>
              <div className="space-y-3">
                <select value={failReason} onChange={e => setFailReason(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none">
                  <option value="">Select reason...</option>
                  <option value="Customer unavailable">Customer unavailable</option>
                  <option value="Wrong address">Wrong address</option>
                  <option value="Refused delivery">Refused delivery</option>
                  <option value="Other">Other</option>
                </select>
                <div className="flex gap-2">
                  <button onClick={() => setFailModal(null)} className="flex-1 h-10 rounded-lg border border-border font-semibold text-sm hover:bg-muted">Cancel</button>
                  <button onClick={handleFail} disabled={!failReason} className="flex-1 h-10 rounded-lg bg-destructive text-destructive-foreground font-semibold text-sm disabled:opacity-50">Report Failed</button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageWrapper>
  );
};

export default DeliveryDashboard;
