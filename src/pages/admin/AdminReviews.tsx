import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import api from '../../services/api';
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Trash2, Star, ExternalLink } from 'lucide-react';
import { Badge } from "@/components/ui/badge";
import { Link } from 'react-router-dom';

const AdminReviews = () => {
    const [reviews, setReviews] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const fetchReviews = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/reviews/admin');
            setReviews(data.data || []);
        } catch (err: any) {
            toast.error(err?.response?.data?.error || 'Failed to fetch reviews');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReviews();
    }, []);

    const deleteHandler = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this review?')) {
            try {
                setDeletingId(id);
                await api.delete(`/reviews/${id}`);
                toast.success('Review deleted successfully');
                setReviews(prev => prev.filter(r => r.id !== id));
            } catch (err: any) {
                toast.error(err?.response?.data?.error || 'Failed to delete review');
            } finally {
                setDeletingId(null);
            }
        }
    };

    if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-brand" size={48} /></div>;

    return (
        <div className='p-6 space-y-6'>
            <div className='flex justify-between items-center'>
                <h1 className='text-3xl font-bold font-display'>Customer Reviews</h1>
            </div>

            <div className='bg-card rounded-xl shadow-sm border border-border overflow-hidden'>
                <Table>
                    <TableHeader className='bg-muted/50'>
                        <TableRow>
                            <TableHead className='font-bold'>DATE</TableHead>
                            <TableHead className='font-bold'>PRODUCT</TableHead>
                            <TableHead className='font-bold'>USER</TableHead>
                            <TableHead className='font-bold'>RATING</TableHead>
                            <TableHead className='font-bold'>COMMENT</TableHead>
                            <TableHead className='font-bold text-center'>ACTIONS</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {reviews.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                    No reviews found
                                </TableCell>
                            </TableRow>
                        ) : (
                            reviews.map((review: any) => (
                                <TableRow key={review.id} className='hover:bg-muted/30'>
                                    <TableCell className="text-muted-foreground text-sm whitespace-nowrap">
                                        {new Date(review.created_at).toLocaleDateString()}
                                    </TableCell>
                                    <TableCell>
                                        {review.product ? (
                                            <Link to={`/product/${review.product.slug}`} target="_blank" className="font-medium hover:text-brand flex items-center gap-1">
                                                {review.product.name} <ExternalLink size={12} />
                                            </Link>
                                        ) : (
                                            <span className="text-muted-foreground">Product Removed</span>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <span className="font-medium">{review.user?.first_name} {review.user?.last_name || ''}</span>
                                            <span className="text-xs text-muted-foreground">{review.user?.email || 'N/A'}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className='bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400'>
                                            {review.rating} <Star className="h-3 w-3 ml-1 fill-current" />
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="max-w-xs truncate" title={review.review_text}>
                                        {review.review_text || <span className="text-muted-foreground italic text-xs">No comment</span>}
                                    </TableCell>
                                    <TableCell>
                                        <div className='flex justify-center'>
                                            <Button
                                                variant='ghost'
                                                size='icon'
                                                onClick={() => deleteHandler(review.id)}
                                                disabled={deletingId === review.id}
                                                className="hover:bg-destructive/10 hover:text-destructive"
                                            >
                                                {deletingId === review.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className='h-4 w-4' />}
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
};

export default AdminReviews;
