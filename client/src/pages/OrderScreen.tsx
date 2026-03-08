import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useGetOrderDetailsQuery, useVerifyPaymentMutation } from '../redux/api/orderApiSlice';
import { toast } from 'react-hot-toast';
import { RootState } from '../redux/store';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Loader2, Package, Truck, CreditCard, ShoppingBag } from 'lucide-react';

declare global {
    interface Window {
        Razorpay: any;
    }
}

const OrderScreen = () => {
    const { id: orderId } = useParams();
    const { data: orderResponse, isLoading, error, refetch } = useGetOrderDetailsQuery(orderId);
    const [verifyPayment, { isLoading: isVerifying }] = useVerifyPaymentMutation();
    const { userInfo } = useSelector((state: RootState) => state.auth);

    const order = orderResponse?.data;

    useEffect(() => {
        // Dynamically load Razorpay script
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        document.body.appendChild(script);
        return () => {
            document.body.removeChild(script);
        };
    }, []);

    const openRazorpayHandler = () => {
        if (!order) return;

        const options = {
            key: import.meta.env.VITE_RAZORPAY_KEY || 'rzp_test_placeholder', // Should be from env
            amount: order.totalPrice * 100,
            currency: "INR",
            name: "NC Techvastra",
            description: `Order #${order._id}`,
            order_id: order.paymentResult?.id,
            handler: async (response: any) => {
                try {
                    await verifyPayment({
                        orderId: order._id,
                        razorpayPaymentId: response.razorpay_payment_id,
                        razorpayOrderId: response.razorpay_order_id,
                        razorpaySignature: response.razorpay_signature,
                    }).unwrap();
                    toast.success('Payment successful!');
                    refetch();
                } catch (err: any) {
                    toast.error(err?.data?.error || 'Payment verification failed');
                }
            },
            prefill: {
                name: userInfo.name,
                email: userInfo.email,
                contact: order.shippingAddress.mobile,
            },
            theme: { color: "#E6CC00" },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
    };

    if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-[#E6CC00]" size={48} /></div>;
    if (error) return <div className="text-center py-20 text-red-500">Error loading order</div>;
    if (!order) return null;

    return (
        <div className='container mx-auto py-12 px-4'>
            <div className='flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4'>
                <div>
                    <h1 className='text-3xl font-bold mb-2'>Order Details</h1>
                    <p className='text-gray-500 font-mono text-sm'>Order ID: {order._id}</p>
                </div>
                <div className='flex flex-wrap gap-2'>
                    <Badge className={order.isPaid ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>
                        {order.isPaid ? `Paid on ${new Date(order.paidAt).toLocaleDateString()}` : 'Not Paid'}
                    </Badge>
                    <Badge className={order.isDelivered ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}>
                        Status: {order.status}
                    </Badge>
                </div>
            </div>

            <div className='grid grid-cols-1 md:grid-cols-3 gap-8'>
                <div className='md:col-span-2 space-y-6'>
                    <Card className="shadow-sm">
                        <CardHeader className='pb-3'>
                            <CardTitle className="text-xl flex items-center space-x-2">
                                <Truck className='text-[#E6CC00]' size={20} />
                                <span>Shipping Info</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className='text-sm text-gray-600 space-y-2'>
                            <p><span className='font-bold text-black'>Customer:</span> {order.user.name} ({order.user.email})</p>
                            <p><span className='font-bold text-black'>Address:</span> {order.shippingAddress.address}, {order.shippingAddress.city}, {order.shippingAddress.postalCode}, {order.shippingAddress.country}</p>
                            <p><span className='font-bold text-black'>Mobile:</span> {order.shippingAddress.mobile}</p>
                            {order.isDelivered ? (
                                <div className='bg-green-50 text-green-700 p-3 rounded-md mt-2'>Delivered on {new Date(order.deliveredAt).toLocaleDateString()}</div>
                            ) : (
                                <div className='bg-blue-50 text-blue-700 p-3 rounded-md mt-2'>Delivery Pending</div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="shadow-sm">
                        <CardHeader className='pb-3'>
                            <CardTitle className="text-xl flex items-center space-x-2">
                                <CreditCard className='text-[#E6CC00]' size={20} />
                                <span>Payment Status</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className='text-sm text-gray-600 space-y-2'>
                            <p><span className='font-bold text-black'>Method:</span> {order.paymentMethod}</p>
                            {order.isPaid ? (
                                <div className='bg-green-50 text-green-700 p-3 rounded-md mt-2'>Order Paid</div>
                            ) : (
                                <div className='bg-red-50 text-red-700 p-3 rounded-md mt-2 font-bold'>Awaiting Payment</div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="shadow-sm">
                        <CardHeader className='pb-3'>
                            <CardTitle className="text-xl flex items-center space-x-2">
                                <ShoppingBag className='text-[#E6CC00]' size={20} />
                                <span>Order Items</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className='divide-y'>
                                {order.orderItems.map((item: any, index: number) => (
                                    <div key={index} className='py-4 flex items-center justify-between'>
                                        <div className='flex items-center space-x-4'>
                                            <img src={item.image} alt={item.name} className='w-16 h-16 object-cover rounded' />
                                            <div>
                                                <Link to={`/product/${item.product}`} className='font-medium hover:text-[#E6CC00]'>
                                                    {item.name}
                                                </Link>
                                                <p className='text-sm text-gray-500'>{item.qty} x ₹{item.price}</p>
                                            </div>
                                        </div>
                                        <p className='font-bold'>₹{(item.qty * item.price).toFixed(2)}</p>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div>
                    <Card className="shadow-lg border-[#E6CC00]/20 sticky top-24">
                        <CardHeader className='bg-slate-50 border-b'>
                            <CardTitle className="text-xl text-center">Summary</CardTitle>
                        </CardHeader>
                        <CardContent className='pt-6 space-y-4 font-medium'>
                            <div className='flex justify-between'>
                                <span className='text-gray-600'>Items</span>
                                <span>₹{order.itemsPrice.toFixed(2)}</span>
                            </div>
                            <div className='flex justify-between'>
                                <span className='text-gray-600'>Shipping</span>
                                <span>₹{order.shippingPrice.toFixed(2)}</span>
                            </div>
                            <div className='flex justify-between'>
                                <span className='text-gray-500 text-sm font-normal'>GST (18%)</span>
                                <span>₹{order.taxPrice.toFixed(2)}</span>
                            </div>
                            <Separator />
                            <div className='flex justify-between text-xl font-bold'>
                                <span>Total</span>
                                <span className='text-[#E6CC00]'>₹{order.totalPrice.toFixed(2)}</span>
                            </div>
                        </CardContent>
                        <CardFooter>
                            {!order.isPaid && order.paymentMethod === 'Razorpay' && (
                                <Button
                                    onClick={openRazorpayHandler}
                                    className='w-full bg-[#E6CC00] hover:bg-[#d4bd00] text-black font-bold py-6 text-xl shadow-lg'
                                    disabled={isVerifying}
                                >
                                    {isVerifying && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                                    Pay Now
                                </Button>
                            )}
                            {order.isPaid && (
                                <div className='w-full text-center p-3 bg-green-100 text-green-700 rounded-lg font-bold'>
                                    PAYMENT COMPLETE
                                </div>
                            )}
                        </CardFooter>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default OrderScreen;
