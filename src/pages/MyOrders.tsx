import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Package } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import api from '../services/api';

const MyOrders = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get('/orders/myorders');
        if (res.data.success) setOrders(res.data.data);
      } catch (err) {
        console.error('Failed to load orders', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="container flex-1 py-8">
        <h1 className="font-display text-xl md:text-2xl font-bold mb-6">My Orders</h1>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-brand" /></div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20 bg-card rounded-xl border border-border">
            <Package className="h-12 w-12 mx-auto text-muted-foreground/30 mb-3" />
            <p className="font-display font-bold text-lg">No orders yet</p>
            <p className="text-sm text-muted-foreground mt-1">Start shopping to see your orders here</p>
            <Link to="/" className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-brand text-primary-foreground font-semibold text-sm">Browse Products</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((o: any) => (
              <Link key={o.id} to={`/order/${o.id}`}
                className="block bg-card rounded-xl border border-border p-4 hover:shadow-card-hover transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-mono text-xs text-brand font-semibold">{o.order_number || `#${o.id}`}</p>
                    <p className="text-sm font-bold mt-1">₹{parseFloat(o.total_amount || '0').toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {new Date(o.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                  <span className="text-[10px] font-bold px-3 py-1 rounded-full bg-brand/10 text-brand capitalize">
                    {o.OrderStatus?.status_name || 'placed'}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default MyOrders;
