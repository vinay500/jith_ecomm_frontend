import { useState, useEffect } from 'react';
import { Truck, Loader2 } from 'lucide-react';
import api from '../../services/api';

const DeliveryTeam = () => {
  const [deliveryUsers, setDeliveryUsers] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [usersRes, ordersRes] = await Promise.all([
          api.get('/auth/users'),
          api.get('/orders')
        ]);
        if (usersRes.data.success) {
          setDeliveryUsers(usersRes.data.data.filter((u: any) => u.Role?.role_name === 'delivery'));
        }
        if (ordersRes.data.success) setOrders(ordersRes.data.data);
      } catch (err) {
        console.error('Failed to load delivery data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-brand" /></div>;

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-[1400px]">
      <div className="flex items-center gap-3 mb-6">
        <div className="h-10 w-10 rounded-xl bg-brand/10 flex items-center justify-center">
          <Truck className="h-5 w-5 text-brand" />
        </div>
        <div>
          <h1 className="font-display text-xl md:text-2xl font-bold">Delivery Team</h1>
          <p className="text-xs text-muted-foreground">{deliveryUsers.length} delivery personnel</p>
        </div>
      </div>

      {deliveryUsers.length === 0 ? (
        <div className="bg-card rounded-xl border border-border p-8 text-center text-muted-foreground">
          <Truck className="h-10 w-10 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No delivery personnel found</p>
          <p className="text-sm mt-1">Assign the 'delivery' role to users in User Management</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {deliveryUsers.map(u => {
            const assigned = orders.filter((o: any) => o.delivery_boy_id === u.id);
            const delivered = assigned.filter((o: any) => o.OrderStatus?.status_name === 'delivered');
            return (
              <div key={u.id} className="bg-card rounded-xl border border-border p-5 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-brand/10 flex items-center justify-center font-bold text-brand text-sm">
                    {u.mobile_number?.slice(-2)}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{u.mobile_number}</p>
                    <p className="text-[10px] text-muted-foreground">ID: {u.id}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="bg-muted rounded-lg py-2">
                    <p className="font-display font-bold text-lg">{assigned.length}</p>
                    <p className="text-[10px] text-muted-foreground">Assigned</p>
                  </div>
                  <div className="bg-success/10 rounded-lg py-2">
                    <p className="font-display font-bold text-lg text-success">{delivered.length}</p>
                    <p className="text-[10px] text-muted-foreground">Delivered</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DeliveryTeam;
