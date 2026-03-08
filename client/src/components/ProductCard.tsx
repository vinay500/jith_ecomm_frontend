import { Product } from '@/types/product';
import { Star, ShoppingCart, Zap } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { addToCart } from '@/redux/slices/cartSlice';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Badge } from './ui/badge';
import { toast } from 'react-hot-toast';

interface ProductCardProps {
  product: Product;
  index?: number;
}

const ProductCard = ({ product, index = 0 }: ProductCardProps) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const discount = Math.round(((product.mrp - product.sellingPrice) / product.mrp) * 100);

  const addToCartHandler = () => {
    dispatch(addToCart({
      id: product._id,
      name: product.name,
      image: product.thumbnail,
      price: product.sellingPrice,
      qty: 1,
      countInStock: product.stock,
    }));
    toast.success('Added to cart', {
      icon: '🛒',
      style: { borderRadius: '10px', background: '#333', color: '#fff' }
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className="group relative rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden"
    >
      {/* Discount badge */}
      {discount > 0 && (
        <Badge className="absolute top-3 left-3 z-10 bg-[#E6CC00] text-black border-none font-bold">
          {discount}% OFF
        </Badge>
      )}
      {product.stock === 0 && (
        <div className="absolute inset-0 z-10 bg-white/60 backdrop-blur-[1px] flex items-center justify-center">
          <Badge variant="destructive" className="px-4 py-2 text-sm">Out of Stock</Badge>
        </div>
      )}

      {/* Image */}
      <Link to={`/product/${product._id}`} className="block aspect-square overflow-hidden bg-slate-50">
        <img
          src={product.thumbnail}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-700"
        />
      </Link>

      {/* Info */}
      <div className="p-4 space-y-3">
        <Link to={`/product/${product._id}`} className="block">
          <h3 className="font-semibold text-sm leading-tight line-clamp-2 group-hover:text-[#E6CC00] transition-colors h-10">
            {product.name}
          </h3>
        </Link>

        {/* Rating & Price */}
        <div className='flex items-center justify-between'>
          <div className="flex items-center gap-1">
            <Star className="h-3 w-3 fill-[#E6CC00] text-[#E6CC00]" />
            <span className="text-xs font-bold">{product.rating}</span>
            <span className="text-[10px] text-gray-400">({product.reviewCount})</span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-base font-bold text-black font-display">₹{product.sellingPrice}</span>
            <span className="text-[10px] text-gray-400 line-through">₹{product.mrp}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={addToCartHandler}
            disabled={product.stock === 0}
            className="flex-1 flex items-center justify-center gap-1.5 h-10 rounded-xl bg-black text-white text-xs font-bold hover:bg-gray-800 transition-colors disabled:opacity-30"
          >
            <ShoppingCart className="h-4 w-4" /> Add
          </button>
          <button
            onClick={() => {
              addToCartHandler();
              navigate('/cart');
            }}
            disabled={product.stock === 0}
            className="flex items-center justify-center h-10 px-3 rounded-xl bg-[#E6CC00] text-black hover:bg-[#d4bd00] transition-colors"
          >
            <Zap className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
