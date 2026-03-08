import { Link } from 'react-router-dom';
import { Headphones, Shield, Truck, Heart } from 'lucide-react';

const Footer = () => (
  <footer className="bg-gradient-premium text-secondary-foreground/60 mt-16">
    {/* Trust bar */}
    <div className="border-b border-white/5">
      <div className="container py-8 grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { icon: Truck, title: 'Free Delivery', desc: 'On orders above ₹499' },
          { icon: Shield, title: '1 Year Warranty', desc: 'Genuine products only' },
          { icon: Headphones, title: '24/7 Support', desc: 'Dedicated help team' },
          { icon: Heart, title: '7-Day Returns', desc: 'Easy return policy' },
        ].map((item, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-brand/10 flex items-center justify-center shrink-0">
              <item.icon className="h-5 w-5 text-brand" />
            </div>
            <div>
              <p className="text-sm font-semibold text-secondary-foreground">{item.title}</p>
              <p className="text-xs text-secondary-foreground/40">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>

    <div className="container py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
      <div className="col-span-2 md:col-span-1">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="h-9 w-9 rounded-xl bg-gradient-brand flex items-center justify-center font-display font-bold text-secondary text-sm shadow-brand">NC</div>
          <div>
            <span className="font-display font-bold text-lg text-secondary-foreground">Techvastra</span>
            <p className="text-[9px] text-secondary-foreground/30 font-medium -mt-1 tracking-wider">PREMIUM TECH</p>
          </div>
        </div>
        <p className="text-sm leading-relaxed">Premium tech accessories for the modern lifestyle. Quality you can trust, prices you'll love.</p>
      </div>
      <div>
        <h4 className="font-display font-semibold text-secondary-foreground mb-4 text-sm">Shop</h4>
        <ul className="space-y-2.5 text-sm">
          <li><Link to="/?category=earphones" className="hover:text-brand transition-colors">Earphones</Link></li>
          <li><Link to="/?category=massagers" className="hover:text-brand transition-colors">Massagers</Link></li>
          <li><Link to="/new-arrivals" className="hover:text-brand transition-colors">New Arrivals</Link></li>
          <li><Link to="/deals" className="hover:text-brand transition-colors">Best Deals</Link></li>
        </ul>
      </div>
      <div>
        <h4 className="font-display font-semibold text-secondary-foreground mb-4 text-sm">Support</h4>
        <ul className="space-y-2.5 text-sm">
          <li><Link to="/contact" className="hover:text-brand transition-colors">Contact Us</Link></li>
          <li><Link to="/returns" className="hover:text-brand transition-colors">Returns</Link></li>
          <li><Link to="/shipping-info" className="hover:text-brand transition-colors">Shipping</Link></li>
          <li><Link to="/faq" className="hover:text-brand transition-colors">FAQ</Link></li>
        </ul>
      </div>
      <div>
        <h4 className="font-display font-semibold text-secondary-foreground mb-4 text-sm">Legal</h4>
        <ul className="space-y-2.5 text-sm">
          <li><Link to="/privacy-policy" className="hover:text-brand transition-colors">Privacy Policy</Link></li>
          <li><Link to="/terms-of-service" className="hover:text-brand transition-colors">Terms of Service</Link></li>
          <li><Link to="/refund-policy" className="hover:text-brand transition-colors">Refund Policy</Link></li>
        </ul>
      </div>
    </div>
    <div className="border-t border-white/5">
      <div className="container py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-secondary-foreground/30">
        <p>© 2026 NC Techvastra. All rights reserved.</p>
        <p>Made with ❤️ in India</p>
      </div>
    </div>
  </footer>
);

export default Footer;
