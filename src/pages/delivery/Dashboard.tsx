import { useState } from 'react';
import { useAdmin } from '@/context/AdminContext';
import { useAuth } from '@/context/AuthContext';
import PageWrapper from '@/components/PageWrapper';
import { motion, AnimatePresence } from 'framer-motion';
import { Truck, CheckCircle, Clock, MapPin, Phone, X, AlertTriangle, DollarSign, Package, Camera, Navigation } from 'lucide-react';

const DeliveryDashboard = () => {
  const { user } = useAuth();
  const { orders, markDelivered, markFailedDelivery, markCODCollected, updateOrderStatus } = useAdmin();
  const [filter, setFilter] = useState<'all' | 'pending' | 'out_for_delivery' | 'delivered'>('all');
  const [failModal, setFailModal] = useState<string | null>(null);
  const [failReason, setFailReason] = useState('');
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  const assignedOrders = orders.filter(o => o.deliveryBoyId === user?.id);
  const filtered = filter === 'all' ? assignedOrders : assignedOrders.filter(o => {
    if (filter === 'pending') return ['confirmed', 'processing', 'shipped'].includes(o.status);
    if (filter === 'out_for_delivery') return o.status === 'out_for_delivery';
    if (filter === 'delivered') return o.status === 'delivered';
    return true;
  });

  const deliveredToday = assignedOrders.filter(o => o.status === 'delivered' && o.deliveredAt && new Date(o.deliveredAt).toDateString() === new Date().toDateString()).length;
  const pendingCount = assignedOrders.filter(o => !['delivered', 'cancelled', 'returned'].includes(o.status)).length;
  const codToCollect = assignedOrders.filter(o => o.paymentMethod === 'cod' && !o.isPaid && !['cancelled', 'returned'].includes(o.status)).reduce((s, o) => s + o.totalPrice, 0);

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

  const filters = [
    { key: 'all', label: 'All', count: assignedOrders.length },
    { key: 'pending', label: 'Pending', count: assignedOrders.filter(o => ['confirmed', 'processing', 'shipped'].includes(o.status)).length },
    { key: 'out_for_delivery', label: 'Out', count: assignedOrders.filter(o => o.status === 'out_for_delivery').length },
    { key: 'delivered', label: 'Done', count: assignedOrders.filter(o => o.status === 'delivered').length },
  ] as const;

  return (
    <PageWrapper>
      <div className="container max-w-3xl py-6 md:py-8 space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h1 className="font-display text-xl md:text-2xl font-bold flex items-center gap-2"><Truck className="h-6 w-6 text-brand" /> Delivery Dashboard</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Welcome, {user?.name}</p>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-success/10 text-success">Active</span>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-card rounded-xl border border-border shadow-card p-4">
            <Package className="h-5 w-5 text-brand mb-2" />
            <p className="font-display text-2xl font-bold">{assignedOrders.length}</p>
            <p className="text-[10px] text-muted-foreground">Total Assigned</p>
          </div>
          <div className="bg-card rounded-xl border border-border shadow-card p-4">
            <CheckCircle className="h-5 w-5 text-success mb-2" />
            <p className="font-display text-2xl font-bold text-success">{deliveredToday}</p>
            <p className="text-[10px] text-muted-foreground">Delivered Today</p>
          </div>
          <div className="bg-card rounded-xl border border-border shadow-card p-4">
            <Clock className="h-5 w-5 text-warning mb-2" />
            <p className="font-display text-2xl font-bold text-warning">{pendingCount}</p>
            <p className="text-[10px] text-muted-foreground">Pending</p>
          </div>
          <div className="bg-card rounded-xl border border-border shadow-card p-4">
            <DollarSign className="h-5 w-5 text-brand mb-2" />
            <p className="font-display text-2xl font-bold text-brand">₹{codToCollect.toLocaleString()}</p>
            <p className="text-[10px] text-muted-foreground">COD to Collect</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {filters.map(f => (
            <button key={f.key} onClick={() => setFilter(f.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap flex items-center gap-1.5
                ${filter === f.key ? 'bg-brand text-primary-foreground' : 'bg-card border border-border text-muted-foreground hover:bg-brand/10'}`}>
              {f.label}
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${filter === f.key ? 'bg-primary-foreground/20' : 'bg-muted'}`}>{f.count}</span>
            </button>
          ))}
        </div>

        {/* Orders */}
        {filtered.length === 0 ? (
          <div className="text-center py-16 bg-card rounded-xl border border-border">
            <Truck className="h-12 w-12 mx-auto mb-2 text-muted-foreground/30" />
            <p className="font-medium text-muted-foreground">No deliveries in this category</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((order, i) => {
              const expanded = expandedOrder === order.id;
              return (
                <motion.div key={order.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                  className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
                  {/* Header - always visible */}
                  <button onClick={() => setExpandedOrder(expanded ? null : order.id)}
                    className="w-full text-left p-4 flex items-center justify-between gap-3 hover:bg-muted/30 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`h-10 w-10 rounded-lg ${statusColor(order.status)} flex items-center justify-center shrink-0`}>
                        {order.status === 'delivered' ? <CheckCircle className="h-5 w-5" /> : <Package className="h-5 w-5" />}
                      </div>
                      <div className="min-w-0">
                        <p className="font-display font-bold text-sm">{order.shippingAddress.fullName}</p>
                        <p className="text-xs text-muted-foreground truncate">{order.shippingAddress.city} • {order.items.length} item{order.items.length > 1 ? 's' : ''} • ₹{order.totalPrice.toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {order.paymentMethod === 'cod' && !order.isPaid && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-warning/10 text-warning">COD</span>
                      )}
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${statusColor(order.status)}`}>
                        {order.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </button>

                  {/* Expanded content */}
                  <AnimatePresence>
                    {expanded && (
                      <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                        <div className="px-4 pb-4 space-y-3 border-t border-border pt-3">
                          {/* Address */}
                          <div className="flex items-start gap-3 bg-muted/50 rounded-lg p-3">
                            <MapPin className="h-4 w-4 text-brand mt-0.5 shrink-0" />
                            <div className="text-sm space-y-1 flex-1">
                              <p className="font-medium">{order.shippingAddress.fullName}</p>
                              <p className="text-muted-foreground text-xs">{order.shippingAddress.address}, {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}</p>
                              <div className="flex items-center gap-3 flex-wrap">
                                <a href={`tel:${order.shippingAddress.phone}`} className="inline-flex items-center gap-1 text-brand text-xs font-semibold">
                                  <Phone className="h-3 w-3" /> {order.shippingAddress.phone}
                                </a>
                                <a href={`https://maps.google.com/?q=${encodeURIComponent(order.shippingAddress.address + ', ' + order.shippingAddress.city)}`}
                                  target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-brand text-xs font-semibold">
                                  <Navigation className="h-3 w-3" /> Navigate
                                </a>
                              </div>
                            </div>
                          </div>

                          {/* Items */}
                          <div className="space-y-2">
                            {order.items.map(item => (
                              <div key={item.productId} className="flex items-center gap-3 text-sm">
                                <img src={item.image} alt="" className="h-10 w-10 rounded-lg object-cover" />
                                <div className="flex-1 min-w-0">
                                  <p className="font-medium text-xs truncate">{item.name}</p>
                                  <p className="text-[10px] text-muted-foreground">Qty: {item.quantity} × ₹{item.price.toLocaleString()}</p>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Payment info */}
                          <div className="flex items-center justify-between bg-muted/50 rounded-lg p-3">
                            <div className="flex items-center gap-2 text-sm">
                              <DollarSign className="h-4 w-4 text-muted-foreground" />
                              <span className="font-medium capitalize">{order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}</span>
                            </div>
                            <span className="font-display font-bold">₹{order.totalPrice.toLocaleString()}</span>
                          </div>

                          {/* Actions */}
                          {order.status !== 'delivered' && order.status !== 'cancelled' && (
                            <div className="flex gap-2 flex-wrap">
                              {order.status !== 'out_for_delivery' && (
                                <button onClick={() => updateOrderStatus(order.id, 'out_for_delivery')}
                                  className="flex-1 h-10 rounded-lg bg-brand text-primary-foreground text-sm font-semibold flex items-center justify-center gap-2 hover:bg-brand-dark transition-colors">
                                  <Truck className="h-4 w-4" /> Out for Delivery
                                </button>
                              )}
                              <button onClick={() => markDelivered(order.id)}
                                className="flex-1 h-10 rounded-lg bg-success text-primary-foreground text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity">
                                <CheckCircle className="h-4 w-4" /> Delivered
                              </button>
                              {order.paymentMethod === 'cod' && !order.isPaid && (
                                <button onClick={() => markCODCollected(order.id)}
                                  className="h-10 px-4 rounded-lg border border-brand text-brand text-sm font-semibold flex items-center gap-2 hover:bg-brand/10 transition-colors">
                                  <DollarSign className="h-4 w-4" /> COD Collected
                                </button>
                              )}
                              <button onClick={() => setFailModal(order.id)}
                                className="h-10 px-4 rounded-lg border border-destructive text-destructive text-sm font-semibold hover:bg-destructive/10 transition-colors">
                                Failed
                              </button>
                            </div>
                          )}

                          {order.status === 'delivered' && (
                            <div className="flex items-center gap-2 text-success bg-success/10 rounded-lg p-3">
                              <CheckCircle className="h-5 w-5" />
                              <div>
                                <p className="font-semibold text-sm">Delivered Successfully</p>
                                {order.deliveredAt && <p className="text-xs opacity-80">{new Date(order.deliveredAt).toLocaleString('en-IN')}</p>}
                              </div>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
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
                  <button onClick={handleFail} disabled={!failReason} className="flex-1 h-10 rounded-lg bg-destructive text-destructive-foreground font-semibold text-sm disabled:opacity-50">Report</button>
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
