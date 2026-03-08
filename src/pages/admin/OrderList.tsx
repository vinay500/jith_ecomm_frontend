import { Link } from 'react-router-dom';
import { mockOrders } from '@/mockData/orders';
import PageWrapper from '@/components/PageWrapper';
import { motion } from 'framer-motion';

const OrderList = () => (
  <PageWrapper>
    <div className="container py-10">
      <h1 className="font-display text-2xl font-bold mb-6">All Orders</h1>
      <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border bg-muted/50 text-left text-muted-foreground">
              <th className="p-4 font-medium">Order ID</th><th className="p-4 font-medium">Customer</th><th className="p-4 font-medium">Date</th><th className="p-4 font-medium">Total</th><th className="p-4 font-medium">Payment</th><th className="p-4 font-medium">Status</th>
            </tr></thead>
            <tbody>
              {mockOrders.map((o, i) => (
                <motion.tr key={o.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                  className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="p-4"><Link to={`/order/${o.id}`} className="font-mono text-xs text-brand hover:underline">{o.id}</Link></td>
                  <td className="p-4">{o.shippingAddress.fullName}</td>
                  <td className="p-4">{new Date(o.createdAt).toLocaleDateString()}</td>
                  <td className="p-4 font-bold">₹{o.totalPrice.toLocaleString()}</td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${o.isPaid ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'}`}>
                      {o.isPaid ? 'Paid' : 'Pending'}
                    </span>
                  </td>
                  <td className="p-4"><span className="px-2 py-0.5 rounded-full text-xs font-bold bg-brand/10 text-brand capitalize">{o.status.replace(/_/g, ' ')}</span></td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </PageWrapper>
);

export default OrderList;
