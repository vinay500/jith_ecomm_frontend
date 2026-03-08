import { useNavigate } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import PageWrapper from '@/components/PageWrapper';
import BackButton from '@/components/BackButton';
import CheckoutSteps from '@/components/CheckoutSteps';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const PlaceOrder = () => {
  const navigate = useNavigate();
  const { items, totalPrice, clearCart } = useCart();
  const shipping = JSON.parse(localStorage.getItem('nc_shipping') || '{}');
  const paymentMethod = localStorage.getItem('nc_payment') || 'online';
  const deliveryCharge = totalPrice >= 999 ? 0 : 49;

  const placeOrder = () => {
    const orderId = `ORD-${Date.now()}`;
    toast.success(`Order ${orderId} placed successfully!`);
    clearCart();
    localStorage.removeItem('nc_shipping');
    localStorage.removeItem('nc_payment');
    navigate(`/order/${orderId}`);
  };

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <PageWrapper>
      <div className="container max-w-3xl py-10">
        <BackButton label="Back to Payment" to="/payment" />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid md:grid-cols-3 gap-6">
          {/* Details */}
          <div className="md:col-span-2 space-y-4">
            <div className="bg-card rounded-xl border border-border p-5 space-y-2">
              <h2 className="font-display font-bold">Shipping</h2>
              <p className="text-sm text-muted-foreground">{shipping.fullName}, {shipping.address}, {shipping.city}, {shipping.state} - {shipping.pincode}</p>
              <p className="text-sm text-muted-foreground">Phone: {shipping.phone}</p>
            </div>
            <div className="bg-card rounded-xl border border-border p-5 space-y-2">
              <h2 className="font-display font-bold">Payment</h2>
              <p className="text-sm text-muted-foreground capitalize">{paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment (Razorpay)'}</p>
            </div>
            <div className="bg-card rounded-xl border border-border p-5 space-y-3">
              <h2 className="font-display font-bold">Items</h2>
              {items.map(({ product, quantity }) => (
                <div key={product.id} className="flex items-center gap-3">
                  <img src={product.image} alt={product.name} className="h-12 w-12 rounded-lg object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{product.name}</p>
                    <p className="text-xs text-muted-foreground">{quantity} × ₹{product.sellingPrice.toLocaleString()}</p>
                  </div>
                  <p className="text-sm font-bold">₹{(product.sellingPrice * quantity).toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Summary */}
          <div className="bg-card rounded-xl border border-border p-5 space-y-3 h-fit sticky top-24">
            <h2 className="font-display font-bold">Order Summary</h2>
            <div className="text-sm space-y-2">
              <div className="flex justify-between"><span className="text-muted-foreground">Items</span><span>₹{totalPrice.toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span><span className={deliveryCharge === 0 ? 'text-success font-semibold' : ''}>{deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}</span></div>
              <div className="border-t border-border pt-2 flex justify-between font-bold">
                <span>Total</span><span className="font-display text-lg">₹{(totalPrice + deliveryCharge).toLocaleString()}</span>
              </div>
            </div>
            <button onClick={placeOrder} className="w-full h-11 rounded-xl bg-brand text-primary-foreground font-semibold hover:bg-brand-dark transition-colors shadow-brand">
              Place Order
            </button>
          </div>
        </motion.div>
      </div>
    </PageWrapper>
  );
};

export default PlaceOrder;
