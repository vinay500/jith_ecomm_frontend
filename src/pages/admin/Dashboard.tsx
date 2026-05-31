import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  DollarSign, ShoppingCart, Package, Users, AlertTriangle, TrendingUp, TrendingDown, Truck, Download, Loader2, MessageSquare, CheckCircle2, XCircle, Clock
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid
} from 'recharts';
import api from '../../services/api';

interface DashboardStats {
  revenue: number;
  orders: number;
  users: number;
  lowStock: number;
  salesOverTime: { date: string; revenue: number }[];
  otp?: {
    totalSent: number;
    last24h: number;
    verified: number;
    failed: number;
  };
}

const AdminDashboard = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/dashboard/stats');
        if (res.data.success) {
          setStats(res.data.data);
        }
      } catch (err: any) {
        setError(err?.response?.data?.error || 'Failed to load dashboard');
        console.error('Dashboard fetch error', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-brand" />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="p-8 text-center">
        <AlertTriangle className="h-10 w-10 mx-auto text-warning mb-3" />
        <p className="text-lg font-bold">Failed to load dashboard</p>
        <p className="text-sm text-muted-foreground mt-1">{error || 'Unknown error'}</p>
        <button onClick={() => window.location.reload()} className="mt-4 px-4 py-2 rounded-lg bg-brand text-primary-foreground text-sm font-semibold">
          Retry
        </button>
      </div>
    );
  }

  const statCards = [
    { label: 'Total Revenue', value: '₹' + (stats.revenue || 0).toLocaleString(), icon: DollarSign, color: 'text-success', bg: 'bg-success/10', trend: '+12%', trendUp: true },
    { label: 'Total Orders', value: stats.orders.toString(), icon: ShoppingCart, color: 'text-info', bg: 'bg-info/10', trend: '+8%', trendUp: true },
    { label: 'Active Customers', value: stats.users.toString(), icon: Users, color: 'text-brand', bg: 'bg-brand/10', trend: '+15%', trendUp: true },
    { label: 'Low Stock Alerts', value: stats.lowStock.toString(), icon: AlertTriangle, color: 'text-destructive', bg: 'bg-destructive/10', link: '/admin/purchaselist' },
  ];

  const salesData = (stats.salesOverTime || []).map(s => ({
    name: new Date(s.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
    revenue: s.revenue,
  }));

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-[1400px]">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="font-display text-xl md:text-2xl font-bold">Analytics Dashboard</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Real-time business insights from database</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {statCards.map((s, i) => {
          const content = (
            <motion.div key={s.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              className="bg-card rounded-xl border border-border shadow-card p-4 hover:shadow-card-hover transition-shadow cursor-pointer">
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
          );
          return s.link ? <Link key={s.label} to={s.link}>{content}</Link> : content;
        })}
      </div>

      {/* Revenue Chart */}
      {salesData.length > 0 && (
        <div className="bg-card rounded-xl border border-border shadow-card p-5">
          <h3 className="font-display font-bold text-sm mb-4">Revenue Trend (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(45, 15%, 88%)" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke="hsl(220, 10%, 45%)" />
              <YAxis tick={{ fontSize: 10 }} stroke="hsl(220, 10%, 45%)" />
              <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid hsl(45, 15%, 88%)', fontSize: 12 }} />
              <Line type="monotone" dataKey="revenue" stroke="hsl(50, 90%, 45%)" strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Low Stock Warning */}
      {stats.lowStock > 0 && (
        <div className="bg-warning/5 border border-warning/20 rounded-xl p-5">
          <h2 className="font-display font-bold text-warning flex items-center gap-2 mb-3 text-sm">
            <AlertTriangle className="h-4 w-4" /> Low Stock Alerts ({stats.lowStock})
          </h2>
          <p className="text-sm text-muted-foreground">
            {stats.lowStock} inventory items have low stock.
            <Link to="/admin/purchaselist" className="text-brand font-semibold hover:underline ml-1">View & Restock →</Link>
          </p>
        </div>
      )}

      {/* OTP Stats */}
      {stats.otp && (
        <div className="bg-card rounded-xl border border-border shadow-card p-5">
          <h3 className="font-display font-bold text-sm mb-4 flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-brand" /> OTP Statistics
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-muted/30 rounded-lg p-3 text-center">
              <p className="font-display text-xl font-bold">{stats.otp.totalSent}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">Total Sent</p>
            </div>
            <div className="bg-brand/5 rounded-lg p-3 text-center">
              <p className="font-display text-xl font-bold text-brand">{stats.otp.last24h}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5 flex items-center justify-center gap-1"><Clock className="h-3 w-3" /> Last 24h</p>
            </div>
            <div className="bg-success/5 rounded-lg p-3 text-center">
              <p className="font-display text-xl font-bold text-success">{stats.otp.verified}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5 flex items-center justify-center gap-1"><CheckCircle2 className="h-3 w-3" /> Verified</p>
            </div>
            <div className="bg-destructive/5 rounded-lg p-3 text-center">
              <p className="font-display text-xl font-bold text-destructive">{stats.otp.failed}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5 flex items-center justify-center gap-1"><XCircle className="h-3 w-3" /> Failed</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
