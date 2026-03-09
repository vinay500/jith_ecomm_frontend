import { apiSlice } from './apiSlice';

export const purchaseApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getPurchases: builder.query({
            query: () => ({
                url: '/purchases',
            }),
            keepUnusedDataFor: 5,
            providesTags: ['Purchase'],
        }),
        createPurchase: builder.mutation({
            query: (data) => ({
                url: '/purchases',
                method: 'POST',
                body: data,
            }),
            invalidatesTags: ['Purchase', 'Product'],
        }),
    }),
});

export const { useGetPurchasesQuery, useCreatePurchaseMutation } = purchaseApiSlice;
