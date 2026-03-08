import { useMemo, useState, useRef, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { mockProducts } from '@/mockData/products';
import { FilterState, SortOption } from '@/types/product';
import Navbar from '@/components/Navbar';
import HeroBanner from '@/components/HeroBanner';
import FilterBar from '@/components/FilterBar';
import ProductCard from '@/components/ProductCard';
import Footer from '@/components/Footer';
import SkeletonProductCard from '@/components/SkeletonProductCard';
import { ChevronLeft, ChevronRight, Sparkles, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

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

  const [filters, setFilters] = useState<FilterState>({
    category: categoryParam ? [categoryParam] : [],
    priceRange: [0, 15000],
    minRating: 0,
    inStockOnly: false,
  });
  const [sort, setSort] = useState<SortOption>('relevance');

  // Sync category from URL
  useEffect(() => {
    if (categoryParam && !filters.category.includes(categoryParam)) {
      setFilters(f => ({ ...f, category: [categoryParam] }));
    } else if (!categoryParam && filters.category.length > 0) {
      setFilters(f => ({ ...f, category: [] }));
    }
  }, [categoryParam]);

  const filtered = useMemo(() => {
    let result = [...mockProducts].filter(p => p.active !== false);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.map(p => {
        let score = 0;
        if (p.name.toLowerCase().includes(q)) score += 10;
        if (p.name.toLowerCase().startsWith(q)) score += 20;
        if (p.category.toLowerCase().includes(q)) score += 5;
        if (p.description.toLowerCase().includes(q)) score += 2;
        if (p.tags?.some(t => t.toLowerCase().includes(q))) score += 3;
        return { ...p, _score: score };
      }).filter(p => p._score > 0).sort((a, b) => b._score - a._score);
    }
    if (filters.category.length > 0) result = result.filter(p => filters.category.includes(p.category));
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
  }, [filters, sort, searchQuery]);

  const topRated = useMemo(() => [...mockProducts].filter(p => p.active !== false).sort((a, b) => b.rating - a.rating).slice(0, 8), []);
  const bestSellers = useMemo(() => [...mockProducts].filter(p => p.active !== false).sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 8), []);

  const showSections = !searchQuery && filters.category.length === 0 && !filters.inStockOnly && filters.minRating === 0;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      {showSections && <HeroBanner />}

      <main className="container flex-1 py-8 md:py-10 space-y-10 md:space-y-12">
        {showSections && (
          <HorizontalScroll title="Top Rated" icon={<Sparkles className="h-5 w-5 text-brand" />}>
            {topRated.map((p, i) => (
              <div key={p.id} className="min-w-[200px] md:min-w-[240px] snap-start">
                <ProductCard product={p} index={i} />
              </div>
            ))}
          </HorizontalScroll>
        )}

        {showSections && (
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
      </main>

      <Footer />
    </div>
  );
};

export default Index;
