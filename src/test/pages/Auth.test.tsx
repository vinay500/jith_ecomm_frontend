import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { BrowserRouter } from 'react-router-dom';
import Login from '../../pages/Login';

const mockLogin = vi.fn();

vi.mock('../../context/AuthContext', () => ({
    useAuth: () => ({
        user: null,
        login: mockLogin,
        isAuthenticated: false
    }),
    validateEmail: (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}));

vi.mock('../../components/Navbar', () => ({
    default: () => <div data-testid="navbar-mock">Navbar</div>
}));
vi.mock('../../components/Footer', () => ({
    default: () => <div data-testid="footer-mock">Footer</div>
}));

describe('Login Page', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders login form properly', () => {
        render(
            <BrowserRouter>
                <Login />
            </BrowserRouter>
        );
        expect(screen.getByText('Welcome Back')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('you@example.com')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument();
    });

    it('shows error messages for invalid inputs', () => {
        render(
            <BrowserRouter>
                <Login />
            </BrowserRouter>
        );

        const emailInput = screen.getByPlaceholderText('you@example.com');
        const submitBtn = screen.getByRole('button', { name: /sign in/i });

        fireEvent.change(emailInput, { target: { value: 'invalid-email' } });
        fireEvent.click(submitBtn);

        expect(screen.getByText('Enter a valid email address')).toBeInTheDocument();
    });

    it('calls login function on valid submission', async () => {
        render(
            <BrowserRouter>
                <Login />
            </BrowserRouter>
        );

        const emailInput = screen.getByPlaceholderText('you@example.com');
        const pwdInput = screen.getByPlaceholderText('••••••••');
        const submitBtn = screen.getByRole('button', { name: /sign in/i });

        fireEvent.change(emailInput, { target: { value: 'user@example.com' } });
        fireEvent.change(pwdInput, { target: { value: 'password123' } });
        fireEvent.click(submitBtn);

        expect(mockLogin).toHaveBeenCalledWith('user@example.com', 'password123', false);
    });
});
