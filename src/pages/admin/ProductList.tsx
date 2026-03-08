import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAdmin } from '@/context/AdminContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit, Trash2, X, Search } from 'lucide-react';
import { toast } from 'sonner';

import { Upload, Image as ImageIcon } from 'lucide-react';

interface ProductForm {
  name: string;
  category: 'earphones' | 'massagers';
  description: string;
  mrp: number;
  sellingPrice: number;
  rating: number;
  reviewCount: number;
  image: string;
  images: string[];
  inStock: boolean;
  specs: Record<string, string>;
  tags: string[];
}

const emptyProduct: ProductForm = {
  name: '', category: 'earphones', description: '', mrp: 0, sellingPrice: 0,
  rating: 0, reviewCount: 0, image: '',
  images: [],
  inStock: false, specs: {}, tags: [],
};

const ProductList = () => {
  const { products, addProduct, deleteProduct, getProductStock } = useAdmin();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyProduct);
  const [search, setSearch] = useState('');
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  const simulateS3Upload = (file: File) => {
    setUploading(true);
    // Simulate S3 upload - in production this would call an API that uploads to AWS S3
    setTimeout(() => {
      const fakeS3Url = URL.createObjectURL(file);
      setForm(f => ({ ...f, image: fakeS3Url, images: [fakeS3Url] }));
      setUploading(false);
      toast.success(`Image uploaded to storage`);
    }, 1200);
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) simulateS3Upload(file);
    else toast.error('Only image files are allowed');
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) simulateS3Upload(file);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.sellingPrice) { toast.error('Name and price required'); return; }
    if (!form.image) { toast.error('Please upload a product image'); return; }
    addProduct(form);
    setForm(emptyProduct);
    setShowModal(false);
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Delete "${name}"?`)) deleteProduct(id);
  };

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-[1200px]">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-xl md:text-2xl font-bold">Product Master</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Manage your product catalog</p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand text-primary-foreground text-sm font-semibold hover:bg-brand-dark transition-colors shadow-brand">
          <Plus className="h-4 w-4" /> Add Product
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..."
          className="w-full h-10 pl-10 pr-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
      </div>

      <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border bg-muted/50 text-left text-muted-foreground">
              <th className="p-4 font-medium">Product</th><th className="p-4 font-medium">Category</th><th className="p-4 font-medium">Price</th><th className="p-4 font-medium">Stock</th><th className="p-4 font-medium">Actions</th>
            </tr></thead>
            <tbody>
              {filtered.map((p, i) => {
                const stock = getProductStock(p.id);
                return (
                  <motion.tr key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                    className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img src={p.image} alt={p.name} className="h-10 w-10 rounded-lg object-cover" />
                        <span className="font-medium truncate max-w-[200px]">{p.name}</span>
                      </div>
                    </td>
                    <td className="p-4 capitalize">{p.category}</td>
                    <td className="p-4">
                      <span className="font-bold">₹{p.sellingPrice.toLocaleString()}</span>
                      <span className="text-xs text-muted-foreground line-through ml-1">₹{p.mrp.toLocaleString()}</span>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${stock > 10 ? 'bg-success/10 text-success' : stock > 0 ? 'bg-warning/10 text-warning' : 'bg-destructive/10 text-destructive'}`}>
                        {stock} units
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <Link to={`/admin/product/${p.id}/edit`} className="p-2 rounded-lg hover:bg-muted transition-colors"><Edit className="h-4 w-4" /></Link>
                        <button onClick={() => handleDelete(p.id, p.name)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive transition-colors"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Product Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowModal(false)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} onClick={e => e.stopPropagation()}
              className="bg-card rounded-2xl border border-border shadow-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-lg font-bold">New Product</h2>
                <button onClick={() => setShowModal(false)} className="p-1 rounded-lg hover:bg-muted"><X className="h-5 w-5" /></button>
              </div>
              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Name *</label>
                  <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Category</label>
                  <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value as 'earphones' | 'massagers' }))}
                    className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none">
                    <option value="earphones">Earphones</option>
                    <option value="massagers">Massagers</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Description</label>
                  <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3}
                    className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 resize-none" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-medium mb-1 block">MRP (₹) *</label>
                    <input type="number" required min={0} value={form.mrp || ''} onChange={e => setForm(f => ({ ...f, mrp: Number(e.target.value) }))}
                      className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Selling Price (₹) *</label>
                    <input type="number" required min={0} value={form.sellingPrice || ''} onChange={e => setForm(f => ({ ...f, sellingPrice: Number(e.target.value) }))}
                      className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Product Image *</label>
                  <div
                    onDragOver={e => { e.preventDefault(); setDragActive(true); }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={handleFileDrop}
                    className={`relative border-2 border-dashed rounded-xl p-4 text-center transition-colors cursor-pointer
                      ${dragActive ? 'border-brand bg-brand/5' : 'border-input hover:border-brand/50'}
                      ${form.image ? 'pb-2' : 'py-8'}`}
                    onClick={() => document.getElementById('product-image-input')?.click()}
                  >
                    <input id="product-image-input" type="file" accept="image/*" className="hidden" onChange={handleFileSelect} />
                    {uploading ? (
                      <div className="flex flex-col items-center gap-2 py-2">
                        <div className="h-8 w-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
                        <p className="text-xs text-muted-foreground">Uploading to storage...</p>
                      </div>
                    ) : form.image ? (
                      <div className="space-y-2">
                        <img src={form.image} alt="Preview" className="h-24 w-24 rounded-lg object-cover mx-auto" />
                        <p className="text-xs text-success font-medium">✓ Image uploaded</p>
                        <button type="button" onClick={(e) => { e.stopPropagation(); setForm(f => ({ ...f, image: '', images: [] })); }}
                          className="text-xs text-destructive hover:underline">Remove</button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <Upload className="h-8 w-8 text-muted-foreground" />
                        <p className="text-sm font-medium">Drag & drop image here</p>
                        <p className="text-xs text-muted-foreground">or click to browse • JPG, PNG up to 5MB</p>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 h-10 rounded-xl border border-border font-semibold text-sm hover:bg-muted transition-colors">Cancel</button>
                  <button type="submit" className="flex-1 h-10 rounded-xl bg-brand text-primary-foreground font-semibold text-sm hover:bg-brand-dark transition-colors">Create Product</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProductList;
