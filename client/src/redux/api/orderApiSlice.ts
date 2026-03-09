import { apiSlice } from './apiSlice';

export const orderApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        createOrder: builder.mutation({
            query: (order) => ({
                url: '/orders',
                method: 'POST',
                body: order,
            }),
        }),
        getOrderDetails: builder.query({
            query: (id) => ({
                url: `/orders/${id}`,
            }),
            keepUnusedDataFor: 5,
        }),
        verifyPayment: builder.mutation({
            query: (paymentInfo) => ({
                url: '/orders/verify',
                method: 'POST',
                body: paymentInfo,
            }),
        }),
        getMyOrders: builder.query({
            query: () => ({
                url: '/orders/myorders',
            }),
            keepUnusedDataFor: 5,
        }),
        getOrders: builder.query({
            query: () => ({
                url: '/orders',
            }),
            keepUnusedDataFor: 5,
            providesTags: ['Order'],
        }),
        updateOrderStatus: builder.mutation({
            query: ({ id, ...data }) => ({
                url: `/orders/${id}/status`,
                method: 'PUT',
                body: data,
            }),
            invalidatesTags: ['Order'],
        }),
    }),
});

export const {
    useCreateOrderMutation,
    useGetOrderDetailsQuery,
    useVerifyPaymentMutation,
    useGetMyOrdersQuery,
    useGetOrdersQuery,
    useUpdateOrderStatusMutation,
} = orderApiSlice;
