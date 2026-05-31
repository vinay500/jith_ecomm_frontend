import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Product } from '@/types/product';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useReviews } from '@/context/ReviewContext';
import { Star, ShoppingCart, Zap, ChevronLeft, Truck, Shield, RotateCcw, Minus, Plus, AlertTriangle, Loader2 } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';

const ProductDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addToCart, setShowLoginModal, setPendingProduct } = useCart();
  const { user, isAuthenticated } = useAuth();

  // Keep using contexts for reviews and admin mock stocks until they're connected to real APIs
  const { getProductReviews, getProductRating, hasUserReviewed, addReview } = useReviews();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [hoverRating, setHoverRating] = useState(0);
  const [showZoom, setShowZoom] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });

  useEffect(() => {
    const fetchProduct = async () => {
      if (!slug) return;
      setLoading(true);
      try {
        const res = await api.get(`/products/${slug}`);
        if (res.data.success) {
          const p = res.data.data;
          const variantPrice = p.variants?.[0]?.price ? parseFloat(p.variants[0].price) : 0;
          const variantCompare = p.variants?.[0]?.compare_at_price ? parseFloat(p.variants[0].compare_at_price) : variantPrice;

          const mappedProduct: Product = {
            id: p.id,
            name: p.name,
            slug: p.slug,
            category: p.category?.name || 'Uncategorized',
            description: p.description || '',
            mrp: variantCompare > variantPrice ? variantCompare : (parseFloat(p.mrp) || variantPrice),
            sellingPrice: variantPrice,
            rating: parseFloat(p.average_rating) || 4.5,
            reviewCount: p.review_count || 0,
            image: p.images?.find((img: any) => img.is_primary)?.image_url || p.images?.[0]?.image_url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80',
            images: p.images?.map((i: any) => i.image_url) || ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80'],
            inStock: p.inStock ?? (p.totalStock > 0),
            stock: p.totalStock ?? 0,
            active: p.is_active ?? true,
            specs: p.specifications?.reduce((acc: Record<string, string>, spec: any) => ({ ...acc, [spec.specification_id]: spec.value }), {}) || {},
            tags: [],
            variants: p.variants?.map((v: any) => ({
              id: v.id, sku: v.sku, price: parseFloat(v.price), compareAtPrice: parseFloat(v.compare_at_price), stock: v.stock ?? 0
            })) || []
          };
          setProduct(mappedProduct);
          setSelectedImage(0);
          setQuantity(1);

          // Fetch related products based on category
          if (p.category_id) {
            const relatedRes = await api.get(`/products?category=${p.category_id}&limit=4`);
            if (relatedRes.data.success) {
              setRelated(relatedRes.data.data.filter((rp: any) => rp.id !== p.id).map((rp: any) => {
                const rpVariantPrice = rp.sellingPrice || (rp.variants?.[0]?.price ? parseFloat(rp.variants[0].price) : 0);
                const rpMrp = rp.mrp || rpVariantPrice;
                return {
                  id: rp.id,
                  name: rp.name,
                  slug: rp.slug,
                  category: rp.category || 'Uncategorized',
                  description: rp.description || '',
                  mrp: rpMrp,
                  sellingPrice: rpVariantPrice,
                  rating: parseFloat(rp.average_rating) || 4.5,
                  reviewCount: rp.review_count || 0,
                  image: rp.images?.[0]?.image_url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80',
                  images: rp.images?.map((i: any) => i.image_url) || [],
                  inStock: rp.inStock ?? (rp.stock > 0),
                  stock: rp.stock ?? 0,
                  active: true,
                  specs: {},
                  tags: [],
                  variants: rp.variants?.map((v: any) => ({
                    id: v.id, sku: v.sku, price: parseFloat(v.price), compareAtPrice: parseFloat(v.compare_at_price), stock: v.stock ?? 0
                  })) || []
                } as Product;
              }));
            }
          }
        }
      } catch (err) {
        console.error('Failed to load product', err);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 text-brand animate-spin" />
        </div>
        <Footer />
      </div>
    );
  }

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
        <Footer />
      </div>
    );
  }

  // Using mock/hardcoded stock for now until we fully wire it
  const stock = product.stock;
  const isInStock = stock > 0;
  const lowStock = isInStock && stock <= 5;
  const maxQty = Math.min(stock, 10);
  const discount = Math.round(((product.mrp - product.sellingPrice) / product.mrp) * 100) || 0;

  // Use product ID as string for mock reviews context compatibility
  const productIdString = product.id.toString();
  const reviews = getProductReviews(productIdString);
  const rating = getProductRating(productIdString);
  const images = product.images.length > 1 ? product.images : [product.image, product.image];

  const handleAddToCart = () => {

    for (let i = 0; i < quantity; i++) addToCart(product, product.variants?.[0]?.id, 1);
  };

  const handleBuyNow = () => {

    for (let i = 0; i < quantity; i++) addToCart(product, product.variants?.[0]?.id, 1);
    navigate('/cart');
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (reviewText.length < 20 || !user) return;
    addReview({ productId: productIdString, userId: user.id.toString(), userName: user.name || 'User', rating: reviewRating, text: reviewText });
    setShowReviewForm(false);
    setReviewText('');
    setReviewRating(5);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x, y });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="container flex-1 py-6 md:py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
          <Link to="/" className="hover:text-brand transition-colors">Home</Link>
          <span>/</span>
          <Link to={`/?category=${product.category}`} className="hover:text-brand transition-colors capitalize">{product.category}</Link>
          <span>/</span>
          <span className="text-foreground font-medium truncate max-w-[200px]">{product.name}</span>
        </div>

        <div className="grid md:grid-cols-2 gap-6 lg:gap-10">
          {/* Image Gallery */}
          <div className="space-y-3">
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-muted cursor-crosshair"
              onMouseEnter={() => setShowZoom(true)} onMouseLeave={() => setShowZoom(false)}
              onMouseMove={handleMouseMove}>
              <motion.img key={selectedImage} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                src={images[selectedImage]} alt={product.name} className="h-full w-full object-cover" loading="lazy" />
              {showZoom && (
                <div className="absolute inset-0 hidden md:block" style={{
                  backgroundImage: `url(${images[selectedImage]})`,
                  backgroundPosition: `${zoomPos.x}% ${zoomPos.y}%`,
                  backgroundSize: '200%',
                  backgroundRepeat: 'no-repeat',
                }} />
              )}
              {discount > 0 && (
                <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-brand text-xs font-bold text-primary-foreground">{discount}% OFF</div>
              )}
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button key={i} onClick={() => setSelectedImage(i)}
                  className={`shrink-0 h-16 w-16 rounded-lg overflow-hidden border-2 transition-all ${i === selectedImage ? 'border-brand ring-2 ring-brand/20' : 'border-transparent hover:border-brand/50'}`}>
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Details */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="space-y-4">
            <div>
              <p className="text-xs font-medium text-brand uppercase tracking-wider mb-1">{product.category}</p>
              <h1 className="font-display text-xl md:text-2xl lg:text-3xl font-bold">{product.name}</h1>
            </div>

            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-success/10 text-success text-sm font-bold rounded">
                {rating.count > 0 ? rating.average : product.rating} <Star className="h-3.5 w-3.5 fill-current" />
              </span>
              <button className="text-sm text-muted-foreground hover:text-brand transition-colors"
                onClick={() => document.getElementById('reviews-section')?.scrollIntoView({ behavior: 'smooth' })}>
                {rating.count > 0 ? `${rating.count} reviews` : `${product.reviewCount.toLocaleString()} ratings`}
              </button>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="text-2xl md:text-3xl font-display font-bold">₹{product.sellingPrice.toLocaleString()}</span>
              {discount > 0 && (
                <>
                  <span className="text-base md:text-lg text-muted-foreground line-through">₹{product.mrp.toLocaleString()}</span>
                  <span className="px-2 py-0.5 rounded-md bg-success/10 text-success text-sm font-bold">{discount}% off</span>
                </>
              )}
            </div>

            <p className="text-muted-foreground leading-relaxed text-sm md:text-base">{product.description}</p>

            {/* Stock status */}
            {isInStock ? (
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-success" />
                <span className="text-sm font-medium text-success">In Stock</span>
                {lowStock && (
                  <span className="text-xs font-bold text-warning flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" /> Only {stock} left!
                  </span>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-destructive" />
                <span className="text-sm font-medium text-destructive">Currently Out of Stock</span>
              </div>
            )}

            {/* Quantity + Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <div className="inline-flex items-center border border-border rounded-xl overflow-hidden">
                <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="h-11 w-11 flex items-center justify-center hover:bg-muted transition-colors">
                  <Minus className="h-4 w-4" />
                </button>
                <span className="h-11 w-14 flex items-center justify-center font-semibold border-x border-border">{quantity}</span>
                <button onClick={() => setQuantity(q => Math.min(q + 1, maxQty))}
                  disabled={quantity >= maxQty}
                  className="h-11 w-11 flex items-center justify-center hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title={quantity >= maxQty ? `Maximum ${maxQty} units allowed` : undefined}>
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button onClick={handleAddToCart} disabled={!isInStock}
                className="flex-1 flex items-center justify-center gap-2 h-11 rounded-xl bg-brand text-primary-foreground font-semibold shadow-brand hover:bg-brand-dark transition-colors disabled:opacity-50">
                <ShoppingCart className="h-5 w-5" /> Add to Cart
              </button>
              <button onClick={handleBuyNow} disabled={!isInStock}
                className="flex-1 flex items-center justify-center gap-2 h-11 rounded-xl bg-secondary text-secondary-foreground font-semibold hover:bg-secondary/80 transition-colors disabled:opacity-50">
                <Zap className="h-5 w-5" /> Buy Now
              </button>
            </div>

            {/* Specs */}
            {Object.keys(product.specs).length > 0 && (
              <details className="group" open>
                <summary className="flex items-center justify-between cursor-pointer py-3 border-t border-border text-sm font-semibold">
                  Specifications
                  <ChevronLeft className="h-4 w-4 -rotate-90 group-open:rotate-90 transition-transform" />
                </summary>
                <div className="grid grid-cols-2 gap-2 pb-3">
                  {Object.entries(product.specs).map(([key, val]) => (
                    <div key={key} className="px-3 py-2 rounded-lg bg-muted">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{key}</p>
                      <p className="text-sm font-semibold">{val}</p>
                    </div>
                  ))}
                </div>
              </details>
            )}

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-3 pt-3 border-t border-border">
              <div className="text-center">
                <Truck className="h-5 w-5 mx-auto mb-1 text-brand" />
                <p className="text-[10px] text-muted-foreground">Free Delivery ₹499+</p>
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

        {/* Reviews Section */}
        <section id="reviews-section" className="mt-12 md:mt-16 scroll-mt-20">
          <h2 className="font-display text-xl md:text-2xl font-bold mb-6">Ratings & Reviews</h2>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-card rounded-xl border border-border p-5 space-y-4">
              <div className="text-center">
                <p className="font-display text-4xl font-bold">{rating.count > 0 ? rating.average : product.rating}</p>
                <div className="flex justify-center gap-0.5 my-2">
                  {[1, 2, 3, 4, 5].map(s => (
                    <Star key={s} className={`h-5 w-5 ${s <= Math.round(rating.count > 0 ? rating.average : product.rating) ? 'text-brand fill-brand' : 'text-muted-foreground/30'}`} />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground">{rating.count > 0 ? `${rating.count} reviews` : `${product.reviewCount} ratings`}</p>
              </div>

              {rating.count > 0 && (
                <div className="space-y-1.5">
                  {[5, 4, 3, 2, 1].map(star => {
                    const count = rating.distribution[star - 1];
                    const pct = rating.count > 0 ? (count / rating.count) * 100 : 0;
                    return (
                      <div key={star} className="flex items-center gap-2 text-xs">
                        <span className="w-3 font-medium">{star}</span>
                        <Star className="h-3 w-3 text-brand fill-brand" />
                        <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-brand rounded-full transition-all" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="w-6 text-right text-muted-foreground">{count}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {isAuthenticated && user && !hasUserReviewed(productIdString, user.id.toString()) ? (
                <button onClick={() => setShowReviewForm(true)}
                  className="w-full h-10 rounded-lg border border-brand text-brand text-sm font-semibold hover:bg-brand hover:text-primary-foreground transition-colors">
                  Write a Review
                </button>
              ) : isAuthenticated ? (
                <p className="text-xs text-center text-muted-foreground">You have already reviewed this product.</p>
              ) : (
                <p className="text-xs text-center text-muted-foreground">Sign in to write a review</p>
              )}

            </div>

            <div className="md:col-span-2 space-y-4">
              <AnimatePresence>
                {showReviewForm && (
                  <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                    onSubmit={handleSubmitReview} className="bg-card rounded-xl border border-border p-5 space-y-4">
                    <h3 className="font-display font-bold text-sm">Write a Review</h3>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map(s => (
                        <button type="button" key={s} onMouseEnter={() => setHoverRating(s)} onMouseLeave={() => setHoverRating(0)}
                          onClick={() => setReviewRating(s)}>
                          <Star className={`h-7 w-7 cursor-pointer transition-colors ${s <= (hoverRating || reviewRating) ? 'text-brand fill-brand' : 'text-muted-foreground/30'}`} />
                        </button>
                      ))}
                    </div>
                    <textarea required minLength={20} maxLength={500} value={reviewText} onChange={e => setReviewText(e.target.value)} rows={3}
                      className="w-full px-4 py-2 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 resize-none"
                      placeholder="Write your review (min 20 characters)..." />
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-muted-foreground">{reviewText.length}/500</span>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setShowReviewForm(false)} className="px-4 py-2 rounded-lg border border-border text-sm font-medium hover:bg-muted">Cancel</button>
                        <button type="submit" disabled={reviewText.length < 20} className="px-4 py-2 rounded-lg bg-brand text-primary-foreground text-sm font-semibold hover:bg-brand-dark disabled:opacity-50">Submit</button>
                      </div>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>

              {reviews.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground bg-card rounded-xl border border-border">
                  <p className="font-medium">No reviews yet</p>
                  <p className="text-sm mt-1">Be the first to review this product</p>
                </div>
              ) : (
                <>
                  {reviews.slice(0, 5).map(review => (
                    <div key={review.id} className="bg-card rounded-xl border border-border p-5 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-full bg-brand/10 flex items-center justify-center text-xs font-bold text-brand">
                            {review.userName[0]}
                          </div>
                          <div>
                            <p className="text-sm font-semibold">{review.userName}</p>
                            <p className="text-[10px] text-muted-foreground">{new Date(review.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                          </div>
                        </div>
                        <div className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map(s => (
                            <Star key={s} className={`h-3.5 w-3.5 ${s <= review.rating ? 'text-brand fill-brand' : 'text-muted-foreground/20'}`} />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">{review.text}</p>
                    </div>
                  ))}
                  {reviews.length > 5 && (
                    <button className="w-full h-10 rounded-lg border border-border text-sm font-semibold hover:bg-muted transition-colors">
                      Load More Reviews ({reviews.length - 5} more)
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </section>

        {/* Related */}
        {related.length > 0 && (
          <section className="mt-12 md:mt-16">
            <h2 className="font-display text-xl md:text-2xl font-bold mb-5">You May Also Like</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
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
