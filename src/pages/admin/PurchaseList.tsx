import { useState } from 'react';
import { useAdmin } from '@/context/AdminContext';
import PageWrapper from '@/components/PageWrapper';
import BackButton from '@/components/BackButton';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, FileText, Package } from 'lucide-react';
import { toast } from 'sonner';

const PurchaseList = () => {
  const { purchases, addPurchase, products, inventoryLogs } = useAdmin();
  const [showModal, setShowModal] = useState(false);
  const [showLogs, setShowLogs] = useState(false);
  const [form, setForm] = useState({ productId: '', supplier: '', supplierContact: '', qty: 0, purchasePrice: 0, date: new Date().toISOString().split('T')[0], invoice: '' });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.productId || !form.qty || !form.purchasePrice) { toast.error('Fill all required fields'); return; }
    const product = products.find(p => p.id === form.productId);
    if (!product) { toast.error('Select a product'); return; }
    addPurchase({ ...form, productName: product.name });
    setForm({ productId: '', supplier: '', supplierContact: '', qty: 0, purchasePrice: 0, date: new Date().toISOString().split('T')[0], invoice: '' });
    setShowModal(false);
  };

  return (
    <PageWrapper>
      <div className="container py-8 md:py-10">
        <BackButton label="Back to Dashboard" to="/admin/dashboard" />
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <h1 className="font-display text-xl md:text-2xl font-bold">Purchase / Inward</h1>
          <div className="flex gap-2">
            <button onClick={() => setShowLogs(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border text-sm font-semibold hover:bg-muted transition-colors">
              <FileText className="h-4 w-4" /> Inventory Logs
            </button>
            <button onClick={() => setShowModal(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand text-primary-foreground text-sm font-semibold hover:bg-brand-dark transition-colors">
              <Plus className="h-4 w-4" /> New Purchase
            </button>
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border bg-muted/50 text-left text-muted-foreground">
                <th className="p-4 font-medium">ID</th><th className="p-4 font-medium">Product</th><th className="p-4 font-medium">Supplier</th><th className="p-4 font-medium">Qty</th><th className="p-4 font-medium">Unit Cost</th><th className="p-4 font-medium">Total</th><th className="p-4 font-medium">Date</th>
              </tr></thead>
              <tbody>
                {purchases.map((p, i) => (
                  <motion.tr key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4 font-mono text-xs">{p.id}</td>
                    <td className="p-4 font-medium">{p.productName}</td>
                    <td className="p-4 text-muted-foreground">{p.supplier}</td>
                    <td className="p-4">{p.qty}</td>
                    <td className="p-4">₹{p.purchasePrice.toLocaleString()}</td>
                    <td className="p-4 font-bold">₹{(p.qty * p.purchasePrice).toLocaleString()}</td>
                    <td className="p-4">{new Date(p.date).toLocaleDateString()}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* New Purchase Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowModal(false)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} onClick={e => e.stopPropagation()}
              className="bg-card rounded-2xl border border-border shadow-2xl p-6 w-full max-w-lg">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-lg font-bold flex items-center gap-2"><Package className="h-5 w-5 text-brand" /> New Purchase Entry</h2>
                <button onClick={() => setShowModal(false)} className="p-1 rounded-lg hover:bg-muted"><X className="h-5 w-5" /></button>
              </div>
              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Product *</label>
                  <select required value={form.productId} onChange={e => setForm(f => ({ ...f, productId: e.target.value }))}
                    className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none">
                    <option value="">Select product...</option>
                    {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Supplier *</label>
                    <input required value={form.supplier} onChange={e => setForm(f => ({ ...f, supplier: e.target.value }))}
                      className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Supplier Contact</label>
                    <input value={form.supplierContact} onChange={e => setForm(f => ({ ...f, supplierContact: e.target.value }))}
                      className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" placeholder="Phone number" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Quantity *</label>
                    <input type="number" required min={1} value={form.qty || ''} onChange={e => setForm(f => ({ ...f, qty: Number(e.target.value) }))}
                      className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Purchase Price (₹) *</label>
                    <input type="number" required min={0} value={form.purchasePrice || ''} onChange={e => setForm(f => ({ ...f, purchasePrice: Number(e.target.value) }))}
                      className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Date</label>
                    <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                      className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Invoice Number</label>
                    <input value={form.invoice} onChange={e => setForm(f => ({ ...f, invoice: e.target.value }))}
                      className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" placeholder="INV-..." />
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 h-10 rounded-xl border border-border font-semibold text-sm hover:bg-muted transition-colors">Cancel</button>
                  <button type="submit" className="flex-1 h-10 rounded-xl bg-brand text-primary-foreground font-semibold text-sm hover:bg-brand-dark transition-colors">Record Purchase</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Inventory Logs Modal */}
      <AnimatePresence>
        {showLogs && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowLogs(false)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} onClick={e => e.stopPropagation()}
              className="bg-card rounded-2xl border border-border shadow-2xl p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-lg font-bold">Inventory Audit Trail</h2>
                <button onClick={() => setShowLogs(false)} className="p-1 rounded-lg hover:bg-muted"><X className="h-5 w-5" /></button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-border text-left text-muted-foreground">
                    <th className="pb-2 font-medium">Product</th><th className="pb-2 font-medium">Type</th><th className="pb-2 font-medium">Change</th><th className="pb-2 font-medium">Stock</th><th className="pb-2 font-medium">Date</th><th className="pb-2 font-medium">Notes</th>
                  </tr></thead>
                  <tbody>
                    {inventoryLogs.map(log => {
                      const typeColors: Record<string, string> = { INWARD: 'bg-success/10 text-success', ORDER: 'bg-info/10 text-info', CANCEL: 'bg-warning/10 text-warning', RETURN: 'bg-brand/10 text-brand', ADJUSTMENT: 'bg-muted text-muted-foreground' };
                      return (
                        <tr key={log.id} className="border-b border-border last:border-0">
                          <td className="py-2 font-medium text-xs max-w-[120px] truncate">{log.productName}</td>
                          <td className="py-2"><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${typeColors[log.changeType] || ''}`}>{log.changeType}</span></td>
                          <td className={`py-2 font-bold text-xs ${log.quantityChange > 0 ? 'text-success' : 'text-destructive'}`}>{log.quantityChange > 0 ? '+' : ''}{log.quantityChange}</td>
                          <td className="py-2 text-xs">{log.previousStock} → {log.newStock}</td>
                          <td className="py-2 text-xs text-muted-foreground">{new Date(log.date).toLocaleDateString()}</td>
                          <td className="py-2 text-xs text-muted-foreground max-w-[150px] truncate">{log.notes}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageWrapper>
  );
};

export default PurchaseList;
