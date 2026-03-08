import { Link } from 'react-router-dom';
import PageWrapper from '@/components/PageWrapper';
import BackButton from '@/components/BackButton';
import { useAdmin } from '@/context/AdminContext';
import { motion } from 'framer-motion';
import { Package, ShoppingCart, Users, TrendingUp, AlertTriangle, ArrowRight, BarChart3 } from 'lucide-react';

const AdminDashboard = () => {
  const { products, orders, users, getProductStock, purchases } = useAdmin();

  const totalRevenue = orders.filter(o => o.isPaid).reduce((s, o) => s + o.totalPrice, 0);
  const lowStockCount = products.filter(p => getProductStock(p.id) < 10).length;
  const totalPurchaseValue = purchases.reduce((s, p) => s + (p.qty * p.purchasePrice), 0);

  const stats = [
    { label: 'Total Revenue', value: '₹' + totalRevenue.toLocaleString(), icon: TrendingUp, color: 'text-success' },
    { label: 'Total Orders', value: orders.length.toString(), icon: ShoppingCart, color: 'text-info' },
    { label: 'Total Products', value: products.length.toString(), icon: Package, color: 'text-brand' },
    { label: 'Low Stock Items', value: lowStockCount.toString(), icon: AlertTriangle, color: 'text-warning' },
    { label: 'Total Users', value: users.length.toString(), icon: Users, color: 'text-info' },
    { label: 'Purchase Value', value: '₹' + totalPurchaseValue.toLocaleString(), icon: BarChart3, color: 'text-success' },
  ];

  const links = [
    { label: 'Manage Products', desc: 'Add, edit, delete products & view stock', path: '/admin/productlist', icon: Package },
    { label: 'Manage Orders', desc: 'View, update status & assign delivery', path: '/admin/orderlist', icon: ShoppingCart },
    { label: 'Manage Users', desc: 'View, edit roles & remove users', path: '/admin/userlist', icon: Users },
    { label: 'Purchase / Inward', desc: 'Record purchases & manage inventory', path: '/admin/purchaselist', icon: TrendingUp },
  ];

  return (
    <PageWrapper>
      <div className="container py-10 space-y-8">
        <BackButton label="Back to Home" to="/" />
        <div className="flex items-center justify-between">
          <h1 className="font-display text-2xl font-bold">Admin Dashboard</h1>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-brand/10 text-brand">Admin Panel</span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {stats.map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="bg-card rounded-xl border border-border shadow-card p-5">
              <s.icon className={`h-5 w-5 ${s.color} mb-2`} />
              <p className="font-display text-2xl font-bold">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {links.map((item, i) => (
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
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold">Recent Orders</h2>
            <Link to="/admin/orderlist" className="text-xs text-brand hover:underline font-semibold">View All →</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border text-left text-muted-foreground">
                <th className="pb-2 font-medium">Order ID</th><th className="pb-2 font-medium">Date</th><th className="pb-2 font-medium">Total</th><th className="pb-2 font-medium">Status</th>
              </tr></thead>
              <tbody>
                {orders.slice(0, 5).map(o => (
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

        {/* Low Stock Alert */}
        {lowStockCount > 0 && (
          <div className="bg-warning/5 border border-warning/20 rounded-xl p-5">
            <h2 className="font-display font-bold text-warning flex items-center gap-2 mb-3">
              <AlertTriangle className="h-5 w-5" /> Low Stock Alerts
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {products.filter(p => getProductStock(p.id) < 10).map(p => (
                <div key={p.id} className="flex items-center justify-between bg-card rounded-lg p-3 border border-border">
                  <span className="text-sm font-medium truncate">{p.name}</span>
                  <span className="text-xs font-bold text-warning ml-2">{getProductStock(p.id)} left</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </PageWrapper>
  );
};

export default AdminDashboard;
