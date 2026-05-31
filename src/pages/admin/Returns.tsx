import { RotateCcw } from 'lucide-react';

const Returns = () => {
  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-[1400px]">
      <div className="flex items-center gap-3 mb-6">
        <div className="h-10 w-10 rounded-xl bg-brand/10 flex items-center justify-center">
          <RotateCcw className="h-5 w-5 text-brand" />
        </div>
        <div>
          <h1 className="font-display text-xl md:text-2xl font-bold">Returns</h1>
          <p className="text-xs text-muted-foreground">Return request management</p>
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border p-12 text-center">
        <RotateCcw className="h-12 w-12 mx-auto mb-4 text-muted-foreground/30" />
        <h2 className="font-display font-bold text-lg mb-2">Coming Soon</h2>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          Return management will be available once the returns API is implemented in the backend.
          Currently, order cancellations can be managed from the Orders page.
        </p>
      </div>
    </div>
  );
};

export default Returns;
