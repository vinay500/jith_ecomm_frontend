export interface Product {
  id: string;
  name: string;
  category: 'earphones' | 'massagers';
  description: string;
  mrp: number;
  sellingPrice: number;
  rating: number;
  reviewCount: number;
  image: string;
  images: string[];
  inStock: boolean;
  active: boolean;
  specs: Record<string, string>;
  tags: string[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type SortOption = 'relevance' | 'price-low' | 'price-high' | 'rating' | 'newest' | 'bestseller';

export interface FilterState {
  category: string[];
  priceRange: [number, number];
  minRating: number;
  inStockOnly: boolean;
}
