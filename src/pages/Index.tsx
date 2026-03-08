import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { mockProducts } from '@/mockData/products';
import { FilterState, SortOption } from '@/types/product';
import Navbar from '@/components/Navbar';
import HeroBanner from '@/components/HeroBanner';
import FilterBar from '@/components/FilterBar';
import ProductCard from '@/components/ProductCard';
import Footer from '@/components/Footer';

const Index = () => {
  const [searchParams] = useSearchParams();
  const categoryParam = searchParams.get('category');

  const [filters, setFilters] = useState<FilterState>({
    category: categoryParam ? [categoryParam] : [],
    priceRange: [0, 15000],
    minRating: 0,
    inStockOnly: false,
  });
  const [sort, setSort] = useState<SortOption>('relevance');

  // Sync URL param
  useMemo(() => {
    if (categoryParam && !filters.category.includes(categoryParam)) {
      setFilters(f => ({ ...f, category: [categoryParam] }));
    }
  }, [categoryParam]);

  const filtered = useMemo(() => {
    let result = [...mockProducts];

    if (filters.category.length > 0) {
      result = result.filter(p => filters.category.includes(p.category));
    }
    result = result.filter(p => p.sellingPrice >= filters.priceRange[0] && p.sellingPrice <= filters.priceRange[1]);
    if (filters.minRating > 0) {
      result = result.filter(p => p.rating >= filters.minRating);
    }
    if (filters.inStockOnly) {
      result = result.filter(p => p.inStock);
    }

    switch (sort) {
      case 'price-low': result.sort((a, b) => a.sellingPrice - b.sellingPrice); break;
      case 'price-high': result.sort((a, b) => b.sellingPrice - a.sellingPrice); break;
      case 'rating': result.sort((a, b) => b.rating - a.rating); break;
      case 'bestseller': result.sort((a, b) => b.reviewCount - a.reviewCount); break;
      default: break;
    }

    return result;
  }, [filters, sort]);

  // Top rated & bestsellers for homepage sections
  const topRated = useMemo(() => [...mockProducts].sort((a, b) => b.rating - a.rating).slice(0, 4), []);
  const bestSellers = useMemo(() => [...mockProducts].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 4), []);

  const showSections = filters.category.length === 0 && !filters.inStockOnly && filters.minRating === 0;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {showSections && <HeroBanner />}

      <main className="container flex-1 py-8 space-y-10">
        {/* Top Rated section */}
        {showSections && (
          <section>
            <h2 className="font-display text-2xl font-bold mb-5 flex items-center gap-2">
              ⭐ Top Rated
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {topRated.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </section>
        )}

        {/* Best Sellers */}
        {showSections && (
          <section>
            <h2 className="font-display text-2xl font-bold mb-5 flex items-center gap-2">
              🔥 Best Sellers
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {bestSellers.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </section>
        )}

        {/* All Products */}
        <section>
          <h2 className="font-display text-2xl font-bold mb-5">
            {showSections ? 'All Products' : 'Products'}
          </h2>
          <FilterBar
            filters={filters}
            sort={sort}
            onFiltersChange={setFilters}
            onSortChange={setSort}
            totalResults={filtered.length}
          />
          {filtered.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 mt-5">
              {filtered.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          ) : (
            <div className="text-center py-20 text-muted-foreground">
              <p className="text-lg font-medium">No products found</p>
              <p className="text-sm mt-1">Try adjusting your filters</p>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Index;
