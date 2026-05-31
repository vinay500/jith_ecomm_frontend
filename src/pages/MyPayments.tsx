import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, CreditCard, ChevronRight } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import api from '../services/api';

const MyPayments = () => {
    const [payments, setPayments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPayments = async () => {
            try {
                const res = await api.get('/payments/mypayments');
                if (res.data.success) setPayments(res.data.data);
            } catch (err) {
                console.error('Failed to load payments', err);
            } finally {
                setLoading(false);
            }
        };
        fetchPayments();
    }, []);

    return (
        <div className="min-h-screen flex flex-col bg-[#fafafa]">
            <Navbar />
            <main className="container flex-1 py-8">
                <h1 className="font-display text-xl md:text-2xl font-bold mb-6">My Payments</h1>

                {loading ? (
                    <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-brand" /></div>
                ) : payments.length === 0 ? (
                    <div className="text-center py-20 bg-card rounded-2xl border border-border shadow-sm">
                        <CreditCard className="h-12 w-12 mx-auto text-muted-foreground/30 mb-3" />
                        <p className="font-display font-bold text-lg">No payments found</p>
                        <p className="text-sm text-muted-foreground mt-1">Your transaction history will appearing here</p>
                        <Link to="/" className="inline-block mt-4 px-6 py-2.5 rounded-xl bg-brand text-primary-foreground font-semibold text-sm shadow-brand">Shop Now</Link>
                    </div>
                ) : (
                    <div className="grid gap-3">
                        {payments.map((p: any) => (
                            <div key={p.id} className="bg-card rounded-2xl border border-border p-5 hover:shadow-card-hover transition-all group">
                                <div className="flex items-center justify-between gap-4">
                                    <div className="flex items-start gap-4">
                                        <div className="h-10 w-10 rounded-xl bg-brand/10 flex items-center justify-center shrink-0">
                                            <CreditCard className="h-5 w-5 text-brand" />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <p className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider">{p.transaction_id || 'ID Pending'}</p>
                                                <span className={`text-[9px] font-black px-2 py-0.5 rounded-md uppercase ${(p.PaymentStatus?.status_name === 'completed' || p.PaymentStatus?.status_name === 'captured') ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                                    {p.PaymentStatus?.status_name}
                                                </span>
                                            </div>
                                            <p className="text-base font-bold mt-0.5">₹{parseFloat(p.amount).toLocaleString()}</p>
                                            <p className="text-xs text-muted-foreground mt-1">
                                                For Order <span className="font-bold text-foreground">{p.Order?.order_number}</span> • {new Date(p.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </p>
                                        </div>
                                    </div>
                                    <Link to={`/payment-detail/${p.id}`} className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground group-hover:text-brand">
                                        <ChevronRight className="h-5 w-5" />
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
            <Footer />
        </div>
    );
};

export default MyPayments;
