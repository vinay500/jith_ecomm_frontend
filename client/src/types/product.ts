export interface Product {
  _id: string; // Backend uses _id
  name: string;
  category: 'earphones' | 'massagers' | string;
  description: string;
  mrp: number;
  sellingPrice: number;
  rating: number;
  reviewCount: number;
  thumbnail: string; // Used by backend
  images: string[];
  stock: number; // Used by backend instead of inStock
  specs: Record<string, string>;
  tags: string[];
}

export interface CartItem {
  id: string;
  name: string;
  image: string;
  price: number;
  qty: number;
  countInStock: number;
}

export type SortOption = 'relevance' | 'price-low' | 'price-high' | 'rating' | 'newest' | 'bestseller';

export interface FilterState {
  category: string[];
  priceRange: [number, number];
  minRating: number;
  inStockOnly: boolean;
}
