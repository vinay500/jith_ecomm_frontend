import { useNavigate } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import PageWrapper from '@/components/PageWrapper';
import BackButton from '@/components/BackButton';
import CheckoutSteps from '@/components/CheckoutSteps';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import api from '../services/api';
import { useState } from 'react';
import { Loader2 } from 'lucide-react';

declare global {
  interface Window {
    Razorpay: any;
  }
}

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const PlaceOrder = () => {
  const navigate = useNavigate();
  const { items, totalPrice, totalSavings, deliveryCharge, grandTotal, clearCart } = useCart();
  const { user } = useAuth();

  const [placing, setPlacing] = useState(false);

  const shipping = JSON.parse(localStorage.getItem('nc_shipping') || '{}');
  const paymentMethod = localStorage.getItem('nc_payment') || 'online';

  const placeOrder = async () => {
    if (!shipping.id) {
      toast.error('Please select a valid saved delivery address from your profile');
      navigate('/shipping');
      return;
    }

    setPlacing(true);
    try {
      const res = await api.post('/orders/checkout', {
        address_id: shipping.id,
        payment_method_name: paymentMethod === 'online' ? 'RAZORPAY' : 'COD'
      });

      if (res.data.success) {
        const { order, rzpOrderData, rzpKeyId } = res.data.data;

        if (paymentMethod === 'online' && rzpOrderData && rzpKeyId) {
          const resScript = await loadRazorpayScript();
          if (!resScript) {
            toast.error('Razorpay SDK failed to load. Are you online?');
            setPlacing(false);
            return;
          }

          const options = {
            key: rzpKeyId,
            amount: rzpOrderData.amount,
            currency: rzpOrderData.currency,
            name: "Sunbeam Shop Pro",
            description: "Order Payment",
            order_id: rzpOrderData.id,
            handler: async function (response: any) {
              try {
                const verifyRes = await api.post('/orders/verify-payment', {
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                  system_order_id: order.id
                });

                if (verifyRes.data.success) {
                  toast.success(`Payment verified! Order ${order.order_number} confirmed.`, { duration: 5000 });
                  clearCart();
                  localStorage.removeItem('nc_shipping');
                  localStorage.removeItem('nc_payment');
                  navigate(`/order/${order.id}`); // Or success page
                } else {
                  toast.error('Payment verification failed.');
                  // Navigate to pending order page or show retry
                  navigate(`/order/${order.id}`);
                }
              } catch (verifyErr: any) {
                toast.error(verifyErr.response?.data?.message || 'Payment verification failed.');
                navigate(`/order/${order.id}`); // Navigate so the user isn't stuck holding the items in cart. The order actually got saved in db as pending.
              }
            },
            prefill: {
              name: user?.name || shipping.fullName,
              email: user?.email || '',
              contact: user?.mobile || shipping.phone,
            },
            theme: {
              color: "#f97316" // brand color mapping
            },
            modal: {
              ondismiss: function () {
                toast.error('Payment cancelled. Your order is saved as pending.');
                clearCart();
                localStorage.removeItem('nc_shipping');
                localStorage.removeItem('nc_payment');
                navigate(`/order/${order.id}`);
              }
            }
          };

          const paymentObject = new window.Razorpay(options);
          paymentObject.open();

        } else {
          // COD Flow
          toast.success(`Order ${order.order_number} placed successfully!`, { duration: 5000 });
          clearCart();
          localStorage.removeItem('nc_shipping');
          localStorage.removeItem('nc_payment');
          navigate(`/order/${order.id}`);
        }
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      if (paymentMethod !== 'online') {
        setPlacing(false); // only remove loader if COD. If online, let Razorpay modal own the screen.
      }
    }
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
            <button disabled={placing} onClick={placeOrder} className="w-full h-11 rounded-xl bg-brand text-primary-foreground font-semibold flex items-center justify-center gap-2 hover:bg-brand-dark transition-colors shadow-brand disabled:opacity-50">
              {placing ? <Loader2 className="h-4 w-4 animate-spin" /> : paymentMethod === 'cod' ? 'Place Order (COD)' : `Pay ₹${grandTotal.toLocaleString()} & Place Order`}
            </button>
          </div>
        </motion.div>
      </div>
    </PageWrapper>
  );
};

export default PlaceOrder;
