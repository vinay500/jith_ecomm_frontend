import { Link } from 'react-router-dom';
import PageWrapper from '@/components/PageWrapper';
import { mockProducts } from '@/mockData/products';
import { mockOrders } from '@/mockData/orders';
import { motion } from 'framer-motion';
import { Package, ShoppingCart, Users, TrendingUp, AlertTriangle, ArrowRight } from 'lucide-react';

const stats = [
  { label: 'Total Revenue', value: '₹' + mockOrders.reduce((s, o) => s + o.totalPrice, 0).toLocaleString(), icon: TrendingUp, color: 'text-success' },
  { label: 'Total Orders', value: mockOrders.length.toString(), icon: ShoppingCart, color: 'text-info' },
  { label: 'Total Products', value: mockProducts.length.toString(), icon: Package, color: 'text-brand' },
  { label: 'Low Stock', value: mockProducts.filter(p => !p.inStock).length.toString(), icon: AlertTriangle, color: 'text-warning' },
];

const AdminDashboard = () => (
  <PageWrapper>
    <div className="container py-10 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">Admin Dashboard</h1>
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-brand/10 text-brand">Admin Panel</span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-card rounded-xl border border-border shadow-card p-5">
            <s.icon className={`h-5 w-5 ${s.color} mb-2`} />
            <p className="font-display text-2xl font-bold">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { label: 'Manage Products', desc: 'Add, edit, delete products', path: '/admin/productlist', icon: Package },
          { label: 'Manage Orders', desc: 'View & update all orders', path: '/admin/orderlist', icon: ShoppingCart },
          { label: 'Manage Users', desc: 'View all registered users', path: '/admin/userlist', icon: Users },
          { label: 'Purchase / Inward', desc: 'Stock & purchase management', path: '/admin/purchaselist', icon: TrendingUp },
        ].map((item, i) => (
          <motion.div key={item.path} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.05 }}>
            <Link to={item.path} className="block bg-card rounded-xl border border-border shadow-card hover:shadow-card-hover transition-all p-5 group">
              <item.icon className="h-5 w-5 text-brand mb-2" />
              <h3 className="font-display font-bold text-sm group-hover:text-brand transition-colors">{item.label}</h3>
              <p className="text-xs text-muted-foreground mt-1">{item.desc}</p>
              <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-brand mt-2 transition-colors" />
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="bg-card rounded-xl border border-border shadow-card p-5">
        <h2 className="font-display font-bold mb-4">Recent Orders</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border text-left text-muted-foreground">
              <th className="pb-2 font-medium">Order ID</th><th className="pb-2 font-medium">Date</th><th className="pb-2 font-medium">Total</th><th className="pb-2 font-medium">Status</th>
            </tr></thead>
            <tbody>
              {mockOrders.map(o => (
                <tr key={o.id} className="border-b border-border last:border-0">
                  <td className="py-3 font-mono text-xs">{o.id}</td>
                  <td className="py-3">{new Date(o.createdAt).toLocaleDateString()}</td>
                  <td className="py-3 font-bold">₹{o.totalPrice.toLocaleString()}</td>
                  <td className="py-3"><span className="px-2 py-0.5 rounded-full text-xs font-bold bg-brand/10 text-brand capitalize">{o.status.replace(/_/g, ' ')}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </PageWrapper>
);

export default AdminDashboard;
