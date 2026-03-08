import { useParams, Link } from 'react-router-dom';
import { mockProducts } from '@/mockData/products';
import PageWrapper from '@/components/PageWrapper';
import { motion } from 'framer-motion';
import { ChevronLeft, Save } from 'lucide-react';
import { toast } from 'sonner';

const ProductEdit = () => {
  const { id } = useParams();
  const product = mockProducts.find(p => p.id === id);

  if (!product) return (
    <PageWrapper>
      <div className="container py-20 text-center">
        <h1 className="font-display text-2xl font-bold">Product not found</h1>
        <Link to="/admin/productlist" className="text-brand hover:underline mt-2 block">← Back to products</Link>
      </div>
    </PageWrapper>
  );

  return (
    <PageWrapper>
      <div className="container max-w-2xl py-10">
        <Link to="/admin/productlist" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-brand mb-4 transition-colors">
          <ChevronLeft className="h-4 w-4" /> Back to products
        </Link>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-2xl border border-border shadow-card p-8 space-y-6">
          <h1 className="font-display text-xl font-bold">Edit Product</h1>
          <form onSubmit={e => { e.preventDefault(); toast.success('Product updated (demo)'); }} className="space-y-4">
            <div className="flex items-center gap-4 mb-4">
              <img src={product.image} alt={product.name} className="h-20 w-20 rounded-xl object-cover" />
              <div>
                <p className="font-display font-bold">{product.name}</p>
                <p className="text-xs text-muted-foreground capitalize">{product.category}</p>
              </div>
            </div>
            {[
              { label: 'Name', defaultValue: product.name },
              { label: 'Description', defaultValue: product.description },
              { label: 'MRP (₹)', defaultValue: product.mrp.toString(), type: 'number' },
              { label: 'Selling Price (₹)', defaultValue: product.sellingPrice.toString(), type: 'number' },
            ].map(f => (
              <div key={f.label}>
                <label className="text-sm font-medium mb-1 block">{f.label}</label>
                <input type={f.type || 'text'} defaultValue={f.defaultValue}
                  className="w-full h-11 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
              </div>
            ))}
            <button type="submit" className="w-full h-11 rounded-xl bg-brand text-primary-foreground font-semibold flex items-center justify-center gap-2 hover:bg-brand-dark transition-colors">
              <Save className="h-4 w-4" /> Save Changes
            </button>
          </form>
        </motion.div>
      </div>
    </PageWrapper>
  );
};

export default ProductEdit;
