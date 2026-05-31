import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Loader2, ArrowLeft, CreditCard, ExternalLink, Calendar, Hash, CheckCircle2, Clock, X } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import api from '../services/api';

const PaymentScreen = () => {
    const { id } = useParams<{ id: string }>();
    const [payment, setPayment] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchPayment = async () => {
            try {
                const res = await api.get(`/payments/${id}`);
                if (res.data.success) {
                    setPayment(res.data.data);
                } else {
                    setError(res.data.message || 'Payment not found');
                }
            } catch (err: any) {
                console.error('Failed to load payment details', err);
                setError(err?.response?.data?.error || err?.response?.data?.message || 'Failed to load payment details');
            } finally {
                setLoading(false);
            }
        };
        fetchPayment();
    }, [id]);

    const statusColor: Record<string, string> = {
        captured: 'bg-green-100 text-green-700 font-bold border border-green-200',
        completed: 'bg-green-100 text-green-700 font-bold border border-green-200',
        pending: 'bg-yellow-100 text-yellow-700 font-bold border border-yellow-200',
        failed: 'bg-red-100 text-red-700 font-bold border border-red-200',
    };

    const paymentStatus = payment?.PaymentStatus?.status_name || 'unknown';

    return (
        <div className="min-h-screen flex flex-col bg-[#fafafa]">
            <Navbar />
            <main className="container flex-1 py-12">
                <div className="max-w-xl mx-auto">
                    <Link to="/mypayments" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-brand mb-8 group w-fit">
                        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> Back to Payment History
                    </Link>

                    {loading ? (
                        <div className="flex justify-center py-20"><Loader2 className="h-10 w-10 animate-spin text-brand" /></div>
                    ) : error ? (
                        <div className="text-center py-20 bg-card rounded-3xl border border-destructive/20 shadow-sm">
                            <div className="h-16 w-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                <X className="h-8 w-8 text-destructive" />
                            </div>
                            <p className="font-bold text-lg text-destructive">Error Loading Payment</p>
                            <p className="text-sm text-muted-foreground mt-2">{error}</p>
                            <Link to="/mypayments" className="inline-block mt-6 text-brand font-bold hover:underline">Return to History</Link>
                        </div>
                    ) : !payment ? (
                        <div className="text-center py-20 bg-card rounded-3xl border border-border shadow-sm">
                            <CreditCard className="h-12 w-12 mx-auto text-muted-foreground/20 mb-3" />
                            <p className="font-bold text-lg">Payment information not found</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <div className="bg-card rounded-3xl border border-border shadow-premium overflow-hidden">
                                <div className="bg-brand/5 p-8 text-center border-b border-border">
                                    <div className="h-16 w-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-4 border border-brand/10">
                                        <CreditCard className="h-8 w-8 text-brand" />
                                    </div>
                                    <p className="text-sm font-medium text-brand uppercase tracking-widest mb-1">Transaction Details</p>
                                    <h1 className="text-3xl font-black">₹{parseFloat(payment.amount).toLocaleString()}</h1>
                                    <div className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs uppercase tracking-tighter shadow-sm bg-white border border-border">
                                        <span className={`h-2 w-2 rounded-full ${paymentStatus === 'captured' ? 'bg-green-500' : 'bg-yellow-500'}`} />
                                        Status: <span className="font-bold">{paymentStatus}</span>
                                    </div>
                                </div>

                                <div className="p-8 space-y-6">
                                    <div className="grid grid-cols-1 gap-6">
                                        <div className="flex items-center justify-between group">
                                            <div className="flex items-center gap-3">
                                                <div className="h-9 w-9 bg-muted rounded-xl flex items-center justify-center text-muted-foreground group-hover:bg-brand/10 group-hover:text-brand transition-colors">
                                                    <Hash className="h-4 w-4" />
                                                </div>
                                                <div>
                                                    <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Transaction ID</p>
                                                    <p className="font-mono text-sm font-bold">{payment.transaction_id || 'N/A'}</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between group">
                                            <div className="flex items-center gap-3">
                                                <div className="h-9 w-9 bg-muted rounded-xl flex items-center justify-center text-muted-foreground group-hover:bg-brand/10 group-hover:text-brand transition-colors">
                                                    <Calendar className="h-4 w-4" />
                                                </div>
                                                <div>
                                                    <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Payment Date</p>
                                                    <p className="text-sm font-bold">{new Date(payment.created_at).toLocaleString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between group">
                                            <div className="flex items-center gap-3">
                                                <div className="h-9 w-9 bg-muted rounded-xl flex items-center justify-center text-muted-foreground group-hover:bg-brand/10 group-hover:text-brand transition-colors">
                                                    <CreditCard className="h-4 w-4" />
                                                </div>
                                                <div>
                                                    <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Method</p>
                                                    <p className="text-sm font-bold">Razorpay Online Payment</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pt-6 border-t border-border">
                                        <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mb-3">Linked Order</p>
                                        <Link to={`/order/${payment.order_id}`} className="flex items-center justify-between p-4 bg-muted/50 rounded-2xl hover:bg-muted transition-all border border-transparent hover:border-brand/20 group">
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 bg-white rounded-xl flex items-center justify-center border border-border group-hover:border-brand/20 transition-colors">
                                                    <CheckCircle2 className="h-5 w-5 text-brand" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold">{payment.Order?.order_number}</p>
                                                    <p className="text-xs text-muted-foreground font-medium">View full order details</p>
                                                </div>
                                            </div>
                                            <ExternalLink className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                                        </Link>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-brand/5 rounded-2xl p-6 border border-brand/10 flex gap-4">
                                <div className="h-10 w-10 bg-white rounded-xl shadow-sm border border-brand/10 flex items-center justify-center shrink-0">
                                    <Clock className="h-5 w-5 text-brand" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold">Secure Transaction</p>
                                    <p className="text-xs text-muted-foreground mt-0.5">This payment was processed securely via Razorpay. Your data is encrypted and protected.</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default PaymentScreen;
