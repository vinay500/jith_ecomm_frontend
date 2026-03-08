import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useGetProductsQuery } from '../redux/api/productApiSlice';
import { FilterState, SortOption } from '@/types/product';
import HeroBanner from '@/components/HeroBanner';
import FilterBar from '@/components/FilterBar';
import ProductCard from '../components/ProductCard';
import { Loader2, Filter, SortAsc, Search, Star, Zap, ShoppingBag } from 'lucide-react';
import SEO from '../components/SEO';
import { motion, AnimatePresence } from 'framer-motion';

const Index = () => {
  const [searchParams] = useSearchParams();
  const categoryParam = searchParams.get('category');
  const keyword = searchParams.get('keyword') || '';

  const [filters, setFilters] = useState<FilterState>({
    category: categoryParam ? [categoryParam] : [],
    priceRange: [0, 50000],
    minRating: 0,
    inStockOnly: false,
  });
  const [sort, setSort] = useState<SortOption>('relevance');

  const { data: productsResponse, isLoading, error } = useGetProductsQuery({
    keyword,
    category: filters.category.join(','),
    sort,
    // Add other params as needed by backend productController
  });

  const products = productsResponse?.data || [];

  // Top rated & bestsellers from real data
  const topRated = useMemo(() => [...products].sort((a, b) => b.rating - a.rating).slice(0, 4), [products]);
  const bestSellers = useMemo(() => [...products].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 4), [products]);

  const showSections = !keyword && filters.category.length === 0 && !filters.inStockOnly && filters.minRating === 0;

  if (isLoading) return <div className='flex justify-center py-40'><Loader2 className='animate-spin text-[#E6CC00]' size={48} /></div>;

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <SEO
        title="NC Techvastra | Best Premium Earphones & Massagers"
        description="Experience the future of sound and relaxation with NC Techvastra's premium collection."
      />
      {/* Hero Section */}
      {showSections && <HeroBanner />}

      <main className="container flex-1 py-8 space-y-10">
        {/* Top Rated section */}
        {showSections && topRated.length > 0 && (
          <section>
            <h2 className="font-display text-2xl font-bold mb-5 flex items-center gap-2">
              ⭐ Top Rated
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {topRated.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
            </div>
          </section>
        )}

        {/* Best Sellers */}
        {showSections && bestSellers.length > 0 && (
          <section>
            <h2 className="font-display text-2xl font-bold mb-5 flex items-center gap-2">
              🔥 Best Sellers
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {bestSellers.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
            </div>
          </section>
        )}

        {/* All Products */}
        <section>
          <div className='flex items-center justify-between mb-6'>
            <h2 className="font-display text-2xl font-bold">
              {keyword ? `Search Results for "${keyword}"` : showSections ? 'All Products' : 'Filtered Products'}
            </h2>
            {error && <span className='text-red-500 text-sm'>Failed to fetch live data</span>}
          </div>

          <FilterBar
            filters={filters}
            sort={sort}
            onFiltersChange={setFilters}
            onSortChange={setSort}
            totalResults={products.length}
          />
          {products.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 mt-8">
              {products.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
            </div>
          ) : (
            <div className="text-center py-20 text-muted-foreground border-2 border-dashed rounded-2xl">
              <p className="text-lg font-medium">No products found</p>
              <p className="text-sm mt-1">Try adjusting your filters or search keywords</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default Index;
