import { motion } from 'framer-motion';

const SkeletonCard = () => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
    className="rounded-xl bg-card border border-border shadow-card overflow-hidden">
    <div className="aspect-square bg-muted animate-pulse" />
    <div className="p-4 space-y-3">
      <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
      <div className="h-3 bg-muted rounded animate-pulse w-1/2" />
      <div className="flex gap-2">
        <div className="h-5 bg-muted rounded animate-pulse w-16" />
        <div className="h-5 bg-muted rounded animate-pulse w-12" />
      </div>
      <div className="flex gap-2">
        <div className="h-9 bg-muted rounded-lg animate-pulse flex-1" />
        <div className="h-9 bg-muted rounded-lg animate-pulse w-16" />
      </div>
    </div>
  </motion.div>
);

export default SkeletonCard;
