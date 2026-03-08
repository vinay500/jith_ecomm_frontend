import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="bg-secondary text-secondary-foreground/70 mt-16">
    <div className="container py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
      <div className="col-span-2 md:col-span-1">
        <div className="flex items-center gap-2 mb-4">
          <div className="h-8 w-8 rounded-lg bg-gradient-brand flex items-center justify-center font-display font-bold text-secondary text-sm">NC</div>
          <span className="font-display font-bold text-lg text-secondary-foreground">Techvastra</span>
        </div>
        <p className="text-sm leading-relaxed">Premium tech accessories for the modern lifestyle. Quality you can trust.</p>
      </div>
      <div>
        <h4 className="font-display font-semibold text-secondary-foreground mb-3 text-sm">Shop</h4>
        <ul className="space-y-2 text-sm">
          <li><Link to="/?category=earphones" className="hover:text-brand transition-colors">Earphones</Link></li>
          <li><Link to="/?category=massagers" className="hover:text-brand transition-colors">Massagers</Link></li>
          <li><Link to="/new-arrivals" className="hover:text-brand transition-colors">New Arrivals</Link></li>
          <li><Link to="/deals" className="hover:text-brand transition-colors">Best Deals</Link></li>
        </ul>
      </div>
      <div>
        <h4 className="font-display font-semibold text-secondary-foreground mb-3 text-sm">Support</h4>
        <ul className="space-y-2 text-sm">
          <li><Link to="/contact" className="hover:text-brand transition-colors">Contact Us</Link></li>
          <li><Link to="/returns" className="hover:text-brand transition-colors">Returns</Link></li>
          <li><Link to="/shipping-info" className="hover:text-brand transition-colors">Shipping</Link></li>
          <li><Link to="/faq" className="hover:text-brand transition-colors">FAQ</Link></li>
        </ul>
      </div>
      <div>
        <h4 className="font-display font-semibold text-secondary-foreground mb-3 text-sm">Legal</h4>
        <ul className="space-y-2 text-sm">
          <li><Link to="/privacy-policy" className="hover:text-brand transition-colors">Privacy Policy</Link></li>
          <li><Link to="/terms-of-service" className="hover:text-brand transition-colors">Terms of Service</Link></li>
          <li><Link to="/refund-policy" className="hover:text-brand transition-colors">Refund Policy</Link></li>
        </ul>
      </div>
    </div>
    <div className="border-t border-sidebar-border">
      <div className="container py-4 text-center text-xs text-secondary-foreground/50">
        © 2026 NC Techvastra. All rights reserved.
      </div>
    </div>
  </footer>
);

export default Footer;
