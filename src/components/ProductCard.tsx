import { Product } from '@/types/product';
import { Star, ShoppingCart, Zap } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

interface ProductCardProps {
  product: Product;
  index?: number;
}

const ProductCard = ({ product, index = 0 }: ProductCardProps) => {
  const { addToCart, setShowLoginModal, setPendingProduct } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const discount = Math.round(((product.mrp - product.sellingPrice) / product.mrp) * 100);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      setPendingProduct(product);
      setShowLoginModal(true);
      return;
    }
    if (product.inStock) addToCart(product);
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      setPendingProduct(product);
      setShowLoginModal(true);
      return;
    }
    if (product.inStock) {
      addToCart(product);
      navigate('/cart');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className="group relative rounded-xl bg-card border border-border shadow-card hover:shadow-card-hover transition-all duration-300 overflow-hidden"
    >
      {/* Discount badge */}
      {discount > 0 && (
        <div className="absolute top-3 left-3 z-10 px-2 py-0.5 rounded-md bg-brand text-xs font-bold text-primary-foreground">
          {discount}% OFF
        </div>
      )}
      {!product.inStock && (
        <div className="absolute inset-0 z-10 bg-background/60 flex items-center justify-center">
          <span className="px-4 py-2 bg-secondary text-secondary-foreground rounded-lg font-semibold text-sm">Out of Stock</span>
        </div>
      )}

      {/* Image */}
      <Link to={`/product/${product.id}`} className="block aspect-square overflow-hidden bg-muted">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </Link>

      {/* Info */}
      <div className="p-4 space-y-2">
        <Link to={`/product/${product.id}`} className="block">
          <h3 className="font-display font-semibold text-sm leading-tight line-clamp-2 group-hover:text-brand transition-colors">
            {product.name}
          </h3>
        </Link>

        {/* Rating */}
        <div className="flex items-center gap-1.5">
          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-success/10 text-success text-xs font-bold rounded">
            {product.rating} <Star className="h-3 w-3 fill-current" />
          </span>
          <span className="text-xs text-muted-foreground">({product.reviewCount.toLocaleString()})</span>
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-display font-bold">₹{product.sellingPrice.toLocaleString()}</span>
          <span className="text-sm text-muted-foreground line-through">₹{product.mrp.toLocaleString()}</span>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-1">
          <button
            onClick={handleAddToCart}
            disabled={!product.inStock}
            className="flex-1 flex items-center justify-center gap-1.5 h-9 rounded-lg bg-brand text-primary-foreground text-sm font-semibold hover:bg-brand-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ShoppingCart className="h-3.5 w-3.5" /> Add
          </button>
          <button
            onClick={handleBuyNow}
            disabled={!product.inStock}
            className="flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg border border-brand text-brand text-sm font-semibold hover:bg-brand hover:text-primary-foreground transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Zap className="h-3.5 w-3.5" /> Buy
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
