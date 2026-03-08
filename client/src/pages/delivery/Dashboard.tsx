import { useGetOrdersQuery, useUpdateOrderStatusMutation } from '../../redux/api/orderApiSlice';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { RootState } from '../../redux/store';
import { toast } from 'react-hot-toast';
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Truck, CheckCircle, Navigation, MapPin, Phone } from 'lucide-react';

const DeliveryDashboard = () => {
    const navigate = useNavigate();
    const { userInfo } = useSelector((state: RootState) => state.auth);
    const { data: ordersResponse, isLoading, refetch } = useGetOrdersQuery({});
    const [updateStatus, { isLoading: isUpdating }] = useUpdateOrderStatusMutation();

    // Filter orders assigned to this delivery boy or just show all pending delivery for now (simulated assignment)
    const orders = ordersResponse?.data?.filter((o: any) =>
        o.status !== 'Delivered' && o.status !== 'Cancelled' && o.status !== 'Returned'
    );

    const statusHandler = async (id: string, status: string) => {
        try {
            await updateStatus({ id, status }).unwrap();
            toast.success(`Order marked as ${status}`);
            refetch();
        } catch (err: any) {
            toast.error(err?.data?.error || err.error);
        }
    };

    if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-[#E6CC00]" size={48} /></div>;

    return (
        <div className='p-6 space-y-8'>
            <div className='flex justify-between items-center'>
                <h1 className='text-3xl font-bold'>Delivery Dashboard</h1>
                <Badge className='bg-[#E6CC00] text-black hover:bg-[#d4bd00] border-none px-4 py-1'>
                    Active Personnel: {userInfo.name}
                </Badge>
            </div>

            <div className='grid grid-cols-1 gap-6'>
                {orders?.length === 0 ? (
                    <Card className='text-center py-20 bg-slate-50 border-dashed border-2'>
                        <CardContent>
                            <Truck size={48} className='mx-auto text-gray-300 mb-4' />
                            <p className='text-gray-500 font-medium'>No active deliveries assigned to you.</p>
                        </CardContent>
                    </Card>
                ) : (
                    orders?.map((order: any) => (
                        <Card key={order._id} className='shadow-md border-l-4 border-l-[#E6CC00] overflow-hidden'>
                            <CardHeader className='pb-2 flex flex-row justify-between items-start bg-slate-50/50'>
                                <div>
                                    <CardTitle className="text-lg font-mono text-gray-400"># {order._id.substring(order._id.length - 8)}</CardTitle>
                                    <p className='text-sm font-bold text-gray-700 mt-1'>{order.user?.name}</p>
                                </div>
                                <Badge className='bg-blue-100 text-blue-700 border-none'>{order.status}</Badge>
                            </CardHeader>
                            <CardContent className='pt-4 pb-4'>
                                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                                    <div className='space-y-3 font-medium'>
                                        <div className='flex items-start space-x-2'>
                                            <MapPin className='text-[#E6CC00] mt-1 shrink-0' size={18} />
                                            <span className='text-sm'>{order.shippingAddress.address}, {order.shippingAddress.city}, {order.shippingAddress.postalCode}</span>
                                        </div>
                                        <div className='flex items-center space-x-2'>
                                            <Phone className='text-green-600 shrink-0' size={18} />
                                            <span className='text-sm'>{order.shippingAddress.mobile}</span>
                                        </div>
                                    </div>
                                    <div className='flex flex-col justify-center space-y-2 md:items-end'>
                                        <div className='text-right mb-2'>
                                            <span className='text-xs text-gray-400 block'>Total Amount</span>
                                            <span className='text-xl font-bold text-black'>₹{order.totalPrice.toFixed(2)}</span>
                                            {order.paymentMethod === 'COD' && <Badge className='ml-2 bg-orange-100 text-orange-700 border-none'>COD (Collect Cash)</Badge>}
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                            <div className='bg-slate-50 p-4 border-t flex flex-wrap gap-2'>
                                {order.status === 'Confirmed' && (
                                    <Button onClick={() => statusHandler(order._id, 'Shipped')} variant='outline' size='sm' className='border-blue-500 text-blue-600 hover:bg-blue-50'>
                                        Mark Shipped
                                    </Button>
                                )}
                                {order.status === 'Shipped' && (
                                    <Button onClick={() => statusHandler(order._id, 'Out For Delivery')} variant='outline' size='sm' className='border-[#E6CC00] text-[#E6CC00] hover:bg-yellow-50'>
                                        Mark Out For Delivery
                                    </Button>
                                )}
                                {order.status === 'Out For Delivery' && (
                                    <Button onClick={() => statusHandler(order._id, 'Delivered')} className='bg-green-600 text-white hover:bg-green-700 font-bold'>
                                        <CheckCircle className='mr-2' size={16} /> Confirm Delivered
                                    </Button>
                                )}
                                <Button variant='ghost' size='sm' onClick={() => navigate(`/order/${order._id}`)}>
                                    <Navigation size={16} className='mr-1' /> View Route
                                </Button>
                            </div>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
};

export default DeliveryDashboard;
