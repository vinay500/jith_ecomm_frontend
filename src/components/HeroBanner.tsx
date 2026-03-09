import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

const slides = [
  {
    id: 1,
    tagline: '🎧 Mega Sale Live',
    title: 'Up to 60% OFF on Premium Earbuds',
    subtitle: 'Discover top-rated wireless earbuds with ANC, 40-hour battery & crystal-clear sound.',
    cta: { label: 'Shop Earphones', link: '/?category=earphones' },
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80',
    accent: 'from-blue-500/20 to-purple-500/20',
  },
  {
    id: 2,
    tagline: '💆 Wellness Week',
    title: 'Premium Massagers Starting ₹899',
    subtitle: 'Deep tissue massage guns, neck massagers & more. Your body will thank you.',
    cta: { label: 'Shop Massagers', link: '/?category=massagers' },
    image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=600&q=80',
    accent: 'from-emerald-500/20 to-teal-500/20',
  },
  {
    id: 3,
    tagline: '🚚 Free Delivery',
    title: 'Free Shipping on Orders Above ₹499',
    subtitle: 'Shop your favorite tech accessories with zero delivery charges.',
    cta: { label: 'Shop Now', link: '/' },
    image: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600&q=80',
    accent: 'from-amber-500/20 to-orange-500/20',
  },
];

const HeroBanner = () => {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);

  const goTo = useCallback((idx: number) => {
    setDirection(idx > current ? 1 : -1);
    setCurrent(idx);
  }, [current]);

  const next = useCallback(() => { setDirection(1); setCurrent(c => (c + 1) % slides.length); }, []);
  const prev = useCallback(() => { setDirection(-1); setCurrent(c => (c - 1 + slides.length) % slides.length); }, []);

  useEffect(() => {
    const timer = setInterval(next, 4000);
    return () => clearInterval(timer);
  }, [next]);

  const slide = slides[current];

  return (
    <section className="relative overflow-hidden bg-gradient-premium">
      {/* Ambient glow */}
      <div className="absolute inset-0 overflow-hidden">
        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-gradient-radial ${slide.accent} blur-[120px] opacity-40 transition-all duration-1000`} />
      </div>

      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={slide.id}
          custom={direction}
          initial={{ opacity: 0, x: direction * 60 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -direction * 60 }}
          transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
          className="container relative py-12 md:py-20 flex flex-col md:flex-row items-center gap-8 md:gap-12"
        >
          <div className="flex-1 space-y-5 text-center md:text-left z-10">
            <motion.div 
              initial={{ opacity: 0, y: 10 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ delay: 0.1 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand/15 text-brand text-sm font-semibold backdrop-blur-sm border border-brand/20"
            >
              {slide.tagline}
            </motion.div>
            <h1 className="font-display text-3xl md:text-4xl lg:text-[3.25rem] font-bold text-secondary-foreground leading-[1.1] tracking-tight">
              {slide.title.split(/(\d+%)/g).map((part, i) => 
                /\d+%/.test(part) ? <span key={i} className="text-gradient-brand">{part}</span> : part
              )}
            </h1>
            <p className="text-secondary-foreground/60 text-base md:text-lg max-w-md mx-auto md:mx-0 leading-relaxed">
              {slide.subtitle}
            </p>
            <div className="flex gap-3 justify-center md:justify-start">
              <Link to={slide.cta.link}
                className="btn-premium inline-flex items-center gap-2 px-6 py-3 md:px-8 md:py-3.5 rounded-xl bg-gradient-brand text-primary-foreground font-semibold shadow-brand hover:scale-[1.03] transition-transform text-sm md:text-base">
                {slide.cta.label} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="flex-1 relative z-10">
            <div className="relative max-w-[280px] md:max-w-[340px] mx-auto">
              <div className="absolute -inset-6 bg-brand/8 rounded-3xl blur-3xl animate-float" />
              <img src={slide.image} alt={slide.title} 
                className="relative rounded-2xl shadow-premium w-full aspect-square object-cover ring-1 ring-white/10" />
              {/* Floating badge */}
              <div className="absolute -bottom-3 -right-3 px-4 py-2 rounded-xl glass-dark text-secondary-foreground text-xs font-semibold shadow-lg border border-white/10">
                ⚡ Trending Now
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation arrows */}
      <button onClick={prev} className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full glass-dark flex items-center justify-center hover:bg-secondary/90 transition-colors shadow-lg z-10 border border-white/10">
        <ChevronLeft className="h-5 w-5 text-secondary-foreground" />
      </button>
      <button onClick={next} className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full glass-dark flex items-center justify-center hover:bg-secondary/90 transition-colors shadow-lg z-10 border border-white/10">
        <ChevronRight className="h-5 w-5 text-secondary-foreground" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {slides.map((_, i) => (
          <button key={i} onClick={() => goTo(i)}
            className={`h-2 rounded-full transition-all duration-300 ${i === current ? 'w-8 bg-brand shadow-brand' : 'w-2 bg-secondary-foreground/30 hover:bg-secondary-foreground/50'}`} />
        ))}
      </div>
    </section>
  );
};

export default HeroBanner;
