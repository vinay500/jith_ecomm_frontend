import { useAdmin } from '@/context/AdminContext';
import { motion } from 'framer-motion';
import { RotateCcw, CheckCircle, XCircle, Clock } from 'lucide-react';

const statusConfig: Record<string, { color: string; bg: string; icon: any }> = {
  pending: { color: 'text-warning', bg: 'bg-warning/10', icon: Clock },
  approved: { color: 'text-success', bg: 'bg-success/10', icon: CheckCircle },
  rejected: { color: 'text-destructive', bg: 'bg-destructive/10', icon: XCircle },
};

const Returns = () => {
  const { returnRequests, handleReturn, orders } = useAdmin();

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-[1200px]">
      <div>
        <h1 className="font-display text-xl md:text-2xl font-bold">Returns Management</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Review and process return requests</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        {(['pending', 'approved', 'rejected'] as const).map(status => {
          const config = statusConfig[status];
          const Icon = config.icon;
          const count = returnRequests.filter(r => r.status === status).length;
          return (
            <div key={status} className="bg-card rounded-xl border border-border shadow-card p-4">
              <div className={`h-8 w-8 rounded-lg ${config.bg} flex items-center justify-center mb-2`}>
                <Icon className={`h-4 w-4 ${config.color}`} />
              </div>
              <p className="font-display text-xl font-bold">{count}</p>
              <p className="text-xs text-muted-foreground capitalize">{status}</p>
            </div>
          );
        })}
      </div>

      {returnRequests.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-xl border border-border">
          <RotateCcw className="h-12 w-12 mx-auto mb-3 text-muted-foreground/30" />
          <p className="font-medium text-muted-foreground">No return requests yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {returnRequests.map((req, i) => {
            const order = orders.find(o => o.id === req.orderId);
            const config = statusConfig[req.status];
            const Icon = config.icon;
            return (
              <motion.div key={req.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="bg-card rounded-xl border border-border shadow-card p-5">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-brand font-bold">{req.id}</span>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${config.bg} ${config.color}`}>
                        <Icon className="h-3 w-3" /> {req.status}
                      </span>
                    </div>
                    <p className="text-sm">Order: <span className="font-mono font-medium">{req.orderId}</span></p>
                    <p className="text-sm text-muted-foreground">Reason: {req.reason}</p>
                    <p className="text-xs text-muted-foreground">{new Date(req.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                    {order && (
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-muted-foreground">Items: {order.items.length}</span>
                        <span className="text-xs font-bold">₹{order.totalPrice.toLocaleString()}</span>
                      </div>
                    )}
                  </div>

                  {req.status === 'pending' && (
                    <div className="flex gap-2">
                      <button onClick={() => handleReturn(req.id, 'approved')}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-success text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity">
                        <CheckCircle className="h-4 w-4" /> Approve
                      </button>
                      <button onClick={() => handleReturn(req.id, 'rejected')}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-destructive text-destructive text-sm font-semibold hover:bg-destructive/10 transition-colors">
                        <XCircle className="h-4 w-4" /> Reject
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Returns;
