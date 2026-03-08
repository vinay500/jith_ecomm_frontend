import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { Home, ArrowLeft } from "lucide-react";
import PageWrapper from "@/components/PageWrapper";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <PageWrapper>
      <div className="flex-1 flex items-center justify-center p-4 py-20">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-6 max-w-md">
          <div className="font-display text-8xl font-bold text-brand">404</div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold">Page Not Found</h1>
            <p className="text-muted-foreground">The page you're looking for doesn't exist or has been moved.</p>
          </div>
          <div className="flex gap-3 justify-center">
            <Link to="/" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand text-primary-foreground font-semibold hover:bg-brand-dark transition-colors">
              <Home className="h-4 w-4" /> Home
            </Link>
            <button onClick={() => window.history.back()} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-border font-semibold hover:bg-muted transition-colors">
              <ArrowLeft className="h-4 w-4" /> Go Back
            </button>
          </div>
        </motion.div>
      </div>
    </PageWrapper>
  );
};

export default NotFound;
