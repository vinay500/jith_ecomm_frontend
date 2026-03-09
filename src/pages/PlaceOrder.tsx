import { useNavigate } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useAdmin } from '@/context/AdminContext';
import PageWrapper from '@/components/PageWrapper';
import BackButton from '@/components/BackButton';
import CheckoutSteps from '@/components/CheckoutSteps';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { getExpectedDeliveryDate } from '@/utils/orderUtils';
import { sendSMS } from '@/services/smsService';

const PlaceOrder = () => {
  const navigate = useNavigate();
  const { items, totalPrice, totalSavings, deliveryCharge, grandTotal, clearCart } = useCart();
  const { user } = useAuth();
  const { placeNewOrder, generateNewOrderId } = useAdmin();
  const shipping = JSON.parse(localStorage.getItem('nc_shipping') || '{}');
  const paymentMethod = localStorage.getItem('nc_payment') || 'online';
  const expectedDelivery = getExpectedDeliveryDate();

  const placeOrder = () => {
    const orderId = generateNewOrderId();
    
    placeNewOrder({
      id: orderId,
      userId: user?.id || 'guest',
      items: items.map(({ product, quantity }) => ({
        productId: product.id,
        name: product.name,
        price: product.sellingPrice,
        quantity,
        image: product.image,
      })),
      totalPrice: grandTotal,
      shippingAddress: {
        fullName: shipping.fullName || shipping.name || '',
        address: shipping.address || '',
        city: shipping.city || '',
        state: shipping.state || '',
        pincode: shipping.pincode || '',
        phone: shipping.phone || '',
      },
      paymentMethod: paymentMethod as 'online' | 'cod',
      isPaid: paymentMethod === 'online',
      paidAt: paymentMethod === 'online' ? new Date().toISOString() : undefined,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    });

    toast.success(`Order ${orderId} placed successfully!`, { duration: 5000 });
    
    // Send order confirmation SMS
    sendSMS('order_placed', {
      customerName: user?.name || 'Customer',
      mobile: user?.phone || shipping.phone || '9876543210',
      orderId,
      amount: grandTotal,
      expectedDate: expectedDelivery.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }),
    });
    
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
      <div className="container max-w-3xl py-8 md:py-10">
        <BackButton label="Back to Payment" to="/payment" />
        <CheckoutSteps currentStep={4} />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4">
            <div className="bg-card rounded-xl border border-border p-5 space-y-2">
              <h2 className="font-display font-bold">Shipping</h2>
              <p className="text-sm text-muted-foreground">{shipping.fullName}, {shipping.address}, {shipping.city}, {shipping.state} - {shipping.pincode}</p>
              <p className="text-sm text-muted-foreground">Phone: {shipping.phone}</p>
              <p className="text-xs text-success font-medium">📅 Expected delivery by {expectedDelivery.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            </div>
            <div className="bg-card rounded-xl border border-border p-5 space-y-2">
              <h2 className="font-display font-bold">Payment</h2>
              <p className="text-sm text-muted-foreground capitalize">{paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment (Razorpay)'}</p>
            </div>
            <div className="bg-card rounded-xl border border-border p-5 space-y-3">
              <h2 className="font-display font-bold">Items ({items.length})</h2>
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

          <div className="bg-card rounded-xl border border-border p-5 space-y-3 h-fit sticky top-24">
            <h2 className="font-display font-bold">Order Summary</h2>
            <div className="text-sm space-y-2">
              <div className="flex justify-between"><span className="text-muted-foreground">Items</span><span>₹{totalPrice.toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span><span className={deliveryCharge === 0 ? 'text-success font-semibold' : ''}>{deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}</span></div>
              <div className="flex justify-between text-xs text-success"><span>You save</span><span>₹{totalSavings.toLocaleString()}</span></div>
              <div className="border-t border-border pt-2 flex justify-between font-bold">
                <span>Total</span><span className="font-display text-lg">₹{grandTotal.toLocaleString()}</span>
              </div>
            </div>
            <button onClick={placeOrder} className="w-full h-11 rounded-xl bg-brand text-primary-foreground font-semibold hover:bg-brand-dark transition-colors shadow-brand">
              {paymentMethod === 'cod' ? 'Place Order (COD)' : `Pay ₹${grandTotal.toLocaleString()} & Place Order`}
            </button>
          </div>
        </motion.div>
      </div>
    </PageWrapper>
  );
};

export default PlaceOrder;
