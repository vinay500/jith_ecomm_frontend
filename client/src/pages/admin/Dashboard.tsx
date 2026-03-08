import { useGetStatsQuery } from '../../redux/api/dashboardApiSlice';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, DollarSign, ShoppingBag, Users, AlertTriangle, TrendingUp } from 'lucide-react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

const AdminDashboard = () => {
    // Using a separate dashboardApiSlice (will create next)
    const { data: statsResponse, isLoading, error } = useGetStatsQuery({});
    const stats = statsResponse?.data;

    const chartData = {
        labels: stats?.salesOverTime?.map((s: any) => s._id) || [],
        datasets: [
            {
                label: 'Revenue (₹)',
                data: stats?.salesOverTime?.map((s: any) => s.revenue) || [],
                borderColor: '#E6CC00',
                backgroundColor: 'rgba(230, 204, 0, 0.1)',
                fill: true,
                tension: 0.4,
            },
        ],
    };

    if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-[#E6CC00]" size={48} /></div>;

    return (
        <div className='p-6 space-y-8'>
            <div className='flex justify-between items-center'>
                <h1 className='text-3xl font-bold'>Admin Dashboard</h1>
                <div className='text-sm text-gray-500'>Welcome back, Seller Central</div>
            </div>

            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
                <StatCard title="Total Revenue" value={`₹${stats?.revenue?.toLocaleString()}`} icon={<DollarSign size={20} />} color="bg-green-100 text-green-700" />
                <StatCard title="Total Orders" value={stats?.orders} icon={<ShoppingBag size={20} />} color="bg-blue-100 text-blue-700" />
                <StatCard title="Customers" value={stats?.users} icon={<Users size={20} />} color="bg-purple-100 text-purple-700" />
                <StatCard title="Low Stock Alerts" value={stats?.lowStock} icon={<AlertTriangle size={20} />} color="bg-red-100 text-red-700" />
            </div>

            <div className='grid grid-cols-1 lg:grid-cols-3 gap-8'>
                <Card className='lg:col-span-2 shadow-sm border-none bg-slate-50/50'>
                    <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                            <TrendingUp className="text-[#E6CC00]" />
                            <span>Revenue Overview (Last 7 Days)</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                        <Line data={chartData} options={{ maintainAspectRatio: false }} />
                    </CardContent>
                </Card>

                <Card className='shadow-sm border-none bg-slate-50/50'>
                    <CardHeader>
                        <CardTitle>Quick Links</CardTitle>
                    </CardHeader>
                    <CardContent className='flex flex-col space-y-4'>
                        <Link to="/admin/productlist" className='p-4 bg-white rounded-lg border hover:border-[#E6CC00] transition-all flex items-center justify-between font-medium group'>
                            <span>Manage Products</span>
                            <TrendingUp size={16} className='text-transparent group-hover:text-[#E6CC00]' />
                        </Link>
                        <Link to="/admin/orderlist" className='p-4 bg-white rounded-lg border hover:border-[#E6CC00] transition-all flex items-center justify-between font-medium group'>
                            <span>Manage Orders</span>
                            <TrendingUp size={16} className='text-transparent group-hover:text-[#E6CC00]' />
                        </Link>
                        <Link to="/admin/purchaselist" className='p-4 bg-white rounded-lg border hover:border-[#E6CC00] transition-all flex items-center justify-between font-medium group'>
                            <span>Purchase Management</span>
                            <TrendingUp size={16} className='text-transparent group-hover:text-[#E6CC00]' />
                        </Link>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

const StatCard = ({ title, value, icon, color }: any) => (
    <Card className="border-none shadow-sm overflow-hidden group hover:shadow-md transition-all">
        <CardContent className="p-6">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
                    <p className="text-2xl font-bold">{value}</p>
                </div>
                <div className={`p-3 rounded-full ${color}`}>
                    {icon}
                </div>
            </div>
        </CardContent>
    </Card>
);

const Link = ({ to, children, className }: any) => {
    const navigate = useNavigate();
    return <div onClick={() => navigate(to)} className={`cursor-pointer ${className}`}>{children}</div>;
};

import { useNavigate } from 'react-router-dom';

export default AdminDashboard;
