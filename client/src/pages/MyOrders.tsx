import { useGetMyOrdersQuery } from '../redux/api/orderApiSlice';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Package, Eye, CheckCircle, Clock } from 'lucide-react';
import { Badge } from "@/components/ui/badge";

const MyOrders = () => {
    const { data: ordersResponse, isLoading, error } = useGetMyOrdersQuery({});
    const orders = ordersResponse?.data;
    const navigate = useNavigate();

    if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-[#E6CC00]" size={48} /></div>;

    return (
        <div className='container mx-auto py-12 px-4'>
            <div className='flex items-center space-x-4 mb-8'>
                <div className='p-3 bg-yellow-50 rounded-2xl'>
                    <Package className='text-[#E6CC00]' size={32} />
                </div>
                <div>
                    <h1 className='text-3xl font-bold'>My Orders</h1>
                    <p className='text-gray-500'>Track and manage your recent purchases</p>
                </div>
            </div>

            {!orders || orders.length === 0 ? (
                <div className='text-center py-20 bg-white rounded-2xl border border-dashed'>
                    <Package size={64} className='mx-auto text-gray-200 mb-4' />
                    <h3 className='text-xl font-medium text-gray-400'>No orders found</h3>
                    <Button onClick={() => navigate('/')} className='mt-4 bg-[#E6CC00] text-black hover:bg-[#d4bd00] font-bold'>
                        Start Shopping
                    </Button>
                </div>
            ) : (
                <div className='bg-white rounded-2xl shadow-sm border overflow-hidden'>
                    <Table>
                        <TableHeader className='bg-slate-50'>
                            <TableRow>
                                <TableHead className='font-bold'>ORDER ID</TableHead>
                                <TableHead className='font-bold'>DATE</TableHead>
                                <TableHead className='font-bold'>TOTAL</TableHead>
                                <TableHead className='font-bold'>PAID</TableHead>
                                <TableHead className='font-bold'>STATUS</TableHead>
                                <TableHead className='font-bold text-center'>ACTION</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {orders.map((order: any) => (
                                <TableRow key={order._id} className='hover:bg-slate-50/50 transition-colors'>
                                    <TableCell className='font-mono text-xs text-gray-400'>{order._id}</TableCell>
                                    <TableCell className='font-medium'>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                                    <TableCell className='font-bold'>₹{order.totalPrice.toFixed(2)}</TableCell>
                                    <TableCell>
                                        {order.isPaid ? (
                                            <Badge className='bg-green-100 text-green-700 hover:bg-green-100 border-none'>
                                                <CheckCircle size={12} className='mr-1' /> Paid
                                            </Badge>
                                        ) : (
                                            <Badge className='bg-red-100 text-red-700 hover:bg-red-100 border-none'>
                                                <Clock size={12} className='mr-1' /> Pending
                                            </Badge>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className='capitalize border-[#E6CC00] text-[#E6CC00] bg-yellow-50/30'>
                                            {order.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className='text-center'>
                                        <Button
                                            variant='ghost'
                                            size='sm'
                                            onClick={() => navigate(`/order/${order._id}`)}
                                            className='text-[#E6CC00] hover:bg-yellow-50'
                                        >
                                            <Eye size={16} className='mr-1' /> Details
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}
        </div>
    );
};

export default MyOrders;
