import { useParams, Link } from 'react-router-dom';
import { mockOrders } from '@/mockData/orders';
import PageWrapper from '@/components/PageWrapper';
import BackButton from '@/components/BackButton';
import { motion } from 'framer-motion';
import { Package, CheckCircle, Truck, Clock } from 'lucide-react';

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
  const order = mockOrders.find(o => o.id === id);

  // For dynamically placed orders (not in mock data)
  if (!order) {
    return (
      <PageWrapper>
        <div className="container max-w-2xl py-16 text-center space-y-4">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-20 h-20 mx-auto rounded-full bg-success/10 flex items-center justify-center">
            <CheckCircle className="h-10 w-10 text-success" />
          </motion.div>
          <h1 className="font-display text-2xl font-bold">Order Confirmed!</h1>
          <p className="text-muted-foreground">Order <span className="font-mono font-bold">{id}</span> has been placed successfully.</p>
          <p className="text-sm text-muted-foreground">You'll receive SMS notifications for order updates.</p>
          <div className="flex gap-3 justify-center pt-4">
            <Link to="/myorders" className="px-6 py-2.5 rounded-xl bg-brand text-primary-foreground font-semibold hover:bg-brand-dark transition-colors">My Orders</Link>
            <Link to="/" className="px-6 py-2.5 rounded-xl border border-border font-semibold hover:bg-muted transition-colors">Continue Shopping</Link>
          </div>
        </div>
      </PageWrapper>
    );
  }

  const status = statusConfig[order.status] || statusConfig.confirmed;
  const StatusIcon = status.icon;

  return (
    <PageWrapper>
      <div className="container max-w-3xl py-10">
        <BackButton label="Back to My Orders" to="/myorders" />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="font-display text-xl font-bold">Order {order.id}</h1>
              <p className="text-sm text-muted-foreground">Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            </div>
            <div className={`flex items-center gap-2 px-4 py-2 rounded-full bg-card border border-border ${status.color}`}>
              <StatusIcon className="h-4 w-4" />
              <span className="text-sm font-bold">{status.label}</span>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-card rounded-xl border border-border p-5 space-y-2">
              <h2 className="font-display font-bold text-sm">Shipping Address</h2>
              <p className="text-sm text-muted-foreground">{order.shippingAddress.fullName}</p>
              <p className="text-sm text-muted-foreground">{order.shippingAddress.address}, {order.shippingAddress.city}</p>
              <p className="text-sm text-muted-foreground">{order.shippingAddress.state} - {order.shippingAddress.pincode}</p>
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
        </motion.div>
      </div>
    </PageWrapper>
  );
};

export default OrderScreen;
