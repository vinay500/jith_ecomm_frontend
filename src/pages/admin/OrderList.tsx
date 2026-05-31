import { useState, useEffect } from 'react';
import { ShoppingCart, Loader2, Truck } from 'lucide-react';
import { toast } from 'sonner';
import api from '../../services/api';

interface OrderItem {
  id: number;
  order_number: string;
  total_amount: string;
  status: string;
  created_at: string;
  User?: { mobile_number: string };
  OrderStatus?: { status_name: string };
  PaymentStatus?: { status_name: string };
  Shipment?: { tracking_number: string; courier_partner: string };
}

const STATUS_OPTIONS = ['placed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'];

const OrderList = () => {
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const res = await api.get('/orders');
      if (res.data.success) setOrders(res.data.data);
    } catch (err) {
      console.error('Failed to load orders', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  const updateStatus = async (orderId: number, statusName: string) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status_name: statusName });
      toast.success(`Order status updated to ${statusName}`);
      fetchOrders();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to update status');
    }
  };

  const shipOrder = async (orderId: number) => {
    if (!window.confirm('Create Delhivery shipment for this order?')) return;
    try {
      const res = await api.post(`/shipments/${orderId}/ship`, { weight: 500 });
      if (res.data.success) {
        toast.success(`Shipment created! AWB: ${res.data.data.waybill}`);
        fetchOrders();
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to create shipment');
    }
  };

  const getLabelUrl = (awb: string) => {
    const baseUrl = 'https://staging-express.delhivery.com'; // In production this would be track.delhivery.com
    return `${baseUrl}/api/p/packing_slip?wbns=${awb}&pdf=true`;
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-brand" /></div>;

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-[1400px]">
      <div className="flex items-center gap-3 mb-6">
        <div className="h-10 w-10 rounded-xl bg-brand/10 flex items-center justify-center">
          <ShoppingCart className="h-5 w-5 text-brand" />
        </div>
        <div>
          <h1 className="font-display text-xl md:text-2xl font-bold">Orders</h1>
          <p className="text-xs text-muted-foreground">{orders.length} total orders from database</p>
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left p-3 font-semibold text-xs text-muted-foreground">ORDER #</th>
              <th className="text-left p-3 font-semibold text-xs text-muted-foreground">CUSTOMER</th>
              <th className="text-left p-3 font-semibold text-xs text-muted-foreground">TOTAL</th>
              <th className="text-left p-3 font-semibold text-xs text-muted-foreground">STATUS</th>
              <th className="text-left p-3 font-semibold text-xs text-muted-foreground">PAYMENT</th>
              <th className="text-left p-3 font-semibold text-xs text-muted-foreground">DATE</th>
              <th className="text-center p-3 font-semibold text-xs text-muted-foreground">UPDATE</th>
              <th className="text-center p-3 font-semibold text-xs text-muted-foreground">SHIP</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(o => (
              <tr key={o.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                <td className="p-3 font-mono text-xs text-brand font-semibold">{o.order_number || `#${o.id}`}</td>
                <td className="p-3 text-muted-foreground">{o.User?.mobile_number || 'N/A'}</td>
                <td className="p-3 font-bold">₹{parseFloat(o.total_amount || '0').toLocaleString()}</td>
                <td className="p-3">
                  <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-brand/10 text-brand capitalize">
                    {(o.OrderStatus?.status_name || o.status || 'unknown').replace(/_/g, ' ')}
                  </span>
                </td>
                <td className="p-3">
                  <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-muted text-muted-foreground capitalize">
                    {o.PaymentStatus?.status_name || 'pending'}
                  </span>
                </td>
                <td className="p-3 text-xs text-muted-foreground">
                  {new Date(o.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </td>
                <td className="p-3 text-center">
                  <select
                    value={o.OrderStatus?.status_name || ''}
                    onChange={e => updateStatus(o.id, e.target.value)}
                    className="px-2 py-1 rounded-lg border border-input bg-background text-xs focus:border-brand focus:outline-none"
                  >
                    {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                  </select>
                </td>
                <td className="p-3 text-center">
                  {o.Shipment?.tracking_number ? (
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-[10px] font-mono font-bold text-brand">{o.Shipment.tracking_number}</span>
                      <a
                        href={getLabelUrl(o.Shipment.tracking_number)}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[9px] text-muted-foreground hover:text-brand underline"
                      >
                        Print Label
                      </a>
                    </div>
                  ) : ['processing', 'placed'].includes(o.OrderStatus?.status_name || '') ? (
                    <button
                      onClick={() => shipOrder(o.id)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-brand text-primary-foreground text-[10px] font-bold hover:bg-brand-dark transition-colors"
                    >
                      <Truck className="h-3 w-3" /> Ship
                    </button>
                  ) : (
                    <span className="text-[10px] text-muted-foreground">—</span>
                  )}
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr><td colSpan={8} className="p-8 text-center text-muted-foreground">No orders found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OrderList;
