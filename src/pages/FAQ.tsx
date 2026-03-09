import { useState } from 'react';
import PageWrapper from '@/components/PageWrapper';
import BackButton from '@/components/BackButton';
import { motion } from 'framer-motion';
import { ChevronDown, Search } from 'lucide-react';

const faqData = [
  { category: 'Orders & Shipping', items: [
    { q: 'How long does delivery take?', a: 'Standard delivery takes 3-5 business days. Orders above ₹499 get free delivery.' },
    { q: 'Can I track my order?', a: 'Yes! Go to My Orders to see real-time status updates for all your orders.' },
    { q: 'Do you deliver across India?', a: 'Yes, we deliver to all major cities and towns across India via our trusted delivery partners.' },
    { q: 'What if my order is delayed?', a: 'If your order hasn\'t arrived within the expected timeframe, contact our support team and we\'ll resolve it immediately.' },
  ]},
  { category: 'Returns & Refunds', items: [
    { q: 'What is your return policy?', a: 'We offer a 7-day return policy from the date of delivery. Products must be unused and in original packaging.' },
    { q: 'How do I initiate a return?', a: 'Go to My Orders → select the order → click "Return Order" and select a reason. Our team will process it within 24 hours.' },
    { q: 'When will I receive my refund?', a: 'Refunds are processed within 5-7 business days after we receive the returned product.' },
  ]},
  { category: 'Products', items: [
    { q: 'Are your products genuine?', a: 'Yes! All NC Techvastra products are 100% genuine with manufacturer warranty.' },
    { q: 'Do products come with warranty?', a: 'Yes, all products come with a minimum 1-year manufacturer warranty unless stated otherwise.' },
    { q: 'Can I get a replacement instead of refund?', a: 'Yes, you can opt for a replacement during the return process if the product is available in stock.' },
  ]},
  { category: 'Payments', items: [
    { q: 'What payment methods do you accept?', a: 'We accept online payments via Razorpay (UPI, cards, netbanking) and Cash on Delivery (COD).' },
    { q: 'Is Cash on Delivery available?', a: 'Yes, COD is available on all orders with no extra charges.' },
    { q: 'Are online payments secure?', a: 'Absolutely. All transactions are processed through Razorpay\'s secure payment gateway with 256-bit encryption.' },
  ]},
];

const FAQ = () => {
  const [openItems, setOpenItems] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState('');

  const toggle = (key: string) => {
    setOpenItems(prev => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

  const filteredData = faqData.map(cat => ({
    ...cat,
    items: cat.items.filter(item =>
      item.q.toLowerCase().includes(search.toLowerCase()) || item.a.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter(cat => cat.items.length > 0);

  return (
    <PageWrapper>
      <div className="container max-w-3xl py-8 md:py-12">
        <BackButton label="Back" />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
          <div className="text-center space-y-2">
            <h1 className="font-display text-2xl md:text-3xl font-bold">Frequently Asked Questions</h1>
            <p className="text-muted-foreground">Find answers to common questions about orders, shipping, returns, and more.</p>
          </div>

          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search FAQs..."
              className="w-full h-10 pl-10 pr-4 rounded-lg border border-input bg-background text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
          </div>

          {filteredData.map((cat, ci) => (
            <motion.div key={cat.category} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: ci * 0.1 }}>
              <h2 className="font-display font-bold text-lg mb-3 flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-brand" /> {cat.category}
              </h2>
              <div className="space-y-2">
                {cat.items.map((item, i) => {
                  const key = `${ci}-${i}`;
                  const isOpen = openItems.has(key);
                  return (
                    <div key={key} className="bg-card rounded-xl border border-border overflow-hidden">
                      <button onClick={() => toggle(key)} className="w-full flex items-center justify-between p-4 text-left hover:bg-muted/50 transition-colors">
                        <span className="font-medium text-sm pr-4">{item.q}</span>
                        <ChevronDown className={`h-4 w-4 text-muted-foreground shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                      </button>
                      {isOpen && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                          className="px-4 pb-4 text-sm text-muted-foreground leading-relaxed border-t border-border pt-3">
                          {item.a}
                        </motion.div>
                      )}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          ))}

          {filteredData.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <p className="font-medium">No results found</p>
              <p className="text-sm mt-1">Try a different search term</p>
            </div>
          )}
        </motion.div>
      </div>
    </PageWrapper>
  );
};

export default FAQ;
