import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader2, Save, ArrowLeft, Package2, Upload, X } from 'lucide-react';
import { toast } from 'sonner';
import api from '../../services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const ProductEdit = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [brand, setBrand] = useState('');
  const [mrp, setMrp] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [images, setImages] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [variants, setVariants] = useState<any[]>([]);
  const [currentSlug, setCurrentSlug] = useState(slug || '');
  const [stockUpdating, setStockUpdating] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productRes, catRes] = await Promise.all([
          api.get(`/products/${slug}`),
          api.get('/categories')
        ]);
        if (productRes.data.success) {
          const p = productRes.data.data;
          setName(p.name);
          setDescription(p.description || '');
          setCategoryId(p.category_id?.toString() || '');
          setBrand(p.brand || '');
          setMrp(p.mrp?.toString() || '');
          setIsActive(p.is_active !== false);

          // Map existing DB images
          if (p.images && p.images.length > 0) {
            setImages(p.images.map((img: any) => ({
              url: img.image_url,
              is_primary: img.is_primary,
              display_order: img.display_order
            })));
          } else if (p.thumbnail_url) {
            setImages([{ url: p.thumbnail_url, is_primary: true, display_order: 0 }]);
          }

          setCurrentSlug(p.slug);
          setVariants(p.variants || []);
        }
        if (catRes.data.success) setCategories(catRes.data.data);
      } catch (err) {
        toast.error('Failed to load product');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [slug]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put(`/products/${currentSlug}`, {
        name,
        description,
        category_id: categoryId ? parseInt(categoryId) : undefined,
        brand: brand || undefined,
        mrp: mrp ? parseFloat(mrp) : undefined,
        is_active: isActive,
        images, // Send images array
      });
      if (res.data.data?.slug) {
        setCurrentSlug(res.data.data.slug);
      }
      toast.success('Product updated');
      navigate('/admin/productlist');
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const uploadFileHandler = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);
    setUploading(true);

    try {
      const { data } = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setImages(prev => [...prev, {
        url: data.image,
        is_primary: prev.length === 0,
        display_order: prev.length
      }]);
      toast.success('Image uploaded');
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const removeImageHandler = (indexToRemove: number) => {
    setImages(prev => prev.filter((_, index) => index !== indexToRemove));
  };

  const handleStockUpdate = async (variantId: number, newQuantity: number) => {
    setStockUpdating(variantId);
    try {
      await api.put(`/products/${currentSlug}/stock`, {
        variant_id: variantId,
        available_quantity: newQuantity
      });
      // Update local state
      setVariants(prev => prev.map(v =>
        v.id === variantId ? { ...v, stock: newQuantity } : v
      ));
      toast.success('Stock updated');
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Failed to update stock');
    } finally {
      setStockUpdating(null);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-brand" /></div>;

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-3xl">
      <button onClick={() => navigate('/admin/productlist')} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-brand mb-4">
        <ArrowLeft className="h-4 w-4" /> Back to Products
      </button>

      <h1 className="font-display text-xl md:text-2xl font-bold mb-6">Edit Product</h1>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Basic Info */}
        <div className="bg-card rounded-xl border border-border p-6 space-y-5">
          <h2 className="font-display font-bold text-sm text-muted-foreground uppercase tracking-wider">Basic Information</h2>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Product Name</label>
            <input required value={name} onChange={e => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} rows={4}
              className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none resize-none" />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Category</label>
              <select value={categoryId} onChange={e => setCategoryId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none">
                <option value="">Select Category</option>
                {categories.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Brand</label>
              <input value={brand} onChange={e => setBrand(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none" />
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div className="bg-card rounded-xl border border-border p-6 space-y-5">
          <h2 className="font-display font-bold text-sm text-muted-foreground uppercase tracking-wider">Pricing</h2>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">MRP (Maximum Retail Price)</label>
            <input type="number" step="0.01" value={mrp} onChange={e => setMrp(e.target.value)} placeholder="e.g. 4999.00"
              className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none" />
            <p className="text-[10px] text-muted-foreground mt-1">The original / compare-at price shown crossed out to customers</p>
          </div>
        </div>

        {/* Variants with stock */}
        {variants.length > 0 && (
          <div className="bg-card rounded-xl border border-border p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Package2 className="h-4 w-4 text-muted-foreground" />
              <h2 className="font-display font-bold text-sm text-muted-foreground uppercase tracking-wider">Variants & Stock</h2>
            </div>
            <div className="space-y-3">
              {variants.map((v: any, idx: number) => (
                <div key={v.id || idx} className="p-4 rounded-lg bg-muted/30 border border-border space-y-3">
                  <div className="flex items-center gap-4 flex-wrap">
                    <div className="flex-1 min-w-[120px]">
                      <p className="text-[10px] font-medium text-muted-foreground">SKU</p>
                      <p className="text-sm font-mono font-semibold">{v.sku}</p>
                    </div>
                    <div className="min-w-[100px]">
                      <p className="text-[10px] font-medium text-muted-foreground">Selling Price</p>
                      <p className="text-sm font-semibold">₹{parseFloat(v.price).toLocaleString()}</p>
                    </div>
                    <div className="min-w-[100px]">
                      <p className="text-[10px] font-medium text-muted-foreground">Compare At</p>
                      <p className="text-sm text-muted-foreground">₹{v.compare_at_price ? parseFloat(v.compare_at_price).toLocaleString() : '—'}</p>
                    </div>
                  </div>

                  {/* Inline stock editor */}
                  <div className="flex items-end gap-3">
                    <div className="flex-1 max-w-[200px]">
                      <label className="text-[10px] font-medium text-muted-foreground mb-1 block">Available Stock</label>
                      <input
                        type="number"
                        min="0"
                        value={v.stock ?? 0}
                        onChange={e => {
                          const qty = parseInt(e.target.value) || 0;
                          setVariants(prev => prev.map(pv =>
                            pv.id === v.id ? { ...pv, stock: qty } : pv
                          ));
                        }}
                        className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={stockUpdating === v.id}
                      onClick={() => handleStockUpdate(v.id, v.stock ?? 0)}
                      className="h-[38px] px-4 rounded-lg bg-brand text-primary-foreground text-xs font-semibold disabled:opacity-50 hover:bg-brand-dark transition-colors"
                    >
                      {stockUpdating === v.id ? 'Saving...' : 'Update Stock'}
                    </button>
                    <span className={`text-xs font-bold px-2 py-1 rounded-full whitespace-nowrap ${(v.stock || 0) <= 0 ? 'bg-destructive/10 text-destructive' :
                      (v.stock || 0) <= 5 ? 'bg-warning/10 text-warning' :
                        'bg-success/10 text-success'
                      }`}>
                      {(v.stock || 0) <= 0 ? 'Out of Stock' : (v.stock || 0) <= 5 ? 'Low Stock' : 'In Stock'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Images */}
        <div className="bg-card rounded-xl border border-border p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-sm text-muted-foreground uppercase tracking-wider">Product Images</h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {images.map((img, index) => (
              <div key={index} className="relative group rounded-lg overflow-hidden border border-border aspect-square bg-muted/20">
                <img src={img.url} alt={`Product ${index}`} className="w-full h-full object-cover" />
                {img.is_primary && (
                  <div className="absolute top-2 left-2 bg-brand text-primary-foreground text-[10px] font-bold px-1.5 py-0.5 rounded shadow-sm">
                    Primary
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => removeImageHandler(index)}
                  className="absolute top-2 right-2 bg-destructive text-destructive-foreground p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}

            <label className="border-2 border-dashed border-border rounded-lg aspect-square flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-brand hover:bg-brand/5 transition-all">
              <input type="file" className="hidden" onChange={uploadFileHandler} disabled={uploading} />
              {uploading ? (
                <Loader2 className="h-6 w-6 animate-spin text-brand" />
              ) : (
                <Upload className="h-6 w-6 text-muted-foreground" />
              )}
              <span className="text-[10px] font-medium text-muted-foreground text-center px-2">
                {uploading ? 'Uploading...' : 'Add Image'}
              </span>
            </label>
          </div>
          <p className="text-[10px] text-muted-foreground">The first image will be used as the primary thumbnail.</p>
        </div>

        {/* Status */}
        <div className="bg-card rounded-xl border border-border p-6 space-y-4">
          <h2 className="font-display font-bold text-sm text-muted-foreground uppercase tracking-wider">Status</h2>
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={isActive} onChange={e => setIsActive(e.target.checked)}
              className="h-5 w-5 rounded border-border text-brand focus:ring-brand" />
            <div>
              <span className="text-sm font-semibold">Active</span>
              <p className="text-[10px] text-muted-foreground">When unchecked, this product will be hidden from customers but visible to admins</p>
            </div>
          </label>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={() => navigate('/admin/productlist')} className="px-4 py-2 rounded-lg border border-border text-sm font-medium hover:bg-muted">Cancel</button>
          <button type="submit" disabled={saving} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-brand text-primary-foreground text-sm font-semibold disabled:opacity-50">
            <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProductEdit;
