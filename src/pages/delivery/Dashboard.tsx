import { useState, useEffect } from 'react';
import { Truck, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import api from '../../services/api';

const DeliveryDashboard = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const res = await api.get('/orders');
      if (res.data.success) {
        // Filter orders that are shipped or out_for_delivery
        const deliveryOrders = res.data.data.filter((o: any) =>
          ['shipped', 'out_for_delivery'].includes(o.OrderStatus?.status_name)
        );
        setOrders(deliveryOrders);
      }
    } catch (err) {
      console.error('Failed to load orders', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  const markDelivered = async (orderId: number) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status_name: 'delivered' });
      toast.success('Order marked as delivered');
      fetchOrders();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed');
    }
  };

  const markFailed = async (orderId: number) => {
    const reason = window.prompt('Reason for failed delivery:');
    if (!reason) return;
    try {
      await api.put(`/orders/${orderId}/status`, { status_name: 'cancelled', note: `Delivery failed: ${reason}` });
      toast.success('Marked as failed delivery');
      fetchOrders();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed');
    }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-brand" /></div>;

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8 max-w-3xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-10 w-10 rounded-xl bg-brand/10 flex items-center justify-center">
            <Truck className="h-5 w-5 text-brand" />
          </div>
          <div>
            <h1 className="font-display text-xl md:text-2xl font-bold">Delivery Dashboard</h1>
            <p className="text-xs text-muted-foreground">{orders.length} pending deliveries</p>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="bg-card rounded-xl border border-border p-12 text-center">
            <Truck className="h-12 w-12 mx-auto text-muted-foreground/30 mb-3" />
            <p className="font-display font-bold">No pending deliveries</p>
            <p className="text-sm text-muted-foreground mt-1">All deliveries are complete</p>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map(o => (
              <div key={o.id} className="bg-card rounded-xl border border-border p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-mono text-xs text-brand font-semibold">{o.order_number || `#${o.id}`}</p>
                    <p className="text-sm font-bold mt-0.5">₹{parseFloat(o.total_amount || '0').toLocaleString()}</p>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-brand/10 text-brand capitalize">
                    {o.OrderStatus?.status_name?.replace(/_/g, ' ')}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => markDelivered(o.id)}
                    className="flex-1 flex items-center justify-center gap-2 h-9 rounded-lg bg-success text-white text-xs font-semibold hover:bg-success/80 transition-colors">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Delivered
                  </button>
                  <button onClick={() => markFailed(o.id)}
                    className="flex-1 flex items-center justify-center gap-2 h-9 rounded-lg bg-destructive text-white text-xs font-semibold hover:bg-destructive/80 transition-colors">
                    <XCircle className="h-3.5 w-3.5" /> Failed
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DeliveryDashboard;
