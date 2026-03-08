import { useState, useEffect, useRef, useCallback } from 'react';
import { Search, Clock, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { mockProducts } from '@/mockData/products';
import { motion, AnimatePresence } from 'framer-motion';

const RECENT_SEARCHES_KEY = 'nct_recent_searches';
const MAX_RECENT = 5;
const MAX_SUGGESTIONS = 8;
const DEBOUNCE_MS = 300;

const getRecentSearches = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(RECENT_SEARCHES_KEY) || '[]');
  } catch { return []; }
};

const saveRecentSearch = (term: string) => {
  const recent = getRecentSearches().filter(s => s !== term);
  recent.unshift(term);
  localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(recent.slice(0, MAX_RECENT)));
};

const clearRecentSearches = () => {
  localStorage.removeItem(RECENT_SEARCHES_KEY);
};

interface Props {
  className?: string;
  onClose?: () => void;
}

const SearchAutocomplete = ({ className = '', onClose }: Props) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Debounce
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query]);

  // Load recent on focus
  useEffect(() => {
    if (focused) setRecentSearches(getRecentSearches());
  }, [focused]);

  // Click outside to close
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Relevance-ranked suggestions
  const suggestions = debouncedQuery.length >= 2
    ? mockProducts
        .filter(p => p.active !== false)
        .map(p => {
          const q = debouncedQuery.toLowerCase();
          let score = 0;
          if (p.name.toLowerCase().includes(q)) score += 10;
          if (p.category.toLowerCase().includes(q)) score += 5;
          if (p.description.toLowerCase().includes(q)) score += 2;
          if (p.tags?.some(t => t.toLowerCase().includes(q))) score += 3;
          // Exact name start gets highest priority
          if (p.name.toLowerCase().startsWith(q)) score += 20;
          return { product: p, score };
        })
        .filter(r => r.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, MAX_SUGGESTIONS)
        .map(r => r.product)
    : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      saveRecentSearch(query.trim());
      navigate(`/?search=${encodeURIComponent(query.trim())}`);
      setQuery('');
      setFocused(false);
      onClose?.();
    }
  };

  const handleSelectRecent = (term: string) => {
    saveRecentSearch(term);
    navigate(`/?search=${encodeURIComponent(term)}`);
    setQuery('');
    setFocused(false);
    onClose?.();
  };

  const handleClearRecent = () => {
    clearRecentSearches();
    setRecentSearches([]);
  };

  const showDropdown = focused && (
    (query.length < 2 && recentSearches.length > 0) ||
    (debouncedQuery.length >= 2)
  );

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <input
          ref={inputRef}
          type="text"
          placeholder="Search earphones, massagers & more..."
          className="w-full h-10 rounded-lg bg-surface-elevated pl-4 pr-10 text-sm text-foreground placeholder:text-muted-foreground border border-transparent focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 transition-all"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
        />
        <button type="submit" className="absolute right-3 text-muted-foreground hover:text-brand transition-colors">
          <Search className="h-4 w-4" />
        </button>
      </form>

      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="absolute top-full mt-1 w-full rounded-lg border border-border bg-card shadow-card-hover overflow-hidden z-50"
          >
            {/* Recent searches (when not typing) */}
            {query.length < 2 && recentSearches.length > 0 && (
              <div>
                <div className="flex items-center justify-between px-4 py-2 border-b border-border">
                  <span className="text-xs font-medium text-muted-foreground">Recent Searches</span>
                  <button onClick={handleClearRecent} className="text-xs text-muted-foreground hover:text-destructive transition-colors">
                    Clear
                  </button>
                </div>
                {recentSearches.map(term => (
                  <button
                    key={term}
                    onClick={() => handleSelectRecent(term)}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted transition-colors w-full text-left"
                  >
                    <Clock className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <span className="text-sm truncate">{term}</span>
                  </button>
                ))}
              </div>
            )}

            {/* Product suggestions */}
            {debouncedQuery.length >= 2 && suggestions.length > 0 && (
              suggestions.map(p => (
                <Link
                  key={p.id}
                  to={`/product/${p.id}`}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted transition-colors"
                  onClick={() => { setQuery(''); setFocused(false); onClose?.(); }}
                >
                  <img src={p.image} alt={p.name} className="h-9 w-9 rounded-lg object-cover bg-muted shrink-0" loading="lazy" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{p.name}</p>
                    <p className="text-xs text-muted-foreground">₹{p.sellingPrice.toLocaleString()}</p>
                  </div>
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-brand/10 text-brand capitalize shrink-0">
                    {p.category}
                  </span>
                </Link>
              ))
            )}

            {/* No results */}
            {debouncedQuery.length >= 2 && suggestions.length === 0 && (
              <div className="px-4 py-6 text-center text-sm text-muted-foreground">
                No products found for "{debouncedQuery}"
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SearchAutocomplete;
