import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAdmin } from '@/context/AdminContext';
import { useAuth } from '@/context/AuthContext';
import PageWrapper from '@/components/PageWrapper';
import BackButton from '@/components/BackButton';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, CheckCircle, Truck, Clock, X, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

const statusSteps = ['confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered'];
const statusConfig: Record<string, { color: string; icon: typeof Package; label: string }> = {
  confirmed: { color: 'text-info', icon: CheckCircle, label: 'Confirmed' },
  processing: { color: 'text-warning', icon: Clock, label: 'Processing' },
  shipped: { color: 'text-info', icon: Truck, label: 'Shipped' },
  out_for_delivery: { color: 'text-brand', icon: Truck, label: 'Out for Delivery' },
  delivered: { color: 'text-success', icon: CheckCircle, label: 'Delivered' },
  cancelled: { color: 'text-destructive', icon: Package, label: 'Cancelled' },
  returned: { color: 'text-muted-foreground', icon: Package, label: 'Returned' },
};

const OrderScreen = () => {
  const { id } = useParams();
  const { orders, cancelOrder, requestReturn } = useAdmin();
  const { user } = useAuth();
  const order = orders.find(o => o.id === id);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [reason, setReason] = useState('');

  // For dynamically placed orders (confirmation screen)
  if (!order) {
    return (
      <PageWrapper>
        <div className="container max-w-2xl py-12 md:py-16 text-center space-y-4">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200 }}
            className="w-20 h-20 mx-auto rounded-full bg-success/10 flex items-center justify-center">
            <CheckCircle className="h-10 w-10 text-success" />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <h1 className="font-display text-2xl font-bold">Order Confirmed! 🎉</h1>
            <p className="text-muted-foreground mt-2">Order <span className="font-mono font-bold text-brand">{id}</span> has been placed successfully.</p>
            <p className="text-sm text-muted-foreground mt-1">Expected delivery: 3-5 business days</p>
            <p className="text-xs text-muted-foreground mt-2">📱 SMS notification sent to your mobile</p>
          </motion.div>
          <div className="flex gap-3 justify-center pt-4">
            <Link to="/myorders" className="px-6 py-2.5 rounded-xl bg-brand text-primary-foreground font-semibold hover:bg-brand-dark transition-colors">View My Orders</Link>
            <Link to="/" className="px-6 py-2.5 rounded-xl border border-border font-semibold hover:bg-muted transition-colors">Continue Shopping</Link>
          </div>
        </div>
      </PageWrapper>
    );
  }

  const status = statusConfig[order.status] || statusConfig.confirmed;
  const StatusIcon = status.icon;
  const currentStepIdx = statusSteps.indexOf(order.status);
  const canCancel = ['confirmed', 'processing'].includes(order.status);
  const canReturn = order.status === 'delivered' && order.deliveredAt && (Date.now() - new Date(order.deliveredAt).getTime() < 7 * 24 * 60 * 60 * 1000);

  const handleCancel = () => {
    if (reason) {
      cancelOrder(order.id, reason);
      setShowCancelModal(false);
      setReason('');
    }
  };

  const handleReturn = () => {
    if (reason) {
      requestReturn(order.id, reason);
      setShowReturnModal(false);
      setReason('');
    }
  };

  return (
    <PageWrapper>
      <div className="container max-w-3xl py-8 md:py-10">
        <BackButton label="Back to My Orders" to="/myorders" />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="font-display text-lg md:text-xl font-bold">Order {order.id}</h1>
              <p className="text-sm text-muted-foreground">Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            </div>
            <div className={`flex items-center gap-2 px-4 py-2 rounded-full bg-card border border-border ${status.color}`}>
              <StatusIcon className="h-4 w-4" />
              <span className="text-sm font-bold">{status.label}</span>
            </div>
          </div>

          {/* Order Timeline */}
          {order.status !== 'cancelled' && order.status !== 'returned' && (
            <div className="bg-card rounded-xl border border-border p-5">
              <h2 className="font-display font-bold text-sm mb-4">Order Progress</h2>
              <div className="flex items-center">
                {statusSteps.map((step, i) => {
                  const isActive = i <= currentStepIdx;
                  const isCurrent = i === currentStepIdx;
                  return (
                    <div key={step} className="flex items-center flex-1 last:flex-none">
                      <div className="flex flex-col items-center">
                        <div className={`h-9 w-9 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                          isActive ? 'bg-brand text-primary-foreground' : 'bg-muted text-muted-foreground'
                        } ${isCurrent ? 'ring-4 ring-brand/20' : ''}`}>
                          {isActive ? <CheckCircle className="h-4 w-4" /> : i + 1}
                        </div>
                        <span className={`text-[10px] mt-1.5 text-center capitalize whitespace-nowrap ${isActive ? 'text-brand font-bold' : 'text-muted-foreground'}`}>
                          {step.replace(/_/g, ' ')}
                        </span>
                      </div>
                      {i < statusSteps.length - 1 && (
                        <div className={`flex-1 h-0.5 mx-1 mt-[-18px] rounded-full ${i < currentStepIdx ? 'bg-brand' : 'bg-muted'}`} />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-card rounded-xl border border-border p-5 space-y-2">
              <h2 className="font-display font-bold text-sm">Shipping Address</h2>
              <p className="text-sm text-muted-foreground">{order.shippingAddress.fullName}</p>
              <p className="text-sm text-muted-foreground">{order.shippingAddress.address}, {order.shippingAddress.city}</p>
              <p className="text-sm text-muted-foreground">{order.shippingAddress.state} - {order.shippingAddress.pincode}</p>
              <p className="text-sm text-muted-foreground">📞 {order.shippingAddress.phone}</p>
            </div>
            <div className="bg-card rounded-xl border border-border p-5 space-y-2">
              <h2 className="font-display font-bold text-sm">Payment</h2>
              <p className="text-sm text-muted-foreground capitalize">{order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}</p>
              <p className={`text-sm font-semibold ${order.isPaid ? 'text-success' : 'text-warning'}`}>{order.isPaid ? `Paid on ${new Date(order.paidAt!).toLocaleDateString()}` : 'Not Paid'}</p>
            </div>
          </div>

          <div className="bg-card rounded-xl border border-border p-5 space-y-4">
            <h2 className="font-display font-bold text-sm">Items</h2>
            {order.items.map(item => (
              <div key={item.productId} className="flex items-center gap-3">
                <img src={item.image} alt={item.name} className="h-14 w-14 rounded-lg object-cover" />
                <div className="flex-1 min-w-0">
                  <Link to={`/product/${item.productId}`} className="text-sm font-medium hover:text-brand transition-colors">{item.name}</Link>
                  <p className="text-xs text-muted-foreground">{item.quantity} × ₹{item.price.toLocaleString()}</p>
                </div>
                <p className="font-bold text-sm">₹{(item.price * item.quantity).toLocaleString()}</p>
              </div>
            ))}
            <div className="border-t border-border pt-3 flex justify-between">
              <span className="font-bold">Total</span>
              <span className="font-display font-bold text-lg">₹{order.totalPrice.toLocaleString()}</span>
            </div>
          </div>

          {/* Cancel / Return buttons */}
          {(canCancel || canReturn) && (
            <div className="flex gap-3">
              {canCancel && (
                <button onClick={() => setShowCancelModal(true)} className="flex-1 h-11 rounded-xl border border-destructive text-destructive font-semibold hover:bg-destructive/10 transition-colors flex items-center justify-center gap-2">
                  <X className="h-4 w-4" /> Cancel Order
                </button>
              )}
              {canReturn && (
                <button onClick={() => setShowReturnModal(true)} className="flex-1 h-11 rounded-xl border border-warning text-warning font-semibold hover:bg-warning/10 transition-colors flex items-center justify-center gap-2">
                  <AlertTriangle className="h-4 w-4" /> Return Order
                </button>
              )}
            </div>
          )}
        </motion.div>
      </div>

      {/* Cancel Modal */}
      <AnimatePresence>
        {showCancelModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowCancelModal(false)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} onClick={e => e.stopPropagation()}
              className="bg-card rounded-2xl border border-border shadow-2xl p-6 w-full max-w-sm space-y-4">
              <h2 className="font-display font-bold">Cancel Order?</h2>
              <select value={reason} onChange={e => setReason(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none">
                <option value="">Select reason...</option>
                <option value="Changed my mind">Changed my mind</option>
                <option value="Found better price">Found better price</option>
                <option value="Ordered by mistake">Ordered by mistake</option>
                <option value="Other">Other</option>
              </select>
              <div className="flex gap-2">
                <button onClick={() => setShowCancelModal(false)} className="flex-1 h-10 rounded-lg border border-border font-semibold text-sm hover:bg-muted">No, Keep</button>
                <button onClick={handleCancel} disabled={!reason} className="flex-1 h-10 rounded-lg bg-destructive text-destructive-foreground font-semibold text-sm disabled:opacity-50">Yes, Cancel</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Return Modal */}
      <AnimatePresence>
        {showReturnModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowReturnModal(false)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} onClick={e => e.stopPropagation()}
              className="bg-card rounded-2xl border border-border shadow-2xl p-6 w-full max-w-sm space-y-4">
              <h2 className="font-display font-bold">Return Order?</h2>
              <select value={reason} onChange={e => setReason(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none">
                <option value="">Select reason...</option>
                <option value="Defective product">Defective product</option>
                <option value="Wrong item received">Wrong item received</option>
                <option value="Not as described">Not as described</option>
                <option value="Other">Other</option>
              </select>
              <div className="flex gap-2">
                <button onClick={() => setShowReturnModal(false)} className="flex-1 h-10 rounded-lg border border-border font-semibold text-sm hover:bg-muted">Cancel</button>
                <button onClick={handleReturn} disabled={!reason} className="flex-1 h-10 rounded-lg bg-warning text-primary-foreground font-semibold text-sm disabled:opacity-50">Submit Return</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageWrapper>
  );
};

export default OrderScreen;
