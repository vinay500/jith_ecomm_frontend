import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, CreditCard, Eye, User, Phone } from 'lucide-react';
import api from '../../services/api';

const AdminPaymentList = () => {
    const [payments, setPayments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPayments = async () => {
            try {
                const res = await api.get('/payments');
                if (res.data.success) setPayments(res.data.data);
            } catch (err) {
                console.error('Failed to load all payments', err);
            } finally {
                setLoading(false);
            }
        };
        fetchPayments();
    }, []);

    if (loading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-brand" /></div>;

    return (
        <div className="p-4 md:p-6 lg:p-8 max-w-[1400px]">
            <div className="flex items-center gap-3 mb-6">
                <div className="h-10 w-10 rounded-xl bg-brand/10 flex items-center justify-center">
                    <CreditCard className="h-5 w-5 text-brand" />
                </div>
                <div>
                    <h1 className="font-display text-xl md:text-2xl font-bold">Customer Payments</h1>
                    <p className="text-xs text-muted-foreground">{payments.length} total transactions found</p>
                </div>
            </div>

            <div className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-border bg-muted/30">
                                <th className="text-left p-4 font-bold text-xs text-muted-foreground uppercase tracking-wider">Transaction ID</th>
                                <th className="text-left p-4 font-bold text-xs text-muted-foreground uppercase tracking-wider">Order No</th>
                                <th className="text-left p-4 font-bold text-xs text-muted-foreground uppercase tracking-wider">Customer</th>
                                <th className="text-left p-4 font-bold text-xs text-muted-foreground uppercase tracking-wider">Amount</th>
                                <th className="text-left p-4 font-bold text-xs text-muted-foreground uppercase tracking-wider">Status</th>
                                <th className="text-left p-4 font-bold text-xs text-muted-foreground uppercase tracking-wider">Date</th>
                                <th className="text-center p-4 font-bold text-xs text-muted-foreground uppercase tracking-wider">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {payments.map((p: any) => (
                                <tr key={p.id} className="hover:bg-muted/10 transition-colors">
                                    <td className="p-4">
                                        <span className="font-mono text-[10px] text-brand font-black bg-brand/5 px-2 py-1 rounded border border-brand/10 truncate max-w-[120px] block">
                                            {p.transaction_id || 'N/A'}
                                        </span>
                                    </td>
                                    <td className="p-4 font-bold text-xs">{p.Order?.order_number}</td>
                                    <td className="p-4">
                                        <div className="flex flex-col">
                                            <div className="flex items-center gap-1.5 font-bold text-sm">
                                                <User className="h-3 w-3 text-muted-foreground" />
                                                {p.Order?.User?.mobile_number || 'Unknown Customer'}
                                            </div>
                                            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                                                <Phone className="h-2.5 w-2.5" />
                                                {p.Order?.User?.mobile_number}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4 font-black">₹{parseFloat(p.amount).toLocaleString()}</td>
                                    <td className="p-4">
                                        <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase ${(p.PaymentStatus?.status_name === 'completed' || p.PaymentStatus?.status_name === 'captured') ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                            {p.PaymentStatus?.status_name}
                                        </span>
                                    </td>
                                    <td className="p-4 text-xs text-muted-foreground">
                                        {new Date(p.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                    </td>
                                    <td className="p-4 text-center">
                                        <Link to={`/payment-detail/${p.id}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand/5 text-brand text-xs font-bold hover:bg-brand/10 transition-colors">
                                            <Eye className="h-3.5 w-3.5" /> View Details
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                            {payments.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="p-12 text-center">
                                        <CreditCard className="h-10 w-10 mx-auto text-muted-foreground/20 mb-3" />
                                        <p className="text-muted-foreground font-medium">No transactions found</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminPaymentList;
