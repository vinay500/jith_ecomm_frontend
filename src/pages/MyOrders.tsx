import { Link } from 'react-router-dom';
import { useAdmin } from '@/context/AdminContext';
import { useAuth } from '@/context/AuthContext';
import PageWrapper from '@/components/PageWrapper';
import BackButton from '@/components/BackButton';
import { motion } from 'framer-motion';
import { Package, ChevronRight, ShoppingBag } from 'lucide-react';

const statusColors: Record<string, string> = {
  confirmed: 'bg-info/10 text-info',
  processing: 'bg-warning/10 text-warning',
  shipped: 'bg-info/10 text-info',
  out_for_delivery: 'bg-brand/10 text-brand',
  delivered: 'bg-success/10 text-success',
  cancelled: 'bg-destructive/10 text-destructive',
  returned: 'bg-muted text-muted-foreground',
};

const MyOrders = () => {
  const { orders } = useAdmin();
  const { user } = useAuth();

  // Show all orders for demo (in production, filter by user.id)
  const userOrders = orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <PageWrapper>
      <div className="container max-w-3xl py-8 md:py-10">
        <BackButton label="Back" />
        <h1 className="font-display text-xl md:text-2xl font-bold mb-6 flex items-center gap-2">
          <Package className="h-6 w-6 text-brand" /> My Orders
        </h1>
        {userOrders.length === 0 ? (
          <div className="text-center py-16 md:py-20 text-muted-foreground space-y-3">
            <ShoppingBag className="h-16 w-16 mx-auto opacity-20" />
            <p className="text-lg font-medium">No orders yet</p>
            <Link to="/" className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-brand text-primary-foreground font-semibold hover:bg-brand-dark transition-colors text-sm">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {userOrders.map((order, i) => (
              <motion.div key={order.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Link to={`/order/${order.id}`} className="block bg-card rounded-xl border border-border shadow-card hover:shadow-card-hover transition-all p-4 md:p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="font-display font-bold text-sm">{order.id}</p>
                      <p className="text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${statusColors[order.status] || ''}`}>
                        {order.status.replace(/_/g, ' ')}
                      </span>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {order.items.slice(0, 3).map(item => (
                      <img key={item.productId} src={item.image} alt={item.name} className="h-10 w-10 rounded-lg object-cover" />
                    ))}
                    {order.items.length > 3 && <span className="text-xs text-muted-foreground">+{order.items.length - 3} more</span>}
                    <span className="ml-auto font-display font-bold">₹{order.totalPrice.toLocaleString()}</span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </PageWrapper>
  );
};

export default MyOrders;
