import { useMemo, useState, useRef, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { mockProducts } from '@/mockData/products';
import { FilterState, SortOption } from '@/types/product';
import Navbar from '@/components/Navbar';
import HeroBanner from '@/components/HeroBanner';
import FilterBar from '@/components/FilterBar';
import ProductCard from '@/components/ProductCard';
import Footer from '@/components/Footer';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const HorizontalScroll = ({ title, children }: { title: string; children: React.ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => { ref.current?.scrollBy({ left: dir * 300, behavior: 'smooth' }); };

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-xl md:text-2xl font-bold">{title}</h2>
        <div className="flex gap-1">
          <button onClick={() => scroll(-1)} className="h-8 w-8 rounded-full border border-border bg-card flex items-center justify-center hover:bg-muted transition-colors shadow-sm">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button onClick={() => scroll(1)} className="h-8 w-8 rounded-full border border-border bg-card flex items-center justify-center hover:bg-muted transition-colors shadow-sm">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div ref={ref} className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none', WebkitOverflowScrolling: 'touch' }}>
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
    let result = [...mockProducts];
    // Search filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }
    if (filters.category.length > 0) result = result.filter(p => filters.category.includes(p.category));
    result = result.filter(p => p.sellingPrice >= filters.priceRange[0] && p.sellingPrice <= filters.priceRange[1]);
    if (filters.minRating > 0) result = result.filter(p => p.rating >= filters.minRating);
    if (filters.inStockOnly) result = result.filter(p => p.inStock);
    switch (sort) {
      case 'price-low': result.sort((a, b) => a.sellingPrice - b.sellingPrice); break;
      case 'price-high': result.sort((a, b) => b.sellingPrice - a.sellingPrice); break;
      case 'rating': result.sort((a, b) => b.rating - a.rating); break;
      case 'bestseller': result.sort((a, b) => b.reviewCount - a.reviewCount); break;
      default: break;
    }
    return result;
  }, [filters, sort, searchQuery]);

  const topRated = useMemo(() => [...mockProducts].sort((a, b) => b.rating - a.rating).slice(0, 6), []);
  const bestSellers = useMemo(() => [...mockProducts].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 6), []);

  const showSections = !searchQuery && filters.category.length === 0 && !filters.inStockOnly && filters.minRating === 0;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      {showSections && <HeroBanner />}

      <main className="container flex-1 py-6 md:py-8 space-y-8 md:space-y-10">
        {showSections && (
          <HorizontalScroll title="⭐ Top Rated">
            {topRated.map((p, i) => (
              <div key={p.id} className="min-w-[180px] md:min-w-[220px] snap-start">
                <ProductCard product={p} index={i} />
              </div>
            ))}
          </HorizontalScroll>
        )}

        {showSections && (
          <HorizontalScroll title="🔥 Best Sellers">
            {bestSellers.map((p, i) => (
              <div key={p.id} className="min-w-[180px] md:min-w-[220px] snap-start">
                <ProductCard product={p} index={i} />
              </div>
            ))}
          </HorizontalScroll>
        )}

        <section>
          <h2 className="font-display text-xl md:text-2xl font-bold mb-4">
            {searchQuery ? `Search Results for "${searchQuery}"` : showSections ? 'All Products' : 'Products'}
          </h2>
          <FilterBar filters={filters} sort={sort} onFiltersChange={setFilters} onSortChange={setSort} totalResults={filtered.length} />
          {filtered.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4 mt-5">
              {filtered.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          ) : (
            <div className="text-center py-16 md:py-20 text-muted-foreground border-2 border-dashed rounded-2xl mt-5">
              <p className="text-lg font-medium">No products found</p>
              <p className="text-sm mt-1">{searchQuery ? `No results for "${searchQuery}". Try different keywords.` : 'Try adjusting your filters'}</p>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Index;
