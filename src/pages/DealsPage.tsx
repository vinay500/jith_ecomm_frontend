import { useState, useEffect, useMemo } from 'react';
import api from '../services/api';
import { Product } from '@/types/product';
import PageWrapper from '@/components/PageWrapper';
import BackButton from '@/components/BackButton';
import ProductCard from '@/components/ProductCard';
import { motion } from 'framer-motion';
import { Flame, Sparkles, Loader2 } from 'lucide-react';

const DealsPage = ({ type }: { type: 'deals' | 'new-arrivals' }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const res = await api.get('/products');
        if (res.data.success) {
          const apiProducts = res.data.data.map((p: any) => {
            const variantPrice = p.variants?.[0]?.price ? parseFloat(p.variants[0].price) : 0;
            const variantCompare = p.variants?.[0]?.compare_at_price ? parseFloat(p.variants[0].compare_at_price) : variantPrice;
            return {
              id: p.id,
              name: p.name,
              slug: p.slug,
              category: p.category?.name || 'Uncategorized',
              description: p.description || '',
              // Important: Keep track of original creation date for the New sorting
              createdAt: p.created_at || new Date().toISOString(),
              mrp: variantCompare > variantPrice ? variantCompare : variantPrice,
              sellingPrice: variantPrice,
              rating: 4.5,
              reviewCount: Math.floor(Math.random() * 500) + 10,
              image: p.images?.[0]?.image_url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80',
              images: p.images?.map((i: any) => i.image_url) || [],
              inStock: true,
              stock: 100,
              active: true,
              specs: {},
              tags: [],
              variants: p.variants?.map((v: any) => ({
                id: v.id, sku: v.sku, price: parseFloat(v.price), compareAtPrice: parseFloat(v.compare_at_price), stock: 100
              })) || []
            } as Product & { createdAt: string };
          });
          setProducts(apiProducts);
        }
      } catch (err) {
        console.error('Failed to fetch products', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const displayProducts = useMemo(() => {
    if (type === 'deals') {
      // Logic for Deals: Only items with a discount, sorted by highest discount
      return [...products]
        .map(p => ({ ...p, discount: Math.round(((p.mrp - p.sellingPrice) / p.mrp) * 100) || 0 }))
        .filter(p => p.discount > 0)
        .sort((a, b) => b.discount - a.discount);
    }
    // Logic for New: Sort by creation date descending
    return [...products].sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [products, type]);

  return (
    <PageWrapper>
      <div className="container py-8 md:py-12">
        <BackButton label="Back" />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="text-center space-y-2">
            {type === 'deals' ? (
              <>
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand/10 text-brand font-semibold text-sm mx-auto">
                  <Flame className="h-4 w-4" /> Hot Deals
                </div>
                <h1 className="font-display text-2xl md:text-3xl font-bold">Today's Best Deals</h1>
                <p className="text-muted-foreground max-w-md mx-auto">Grab the biggest discounts on premium tech accessories. Limited time only!</p>
              </>
            ) : (
              <>
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand/10 text-brand font-semibold text-sm mx-auto">
                  <Sparkles className="h-4 w-4" /> Fresh Arrivals
                </div>
                <h1 className="font-display text-2xl md:text-3xl font-bold">New Arrivals</h1>
                <p className="text-muted-foreground max-w-md mx-auto">Check out our latest additions to the NC Techvastra collection.</p>
              </>
            )}
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="h-8 w-8 text-brand animate-spin mb-4" />
              <p className="text-muted-foreground">Loading products...</p>
            </div>
          ) : displayProducts.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4">
              {displayProducts.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 border-2 border-dashed border-border rounded-xl mt-6">
              <p className="text-lg font-display font-medium text-muted-foreground">No matches found here at the moment.</p>
            </div>
          )}
        </motion.div>
      </div>
    </PageWrapper>
  );
};

export default DealsPage;
