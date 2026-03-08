import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useGetProductDetailsQuery, useCreateReviewMutation } from '@/redux/api/productApiSlice';
import { addToCart } from '@/redux/slices/cartSlice';
import { Star, ShoppingCart, Zap, ChevronLeft, Truck, Shield, RotateCcw, Loader2, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { toast } from 'react-hot-toast';
import { useState } from 'react';
import { RootState } from '@/redux/store';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import SEO from '@/components/SEO';

const ProductDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { data: productResponse, isLoading, error, refetch } = useGetProductDetailsQuery(id);
  const [createReview, { isLoading: loadingReview }] = useCreateReviewMutation();
  const { userInfo } = useSelector((state: RootState) => state.auth);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');

  const product = productResponse?.data;

  const reviewSubmitHandler = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createReview({ productId: id, rating, comment }).unwrap();
      refetch();
      toast.success('Review submitted');
      setRating(0);
      setComment(''); // Changed from 0 to '' for string type
    } catch (err: any) {
      toast.error(err?.data?.error || err.error);
    }
  };

  if (isLoading) return <div className="flex justify-center py-40"><Loader2 className="animate-spin text-[#E6CC00]" size={48} /></div>;

  if (!product || error) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center py-20">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold mb-2">Oops! Product Not Found</h1>
          <p className='text-gray-500'>The item you are looking for might have been moved or doesn't exist.</p>
          <Link to="/" className="inline-block px-8 py-3 bg-[#E6CC00] text-black font-bold rounded-xl shadow-lg">Back to shop</Link>
        </div>
      </div>
    );
  }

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
    toast.success('Added to cart');
  };

  return (
    <div className="container mx-auto py-12 px-4 md:px-6">
      <SEO
        title={`${product.name} | NC Techvastra`}
        description={product.description.substring(0, 160)}
      />
      <motion.div
        className="container py-8 md:py-12">
        <Link to="/" className="inline-flex items-center gap-1 text-sm font-medium text-gray-400 hover:text-[#E6CC00] mb-8 transition-colors">
          <ChevronLeft className="h-4 w-4" /> Back to Explore
        </Link>

        <div className="grid md:grid-cols-2 gap-12 lg:gap-20">
          {/* Image Gallery */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-4"
          >
            <div className='aspect-square rounded-[32px] overflow-hidden bg-slate-50 border shadow-inner group'>
              <img src={product.images[0] || product.thumbnail} alt={product.name} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700" />
            </div>
            <div className='grid grid-cols-4 gap-4'>
              {product.images.map((img: string, i: number) => (
                <div key={i} className='aspect-square rounded-2xl overflow-hidden border bg-slate-50 cursor-pointer hover:border-[#E6CC00] transition-all'>
                  <img src={img} className='w-full h-full object-cover' />
                </div>
              ))}
            </div>
          </motion.div>

          {/* Details */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-8"
          >
            <div className='space-y-3'>
              <Badge className='bg-[#E6CC00]/10 text-[#E6CC00] border-none font-bold uppercase tracking-widest text-[10px] px-3'>{product.category}</Badge>
              <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight">{product.name}</h1>
              <div className="flex items-center gap-4">
                <div className='flex items-center gap-1 px-3 py-1 bg-green-50 text-green-700 rounded-full text-sm font-black'>
                  {product.rating} <Star className="h-3.5 w-3.5 fill-current" />
                </div>
                <span className="text-sm font-medium text-gray-400">{product.reviewCount.toLocaleString()} Verified Reviews</span>
              </div>
            </div>

            <div className="flex items-baseline gap-4">
              <span className="text-4xl font-black text-black">₹{product.sellingPrice.toLocaleString()}</span>
              <span className="text-xl text-gray-400 line-through">₹{product.mrp.toLocaleString()}</span>
              <Badge className='bg-red-500 text-white border-none font-black text-sm px-3 py-1'>{discount}% OFF</Badge>
            </div>

            <p className="text-gray-500 leading-relaxed text-lg">{product.description}</p>

            {/* Specs Grid */}
            <div className="grid grid-cols-2 gap-4">
              {Object.entries(product.specs || {}).map(([key, val]: any) => (
                <div key={key} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 group hover:border-[#E6CC00] transition-colors">
                  <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest mb-1">{key}</p>
                  <p className="text-sm font-bold text-slate-800">{val}</p>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button
                onClick={addToCartHandler}
                disabled={product.stock === 0}
                className="flex-1 h-16 rounded-2xl bg-black text-white font-black text-lg shadow-xl shadow-gray-200 hover:bg-gray-900 transition-all active:scale-95 disabled:opacity-50"
              >
                <ShoppingCart className="mr-2 h-6 w-6" /> ADD TO CART
              </Button>
              <Button
                onClick={() => { addToCartHandler(); navigate('/cart'); }}
                disabled={product.stock === 0}
                className="flex-1 h-16 rounded-2xl bg-[#E6CC00] text-black font-black text-lg shadow-xl shadow-yellow-200 hover:bg-[#d4bd00] transition-all active:scale-95 disabled:opacity-50"
              >
                <Zap className="mr-2 h-6 w-6" /> BUY IT NOW
              </Button>
            </div>

            {product.stock <= 5 && product.stock > 0 && (
              <p className="text-red-500 text-sm font-black animate-pulse flex items-center gap-2">
                <Clock className='h-4 w-4' /> HURRY! ONLY {product.stock} ITEMS LEFT IN STOCK
              </p>
            )}

            {/* Service Badges */}
            <div className="grid grid-cols-3 gap-4 pt-8 border-t border-gray-100">
              <div className="flex flex-col items-center text-center space-y-2">
                <div className='p-3 bg-blue-50 rounded-2xl'><Truck className="h-6 w-6 text-blue-600" /></div>
                <p className="text-[11px] font-black text-gray-400">RAPID DELIVERY</p>
              </div>
              <div className="flex flex-col items-center text-center space-y-2">
                <div className='p-3 bg-purple-50 rounded-2xl'><Shield className="h-6 w-6 text-purple-600" /></div>
                <p className="text-[11px] font-black text-gray-400">SECURE WARRANTY</p>
              </div>
              <div className="flex flex-col items-center text-center space-y-2">
                <div className='p-3 bg-orange-50 rounded-2xl'><RotateCcw className="h-6 w-6 text-orange-600" /></div>
                <p className="text-[11px] font-black text-gray-400">EASY RETURNS</p>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default ProductDetail;
