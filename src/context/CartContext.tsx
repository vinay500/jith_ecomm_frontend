import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { CartItem, Product } from '@/types/product';
import { toast } from 'sonner';
import { useAuth } from './AuthContext';
import api from '../services/api';

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, variantId?: number, qty?: number) => Promise<void>;
  removeFromCart: (itemId: number) => Promise<void>;
  updateQuantity: (itemId: number, variantId: number, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  totalItems: number;
  totalPrice: number;
  totalSavings: number;
  deliveryCharge: number;
  grandTotal: number;
  pendingProduct: Product | null;
  setPendingProduct: (p: Product | null) => void;
  showLoginModal: boolean;
  setShowLoginModal: (v: boolean) => void;
  undoItem: CartItem | null;
  undoRemove: () => void;
  loading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const DELIVERY_THRESHOLD = 499;
const DELIVERY_CHARGE = 49;

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [pendingProduct, setPendingProduct] = useState<Product | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [undoItem, setUndoItem] = useState<CartItem | null>(null);
  const [undoTimeout, setUndoTimeout] = useState<NodeJS.Timeout | null>(null);

  const LOCAL_CART_KEY = 'nc_local_cart';

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      const local = localStorage.getItem(LOCAL_CART_KEY);
      if (local) {
        try {
          setItems(JSON.parse(local));
        } catch {
          setItems([]);
        }
      } else {
        setItems([]);
      }
      return;
    }

    setLoading(true);
    try {
      // Sync localStorage cart to server on login
      const localCartRaw = localStorage.getItem(LOCAL_CART_KEY);
      if (localCartRaw) {
        try {
          const localItems: CartItem[] = JSON.parse(localCartRaw);
          for (const item of localItems) {
            const variantId = item.variantId || item.product?.variants?.[0]?.id || item.product?.id;
            if (variantId) {
              try {
                await api.post('/cart', { variant_id: variantId, quantity: item.quantity });
              } catch {
                // Ignore errors for individual items (e.g. out of stock)
              }
            }
          }
        } catch {
          // Ignore parse errors
        }
        localStorage.removeItem(LOCAL_CART_KEY); // Clear after sync
      }

      const res = await api.get('/cart');
      if (res.data.success) {
        // Map backend to frontend shape
        const remoteItems = res.data.data.items.map((i: any) => ({
          id: i.id, // backend cart_item.id
          variantId: i.variant_id,
          quantity: i.quantity,
          product: {
            id: i.product_id,
            name: i.name,
            slug: i.slug,
            image: i.image,
            sellingPrice: parseFloat(i.live_price),
            mrp: parseFloat(i.price_snapshot) > parseFloat(i.live_price) ? parseFloat(i.price_snapshot) : parseFloat(i.live_price),
            inStock: i.stock > 0,
            stock: i.stock,
          } as Product
        }));
        setItems(remoteItems);
      }
    } catch (err) {
      console.error('Failed to fetch cart', err);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = useCallback(async (product: Product, variantId?: number, quantity: number = 1) => {
    // If no variantId is provided, we pick the first one, or fallback to the product ID itself
    const targetVariantId = variantId || (product.variants?.[0]?.id) || product.id;

    if (!isAuthenticated) {
      setItems(prev => {
        const existing = prev.find(i => i.variantId === targetVariantId);
        let newItems;
        if (existing) {
          newItems = prev.map(i => i.variantId === targetVariantId ? { ...i, quantity: i.quantity + quantity } : i);
        } else {
          const newItem: CartItem = {
            id: Date.now() + Math.floor(Math.random() * 1000), // Random temporary ID
            variantId: targetVariantId,
            quantity,
            product
          };
          newItems = [...prev, newItem];
        }
        localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(newItems));
        return newItems;
      });
      toast.success(`${product.name} added to cart`);
      return;
    }

    try {
      await api.post('/cart', { variant_id: targetVariantId, quantity });
      toast.success(`${product.name} added to cart`);
      await fetchCart();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to add to cart');
    }
  }, [isAuthenticated, fetchCart]);

  const removeFromCart = useCallback(async (itemId: number) => {
    if (!isAuthenticated) {
      setItems(prev => {
        const newItems = prev.filter(i => i.id !== itemId);
        localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(newItems));
        return newItems;
      });
      toast.info('Item removed from cart');
      return;
    }
    try {
      await api.delete(`/cart/${itemId}`);
      toast.info('Item removed from cart');
      await fetchCart();
    } catch (err: any) {
      toast.error('Failed to remove item');
    }
  }, [isAuthenticated, fetchCart]);

  const undoRemove = useCallback(() => {
    toast.info('Undo is currently disabled for remote carts');
  }, []);

  const updateQuantity = useCallback(async (itemId: number, variantId: number, quantity: number) => {
    if (!isAuthenticated) {
      if (quantity <= 0) {
        await removeFromCart(itemId);
        return;
      }
      setItems(prev => {
        const newItems = prev.map(i => i.id === itemId ? { ...i, quantity } : i);
        localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(newItems));
        return newItems;
      });
      toast.success('Quantity updated');
      return;
    }
    if (quantity <= 0) {
      await removeFromCart(itemId);
      return;
    }

    try {
      await api.put(`/cart/${itemId}`, { quantity });
      toast.success('Quantity updated');
      await fetchCart();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update quantity');
    }
  }, [isAuthenticated, removeFromCart, fetchCart]);

  const clearCart = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([]);
      localStorage.removeItem(LOCAL_CART_KEY);
      toast.success('Cart cleared');
      return;
    }
    try {
      await api.delete('/cart');
      setItems([]);
      toast.success('Cart cleared');
    } catch (err) {
      toast.error('Failed to clear cart');
    }
  }, [isAuthenticated]);

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.product.sellingPrice * i.quantity, 0);
  const totalSavings = items.reduce((sum, i) => sum + (i.product.mrp - i.product.sellingPrice) * i.quantity, 0);
  const deliveryCharge = totalPrice >= DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;
  const grandTotal = totalPrice + deliveryCharge;

  return (
    <CartContext.Provider value={{
      items, addToCart, removeFromCart, updateQuantity, clearCart,
      totalItems, totalPrice, totalSavings, deliveryCharge, grandTotal,
      pendingProduct, setPendingProduct,
      showLoginModal, setShowLoginModal,
      undoItem, undoRemove, loading
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
