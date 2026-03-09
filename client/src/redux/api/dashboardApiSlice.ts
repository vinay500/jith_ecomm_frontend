import { apiSlice } from './apiSlice';

export const dashboardApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getStats: builder.query({
            query: () => ({
                url: '/dashboard/stats',
            }),
            keepUnusedDataFor: 5,
        }),
        getLowStock: builder.query({
            query: () => ({
                url: '/dashboard/low-stock',
            }),
            keepUnusedDataFor: 5,
        }),
    }),
});

export const { useGetStatsQuery, useGetLowStockQuery } = dashboardApiSlice;
