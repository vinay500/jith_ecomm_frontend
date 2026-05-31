import { useState, useEffect } from 'react';
import { KeyRound, Loader2, CheckCircle, XCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../../services/api';

interface OtpRecord {
    id: number;
    mobile_number: string;
    purpose_id: number;
    attempts: number;
    max_attempts: number;
    expires_at: string;
    verified: boolean;
    status: string;
    created_at: string;
    OtpPurpose?: { purpose_name: string } | null;
}

const OtpList = () => {
    const [otps, setOtps] = useState<OtpRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);

    const fetchOtps = async (p: number) => {
        setLoading(true);
        try {
            const res = await api.get(`/otps?page=${p}&limit=25`);
            if (res.data.success) {
                setOtps(res.data.data);
                setTotalPages(res.data.pagination.pages);
                setTotal(res.data.pagination.total);
            }
        } catch (err) {
            console.error('Failed to load OTPs', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchOtps(page); }, [page]);

    const formatDate = (d: string) => {
        const date = new Date(d);
        return date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
    };

    const isExpired = (d: string) => new Date(d) < new Date();

    return (
        <div className="p-4 md:p-6 lg:p-8 max-w-[1200px]">
            <div className="flex items-center gap-3 mb-6">
                <div className="h-10 w-10 rounded-xl bg-brand/10 flex items-center justify-center">
                    <KeyRound className="h-5 w-5 text-brand" />
                </div>
                <div>
                    <h1 className="font-display text-xl md:text-2xl font-bold">OTP Records</h1>
                    <p className="text-xs text-muted-foreground">{total} total records</p>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-brand" /></div>
            ) : (
                <>
                    <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-border bg-muted/30">
                                    <th className="text-left p-3 font-semibold text-xs text-muted-foreground">MOBILE</th>
                                    <th className="text-left p-3 font-semibold text-xs text-muted-foreground">PURPOSE</th>
                                    <th className="text-left p-3 font-semibold text-xs text-muted-foreground">SENT AT</th>
                                    <th className="text-left p-3 font-semibold text-xs text-muted-foreground">EXPIRES AT</th>
                                    <th className="text-center p-3 font-semibold text-xs text-muted-foreground">ATTEMPTS</th>
                                    <th className="text-center p-3 font-semibold text-xs text-muted-foreground">VERIFIED</th>
                                    <th className="text-center p-3 font-semibold text-xs text-muted-foreground">STATUS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {otps.map(otp => (
                                    <tr key={otp.id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                                        <td className="p-3 font-mono font-semibold">{otp.mobile_number}</td>
                                        <td className="p-3 capitalize text-muted-foreground">
                                            {otp.OtpPurpose?.purpose_name || `Purpose #${otp.purpose_id}`}
                                        </td>
                                        <td className="p-3 text-muted-foreground">{formatDate(otp.created_at)}</td>
                                        <td className="p-3 text-muted-foreground">{formatDate(otp.expires_at)}</td>
                                        <td className="p-3 text-center">
                                            <span className={`text-xs font-bold ${otp.attempts >= otp.max_attempts ? 'text-destructive' : 'text-muted-foreground'}`}>
                                                {otp.attempts}/{otp.max_attempts}
                                            </span>
                                        </td>
                                        <td className="p-3 text-center">
                                            {otp.verified ? (
                                                <CheckCircle className="h-4 w-4 text-success mx-auto" />
                                            ) : (
                                                <XCircle className="h-4 w-4 text-muted-foreground/40 mx-auto" />
                                            )}
                                        </td>
                                        <td className="p-3 text-center">
                                            {otp.status === 'verified' ? (
                                                <span className="text-[10px] font-bold bg-success/10 text-success px-2 py-1 rounded-full">Verified</span>
                                            ) : otp.status === 'expired' ? (
                                                <span className="text-[10px] font-bold bg-destructive/10 text-destructive px-2 py-1 rounded-full">Expired</span>
                                            ) : otp.status === 'superseded' ? (
                                                <span className="text-[10px] font-bold bg-muted text-muted-foreground px-2 py-1 rounded-full">Superseded</span>
                                            ) : isExpired(otp.expires_at) ? (
                                                <span className="text-[10px] font-bold bg-destructive/10 text-destructive px-2 py-1 rounded-full">Expired</span>
                                            ) : (
                                                <span className="text-[10px] font-bold bg-warning/10 text-warning px-2 py-1 rounded-full">Pending</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {otps.length === 0 && (
                                    <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">No OTP records found</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="flex items-center justify-between mt-4">
                            <p className="text-xs text-muted-foreground">Page {page} of {totalPages}</p>
                            <div className="flex gap-1">
                                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1}
                                    className="h-8 w-8 rounded-lg flex items-center justify-center border border-border text-muted-foreground hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed">
                                    <ChevronLeft className="h-4 w-4" />
                                </button>
                                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages}
                                    className="h-8 w-8 rounded-lg flex items-center justify-center border border-border text-muted-foreground hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed">
                                    <ChevronRight className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default OtpList;
