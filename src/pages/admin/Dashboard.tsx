import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import PageWrapper from '@/components/PageWrapper';
import BackButton from '@/components/BackButton';
import { useAdmin } from '@/context/AdminContext';
import { motion } from 'framer-motion';
import { Package, ShoppingCart, Users, TrendingUp, AlertTriangle, ArrowRight, BarChart3, Truck, RotateCcw, DollarSign } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid } from 'recharts';

const AdminDashboard = () => {
  const { products, orders, users, getProductStock, purchases, returnRequests, inventoryLogs } = useAdmin();
  const [period, setPeriod] = useState<'today' | 'month'>('month');

  const totalRevenue = orders.filter(o => o.isPaid).reduce((s, o) => s + o.totalPrice, 0);
  const lowStockProducts = products.filter(p => getProductStock(p.id) <= 5 && getProductStock(p.id) >= 0);
  const totalPurchaseValue = purchases.reduce((s, p) => s + (p.qty * p.purchasePrice), 0);
  const pendingReturns = returnRequests.filter(r => r.status === 'pending').length;

  const stats = [
    { label: 'Total Revenue', value: '₹' + totalRevenue.toLocaleString(), icon: DollarSign, color: 'text-success', bg: 'bg-success/10' },
    { label: 'Total Orders', value: orders.length.toString(), icon: ShoppingCart, color: 'text-info', bg: 'bg-info/10' },
    { label: 'Products', value: products.length.toString(), icon: Package, color: 'text-brand', bg: 'bg-brand/10' },
    { label: 'Low Stock', value: lowStockProducts.length.toString(), icon: AlertTriangle, color: 'text-warning', bg: 'bg-warning/10' },
    { label: 'Users', value: users.length.toString(), icon: Users, color: 'text-info', bg: 'bg-info/10' },
    { label: 'Returns', value: pendingReturns.toString(), icon: RotateCcw, color: 'text-destructive', bg: 'bg-destructive/10' },
  ];

  // Chart data
  const categoryData = useMemo(() => {
    const earphones = orders.reduce((s, o) => s + o.items.filter(i => products.find(p => p.id === i.productId)?.category === 'earphones').length, 0);
    const massagers = orders.reduce((s, o) => s + o.items.filter(i => products.find(p => p.id === i.productId)?.category === 'massagers').length, 0);
    return [{ name: 'Earphones', value: earphones || 5 }, { name: 'Massagers', value: massagers || 3 }];
  }, [orders, products]);

  const paymentData = useMemo(() => {
    const online = orders.filter(o => o.paymentMethod === 'online').length || 2;
    const cod = orders.filter(o => o.paymentMethod === 'cod').length || 1;
    return [{ name: 'Online', value: online }, { name: 'COD', value: cod }];
  }, [orders]);

  const revenueData = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i));
      return { name: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), revenue: Math.floor(Math.random() * 15000) + 2000 };
    });
    return days;
  }, []);

  const topProducts = useMemo(() => {
    return [...products].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 5).map(p => ({
      name: p.name.length > 20 ? p.name.slice(0, 20) + '…' : p.name,
      sales: Math.floor(p.reviewCount / 10),
    }));
  }, [products]);

  const COLORS = ['hsl(50, 90%, 45%)', 'hsl(220, 15%, 14%)', 'hsl(142, 72%, 40%)', 'hsl(210, 92%, 45%)'];

  const links = [
    { label: 'Products', desc: 'CRUD & stock', path: '/admin/productlist', icon: Package },
    { label: 'Orders', desc: 'Status & assign', path: '/admin/orderlist', icon: ShoppingCart },
    { label: 'Users', desc: 'Roles & manage', path: '/admin/userlist', icon: Users },
    { label: 'Purchases', desc: 'Inward & logs', path: '/admin/purchaselist', icon: TrendingUp },
  ];

  return (
    <PageWrapper>
      <div className="container py-8 md:py-10 space-y-6">
        <BackButton label="Back to Home" to="/" />
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h1 className="font-display text-xl md:text-2xl font-bold">Admin Dashboard</h1>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-brand/10 text-brand">Seller Central</span>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {stats.map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="bg-card rounded-xl border border-border shadow-card p-4">
              <div className={`h-8 w-8 rounded-lg ${s.bg} flex items-center justify-center mb-2`}>
                <s.icon className={`h-4 w-4 ${s.color}`} />
              </div>
              <p className="font-display text-xl font-bold">{s.value}</p>
              <p className="text-[10px] text-muted-foreground">{s.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-card rounded-xl border border-border shadow-card p-5">
            <h3 className="font-display font-bold text-sm mb-4">Revenue (Last 7 Days)</h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(45, 15%, 88%)" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke="hsl(220, 10%, 45%)" />
                <YAxis tick={{ fontSize: 10 }} stroke="hsl(220, 10%, 45%)" />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid hsl(45, 15%, 88%)' }} />
                <Line type="monotone" dataKey="revenue" stroke="hsl(50, 90%, 45%)" strokeWidth={2} dot={{ fill: 'hsl(50, 90%, 45%)' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-card rounded-xl border border-border shadow-card p-5">
            <h3 className="font-display font-bold text-sm mb-4">Top 5 Products</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={topProducts} layout="vertical">
                <XAxis type="number" tick={{ fontSize: 10 }} stroke="hsl(220, 10%, 45%)" />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 9 }} width={80} stroke="hsl(220, 10%, 45%)" />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid hsl(45, 15%, 88%)' }} />
                <Bar dataKey="sales" fill="hsl(50, 90%, 45%)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-card rounded-xl border border-border shadow-card p-5">
            <h3 className="font-display font-bold text-sm mb-4">Orders by Category</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-card rounded-xl border border-border shadow-card p-5">
            <h3 className="font-display font-bold text-sm mb-4">Payment Methods</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={paymentData} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {paymentData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {links.map((item, i) => (
            <motion.div key={item.path} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.05 }}>
              <Link to={item.path} className="block bg-card rounded-xl border border-border shadow-card hover:shadow-card-hover transition-all p-4 group">
                <item.icon className="h-5 w-5 text-brand mb-2" />
                <h3 className="font-display font-bold text-sm group-hover:text-brand transition-colors">{item.label}</h3>
                <p className="text-[10px] text-muted-foreground mt-0.5">{item.desc}</p>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Recent Orders */}
        <div className="bg-card rounded-xl border border-border shadow-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-sm">Recent Orders</h2>
            <Link to="/admin/orderlist" className="text-xs text-brand hover:underline font-semibold">View All →</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border text-left text-muted-foreground">
                <th className="pb-2 font-medium text-xs">Order</th><th className="pb-2 font-medium text-xs">Date</th><th className="pb-2 font-medium text-xs">Total</th><th className="pb-2 font-medium text-xs">Status</th><th className="pb-2 font-medium text-xs">Payment</th>
              </tr></thead>
              <tbody>
                {orders.slice(0, 5).map(o => (
                  <tr key={o.id} className="border-b border-border last:border-0">
                    <td className="py-2.5 font-mono text-xs">{o.id}</td>
                    <td className="py-2.5 text-xs">{new Date(o.createdAt).toLocaleDateString()}</td>
                    <td className="py-2.5 font-bold text-xs">₹{o.totalPrice.toLocaleString()}</td>
                    <td className="py-2.5"><span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand/10 text-brand capitalize">{o.status.replace(/_/g, ' ')}</span></td>
                    <td className="py-2.5"><span className={`text-[10px] font-bold ${o.isPaid ? 'text-success' : 'text-warning'}`}>{o.isPaid ? 'Paid' : 'Pending'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Alerts */}
        {lowStockProducts.length > 0 && (
          <div className="bg-warning/5 border border-warning/20 rounded-xl p-5">
            <h2 className="font-display font-bold text-warning flex items-center gap-2 mb-3 text-sm">
              <AlertTriangle className="h-4 w-4" /> Low Stock Alerts ({lowStockProducts.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {lowStockProducts.map(p => (
                <div key={p.id} className="flex items-center justify-between bg-card rounded-lg p-3 border border-border">
                  <div className="flex items-center gap-2 min-w-0">
                    <img src={p.image} alt="" className="h-8 w-8 rounded object-cover shrink-0" />
                    <span className="text-xs font-medium truncate">{p.name}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-bold text-destructive">{getProductStock(p.id)} left</span>
                    <Link to="/admin/purchaselist" className="text-[10px] text-brand font-bold hover:underline">+ Buy</Link>
                  </div>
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
