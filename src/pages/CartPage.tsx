import { useCart } from '@/context/CartContext';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { motion } from 'framer-motion';

const CartPage = () => {
  const { items, updateQuantity, removeFromCart, totalPrice, totalItems } = useCart();

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-4">
            <ShoppingBag className="h-16 w-16 mx-auto text-muted-foreground/30" />
            <h1 className="font-display text-2xl font-bold">Your cart is empty</h1>
            <p className="text-muted-foreground">Add some products to get started</p>
            <Link to="/" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-brand text-primary-foreground font-semibold shadow-brand">
              Continue Shopping <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="container flex-1 py-8">
        <h1 className="font-display text-2xl font-bold mb-6">Shopping Cart ({totalItems} items)</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map(({ product, quantity }) => (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex gap-4 p-4 rounded-xl border border-border bg-card shadow-card"
              >
                <Link to={`/product/${product.id}`} className="shrink-0">
                  <img src={product.image} alt={product.name} className="h-24 w-24 rounded-lg object-cover" />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/product/${product.id}`} className="font-display font-semibold text-sm hover:text-brand transition-colors line-clamp-2">
                    {product.name}
                  </Link>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="font-bold">₹{product.sellingPrice.toLocaleString()}</span>
                    <span className="text-xs text-muted-foreground line-through">₹{product.mrp.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-3 mt-3">
                    <div className="inline-flex items-center border border-border rounded-lg overflow-hidden">
                      <button onClick={() => updateQuantity(product.id, quantity - 1)} className="h-8 w-8 flex items-center justify-center hover:bg-muted transition-colors">
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="h-8 w-10 flex items-center justify-center text-sm font-semibold border-x border-border">{quantity}</span>
                      <button onClick={() => updateQuantity(product.id, quantity + 1)} className="h-8 w-8 flex items-center justify-center hover:bg-muted transition-colors">
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <button onClick={() => removeFromCart(product.id)} className="text-destructive hover:text-destructive/80 transition-colors">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <p className="font-display font-bold text-lg shrink-0">
                  ₹{(product.sellingPrice * quantity).toLocaleString()}
                </p>
              </motion.div>
            ))}
          </div>

          {/* Order summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 p-6 rounded-xl border border-border bg-card shadow-card space-y-4">
              <h2 className="font-display font-bold text-lg">Order Summary</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal ({totalItems} items)</span>
                  <span className="font-semibold">₹{totalPrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Delivery</span>
                  <span className="text-success font-semibold">{totalPrice >= 999 ? 'FREE' : '₹49'}</span>
                </div>
                <div className="border-t border-border pt-2 flex justify-between text-base">
                  <span className="font-bold">Total</span>
                  <span className="font-display font-bold text-lg">
                    ₹{(totalPrice + (totalPrice >= 999 ? 0 : 49)).toLocaleString()}
                  </span>
                </div>
              </div>
              {totalPrice < 999 && (
                <p className="text-xs text-muted-foreground bg-brand/10 p-2 rounded-lg">
                  Add ₹{(999 - totalPrice).toLocaleString()} more for <span className="font-semibold text-brand">FREE delivery</span>
                </p>
              )}
              <Link to="/shipping" className="block w-full h-12 rounded-xl bg-gradient-brand text-primary-foreground font-semibold shadow-brand hover:scale-[1.02] transition-transform flex items-center justify-center">
                Proceed to Checkout
              </Link>
              <Link to="/" className="block text-center text-sm text-brand hover:underline">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default CartPage;
