import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Headphones, Heart, Sparkles } from 'lucide-react';

const slides = [
  {
    id: 1,
    tagline: '🎧 Mega Sale Live',
    title: 'Up to 60% OFF on Premium Earbuds',
    subtitle: 'Discover top-rated wireless earbuds with ANC, 40-hour battery & crystal-clear sound.',
    cta: { label: 'Shop Earphones', link: '/?category=earphones' },
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80',
    gradient: 'from-secondary via-secondary to-secondary/95',
  },
  {
    id: 2,
    tagline: '💆 Wellness Week',
    title: 'Premium Massagers Starting ₹899',
    subtitle: 'Deep tissue massage guns, neck massagers & more. Your body will thank you.',
    cta: { label: 'Shop Massagers', link: '/?category=massagers' },
    image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=600&q=80',
    gradient: 'from-secondary via-secondary to-secondary/95',
  },
  {
    id: 3,
    tagline: '🚚 Free Delivery',
    title: 'Free Shipping on Orders Above ₹499',
    subtitle: 'Shop your favorite tech accessories with zero delivery charges.',
    cta: { label: 'Shop Now', link: '/' },
    image: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600&q=80',
    gradient: 'from-secondary via-secondary to-secondary/95',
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
    <section className="relative overflow-hidden bg-secondary">
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={slide.id}
          custom={direction}
          initial={{ opacity: 0, x: direction * 80 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -direction * 80 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
          className="container py-10 md:py-16 flex flex-col md:flex-row items-center gap-6 md:gap-8"
        >
          <div className="flex-1 space-y-4 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand/15 text-brand text-sm font-medium">
              {slide.tagline}
            </div>
            <h1 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-secondary-foreground leading-tight">
              {slide.title.split(/(\d+%)/g).map((part, i) => 
                /\d+%/.test(part) ? <span key={i} className="text-gradient-brand">{part}</span> : part
              )}
            </h1>
            <p className="text-secondary-foreground/70 text-base md:text-lg max-w-md mx-auto md:mx-0">
              {slide.subtitle}
            </p>
            <div className="flex gap-3 justify-center md:justify-start">
              <Link to={slide.cta.link}
                className="inline-flex items-center gap-2 px-5 py-2.5 md:px-6 md:py-3 rounded-xl bg-gradient-brand text-primary-foreground font-semibold shadow-brand hover:scale-105 transition-transform text-sm md:text-base">
                {slide.cta.label} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="flex-1 relative">
            <div className="relative max-w-xs md:max-w-sm mx-auto">
              <div className="absolute -inset-4 bg-brand/10 rounded-3xl blur-2xl" />
              <img src={slide.image} alt={slide.title} className="relative rounded-2xl shadow-2xl w-full aspect-square object-cover" />
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation arrows */}
      <button onClick={prev} className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-card/80 backdrop-blur-sm flex items-center justify-center hover:bg-card transition-colors shadow-md z-10">
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button onClick={next} className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-card/80 backdrop-blur-sm flex items-center justify-center hover:bg-card transition-colors shadow-md z-10">
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {slides.map((_, i) => (
          <button key={i} onClick={() => goTo(i)}
            className={`h-2 rounded-full transition-all ${i === current ? 'w-6 bg-brand' : 'w-2 bg-secondary-foreground/30 hover:bg-secondary-foreground/50'}`} />
        ))}
      </div>
    </section>
  );
};

export default HeroBanner;
