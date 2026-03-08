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
          <li className="hover:text-brand transition-colors cursor-pointer">Earphones</li>
          <li className="hover:text-brand transition-colors cursor-pointer">Massagers</li>
          <li className="hover:text-brand transition-colors cursor-pointer">New Arrivals</li>
          <li className="hover:text-brand transition-colors cursor-pointer">Best Sellers</li>
        </ul>
      </div>
      <div>
        <h4 className="font-display font-semibold text-secondary-foreground mb-3 text-sm">Support</h4>
        <ul className="space-y-2 text-sm">
          <li className="hover:text-brand transition-colors cursor-pointer">Contact Us</li>
          <li className="hover:text-brand transition-colors cursor-pointer">Returns</li>
          <li className="hover:text-brand transition-colors cursor-pointer">Shipping</li>
          <li className="hover:text-brand transition-colors cursor-pointer">FAQ</li>
        </ul>
      </div>
      <div>
        <h4 className="font-display font-semibold text-secondary-foreground mb-3 text-sm">Legal</h4>
        <ul className="space-y-2 text-sm">
          <li className="hover:text-brand transition-colors cursor-pointer">Privacy Policy</li>
          <li className="hover:text-brand transition-colors cursor-pointer">Terms of Service</li>
          <li className="hover:text-brand transition-colors cursor-pointer">Refund Policy</li>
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
