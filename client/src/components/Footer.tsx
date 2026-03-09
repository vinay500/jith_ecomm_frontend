import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-white pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-[#E6CC00] rounded flex items-center justify-center text-black font-black text-xl">NC</div>
              <span className="text-xl font-bold tracking-tight">
                Tech<span className="text-[#E6CC00]">vastra</span>
              </span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              India's first premium wellness gadget store. High-performance earphones and professional-grade massagers delivered to your doorstep.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-6">Categories</h4>
            <ul className="space-y-3 text-gray-400">
              <li><Link to="/?category=earphones" className="hover:text-[#E6CC00] transition-colors">Earphones</Link></li>
              <li><Link to="/?category=massagers" className="hover:text-[#E6CC00] transition-colors">Massagers</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-6">Company</h4>
            <ul className="space-y-3 text-gray-400">
              <li><Link to="#" className="hover:text-[#E6CC00] transition-colors">About Us</Link></li>
              <li><Link to="#" className="hover:text-[#E6CC00] transition-colors">Terms of Service</Link></li>
              <li><Link to="#" className="hover:text-[#E6CC00] transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-6">Support</h4>
            <ul className="space-y-3 text-gray-400">
              <li><Link to="#" className="hover:text-[#E6CC00] transition-colors">Help Center</Link></li>
              <li><Link to="#" className="hover:text-[#E6CC00] transition-colors">Contact Us</Link></li>
              <li><p className="text-sm">Email: support@techvastra.com</p></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8 text-center text-gray-500 text-sm">
          © {new Date().getFullYear()} NC Techvastra Private Limited. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
