import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { BrowserRouter } from 'react-router-dom';
import Index from '../../pages/Index';

// Mock the query hook
vi.mock('@tanstack/react-query', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...(actual as any),
        useQuery: vi.fn(),
    };
});

import { useQuery } from '@tanstack/react-query';

// Mock useAuth and useCart
vi.mock('../../context/AuthContext', () => ({
    useAuth: () => ({ user: null, logout: vi.fn(), isAuthenticated: false }),
}));

vi.mock('../../context/CartContext', () => ({
    useCart: () => ({ items: [], getCartTotal: () => 0, getCartCount: () => 0 }),
}));

describe('Home/Index Page', () => {
    afterEach(() => {
        vi.clearAllMocks();
    });
    (useQuery as any).mockReturnValue({
        data: null,
        isLoading: true
    });

    render(
        <BrowserRouter>
            <Index />
        </BrowserRouter>
    );

    expect(screen.getByTestId('category-skeleton')).toBeInTheDocument();
});

it('renders categories when data is loaded', () => {
    (useQuery as any).mockReturnValue({
        data: [
            { id: '1', name: 'Electronics', slug: 'electronics' },
            { id: '2', name: 'Clothing', slug: 'clothing' }
        ],
        isLoading: false
    });

    render(
        <BrowserRouter>
            <Index />
        </BrowserRouter>
    );

    expect(screen.getByText('Electronics')).toBeInTheDocument();
    expect(screen.getByText('Clothing')).toBeInTheDocument();
});
});
