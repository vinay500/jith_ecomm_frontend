import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAdmin } from '@/context/AdminContext';
import { motion } from 'framer-motion';
import { Save, ArrowLeft, Upload, X, Plus } from 'lucide-react';
import { toast } from 'sonner';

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
  const [specs, setSpecs] = useState<Record<string, string>>(product?.specs || {});
  const [specKey, setSpecKey] = useState('');
  const [specVal, setSpecVal] = useState('');
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  if (!product) return (
    <div className="p-8 text-center">
      <h1 className="font-display text-2xl font-bold mb-4">Product not found</h1>
      <button onClick={() => navigate('/admin/productlist')} className="text-brand hover:underline">← Back to products</button>
    </div>
  );

  const simulateS3Upload = (file: File) => {
    setUploading(true);
    setTimeout(() => {
      const url = URL.createObjectURL(file);
      setImage(url);
      setUploading(false);
      toast.success('Image uploaded to storage');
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

  const addSpec = () => {
    if (specKey.trim() && specVal.trim()) {
      setSpecs(prev => ({ ...prev, [specKey.trim()]: specVal.trim() }));
      setSpecKey('');
      setSpecVal('');
    }
  };

  const removeSpec = (key: string) => {
    const { [key]: _, ...rest } = specs;
    setSpecs(rest);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (sellingPrice > mrp) { toast.error('Selling price cannot exceed MRP'); return; }
    updateProduct(id!, { name, description, mrp, sellingPrice, category, image, images: [image], specs });
    toast.success('Product updated');
    navigate('/admin/productlist');
  };

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-2xl">
      <button onClick={() => navigate('/admin/productlist')} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-brand mb-4 transition-colors">
        <ArrowLeft className="h-4 w-4" /> Back to products
      </button>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-2xl border border-border shadow-card p-8 space-y-6">
        <div className="flex items-center gap-4">
          <img src={image || product.image} alt={product.name} className="h-20 w-20 rounded-xl object-cover" />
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
          {mrp > 0 && sellingPrice > 0 && (
            <p className={`text-xs font-medium ${sellingPrice <= mrp ? 'text-success' : 'text-destructive'}`}>
              Discount: {Math.round(((mrp - sellingPrice) / mrp) * 100)}% OFF
              {sellingPrice > mrp && ' ⚠ Selling price exceeds MRP!'}
            </p>
          )}

          {/* Image */}
          <div>
            <label className="text-sm font-medium mb-1 block">Product Image</label>
            <div
              onDragOver={e => { e.preventDefault(); setDragActive(true); }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleFileDrop}
              className={`relative border-2 border-dashed rounded-xl p-4 text-center transition-colors cursor-pointer
                ${dragActive ? 'border-brand bg-brand/5' : 'border-input hover:border-brand/50'}
                ${image ? 'pb-2' : 'py-6'}`}
              onClick={() => document.getElementById('edit-image-input')?.click()}
            >
              <input id="edit-image-input" type="file" accept="image/*" className="hidden" onChange={handleFileSelect} />
              {uploading ? (
                <div className="flex flex-col items-center gap-2 py-2">
                  <div className="h-8 w-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs text-muted-foreground">Uploading to storage...</p>
                </div>
              ) : image ? (
                <div className="space-y-2">
                  <img src={image} alt="Preview" className="h-24 w-24 rounded-lg object-cover mx-auto" />
                  <p className="text-xs text-success font-medium">✓ Image uploaded</p>
                  <button type="button" onClick={(e) => { e.stopPropagation(); setImage(''); }}
                    className="text-xs text-destructive hover:underline">Remove & re-upload</button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <Upload className="h-8 w-8 text-muted-foreground" />
                  <p className="text-sm font-medium">Drag & drop image here</p>
                  <p className="text-xs text-muted-foreground">or click to browse</p>
                </div>
              )}
            </div>
          </div>

          {/* Specifications */}
          <div>
            <label className="text-sm font-medium mb-2 block">Specifications</label>
            <div className="space-y-2">
              {Object.entries(specs).map(([key, val]) => (
                <div key={key} className="flex items-center gap-2 bg-muted/50 rounded-lg px-3 py-2">
                  <span className="text-xs font-medium flex-1"><span className="text-muted-foreground">{key}:</span> {val}</span>
                  <button type="button" onClick={() => removeSpec(key)} className="text-destructive hover:text-destructive/80">
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
              <div className="flex gap-2">
                <input value={specKey} onChange={e => setSpecKey(e.target.value)} placeholder="Key"
                  className="flex-1 h-9 px-3 rounded-lg border border-input bg-background text-xs focus:border-brand focus:outline-none" />
                <input value={specVal} onChange={e => setSpecVal(e.target.value)} placeholder="Value"
                  className="flex-1 h-9 px-3 rounded-lg border border-input bg-background text-xs focus:border-brand focus:outline-none"
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSpec(); } }} />
                <button type="button" onClick={addSpec}
                  className="h-9 px-3 rounded-lg bg-muted text-xs font-semibold hover:bg-muted/80 transition-colors flex items-center gap-1">
                  <Plus className="h-3 w-3" /> Add
                </button>
              </div>
            </div>
          </div>

          <button type="submit" className="w-full h-11 rounded-xl bg-brand text-primary-foreground font-semibold flex items-center justify-center gap-2 hover:bg-brand-dark transition-colors shadow-brand">
            <Save className="h-4 w-4" /> Save Changes
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default ProductEdit;
