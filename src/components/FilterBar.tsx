import { useState, useEffect } from 'react';
import { FilterState, SortOption } from '@/types/product';
import { SlidersHorizontal, X } from 'lucide-react';
import api from '../services/api';

interface FilterBarProps {
  filters: FilterState;
  sort: SortOption;
  onFiltersChange: (f: FilterState) => void;
  onSortChange: (s: SortOption) => void;
  totalResults: number;
}

const sortOptions: { value: SortOption; label: string }[] = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'newest', label: 'Newest' },
  { value: 'bestseller', label: 'Best Seller' },
];

const FilterBar = ({ filters, sort, onFiltersChange, onSortChange, totalResults }: FilterBarProps) => {
  const [showFilters, setShowFilters] = useState(false);
  const [categories, setCategories] = useState<{ id: string; name: string; icon?: string }[]>([]);

  useEffect(() => {
    api.get('/categories').then(res => {
      if (res.data.success) {
        setCategories(res.data.data.map((c: any) => ({
          id: c.name?.toLowerCase() || c.id.toString(),
          name: c.name,
          icon: c.name?.toLowerCase() === 'earphones' ? '🎧' : c.name?.toLowerCase() === 'massagers' ? '💆' : '📦',
        })));
      }
    }).catch(() => { });
  }, []);

  const toggleCategory = (cat: string) => {
    const next = filters.category.includes(cat)
      ? filters.category.filter(c => c !== cat)
      : [...filters.category, cat];
    onFiltersChange({ ...filters, category: next });
  };

  const activeFilterCount =
    filters.category.length +
    (filters.minRating > 0 ? 1 : 0) +
    (filters.inStockOnly ? 1 : 0) +
    (filters.priceRange[0] > 0 || filters.priceRange[1] < 15000 ? 1 : 0);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-card text-sm font-medium hover:border-brand transition-colors"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="h-5 w-5 rounded-full bg-brand text-[10px] font-bold flex items-center justify-center text-primary-foreground">
                {activeFilterCount}
              </span>
            )}
          </button>
          <p className="text-sm text-muted-foreground">{totalResults} products</p>
        </div>
        <select
          value={sort}
          onChange={e => onSortChange(e.target.value as SortOption)}
          className="px-3 py-2 rounded-lg border border-border bg-card text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
        >
          {sortOptions.map(o => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {showFilters && (
        <div className="p-4 rounded-xl border border-border bg-card space-y-4 animate-slide-up">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-sm">Filters</h3>
            <button
              onClick={() => onFiltersChange({ category: [], priceRange: [0, 15000], minRating: 0, inStockOnly: false })}
              className="text-xs text-brand hover:underline"
            >
              Clear All
            </button>
          </div>

          {/* Categories */}
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2">Category</p>
            <div className="flex flex-wrap gap-2">
              {categories.map(c => (
                <button
                  key={c.id}
                  onClick={() => toggleCategory(c.id)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filters.category.includes(c.id)
                      ? 'bg-brand text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:bg-brand/10'
                    }`}
                >
                  {c.icon} {c.name}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2">
              Price: ₹{filters.priceRange[0].toLocaleString()} – ₹{filters.priceRange[1].toLocaleString()}
            </p>
            <input
              type="range"
              min="0"
              max="15000"
              step="500"
              value={filters.priceRange[1]}
              onChange={e => onFiltersChange({ ...filters, priceRange: [filters.priceRange[0], Number(e.target.value)] })}
              className="w-full accent-brand"
            />
          </div>

          {/* Rating */}
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2">Minimum Rating</p>
            <div className="flex gap-2">
              {[0, 3, 4, 4.5].map(r => (
                <button
                  key={r}
                  onClick={() => onFiltersChange({ ...filters, minRating: r })}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filters.minRating === r
                      ? 'bg-brand text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:bg-brand/10'
                    }`}
                >
                  {r === 0 ? 'All' : `${r}★+`}
                </button>
              ))}
            </div>
          </div>

          {/* In Stock */}
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.inStockOnly}
              onChange={e => onFiltersChange({ ...filters, inStockOnly: e.target.checked })}
              className="rounded border-border accent-brand"
            />
            <span className="text-sm">In Stock Only</span>
          </label>
        </div>
      )}

      {/* Active filter chips */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap gap-2">
          {filters.category.map(c => (
            <span key={c} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand/10 text-brand text-xs font-medium">
              {c}
              <X className="h-3 w-3 cursor-pointer" onClick={() => toggleCategory(c)} />
            </span>
          ))}
          {filters.inStockOnly && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand/10 text-brand text-xs font-medium">
              In Stock
              <X className="h-3 w-3 cursor-pointer" onClick={() => onFiltersChange({ ...filters, inStockOnly: false })} />
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default FilterBar;
