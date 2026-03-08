import { useParams, Link } from 'react-router-dom';
import { mockProducts } from '@/mockData/products';
import { useCart } from '@/context/CartContext';
import { Star, ShoppingCart, Zap, ChevronLeft, Truck, Shield, RotateCcw } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { motion } from 'framer-motion';

const ProductDetail = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const product = mockProducts.find(p => p.id === id);

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-display font-bold mb-2">Product Not Found</h1>
            <Link to="/" className="text-brand hover:underline">← Back to shop</Link>
          </div>
        </div>
      </div>
    );
  }

  const discount = Math.round(((product.mrp - product.sellingPrice) / product.mrp) * 100);
  const related = mockProducts.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="container flex-1 py-8">
        <Link to="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-brand mb-6 transition-colors">
          <ChevronLeft className="h-4 w-4" /> Back to products
        </Link>

        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
          {/* Image */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="aspect-square rounded-2xl overflow-hidden bg-muted"
          >
            <img src={product.images[0] || product.image} alt={product.name} className="h-full w-full object-cover" />
          </motion.div>

          {/* Details */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
            className="space-y-5"
          >
            <div>
              <p className="text-xs font-medium text-brand uppercase tracking-wider mb-1">{product.category}</p>
              <h1 className="font-display text-2xl md:text-3xl font-bold">{product.name}</h1>
            </div>

            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-success/10 text-success text-sm font-bold rounded">
                {product.rating} <Star className="h-3.5 w-3.5 fill-current" />
              </span>
              <span className="text-sm text-muted-foreground">{product.reviewCount.toLocaleString()} ratings</span>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-display font-bold">₹{product.sellingPrice.toLocaleString()}</span>
              <span className="text-lg text-muted-foreground line-through">₹{product.mrp.toLocaleString()}</span>
              <span className="px-2 py-0.5 rounded-md bg-brand text-primary-foreground text-sm font-bold">{discount}% off</span>
            </div>

            <p className="text-muted-foreground leading-relaxed">{product.description}</p>

            {/* Specs */}
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(product.specs).map(([key, val]) => (
                <div key={key} className="px-3 py-2 rounded-lg bg-muted">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{key}</p>
                  <p className="text-sm font-semibold">{val}</p>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => addToCart(product)}
                disabled={!product.inStock}
                className="flex-1 flex items-center justify-center gap-2 h-12 rounded-xl bg-brand text-primary-foreground font-semibold shadow-brand hover:bg-brand-dark transition-colors disabled:opacity-50"
              >
                <ShoppingCart className="h-5 w-5" /> Add to Cart
              </button>
              <button
                disabled={!product.inStock}
                className="flex-1 flex items-center justify-center gap-2 h-12 rounded-xl bg-secondary text-secondary-foreground font-semibold hover:bg-secondary/80 transition-colors disabled:opacity-50"
              >
                <Zap className="h-5 w-5" /> Buy Now
              </button>
            </div>

            {!product.inStock && (
              <p className="text-destructive text-sm font-medium">Currently out of stock</p>
            )}

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-border">
              <div className="text-center">
                <Truck className="h-5 w-5 mx-auto mb-1 text-brand" />
                <p className="text-[10px] text-muted-foreground">Free Delivery</p>
              </div>
              <div className="text-center">
                <Shield className="h-5 w-5 mx-auto mb-1 text-brand" />
                <p className="text-[10px] text-muted-foreground">1 Year Warranty</p>
              </div>
              <div className="text-center">
                <RotateCcw className="h-5 w-5 mx-auto mb-1 text-brand" />
                <p className="text-[10px] text-muted-foreground">7-Day Returns</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="font-display text-2xl font-bold mb-5">Similar Products</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default ProductDetail;
