const SkeletonProductCard = () => (
  <div className="rounded-xl bg-card border border-border overflow-hidden animate-pulse">
    <div className="aspect-square bg-muted" />
    <div className="p-4 space-y-3">
      <div className="h-4 bg-muted rounded w-3/4" />
      <div className="h-3 bg-muted rounded w-1/2" />
      <div className="flex items-baseline gap-2">
        <div className="h-5 bg-muted rounded w-20" />
        <div className="h-3 bg-muted rounded w-14" />
      </div>
      <div className="flex gap-2 pt-1">
        <div className="flex-1 h-9 bg-muted rounded-lg" />
        <div className="h-9 w-16 bg-muted rounded-lg" />
      </div>
    </div>
  </div>
);

export default SkeletonProductCard;
