import { useState } from 'react';
import { useAdmin } from '@/context/AdminContext';
import { motion } from 'framer-motion';
import { Truck, Phone, Mail, Package, CheckCircle, Clock, Plus, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

const DeliveryTeam = () => {
  const { users, orders } = useAdmin();
  const deliveryPersonnel = users.filter(u => u.role === 'delivery');

  const getStats = (userId: string) => {
    const assigned = orders.filter(o => o.deliveryBoyId === userId);
    const delivered = assigned.filter(o => o.status === 'delivered');
    const pending = assigned.filter(o => !['delivered', 'cancelled', 'returned'].includes(o.status));
    const todayDelivered = delivered.filter(o => o.deliveredAt && new Date(o.deliveredAt).toDateString() === new Date().toDateString());
    const totalCOD = assigned.filter(o => o.paymentMethod === 'cod' && o.isPaid).reduce((s, o) => s + o.totalPrice, 0);
    return { total: assigned.length, delivered: delivered.length, pending: pending.length, todayDelivered: todayDelivered.length, totalCOD };
  };

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-[1200px]">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-xl md:text-2xl font-bold">Delivery Team</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Monitor delivery personnel performance & assignments</p>
        </div>
        <Link to="/admin/userlist"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand text-primary-foreground text-sm font-semibold hover:bg-brand-dark transition-colors shadow-brand">
          <Plus className="h-4 w-4" /> Add Delivery Person
        </Link>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-card rounded-xl border border-border shadow-card p-4">
          <p className="font-display text-2xl font-bold">{deliveryPersonnel.length}</p>
          <p className="text-xs text-muted-foreground">Total Personnel</p>
        </div>
        <div className="bg-card rounded-xl border border-border shadow-card p-4">
          <p className="font-display text-2xl font-bold text-success">{orders.filter(o => o.deliveryBoyId && o.status === 'delivered').length}</p>
          <p className="text-xs text-muted-foreground">Total Delivered</p>
        </div>
        <div className="bg-card rounded-xl border border-border shadow-card p-4">
          <p className="font-display text-2xl font-bold text-warning">{orders.filter(o => o.deliveryBoyId && !['delivered', 'cancelled', 'returned'].includes(o.status)).length}</p>
          <p className="text-xs text-muted-foreground">In Progress</p>
        </div>
        <div className="bg-card rounded-xl border border-border shadow-card p-4">
          <p className="font-display text-2xl font-bold text-brand">₹{orders.filter(o => o.paymentMethod === 'cod' && o.isPaid && o.deliveryBoyId).reduce((s, o) => s + o.totalPrice, 0).toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">COD Collected</p>
        </div>
      </div>

      {/* Personnel Cards */}
      {deliveryPersonnel.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-xl border border-border">
          <Truck className="h-12 w-12 mx-auto mb-3 text-muted-foreground/30" />
          <p className="font-medium text-muted-foreground">No delivery personnel yet</p>
          <p className="text-sm text-muted-foreground mt-1">Create one from Users & Roles section</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {deliveryPersonnel.map((person, i) => {
            const stats = getStats(person.id);
            const deliveryRate = stats.total > 0 ? Math.round((stats.delivered / stats.total) * 100) : 0;
            return (
              <motion.div key={person.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                className="bg-card rounded-xl border border-border shadow-card p-5 hover:shadow-card-hover transition-shadow">
                <div className="flex items-start gap-4 mb-4">
                  <div className="h-12 w-12 rounded-full bg-success/10 flex items-center justify-center text-success font-bold text-lg shrink-0">
                    {person.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display font-bold text-sm">{person.name}</h3>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                      <Mail className="h-3 w-3" /> {person.email}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                      <Phone className="h-3 w-3" /> {person.phone || 'No phone'}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold ${stats.pending > 0 ? 'bg-warning/10 text-warning' : 'bg-success/10 text-success'}`}>
                      {stats.pending > 0 ? <Clock className="h-3 w-3" /> : <CheckCircle className="h-3 w-3" />}
                      {stats.pending > 0 ? `${stats.pending} pending` : 'All done'}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 mb-3">
                  <div className="text-center p-2 rounded-lg bg-muted/50">
                    <p className="font-display font-bold text-sm">{stats.total}</p>
                    <p className="text-[9px] text-muted-foreground">Assigned</p>
                  </div>
                  <div className="text-center p-2 rounded-lg bg-success/5">
                    <p className="font-display font-bold text-sm text-success">{stats.delivered}</p>
                    <p className="text-[9px] text-muted-foreground">Delivered</p>
                  </div>
                  <div className="text-center p-2 rounded-lg bg-warning/5">
                    <p className="font-display font-bold text-sm text-warning">{stats.pending}</p>
                    <p className="text-[9px] text-muted-foreground">Pending</p>
                  </div>
                  <div className="text-center p-2 rounded-lg bg-brand/5">
                    <p className="font-display font-bold text-sm text-brand">{stats.todayDelivered}</p>
                    <p className="text-[9px] text-muted-foreground">Today</p>
                  </div>
                </div>

                {/* Delivery rate bar */}
                <div>
                  <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                    <span>Delivery Rate</span>
                    <span className="font-bold">{deliveryRate}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${deliveryRate}%` }} transition={{ delay: 0.3, duration: 0.6 }}
                      className="h-full rounded-full bg-gradient-brand" />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DeliveryTeam;
