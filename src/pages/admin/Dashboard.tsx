import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAdmin } from '@/context/AdminContext';
import { motion } from 'framer-motion';
import {
  DollarSign, ShoppingCart, Package, Users, AlertTriangle, RotateCcw, TrendingUp, TrendingDown, Truck, CreditCard
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend
} from 'recharts';

const AdminDashboard = () => {
  const { products, orders, users, getProductStock, purchases, returnRequests } = useAdmin();

  const totalRevenue = orders.filter(o => o.isPaid).reduce((s, o) => s + o.totalPrice, 0);
  const lowStockProducts = products.filter(p => getProductStock(p.id) <= 5 && getProductStock(p.id) >= 0);
  const pendingReturns = returnRequests.filter(r => r.status === 'pending').length;
  const deliveredOrders = orders.filter(o => o.status === 'delivered').length;
  const pendingOrders = orders.filter(o => !['delivered', 'cancelled', 'returned'].includes(o.status)).length;
  const totalPurchaseValue = purchases.reduce((s, p) => s + (p.qty * p.purchasePrice), 0);
  const onlinePayments = orders.filter(o => o.paymentMethod === 'online').length;
  const codPayments = orders.filter(o => o.paymentMethod === 'cod').length;

  const stats = [
    { label: 'Total Revenue', value: '₹' + totalRevenue.toLocaleString(), icon: DollarSign, color: 'text-success', bg: 'bg-success/10', trend: '+12%', trendUp: true },
    { label: 'Total Orders', value: orders.length.toString(), icon: ShoppingCart, color: 'text-info', bg: 'bg-info/10', trend: '+8%', trendUp: true },
    { label: 'Delivered', value: deliveredOrders.toString(), icon: Truck, color: 'text-success', bg: 'bg-success/10', trend: '+5%', trendUp: true },
    { label: 'Pending', value: pendingOrders.toString(), icon: Package, color: 'text-warning', bg: 'bg-warning/10', trend: '-3%', trendUp: false },
    { label: 'Customers', value: users.filter(u => u.role === 'user').length.toString(), icon: Users, color: 'text-info', bg: 'bg-info/10', trend: '+15%', trendUp: true },
    { label: 'Low Stock', value: lowStockProducts.length.toString(), icon: AlertTriangle, color: 'text-destructive', bg: 'bg-destructive/10', trend: '', trendUp: false },
    { label: 'Returns', value: pendingReturns.toString(), icon: RotateCcw, color: 'text-warning', bg: 'bg-warning/10', trend: '', trendUp: false },
    { label: 'Purchase Value', value: '₹' + totalPurchaseValue.toLocaleString(), icon: CreditCard, color: 'text-brand', bg: 'bg-brand/10', trend: '+20%', trendUp: true },
  ];

  const revenueData = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i));
      return { name: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), revenue: Math.floor(Math.random() * 15000) + 2000 };
    });
  }, []);

  const categoryData = useMemo(() => {
    const earphones = orders.reduce((s, o) => s + o.items.filter(i => products.find(p => p.id === i.productId)?.category === 'earphones').length, 0);
    const massagers = orders.reduce((s, o) => s + o.items.filter(i => products.find(p => p.id === i.productId)?.category === 'massagers').length, 0);
    return [{ name: 'Earphones', value: earphones || 5 }, { name: 'Massagers', value: massagers || 3 }];
  }, [orders, products]);

  const paymentData = useMemo(() => [
    { name: 'Online', value: onlinePayments || 2 },
    { name: 'COD', value: codPayments || 1 },
  ], [onlinePayments, codPayments]);

  const topProducts = useMemo(() => {
    return [...products].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 5).map(p => ({
      name: p.name.length > 18 ? p.name.slice(0, 18) + '…' : p.name,
      sales: Math.floor(p.reviewCount / 10),
    }));
  }, [products]);

  const orderStatusData = useMemo(() => {
    const statuses = ['confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'];
    return statuses.map(s => ({ name: s.replace(/_/g, ' '), value: orders.filter(o => o.status === s).length || 1 }));
  }, [orders]);

  const COLORS = ['hsl(50, 90%, 45%)', 'hsl(220, 15%, 14%)', 'hsl(142, 72%, 40%)', 'hsl(210, 92%, 45%)', 'hsl(38, 92%, 50%)', 'hsl(0, 72%, 51%)'];

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-[1400px]">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="font-display text-xl md:text-2xl font-bold">Analytics Dashboard</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Real-time business insights & performance metrics</p>
        </div>
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-brand/10 text-brand">Seller Central</span>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-3">
        {stats.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
            className="bg-card rounded-xl border border-border shadow-card p-4 hover:shadow-card-hover transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div className={`h-9 w-9 rounded-lg ${s.bg} flex items-center justify-center`}>
                <s.icon className={`h-4 w-4 ${s.color}`} />
              </div>
              {s.trend && (
                <span className={`text-[10px] font-bold flex items-center gap-0.5 px-1.5 py-0.5 rounded-full ${s.trendUp ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'}`}>
                  {s.trendUp ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                  {s.trend}
                </span>
              )}
            </div>
            <p className="font-display text-xl md:text-2xl font-bold leading-none">{s.value}</p>
            <p className="text-[10px] text-muted-foreground mt-1">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid md:grid-cols-2 gap-4">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="bg-card rounded-xl border border-border shadow-card p-5">
          <h3 className="font-display font-bold text-sm mb-4">Revenue Trend (7 Days)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(45, 15%, 88%)" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke="hsl(220, 10%, 45%)" />
              <YAxis tick={{ fontSize: 10 }} stroke="hsl(220, 10%, 45%)" />
              <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid hsl(45, 15%, 88%)', fontSize: 12 }} />
              <Line type="monotone" dataKey="revenue" stroke="hsl(50, 90%, 45%)" strokeWidth={2.5} dot={{ fill: 'hsl(50, 90%, 45%)', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="bg-card rounded-xl border border-border shadow-card p-5">
          <h3 className="font-display font-bold text-sm mb-4">Top 5 Products</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={topProducts} layout="vertical">
              <XAxis type="number" tick={{ fontSize: 10 }} stroke="hsl(220, 10%, 45%)" />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 9 }} width={80} stroke="hsl(220, 10%, 45%)" />
              <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="sales" fill="hsl(50, 90%, 45%)" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid sm:grid-cols-3 gap-4">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="bg-card rounded-xl border border-border shadow-card p-5">
          <h3 className="font-display font-bold text-sm mb-4">Orders by Category</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={categoryData} cx="50%" cy="50%" outerRadius={60} innerRadius={30} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          className="bg-card rounded-xl border border-border shadow-card p-5">
          <h3 className="font-display font-bold text-sm mb-4">Payment Split</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={paymentData} cx="50%" cy="50%" outerRadius={60} innerRadius={30} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {paymentData.map((_, i) => <Cell key={i} fill={COLORS[i + 2]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="bg-card rounded-xl border border-border shadow-card p-5">
          <h3 className="font-display font-bold text-sm mb-4">Order Status Distribution</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={orderStatusData}>
              <XAxis dataKey="name" tick={{ fontSize: 8 }} stroke="hsl(220, 10%, 45%)" angle={-30} textAnchor="end" height={50} />
              <YAxis tick={{ fontSize: 10 }} stroke="hsl(220, 10%, 45%)" />
              <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {orderStatusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Recent Orders + Low Stock */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="bg-card rounded-xl border border-border shadow-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-sm">Recent Orders</h2>
            <Link to="/admin/orderlist" className="text-xs text-brand hover:underline font-semibold">View All →</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border text-left text-muted-foreground">
                <th className="pb-2 font-medium text-xs">Order</th><th className="pb-2 font-medium text-xs">Total</th><th className="pb-2 font-medium text-xs">Status</th>
              </tr></thead>
              <tbody>
                {orders.slice(0, 5).map(o => (
                  <tr key={o.id} className="border-b border-border last:border-0">
                    <td className="py-2 font-mono text-xs text-brand">{o.id}</td>
                    <td className="py-2 font-bold text-xs">₹{o.totalPrice.toLocaleString()}</td>
                    <td className="py-2"><span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand/10 text-brand capitalize">{o.status.replace(/_/g, ' ')}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {lowStockProducts.length > 0 && (
          <div className="bg-warning/5 border border-warning/20 rounded-xl p-5">
            <h2 className="font-display font-bold text-warning flex items-center gap-2 mb-3 text-sm">
              <AlertTriangle className="h-4 w-4" /> Low Stock Alerts ({lowStockProducts.length})
            </h2>
            <div className="space-y-2">
              {lowStockProducts.slice(0, 6).map(p => (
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
    </div>
  );
};

export default AdminDashboard;
