import { useMemo } from 'react';
import { mockProducts } from '@/mockData/products';
import PageWrapper from '@/components/PageWrapper';
import BackButton from '@/components/BackButton';
import ProductCard from '@/components/ProductCard';
import { motion } from 'framer-motion';
import { Flame, Sparkles } from 'lucide-react';

const DealsPage = ({ type }: { type: 'deals' | 'new-arrivals' }) => {
  const products = useMemo(() => {
    if (type === 'deals') {
      return [...mockProducts]
        .map(p => ({ ...p, discount: Math.round(((p.mrp - p.sellingPrice) / p.mrp) * 100) }))
        .sort((a, b) => b.discount - a.discount);
    }
    // New arrivals - simulate newest products
    return [...mockProducts].reverse();
  }, [type]);

  return (
    <PageWrapper>
      <div className="container py-8 md:py-12">
        <BackButton label="Back" />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="text-center space-y-2">
            {type === 'deals' ? (
              <>
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand/10 text-brand font-semibold text-sm mx-auto">
                  <Flame className="h-4 w-4" /> Hot Deals
                </div>
                <h1 className="font-display text-2xl md:text-3xl font-bold">Today's Best Deals</h1>
                <p className="text-muted-foreground max-w-md mx-auto">Grab the biggest discounts on premium tech accessories. Limited time only!</p>
              </>
            ) : (
              <>
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand/10 text-brand font-semibold text-sm mx-auto">
                  <Sparkles className="h-4 w-4" /> Fresh Arrivals
                </div>
                <h1 className="font-display text-2xl md:text-3xl font-bold">New Arrivals</h1>
                <p className="text-muted-foreground max-w-md mx-auto">Check out our latest additions to the NC Techvastra collection.</p>
              </>
            )}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4">
            {products.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </motion.div>
      </div>
    </PageWrapper>
  );
};

export default DealsPage;
