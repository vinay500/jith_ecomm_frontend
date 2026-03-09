import { useGetOrdersQuery, useUpdateOrderStatusMutation } from '../../redux/api/orderApiSlice';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Eye, Truck, CheckCircle, Package } from 'lucide-react';
import { Badge } from "@/components/ui/badge";

const OrderList = () => {
    const { data: ordersResponse, isLoading, error } = useGetOrdersQuery({});
    const orders = ordersResponse?.data;
    const navigate = useNavigate();

    if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-[#E6CC00]" size={48} /></div>;

    return (
        <div className='p-6 space-y-6'>
            <div className='flex justify-between items-center'>
                <h1 className='text-3xl font-bold'>Manage Orders</h1>
            </div>

            <div className='bg-white rounded-xl shadow-sm border overflow-hidden'>
                <Table>
                    <TableHeader className='bg-slate-50'>
                        <TableRow>
                            <TableHead className='font-bold'>ORDER ID</TableHead>
                            <TableHead className='font-bold'>USER</TableHead>
                            <TableHead className='font-bold'>DATE</TableHead>
                            <TableHead className='font-bold'>TOTAL</TableHead>
                            <TableHead className='font-bold'>PAID</TableHead>
                            <TableHead className='font-bold'>DELIVERED</TableHead>
                            <TableHead className='font-bold text-center'>ACTIONS</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {orders?.map((order: any) => (
                            <TableRow key={order._id} className='hover:bg-slate-50/50'>
                                <TableCell className='font-mono text-xs'>{order._id}</TableCell>
                                <TableCell>{order.user && order.user.name}</TableCell>
                                <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                                <TableCell className='font-bold'>₹{order.totalPrice.toFixed(2)}</TableCell>
                                <TableCell>
                                    {order.isPaid ? (
                                        <Badge className='bg-green-100 text-green-700 hover:bg-green-100 border-none'>
                                            <CheckCircle size={12} className='mr-1' /> {new Date(order.paidAt).toLocaleDateString()}
                                        </Badge>
                                    ) : (
                                        <Badge className='bg-red-100 text-red-700 hover:bg-red-100 border-none'>Pending</Badge>
                                    )}
                                </TableCell>
                                <TableCell>
                                    {order.isDelivered ? (
                                        <Badge className='bg-green-100 text-green-700 hover:bg-green-100 border-none'>
                                            <Truck size={12} className='mr-1' /> {new Date(order.deliveredAt).toLocaleDateString()}
                                        </Badge>
                                    ) : (
                                        <Badge className='bg-blue-100 text-blue-700 hover:bg-blue-100 border-none'>{order.status}</Badge>
                                    )}
                                </TableCell>
                                <TableCell>
                                    <div className='flex justify-center'>
                                        <Button
                                            variant='outline'
                                            size='sm'
                                            onClick={() => navigate(`/order/${order._id}`)}
                                            className='hover:bg-[#E6CC00] hover:text-black transition-all'
                                        >
                                            <Eye className='mr-1 h-3 w-3' /> Details
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
};

export default OrderList;
