import { useMemo, useState, useRef, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Product, FilterState, SortOption } from '@/types/product';
import Navbar from '@/components/Navbar';
import HeroBanner from '@/components/HeroBanner';
import FilterBar from '@/components/FilterBar';
import ProductCard from '@/components/ProductCard';
import Footer from '@/components/Footer';
import { ChevronLeft, ChevronRight, Sparkles, TrendingUp, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';

const HorizontalScroll = ({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => { ref.current?.scrollBy({ left: dir * 300, behavior: 'smooth' }); };

  return (
    <section>
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-display text-xl md:text-2xl font-bold flex items-center gap-2.5">
          {icon}
          {title}
        </h2>
        <div className="flex gap-1.5">
          <button onClick={() => scroll(-1)} className="h-9 w-9 rounded-xl border border-border bg-card flex items-center justify-center hover:bg-muted hover:border-brand/30 transition-all shadow-sm">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button onClick={() => scroll(1)} className="h-9 w-9 rounded-xl border border-border bg-card flex items-center justify-center hover:bg-muted hover:border-brand/30 transition-all shadow-sm">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div ref={ref} className="flex gap-4 overflow-x-auto pb-3 snap-x snap-mandatory" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none', WebkitOverflowScrolling: 'touch' }}>
        {children}
      </div>
    </section>
  );
};

const Index = () => {
  const [searchParams] = useSearchParams();
  const categoryParam = searchParams.get('category');
  const searchQuery = searchParams.get('search') || '';

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState<FilterState>({
    category: categoryParam ? [categoryParam] : [],
    priceRange: [0, 15000],
    minRating: 0,
    inStockOnly: false,
  });
  const [sort, setSort] = useState<SortOption>('relevance');

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const endpoint = searchQuery ? `/products/search?q=${encodeURIComponent(searchQuery)}` : `/products`;
        const res = await api.get(endpoint);
        if (res.data.success) {
          const apiProducts = res.data.data.map((p: any) => {
            const variantPrice = p.variants?.[0]?.price ? parseFloat(p.variants[0].price) : 0;
            const variantCompare = p.variants?.[0]?.compare_at_price ? parseFloat(p.variants[0].compare_at_price) : variantPrice;
            return {
              id: p.id,
              name: p.name,
              slug: p.slug,
              category: typeof p.category === 'string' ? p.category : (p.category?.name || 'Uncategorized'),
              description: p.description || '',
              mrp: variantCompare > variantPrice ? variantCompare : variantPrice,
              sellingPrice: variantPrice,
              rating: 4.5, // Dummy until review aggregation is ready in backend
              reviewCount: Math.floor(Math.random() * 500) + 10,
              image: p.images?.[0]?.image_url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80',
              images: p.images?.map((i: any) => i.image_url) || [],
              inStock: true, // Dummy until full inventory sum across warehouses is returned in summary
              stock: 100,
              active: true,
              specs: {},
              tags: [],
              variants: p.variants?.map((v: any) => ({
                id: v.id, sku: v.sku, price: parseFloat(v.price), compareAtPrice: parseFloat(v.compare_at_price), stock: 100
              })) || []
            } as Product;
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
  }, [searchQuery]);

  // Sync category from URL
  useEffect(() => {
    if (categoryParam) {
      const normalizedCategory = categoryParam.toLowerCase();
      if (!filters.category.includes(normalizedCategory)) {
        setFilters(f => ({ ...f, category: [normalizedCategory] }));
      }
    }
  }, [categoryParam]);

  const filtered = useMemo(() => {
    let result = [...products].filter(p => p.active !== false);

    if (filters.category.length > 0) {
      const lowerCategories = filters.category.map(c => c.toLowerCase());
      result = result.filter(p => p.category && lowerCategories.includes(p.category.toLowerCase()));
    }
    result = result.filter(p => p.sellingPrice >= filters.priceRange[0] && p.sellingPrice <= filters.priceRange[1]);
    if (filters.minRating > 0) result = result.filter(p => p.rating >= filters.minRating);
    if (filters.inStockOnly) result = result.filter(p => p.inStock);

    if (!searchQuery) {
      switch (sort) {
        case 'price-low': result.sort((a, b) => a.sellingPrice - b.sellingPrice); break;
        case 'price-high': result.sort((a, b) => b.sellingPrice - a.sellingPrice); break;
        case 'rating': result.sort((a, b) => b.rating - a.rating); break;
        case 'bestseller': result.sort((a, b) => b.reviewCount - a.reviewCount); break;
        default: break;
      }
    }
    return result;
  }, [products, filters, sort, searchQuery]);

  const topRated = useMemo(() => [...products].sort((a, b) => b.rating - a.rating).slice(0, 8), [products]);
  const bestSellers = useMemo(() => [...products].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 8), [products]);

  const showSections = !searchQuery && filters.category.length === 0 && !filters.inStockOnly && filters.minRating === 0;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      {showSections && <HeroBanner />}

      <main className="container flex-1 py-8 md:py-10 space-y-10 md:space-y-12">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-8 w-8 text-brand animate-spin mb-4" />
            <p className="text-muted-foreground">Loading products...</p>
          </div>
        ) : (
          <>
            {showSections && topRated.length > 0 && (
              <HorizontalScroll title="Top Rated" icon={<Sparkles className="h-5 w-5 text-brand" />}>
                {topRated.map((p, i) => (
                  <div key={p.id} className="min-w-[200px] md:min-w-[240px] snap-start">
                    <ProductCard product={p} index={i} />
                  </div>
                ))}
              </HorizontalScroll>
            )}

            {showSections && bestSellers.length > 0 && (
              <HorizontalScroll title="Best Sellers" icon={<TrendingUp className="h-5 w-5 text-brand" />}>
                {bestSellers.map((p, i) => (
                  <div key={p.id} className="min-w-[200px] md:min-w-[240px] snap-start">
                    <ProductCard product={p} index={i} />
                  </div>
                ))}
              </HorizontalScroll>
            )}

            <section>
              <h2 className="font-display text-xl md:text-2xl font-bold mb-5">
                {searchQuery
                  ? <>Showing results for "<span className="text-brand">{searchQuery}</span>"</>
                  : showSections ? 'All Products' : 'Products'}
              </h2>
              <FilterBar filters={filters} sort={sort} onFiltersChange={setFilters} onSortChange={setSort} totalResults={filtered.length} />
              {filtered.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4 mt-6">
                  {filtered.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
                </div>
              ) : (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="text-center py-16 md:py-20 text-muted-foreground border-2 border-dashed border-border rounded-2xl mt-6">
                  <p className="text-lg font-display font-bold">No products found</p>
                  <p className="text-sm mt-1.5 max-w-sm mx-auto">
                    {searchQuery
                      ? <>No results for "<span className="font-medium">{searchQuery}</span>". Check spelling or try more general terms.</>
                      : 'Try adjusting your filters'}
                  </p>
                  {searchQuery && (
                    <a href="/" className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 rounded-xl bg-brand text-primary-foreground font-semibold text-sm hover:bg-brand-dark transition-colors">
                      Browse All Products
                    </a>
                  )}
                </motion.div>
              )}
            </section>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Index;
