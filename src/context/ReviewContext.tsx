import React, { createContext, useContext, useState, useCallback } from 'react';
import { toast } from 'sonner';

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  text: string;
  createdAt: string;
}

interface ReviewContextType {
  reviews: Review[];
  addReview: (review: Omit<Review, 'id' | 'createdAt'>) => void;
  updateReview: (id: string, updates: Partial<Review>) => void;
  deleteReview: (id: string) => void;
  getProductReviews: (productId: string) => Review[];
  getProductRating: (productId: string) => { average: number; count: number; distribution: number[] };
  hasUserReviewed: (productId: string, userId: string) => boolean;
}

const ReviewContext = createContext<ReviewContextType | undefined>(undefined);

const initialReviews: Review[] = [
  { id: 'r1', productId: 'ep-001', userId: 'u1', userName: 'John D.', rating: 5, text: 'Amazing sound quality! The noise cancellation is top-notch. Battery lasts forever. Best earbuds I\'ve ever owned.', createdAt: '2026-02-20T10:00:00Z' },
  { id: 'r2', productId: 'ep-001', userId: 'u2', userName: 'Priya S.', rating: 4, text: 'Great product for the price. Comfortable fit and good bass. Only wish the case was a bit smaller.', createdAt: '2026-02-25T14:00:00Z' },
  { id: 'r3', productId: 'ep-001', userId: 'u3', userName: 'Rahul K.', rating: 5, text: 'Excellent build quality and sound. The ANC works perfectly in noisy environments.', createdAt: '2026-03-01T09:00:00Z' },
  { id: 'r4', productId: 'ms-001', userId: 'u1', userName: 'John D.', rating: 5, text: 'This massage gun is a game changer! Relieves muscle soreness instantly. Very quiet operation.', createdAt: '2026-03-02T16:00:00Z' },
  { id: 'r5', productId: 'ms-001', userId: 'u3', userName: 'Rahul K.', rating: 4, text: 'Powerful and effective. The different heads are great for different muscle groups. Battery could be better.', createdAt: '2026-03-03T11:00:00Z' },
  { id: 'r6', productId: 'ep-002', userId: 'u2', userName: 'Priya S.', rating: 5, text: 'Perfect neckband for workouts! Stays put during running and the sound quality is impressive for the price.', createdAt: '2026-02-28T08:00:00Z' },
  { id: 'r7', productId: 'ep-003', userId: 'u1', userName: 'John D.', rating: 5, text: 'These over-ear headphones are incredible. Spatial audio makes movies feel like a cinema experience.', createdAt: '2026-03-05T15:00:00Z' },
  { id: 'r8', productId: 'ms-003', userId: 'u2', userName: 'Priya S.', rating: 5, text: 'My feet feel so relaxed after using this! The heat function is wonderful. Worth every penny.', createdAt: '2026-03-04T20:00:00Z' },
  { id: 'r9', productId: 'ep-004', userId: 'u3', userName: 'Rahul K.', rating: 4, text: 'Great budget earbuds. Touch controls work well. Sound is surprisingly good for the price.', createdAt: '2026-03-06T12:00:00Z' },
  { id: 'r10', productId: 'ms-002', userId: 'u1', userName: 'John D.', rating: 4, text: 'The neck massager provides great relief. Heat therapy is soothing. Portable enough for office use.', createdAt: '2026-03-07T18:00:00Z' },
];

export const ReviewProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [reviews, setReviews] = useState<Review[]>(initialReviews);

  const addReview = useCallback((review: Omit<Review, 'id' | 'createdAt'>) => {
    const newReview: Review = { ...review, id: `r-${Date.now()}`, createdAt: new Date().toISOString() };
    setReviews(prev => [newReview, ...prev]);
    toast.success('Review submitted!');
  }, []);

  const updateReview = useCallback((id: string, updates: Partial<Review>) => {
    setReviews(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r));
    toast.success('Review updated');
  }, []);

  const deleteReview = useCallback((id: string) => {
    setReviews(prev => prev.filter(r => r.id !== id));
    toast.success('Review deleted');
  }, []);

  const getProductReviews = useCallback((productId: string) => {
    return reviews.filter(r => r.productId === productId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [reviews]);

  const getProductRating = useCallback((productId: string) => {
    const productReviews = reviews.filter(r => r.productId === productId);
    const count = productReviews.length;
    const average = count > 0 ? productReviews.reduce((s, r) => s + r.rating, 0) / count : 0;
    const distribution = [0, 0, 0, 0, 0];
    productReviews.forEach(r => { distribution[r.rating - 1]++; });
    return { average: Math.round(average * 10) / 10, count, distribution };
  }, [reviews]);

  const hasUserReviewed = useCallback((productId: string, userId: string) => {
    return reviews.some(r => r.productId === productId && r.userId === userId);
  }, [reviews]);

  return (
    <ReviewContext.Provider value={{ reviews, addReview, updateReview, deleteReview, getProductReviews, getProductRating, hasUserReviewed }}>
      {children}
    </ReviewContext.Provider>
  );
};

export const useReviews = () => {
  const ctx = useContext(ReviewContext);
  if (!ctx) throw new Error('useReviews must be used within ReviewProvider');
  return ctx;
};
