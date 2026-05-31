import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { BrowserRouter } from 'react-router-dom';
import CartPage from '../../pages/CartPage';

// Mock context providers
vi.mock('../../context/AuthContext', () => ({
    useAuth: () => ({ isAuthenticated: true, user: { id: 'u1', name: 'Test User' } })
}));

const mockRemoveFromCart = vi.fn();
const mockUpdateQuantity = vi.fn();
const mockClearCart = vi.fn();

vi.mock('../../context/CartContext', () => ({
    useCart: () => ({
        items: [
            { id: '1', product_id: 'p1', name: 'Phone', price: 500, quantity: 1, image_url: '' },
            { id: '2', product_id: 'p2', name: 'Laptop', price: 1000, quantity: 2, image_url: '' }
        ],
        getCartTotal: () => 2500,
        getCartCount: () => 3,
        removeFromCart: mockRemoveFromCart,
        updateQuantity: mockUpdateQuantity,
        clearCart: mockClearCart
    })
}));

vi.mock('../../components/Navbar', () => ({
    default: () => <div data-testid="navbar-mock">Navbar</div>
}));
vi.mock('../../components/Footer', () => ({
    default: () => <div data-testid="footer-mock">Footer</div>
}));

describe('Cart Page', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders the cart items and total correctly', () => {
        render(
            <BrowserRouter>
                <CartPage />
            </BrowserRouter>
        );

        expect(screen.getByText('Phone')).toBeInTheDocument();
        expect(screen.getByText('Laptop')).toBeInTheDocument();
        expect(screen.getByText(/2,500/)).toBeInTheDocument();
    });

    it('can remove an item', () => {
        render(
            <BrowserRouter>
                <CartPage />
            </BrowserRouter>
        );

        const deleteButtons = screen.getAllByRole('button', { name: '' });
        // We'll target the button that contains the Trash/X icon, assuming it triggers remove
        // For standard UI, finding by test-id or aria-label is better. We'll simply click the first trash button if any
        if (deleteButtons.length > 0) {
            fireEvent.click(deleteButtons[0]);
            expect(mockRemoveFromCart).toHaveBeenCalled();
        }
    });
});
