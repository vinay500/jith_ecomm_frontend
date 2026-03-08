import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Headphones, Heart } from 'lucide-react';

const HeroBanner = () => {
  return (
    <section className="bg-gradient-hero relative overflow-hidden">
      <div className="container py-12 md:py-20 flex flex-col md:flex-row items-center gap-8">
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="flex-1 space-y-5 text-center md:text-left"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand/15 text-brand text-sm font-medium">
            <Headphones className="h-4 w-4" /> Mega Sale Live
          </div>
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-secondary-foreground leading-tight">
            Up to <span className="text-gradient-brand">60% OFF</span><br />
            on Premium Tech
          </h1>
          <p className="text-secondary-foreground/70 text-lg max-w-md mx-auto md:mx-0">
            Discover top-rated earphones, headphones & massagers. Free delivery on orders above ₹999.
          </p>
          <div className="flex gap-3 justify-center md:justify-start">
            <Link
              to="/?category=earphones"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-brand text-primary-foreground font-semibold shadow-brand hover:scale-105 transition-transform"
            >
              Shop Now <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/?category=massagers"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-secondary-foreground/20 text-secondary-foreground font-semibold hover:bg-secondary-foreground/10 transition-colors"
            >
              Massagers <Heart className="h-4 w-4" />
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex-1 relative"
        >
          <div className="relative max-w-sm mx-auto">
            <div className="absolute -inset-4 bg-brand/10 rounded-3xl blur-2xl" />
            <img
              src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80"
              alt="Premium headphones"
              className="relative rounded-2xl shadow-2xl w-full"
            />
            <div className="absolute -bottom-4 -right-4 bg-card rounded-xl shadow-card p-3 flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-brand/15 flex items-center justify-center">
                <span className="text-sm">⭐</span>
              </div>
              <div>
                <p className="text-xs font-bold">4.8 / 5.0</p>
                <p className="text-[10px] text-muted-foreground">12k+ reviews</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Decorative dots */}
      <div className="absolute top-8 right-8 grid grid-cols-3 gap-1.5 opacity-20">
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} className="h-1.5 w-1.5 rounded-full bg-brand" />
        ))}
      </div>
    </section>
  );
};

export default HeroBanner;
