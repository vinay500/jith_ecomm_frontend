import { useState, useEffect } from 'react';
import { Package, Loader2, Plus, ArrowDown, ArrowUp } from 'lucide-react';
import { toast } from 'sonner';
import api from '../../services/api';

interface LogItem {
  id: number;
  variant_id: number;
  warehouse_id: number;
  quantity_change: number;
  previous_quantity: number;
  new_quantity: number;
  notes: string;
  created_at: string;
  variant?: { sku: string; price: string; product?: { name: string } };
  warehouse?: { name: string; code: string };
  change_type?: { name: string };
}

const PurchaseList = () => {
  const [logs, setLogs] = useState<LogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [variantId, setVariantId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [warehouseId, setWarehouseId] = useState('1');
  const [notes, setNotes] = useState('');

  const fetchLogs = async () => {
    try {
      const res = await api.get('/purchases');
      if (res.data.success) setLogs(res.data.data);
    } catch (err) {
      console.error('Failed to load purchase logs', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLogs(); }, []);

  const handleRestock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!variantId || !quantity) return;
    setSubmitting(true);
    try {
      await api.post('/purchases/restock', {
        warehouse_id: parseInt(warehouseId),
        items: [{ variant_id: parseInt(variantId), quantity: parseInt(quantity) }],
        notes: notes || undefined,
      });
      toast.success('Stock added successfully');
      setShowForm(false);
      setVariantId(''); setQuantity(''); setNotes('');
      fetchLogs();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Restock failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-brand" /></div>;

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-[1400px]">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-brand/10 flex items-center justify-center">
            <Package className="h-5 w-5 text-brand" />
          </div>
          <div>
            <h1 className="font-display text-xl md:text-2xl font-bold">Purchase / Restock</h1>
            <p className="text-xs text-muted-foreground">{logs.length} restock records from database</p>
          </div>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand text-primary-foreground text-sm font-semibold hover:bg-brand-dark transition-colors">
          <Plus className="h-4 w-4" /> Add Stock
        </button>
      </div>

      {/* Restock Form */}
      {showForm && (
        <form onSubmit={handleRestock} className="bg-card rounded-xl border border-border p-5 mb-6 space-y-4">
          <h3 className="font-display font-bold text-sm">Restock Inventory</h3>
          <div className="grid sm:grid-cols-3 gap-3">
            <input required placeholder="Variant ID *" type="number" value={variantId} onChange={e => setVariantId(e.target.value)}
              className="px-3 py-2 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none" />
            <input required placeholder="Quantity *" type="number" min="1" value={quantity} onChange={e => setQuantity(e.target.value)}
              className="px-3 py-2 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none" />
            <input placeholder="Warehouse ID" type="number" value={warehouseId} onChange={e => setWarehouseId(e.target.value)}
              className="px-3 py-2 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none" />
          </div>
          <input placeholder="Notes (optional)" value={notes} onChange={e => setNotes(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg border border-border text-sm font-medium hover:bg-muted">Cancel</button>
            <button type="submit" disabled={submitting} className="px-4 py-2 rounded-lg bg-brand text-primary-foreground text-sm font-semibold disabled:opacity-50">
              {submitting ? 'Adding...' : 'Add Stock'}
            </button>
          </div>
        </form>
      )}

      {/* Logs Table */}
      <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left p-3 font-semibold text-xs text-muted-foreground">PRODUCT</th>
              <th className="text-left p-3 font-semibold text-xs text-muted-foreground">SKU</th>
              <th className="text-left p-3 font-semibold text-xs text-muted-foreground">WAREHOUSE</th>
              <th className="text-left p-3 font-semibold text-xs text-muted-foreground">CHANGE</th>
              <th className="text-left p-3 font-semibold text-xs text-muted-foreground">STOCK</th>
              <th className="text-left p-3 font-semibold text-xs text-muted-foreground">NOTES</th>
              <th className="text-left p-3 font-semibold text-xs text-muted-foreground">DATE</th>
            </tr>
          </thead>
          <tbody>
            {logs.map(l => (
              <tr key={l.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                <td className="p-3 font-medium truncate max-w-[200px]">{l.variant?.product?.name || `Variant #${l.variant_id}`}</td>
                <td className="p-3 font-mono text-xs text-muted-foreground">{l.variant?.sku || '-'}</td>
                <td className="p-3 text-xs text-muted-foreground">{l.warehouse?.name || `WH-${l.warehouse_id}`}</td>
                <td className="p-3">
                  <span className={`inline-flex items-center gap-1 text-xs font-bold ${l.quantity_change > 0 ? 'text-success' : 'text-destructive'}`}>
                    {l.quantity_change > 0 ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
                    {l.quantity_change > 0 ? '+' : ''}{l.quantity_change}
                  </span>
                </td>
                <td className="p-3 text-xs">{l.previous_quantity} → {l.new_quantity}</td>
                <td className="p-3 text-xs text-muted-foreground truncate max-w-[150px]">{l.notes || '-'}</td>
                <td className="p-3 text-xs text-muted-foreground">
                  {new Date(l.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </td>
              </tr>
            ))}
            {logs.length === 0 && (
              <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">No restock records found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PurchaseList;
