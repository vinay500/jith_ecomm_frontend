import PageWrapper from '@/components/PageWrapper';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';

const mockPurchases = [
  { id: 'PUR-001', product: 'NC ProBass X1 Wireless Earbuds', supplier: 'TechParts India', qty: 500, purchasePrice: 800, date: '2026-02-10', invoice: 'INV-2026-001' },
  { id: 'PUR-002', product: 'NC DeepRelief Massage Gun Pro', supplier: 'WellnessHub', qty: 200, purchasePrice: 1500, date: '2026-02-15', invoice: 'INV-2026-002' },
  { id: 'PUR-003', product: 'NC SoundWave Neckband Pro', supplier: 'TechParts India', qty: 1000, purchasePrice: 350, date: '2026-03-01', invoice: 'INV-2026-003' },
];

const PurchaseList = () => (
  <PageWrapper>
    <div className="container py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold">Purchase / Inward</h1>
        <button onClick={() => toast.info('Purchase entry requires backend integration')}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand text-primary-foreground text-sm font-semibold hover:bg-brand-dark transition-colors">
          <Plus className="h-4 w-4" /> New Purchase
        </button>
      </div>
      <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border bg-muted/50 text-left text-muted-foreground">
              <th className="p-4 font-medium">ID</th><th className="p-4 font-medium">Product</th><th className="p-4 font-medium">Supplier</th><th className="p-4 font-medium">Qty</th><th className="p-4 font-medium">Unit Cost</th><th className="p-4 font-medium">Total</th><th className="p-4 font-medium">Date</th>
            </tr></thead>
            <tbody>
              {mockPurchases.map((p, i) => (
                <motion.tr key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                  className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                  <td className="p-4 font-mono text-xs">{p.id}</td>
                  <td className="p-4 font-medium">{p.product}</td>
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
  </PageWrapper>
);

export default PurchaseList;
