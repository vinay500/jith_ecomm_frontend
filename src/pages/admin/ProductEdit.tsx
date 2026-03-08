import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAdmin } from '@/context/AdminContext';
import PageWrapper from '@/components/PageWrapper';
import BackButton from '@/components/BackButton';
import { motion } from 'framer-motion';
import { Save } from 'lucide-react';

const ProductEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, updateProduct } = useAdmin();
  const product = products.find(p => p.id === id);

  const [name, setName] = useState(product?.name || '');
  const [description, setDescription] = useState(product?.description || '');
  const [mrp, setMrp] = useState(product?.mrp || 0);
  const [sellingPrice, setSellingPrice] = useState(product?.sellingPrice || 0);
  const [category, setCategory] = useState<'earphones' | 'massagers'>(product?.category || 'earphones');
  const [image, setImage] = useState(product?.image || '');

  if (!product) return (
    <PageWrapper>
      <div className="container py-20 text-center">
        <h1 className="font-display text-2xl font-bold">Product not found</h1>
        <BackButton label="Back to products" to="/admin/productlist" />
      </div>
    </PageWrapper>
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProduct(id!, { name, description, mrp, sellingPrice, category: category as 'earphones' | 'massagers', image, images: [image] });
    navigate('/admin/productlist');
  };

  return (
    <PageWrapper>
      <div className="container max-w-2xl py-10">
        <BackButton label="Back to products" to="/admin/productlist" />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-2xl border border-border shadow-card p-8 space-y-6">
          <div className="flex items-center gap-4">
            <img src={product.image} alt={product.name} className="h-20 w-20 rounded-xl object-cover" />
            <div>
              <h1 className="font-display text-xl font-bold">Edit Product</h1>
              <p className="text-xs text-muted-foreground capitalize">{product.category}</p>
            </div>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Name</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)}
                className="w-full h-11 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Category</label>
              <select value={category} onChange={e => setCategory(e.target.value as 'earphones' | 'massagers')}
                className="w-full h-11 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none">
                <option value="earphones">Earphones</option>
                <option value="massagers">Massagers</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Description</label>
              <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3}
                className="w-full px-4 py-2 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 resize-none" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium mb-1 block">MRP (₹)</label>
                <input type="number" value={mrp} onChange={e => setMrp(Number(e.target.value))}
                  className="w-full h-11 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Selling Price (₹)</label>
                <input type="number" value={sellingPrice} onChange={e => setSellingPrice(Number(e.target.value))}
                  className="w-full h-11 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Image URL</label>
              <input type="text" value={image} onChange={e => setImage(e.target.value)}
                className="w-full h-11 px-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
            </div>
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
