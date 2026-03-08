import { mockOrders } from '@/mockData/orders';
import PageWrapper from '@/components/PageWrapper';
import BackButton from '@/components/BackButton';
import { motion } from 'framer-motion';
import { Truck, CheckCircle, Clock, MapPin, Phone } from 'lucide-react';
import { toast } from 'sonner';

const assignedOrders = mockOrders.filter(o => o.deliveryBoyId === 'd1');

const DeliveryDashboard = () => (
  <PageWrapper>
    <div className="container max-w-3xl py-10 space-y-6">
      <BackButton label="Back to Home" to="/" />
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold flex items-center gap-2"><Truck className="h-6 w-6 text-brand" /> Delivery Dashboard</h1>
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-brand/10 text-brand">{assignedOrders.length} Assigned</span>
      </div>

      {assignedOrders.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <Truck className="h-12 w-12 mx-auto mb-2 opacity-30" />
          <p className="font-medium">No deliveries assigned</p>
        </div>
      ) : (
        assignedOrders.map((order, i) => (
          <motion.div key={order.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-card rounded-xl border border-border shadow-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-display font-bold text-sm">{order.id}</p>
                <p className="text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleDateString()}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${
                order.status === 'delivered' ? 'bg-success/10 text-success' : 'bg-brand/10 text-brand'
              }`}>{order.status.replace(/_/g, ' ')}</span>
            </div>

            <div className="flex items-start gap-3 bg-muted/50 rounded-lg p-3">
              <MapPin className="h-4 w-4 text-brand mt-0.5 shrink-0" />
              <div className="text-sm">
                <p className="font-medium">{order.shippingAddress.fullName}</p>
                <p className="text-muted-foreground">{order.shippingAddress.address}, {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}</p>
                <p className="text-muted-foreground flex items-center gap-1 mt-1"><Phone className="h-3 w-3" /> {order.shippingAddress.phone}</p>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <div>
                <span className="text-muted-foreground">Payment: </span>
                <span className="font-semibold capitalize">{order.paymentMethod === 'cod' ? 'COD' : 'Online'}</span>
                {order.paymentMethod === 'cod' && (
                  <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-bold ${order.isPaid ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'}`}>
                    {order.isPaid ? 'Collected' : 'Collect ₹' + order.totalPrice.toLocaleString()}
                  </span>
                )}
              </div>
              <span className="font-display font-bold">₹{order.totalPrice.toLocaleString()}</span>
            </div>

            {order.status !== 'delivered' && (
              <div className="flex gap-2">
                <button onClick={() => toast.success('Marked as delivered (demo)')}
                  className="flex-1 h-10 rounded-lg bg-success text-primary-foreground text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity">
                  <CheckCircle className="h-4 w-4" /> Mark Delivered
                </button>
                <button onClick={() => toast.info('Failed delivery logged (demo)')}
                  className="h-10 px-4 rounded-lg border border-destructive text-destructive text-sm font-semibold hover:bg-destructive/10 transition-colors">
                  Failed
                </button>
              </div>
            )}
          </motion.div>
        ))
      )}
    </div>
  </PageWrapper>
);

export default DeliveryDashboard;
