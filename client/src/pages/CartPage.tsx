import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart, removeFromCart } from '../redux/slices/cartSlice';
import { RootState } from '../redux/store';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight } from 'lucide-react';
import { toast } from 'react-hot-toast';

const CartPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const cart = useSelector((state: RootState) => state.cart);
  const { cartItems, itemsPrice } = cart;

  const addToCartHandler = (item: any, qty: number) => {
    dispatch(addToCart({ ...item, qty }));
  };

  const removeFromCartHandler = (id: string) => {
    dispatch(removeFromCart(id));
    toast.success('Removed from cart');
  };

  const checkoutHandler = () => {
    navigate('/login?redirect=/shipping');
  };

  return (
    <div className='container mx-auto py-12 px-4'>
      <div className='flex items-center space-x-4 mb-10'>
        <div className='p-3 bg-yellow-50 rounded-2xl'>
          <ShoppingBag className='text-[#E6CC00]' size={32} />
        </div>
        <h1 className='text-4xl font-black tracking-tight'>Shopping Cart</h1>
      </div>

      {cartItems.length === 0 ? (
        <Card className='border-dashed border-2 bg-slate-50/50 py-20 text-center rounded-[32px]'>
          <CardContent className='space-y-6'>
            <div className='w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm'>
              <ShoppingBag size={40} className='text-gray-200' />
            </div>
            <div className='space-y-2'>
              <h3 className='text-2xl font-bold text-gray-400'>Your cart is empty</h3>
              <p className='text-gray-400 max-w-xs mx-auto text-sm'>Looks like you haven't added anything to your cart yet.</p>
            </div>
            <Button onClick={() => navigate('/')} className='bg-[#E6CC00] text-black font-bold h-12 px-10 rounded-xl hover:bg-[#d4bd00] transition-all shadow-lg shadow-yellow-100'>
              Explore Products
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className='grid grid-cols-1 lg:grid-cols-3 gap-10 items-start'>
          <div className='lg:col-span-2 space-y-4'>
            {cartItems.map((item) => (
              <Card key={item.id} className='border-none shadow-sm hover:shadow-md transition-shadow overflow-hidden rounded-2xl'>
                <CardContent className='p-4 sm:p-6'>
                  <div className='flex flex-col sm:flex-row items-center gap-6'>
                    <div className='w-24 h-24 shrink-0 rounded-2xl overflow-hidden bg-slate-50 border'>
                      <img src={item.image} alt={item.name} className='w-full h-full object-cover' />
                    </div>

                    <div className='flex-1 space-y-1 text-center sm:text-left'>
                      <Link to={`/product/${item.id}`} className='font-bold text-lg hover:text-[#E6CC00] transition-colors line-clamp-1'>
                        {item.name}
                      </Link>
                      <p className='text-[#E6CC00] font-black text-xl'>₹{item.price.toLocaleString()}</p>
                    </div>

                    <div className='flex items-center space-x-4 bg-slate-50 p-1 rounded-xl border'>
                      <Button
                        variant='ghost'
                        size='icon'
                        className='h-8 w-8 rounded-lg text-gray-500 hover:text-black'
                        disabled={item.qty <= 1}
                        onClick={() => addToCartHandler(item, item.qty - 1)}
                      >
                        <Minus size={14} />
                      </Button>
                      <span className='font-bold w-4 text-center'>{item.qty}</span>
                      <Button
                        variant='ghost'
                        size='icon'
                        className='h-8 w-8 rounded-lg text-gray-500 hover:text-black'
                        disabled={item.qty >= item.countInStock}
                        onClick={() => addToCartHandler(item, item.qty + 1)}
                      >
                        <Plus size={14} />
                      </Button>
                    </div>

                    <Button
                      variant='ghost'
                      size='icon'
                      onClick={() => removeFromCartHandler(item.id)}
                      className='text-red-400 hover:text-red-600 hover:bg-red-50'
                    >
                      <Trash2 size={20} />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className='shadow-xl border-none rounded-[32px] overflow-hidden sticky top-24'>
            <div className='bg-black text-white p-6'>
              <h2 className='text-xl font-black tracking-wider uppercase'>Order Summary</h2>
            </div>
            <CardContent className='p-8 space-y-6'>
              <div className='flex justify-between items-center text-gray-500 font-bold'>
                <span>Subtotal ({cartItems.reduce((acc, item) => acc + item.qty, 0)} items)</span>
                <span>₹{itemsPrice}</span>
              </div>
              <div className='flex justify-between items-center text-gray-500 font-bold'>
                <span>Shipping</span>
                <span className='text-green-600'>FREE</span>
              </div>
              <Separator className='bg-slate-100' />
              <div className='flex justify-between items-end'>
                <span className='font-bold text-gray-400 text-sm'>TOTAL AMOUNT</span>
                <span className='text-3xl font-black text-black'>₹{itemsPrice}</span>
              </div>

              <Button
                onClick={checkoutHandler}
                className='w-full h-16 bg-[#E6CC00] hover:bg-[#d4bd00] text-black font-black text-xl rounded-2xl shadow-xl shadow-yellow-100 transition-all active:scale-95 group'
              >
                CHECKOUT NOW <ArrowRight className='ml-2 group-hover:translate-x-1 transition-transform' />
              </Button>

              <p className='text-center text-[10px] text-gray-400 font-bold uppercase tracking-widest'>
                Safe & Secure Payments via Razorpay
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default CartPage;
