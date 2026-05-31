import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Loader2, Package, ArrowLeft, Truck, MapPin, Clock, CheckCircle2, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import api from '../services/api';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const OrderScreen = () => {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [tracking, setTracking] = useState<any>(null);
  const [trackingLoading, setTrackingLoading] = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await api.get(`/orders/${id}`);
        if (res.data.success) setOrder(res.data.data);
      } catch (err) {
        console.error('Failed to load order', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      await api.put(`/orders/${id}/cancel`);
      toast.success('Order cancelled');
      const res = await api.get(`/orders/${id}`);
      if (res.data.success) setOrder(res.data.data);
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to cancel');
    }
  };

  const fetchTracking = async () => {
    setTrackingLoading(true);
    try {
      const res = await api.get(`/shipments/${id}/track`);
      if (res.data.success) setTracking(res.data.data);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Tracking not available');
    } finally {
      setTrackingLoading(false);
    }
  };

  const shipment = order?.Shipment;
  const statusColor: Record<string, string> = {
    placed: 'bg-yellow-100 text-yellow-700',
    processing: 'bg-blue-100 text-blue-700',
    shipped: 'bg-indigo-100 text-indigo-700',
    out_for_delivery: 'bg-orange-100 text-orange-700',
    delivered: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700'
  };
  const orderStatus = order?.OrderStatus?.status_name || '';

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="container flex-1 py-8">
        <Link to="/myorders" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-brand mb-6">
          <ArrowLeft className="h-4 w-4" /> Back to My Orders
        </Link>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-brand" /></div>
        ) : !order ? (
          <div className="text-center py-20">
            <Package className="h-10 w-10 mx-auto text-muted-foreground/30 mb-3" />
            <p className="font-bold">Order not found</p>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto space-y-4">
            {/* Order Info Card */}
            <div className="bg-card rounded-xl border border-border p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h1 className="font-display text-xl font-bold">Order {order.order_number || `#${order.id}`}</h1>
                <span className={`text-xs font-bold px-3 py-1 rounded-full capitalize ${statusColor[orderStatus] || 'bg-muted text-muted-foreground'}`}>
                  {(orderStatus || 'unknown').replace(/_/g, ' ')}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Total</p>
                  <p className="font-bold">₹{parseFloat(order.total_amount || '0').toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Date</p>
                  <p className="font-medium">{new Date(order.created_at).toLocaleDateString('en-IN')}</p>
                </div>
              </div>

              {/* Items */}
              {order.items && order.items.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold mb-2">Items</h3>
                  <div className="space-y-2">
                    {order.items.map((item: any) => (
                      <div key={item.id} className="flex items-center justify-between bg-muted rounded-lg p-3 text-sm">
                        <div>
                          <p className="font-medium">{item.product_name_snapshot}</p>
                          <p className="text-xs text-muted-foreground">Qty: {item.quantity} × ₹{parseFloat(item.price_snapshot).toLocaleString()}</p>
                        </div>
                        <p className="font-bold">₹{parseFloat(item.total_price).toLocaleString()}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Cancel */}
              {orderStatus && !['delivered', 'cancelled', 'returned'].includes(orderStatus) && (
                <button onClick={handleCancel}
                  className="w-full h-10 rounded-lg border border-destructive text-destructive text-sm font-semibold hover:bg-destructive hover:text-destructive-foreground transition-colors">
                  Cancel Order
                </button>
              )}
            </div>

            {/* Shipment Tracking Card */}
            {shipment && (
              <div className="bg-card rounded-xl border border-border p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold flex items-center gap-2">
                    <Truck className="h-5 w-5 text-brand" /> Shipment Tracking
                  </h2>
                  <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-brand/10 text-brand capitalize">
                    {(shipment.shipment_status || 'pending').replace(/_/g, ' ')}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="bg-muted/30 rounded-lg p-3">
                    <p className="text-[10px] text-muted-foreground mb-0.5">AWB Number</p>
                    <p className="font-mono font-semibold text-xs">{shipment.tracking_number}</p>
                  </div>
                  <div className="bg-muted/30 rounded-lg p-3">
                    <p className="text-[10px] text-muted-foreground mb-0.5">Courier</p>
                    <p className="font-semibold text-xs">{shipment.courier_partner}</p>
                  </div>
                  {shipment.shipped_at && (
                    <div className="bg-muted/30 rounded-lg p-3">
                      <p className="text-[10px] text-muted-foreground mb-0.5">Shipped On</p>
                      <p className="font-medium text-xs">{new Date(shipment.shipped_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                    </div>
                  )}
                  {shipment.delivered_at && (
                    <div className="bg-success/5 rounded-lg p-3">
                      <p className="text-[10px] text-muted-foreground mb-0.5">Delivered On</p>
                      <p className="font-medium text-xs text-success">{new Date(shipment.delivered_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                    </div>
                  )}
                </div>

                {/* Track Button */}
                <button
                  onClick={fetchTracking}
                  disabled={trackingLoading}
                  className="w-full h-10 rounded-lg bg-brand text-primary-foreground text-sm font-semibold flex items-center justify-center gap-2 hover:bg-brand-dark transition-colors disabled:opacity-50"
                >
                  {trackingLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
                  {trackingLoading ? 'Fetching...' : 'Track Live'}
                </button>

                {/* Tracking Timeline */}
                {tracking?.tracking?.scans && tracking.tracking.scans.length > 0 && (
                  <div className="space-y-0">
                    <h3 className="text-xs font-semibold text-muted-foreground mb-3">TRACKING HISTORY</h3>
                    <div className="space-y-0 relative">
                      {tracking.tracking.scans.map((scan: any, idx: number) => (
                        <div key={idx} className="flex gap-3 pb-4">
                          <div className="flex flex-col items-center">
                            <div className={`h-3 w-3 rounded-full shrink-0 ${idx === 0 ? 'bg-brand' : 'bg-muted-foreground/30'}`} />
                            {idx < tracking.tracking.scans.length - 1 && <div className="w-px flex-1 bg-border" />}
                          </div>
                          <div className="pb-1">
                            <p className="text-xs font-semibold leading-none">{scan.status}</p>
                            <p className="text-[10px] text-muted-foreground mt-1">{scan.location}</p>
                            {scan.dateTime && (
                              <p className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5">
                                <Clock className="h-2.5 w-2.5" />
                                {new Date(scan.dateTime).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                              </p>
                            )}
                            {scan.instructions && <p className="text-[10px] text-muted-foreground/70 mt-0.5">{scan.instructions}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {tracking?.tracking?.expectedDelivery && (
                  <div className="bg-success/5 rounded-lg p-3 flex items-center gap-2 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
                    <span className="text-xs">Expected Delivery: <strong>{tracking.tracking.expectedDelivery}</strong></span>
                  </div>
                )}
              </div>
            )}

            {/* No shipment yet */}
            {!shipment && ['shipped', 'out_for_delivery', 'delivered'].includes(orderStatus) && (
              <div className="bg-muted/30 rounded-xl border border-border p-5 text-center text-sm text-muted-foreground">
                <Truck className="h-6 w-6 mx-auto mb-2 text-muted-foreground/40" />
                Shipment details will appear here once the order is shipped.
              </div>
            )}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default OrderScreen;

