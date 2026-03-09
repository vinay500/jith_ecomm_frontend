import { createApi, fetchBaseQuery } from '@tanstack/react-query';
// Note: Since I'm using RTK Query but the user specified Redux Toolkit 
// I will use @reduxjs/toolkit/query/react

import { createApi as createRtkApi, fetchBaseQuery as fetchRtkBaseQuery } from '@reduxjs/toolkit/query/react';

const baseQuery = fetchRtkBaseQuery({
    baseUrl: '/api/v1',
    prepareHeaders: (headers, { getState }: any) => {
        const token = getState().auth.token;
        if (token) {
            headers.set('authorization', `Bearer ${token}`);
        }
        return headers;
    },
});

export const apiSlice = createRtkApi({
    baseQuery,
    tagTypes: ['Product', 'Order', 'User', 'Purchase'],
    endpoints: (builder) => ({}),
});
