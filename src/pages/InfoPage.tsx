import PageWrapper from '@/components/PageWrapper';
import BackButton from '@/components/BackButton';
import { motion } from 'framer-motion';

interface Section { title: string; content: string }

const pages: Record<string, { title: string; updated: string; sections: Section[] }> = {
  'privacy-policy': {
    title: 'Privacy Policy',
    updated: 'March 1, 2026',
    sections: [
      { title: 'Information We Collect', content: 'We collect information you provide directly to us, such as your name, email address, phone number, shipping address, and payment information when you create an account, place an order, or contact us.' },
      { title: 'How We Use Your Information', content: 'We use the information we collect to process transactions, send order updates via SMS, improve our services, communicate with you about products, and prevent fraud. We never sell your personal information to third parties.' },
      { title: 'Data Security', content: 'We implement appropriate technical and organizational measures to protect your personal data against unauthorized access, alteration, disclosure, or destruction. Payment information is processed securely through Razorpay.' },
      { title: 'Cookies', content: 'We use cookies and local storage to maintain your session, remember your preferences, and keep items in your cart. You can disable cookies in your browser settings.' },
      { title: 'Your Rights', content: 'You can access, update, or delete your personal information at any time through your profile settings. For data deletion requests, contact us at support@nctechvastra.com.' },
    ],
  },
  'terms-of-service': {
    title: 'Terms of Service',
    updated: 'March 1, 2026',
    sections: [
      { title: 'Acceptance of Terms', content: 'By accessing and using NC Techvastra, you agree to be bound by these Terms of Service. If you disagree with any part, you may not access the service.' },
      { title: 'Accounts', content: 'You are responsible for maintaining the confidentiality of your account credentials. You must provide accurate information during registration. NC Techvastra reserves the right to suspend or terminate accounts that violate these terms.' },
      { title: 'Orders & Pricing', content: 'All prices are listed in Indian Rupees (₹) and include applicable taxes. We reserve the right to modify prices without prior notice. Orders are subject to product availability.' },
      { title: 'Payment', content: 'We accept online payments via Razorpay and Cash on Delivery. All online transactions are processed securely. COD orders are confirmed upon successful delivery and payment collection.' },
      { title: 'Limitation of Liability', content: 'NC Techvastra shall not be liable for any indirect, incidental, or consequential damages arising from the use of our products or services beyond the purchase price of the product.' },
    ],
  },
  'refund-policy': {
    title: 'Refund Policy',
    updated: 'March 1, 2026',
    sections: [
      { title: 'Eligibility', content: 'Products are eligible for return within 7 days of delivery. Items must be unused, undamaged, and in their original packaging with all accessories and tags intact.' },
      { title: 'Non-Returnable Items', content: 'Products with broken seals, used or damaged items, and items marked as "non-returnable" on the product page cannot be returned.' },
      { title: 'Refund Process', content: 'Once we receive and inspect the returned product, we will initiate the refund. Refunds are processed within 5-7 business days to the original payment method.' },
      { title: 'Cancellation Refunds', content: 'For cancelled orders, refunds for online payments are processed immediately and credited within 3-5 business days. COD orders that are cancelled do not require refund processing.' },
      { title: 'Exchange', content: 'If you received a defective or wrong product, you can opt for an exchange instead of a refund, subject to stock availability.' },
    ],
  },
  'shipping-info': {
    title: 'Shipping Information',
    updated: 'March 1, 2026',
    sections: [
      { title: 'Delivery Timeframe', content: 'Standard delivery takes 3-5 business days for metro cities and 5-7 business days for other locations. We do not deliver on Sundays and public holidays.' },
      { title: 'Free Shipping', content: 'Orders above ₹499 qualify for free standard delivery. Orders below ₹499 incur a flat ₹49 delivery charge.' },
      { title: 'Order Tracking', content: 'Once your order is shipped, you will receive an SMS notification. You can track your order status in real-time through the "My Orders" section.' },
      { title: 'Delivery Attempts', content: 'Our delivery partner will attempt delivery up to 2 times. If both attempts fail, the order will be returned and a refund will be initiated.' },
    ],
  },
  'returns-info': {
    title: 'Returns & Exchanges',
    updated: 'March 1, 2026',
    sections: [
      { title: 'How to Return', content: 'Go to My Orders → select the order → click "Return Order" → select a reason. Our team will review and approve the return within 24 hours.' },
      { title: 'Return Window', content: 'You have 7 days from the date of delivery to initiate a return. The return window is calculated from the delivery timestamp shown in your order details.' },
      { title: 'Return Pickup', content: 'Once the return is approved, our delivery partner will schedule a pickup from your address within 2-3 business days.' },
      { title: 'Refund Timeline', content: 'After receiving the returned product, quality check takes 1-2 business days. Refund is initiated within 5-7 business days to the original payment method.' },
    ],
  },
};

const InfoPage = ({ slug }: { slug: string }) => {
  const page = pages[slug];
  if (!page) return null;

  return (
    <PageWrapper>
      <div className="container max-w-3xl py-8 md:py-12">
        <BackButton label="Back" />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
          <div className="text-center space-y-2">
            <h1 className="font-display text-2xl md:text-3xl font-bold">{page.title}</h1>
            <p className="text-sm text-muted-foreground">Last updated: {page.updated}</p>
          </div>

          <div className="space-y-6">
            {page.sections.map((section, i) => (
              <motion.div key={section.title} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                className="bg-card rounded-xl border border-border p-5 md:p-6">
                <h2 className="font-display font-bold text-base mb-2">{section.title}</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">{section.content}</p>
              </motion.div>
            ))}
          </div>

          <div className="text-center text-sm text-muted-foreground bg-muted rounded-xl p-4">
            Have more questions? <a href="/contact" className="text-brand font-semibold hover:underline">Contact our support team</a>
          </div>
        </motion.div>
      </div>
    </PageWrapper>
  );
};

export default InfoPage;
