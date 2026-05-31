export interface ProductVariant {
  id: number;
  sku: string;
  price: number;
  compareAtPrice?: number;
  weight?: number;
  image?: string;
  stock?: number;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  brand?: string;
  category: string; // category name for display
  description: string;

  // Pricing
  mrp: number;           // Maximum Retail Price / Compare-at price
  sellingPrice: number;  // Current selling price

  // Ratings
  rating: number;
  reviewCount: number;

  // Images
  image: string;         // Primary image URL
  images: string[];      // All image URLs

  // Stock & Status
  inStock: boolean;
  stock: number;         // Total available stock
  active: boolean;       // Whether the product is active

  // Additional
  specs: Record<string, string>;
  tags: string[];
  variants?: ProductVariant[];
}

export interface CartItem {
  id: number; // Cart Item ID
  product: Product;
  variantId: number;
  quantity: number;
}

export type SortOption = 'relevance' | 'price-low' | 'price-high' | 'rating' | 'newest' | 'bestseller';

export interface FilterState {
  category: string[];
  priceRange: [number, number];
  minRating: number;
  inStockOnly: boolean;
}
