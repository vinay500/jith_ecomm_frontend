import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { CartItem, Product } from '@/types/product';
import { toast } from 'sonner';

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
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
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const DELIVERY_THRESHOLD = 499;
const DELIVERY_CHARGE = 49;

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [pendingProduct, setPendingProduct] = useState<Product | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [undoItem, setUndoItem] = useState<CartItem | null>(null);
  const [undoTimeout, setUndoTimeout] = useState<NodeJS.Timeout | null>(null);

  const addToCart = useCallback((product: Product) => {
    setItems(prev => {
      const existing = prev.find(i => i.product.id === product.id);
      if (existing) {
        toast.success(`Updated quantity for ${product.name}`);
        return prev.map(i => i.product.id === product.id ? { ...i, quantity: Math.min(i.quantity + 1, 10) } : i);
      }
      toast.success(`${product.name} added to cart`);
      return [...prev, { product, quantity: 1 }];
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setItems(prev => {
      const item = prev.find(i => i.product.id === productId);
      if (item) {
        setUndoItem(item);
        if (undoTimeout) clearTimeout(undoTimeout);
        const timeout = setTimeout(() => setUndoItem(null), 5000);
        setUndoTimeout(timeout);
        toast.info('Item removed from cart', {
          action: {
            label: 'Undo',
            onClick: () => {
              setItems(p => [...p, item]);
              setUndoItem(null);
              clearTimeout(timeout);
            },
          },
          duration: 5000,
        });
      }
      return prev.filter(i => i.product.id !== productId);
    });
  }, [undoTimeout]);

  const undoRemove = useCallback(() => {
    if (undoItem) {
      setItems(prev => [...prev, undoItem]);
      setUndoItem(null);
      if (undoTimeout) clearTimeout(undoTimeout);
      toast.success('Item restored');
    }
  }, [undoItem, undoTimeout]);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setItems(prev => prev.map(i => i.product.id === productId ? { ...i, quantity: Math.min(quantity, 10) } : i));
  }, [removeFromCart]);

  const clearCart = useCallback(() => setItems([]), []);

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
      undoItem, undoRemove,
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
