import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useCreateOrderMutation } from '../redux/api/orderApiSlice';
import { clearCartItems } from '../redux/slices/cartSlice';
import { toast } from 'react-hot-toast';
import { RootState } from '../redux/store';
import CheckoutSteps from '../components/CheckoutSteps';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Loader2, Package, Truck, CreditCard } from 'lucide-react';

const PlaceOrder = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const cart = useSelector((state: RootState) => state.cart);
    const { cartItems, shippingAddress, paymentMethod, itemsPrice, shippingPrice, taxPrice, totalPrice } = cart;

    const [createOrder, { isLoading }] = useCreateOrderMutation();

    const placeOrderHandler = async () => {
        try {
            const res = await createOrder({
                orderItems: cartItems.map(item => ({
                    name: item.name,
                    qty: item.qty,
                    image: item.image,
                    price: item.price,
                    product: item.id
                })),
                shippingAddress,
                paymentMethod,
                itemsPrice,
                shippingPrice,
                taxPrice,
                totalPrice,
            }).unwrap();

            dispatch(clearCartItems());
            navigate(`/order/${res.data._id}`);
            toast.success('Order placed successfully');
        } catch (err: any) {
            toast.error(err?.data?.error || err.error || 'Failed to place order');
        }
    };

    return (
        <div className='container mx-auto py-12 px-4'>
            <CheckoutSteps step1 step2 step3 step4 />

            <div className='grid grid-cols-1 md:grid-cols-3 gap-8'>
                <div className='md:col-span-2 space-y-6'>
                    <Card className="shadow-sm">
                        <CardHeader className='pb-3'>
                            <CardTitle className="text-xl flex items-center space-x-2">
                                <Truck className='text-[#E6CC00]' size={20} />
                                <span>Shipping Details</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className='text-sm text-gray-600'>
                            <p className='font-medium text-black mb-1'>{shippingAddress.address}, {shippingAddress.city}</p>
                            <p>{shippingAddress.postalCode}, {shippingAddress.country}</p>
                            <p className='mt-2'>Mobile: {shippingAddress.mobile}</p>
                        </CardContent>
                    </Card>

                    <Card className="shadow-sm">
                        <CardHeader className='pb-3'>
                            <CardTitle className="text-xl flex items-center space-x-2">
                                <CreditCard className='text-[#E6CC00]' size={20} />
                                <span>Payment Method</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className='text-sm text-gray-600'>
                            <span className='font-medium text-black'>{paymentMethod === 'Razorpay' ? 'Razorpay (Online)' : 'Cash on Delivery (COD)'}</span>
                        </CardContent>
                    </Card>

                    <Card className="shadow-sm">
                        <CardHeader className='pb-3'>
                            <CardTitle className="text-xl flex items-center space-x-2">
                                <Package className='text-[#E6CC00]' size={20} />
                                <span>Order Items</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {cartItems.length === 0 ? (
                                <p>Your cart is empty</p>
                            ) : (
                                <div className='divide-y'>
                                    {cartItems.map((item, index) => (
                                        <div key={index} className='py-4 flex items-center justify-between'>
                                            <div className='flex items-center space-x-4'>
                                                <img src={item.image} alt={item.name} className='w-16 h-16 object-cover rounded' />
                                                <div>
                                                    <Link to={`/product/${item.id}`} className='font-medium hover:text-[#E6CC00]'>
                                                        {item.name}
                                                    </Link>
                                                    <p className='text-sm text-gray-500'>{item.qty} x ₹{item.price}</p>
                                                </div>
                                            </div>
                                            <p className='font-bold'>₹{(item.qty * item.price).toFixed(2)}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <div>
                    <Card className="shadow-lg border-[#E6CC00]/20 sticky top-24">
                        <CardHeader className='bg-slate-50 border-b'>
                            <CardTitle className="text-xl text-center">Order Summary</CardTitle>
                        </CardHeader>
                        <CardContent className='pt-6 space-y-4 font-medium'>
                            <div className='flex justify-between'>
                                <span className='text-gray-600'>Subtotal</span>
                                <span>₹{itemsPrice}</span>
                            </div>
                            <div className='flex justify-between'>
                                <span className='text-gray-600'>Shipping</span>
                                <span>₹{shippingPrice}</span>
                            </div>
                            <div className='flex justify-between'>
                                <span className='text-gray-500 text-sm font-normal'>GST (18%)</span>
                                <span>₹{taxPrice}</span>
                            </div>
                            <Separator />
                            <div className='flex justify-between text-xl font-bold'>
                                <span>Total</span>
                                <span className='text-[#E6CC00]'>₹{totalPrice}</span>
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button
                                onClick={placeOrderHandler}
                                className='w-full bg-[#E6CC00] hover:bg-[#d4bd00] text-black font-bold py-6 text-xl shadow-lg shadow-yellow-200'
                                disabled={cartItems.length === 0 || isLoading}
                            >
                                {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : null}
                                Place Order
                            </Button>
                        </CardFooter>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default PlaceOrder;
