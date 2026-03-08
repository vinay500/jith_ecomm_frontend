import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface CartItem {
    id: string;
    name: string;
    image: string;
    price: number;
    qty: number;
    product: string;
    stock: number;
}

interface CartState {
    cartItems: CartItem[];
    shippingAddress: any;
    paymentMethod: string;
    itemsPrice: string;
    shippingPrice: string;
    taxPrice: string;
    totalPrice: string;
}

const initialState: CartState = localStorage.getItem('cart')
    ? JSON.parse(localStorage.getItem('cart')!)
    : {
        cartItems: [],
        shippingAddress: {},
        paymentMethod: 'Razorpay',
        itemsPrice: '0.00',
        shippingPrice: '0.00',
        taxPrice: '0.00',
        totalPrice: '0.00',
    };

const addDecimals = (num: number) => {
    return (Math.round(num * 100) / 100).toFixed(2);
};

const updateCart = (state: CartState) => {
    state.itemsPrice = addDecimals(
        state.cartItems.reduce((acc, item) => acc + item.price * item.qty, 0)
    );
    state.shippingPrice = addDecimals(Number(state.itemsPrice) > 500 ? 0 : 40);
    state.taxPrice = addDecimals(Number((0.18 * Number(state.itemsPrice)).toFixed(2)));
    state.totalPrice = (
        Number(state.itemsPrice) +
        Number(state.shippingPrice) +
        Number(state.taxPrice)
    ).toFixed(2);

    localStorage.setItem('cart', JSON.stringify(state));
};

const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        addToCart: (state, action: PayloadAction<CartItem>) => {
            const item = action.payload;
            const existItem = state.cartItems.find((x) => x.id === item.id);

            if (existItem) {
                state.cartItems = state.cartItems.map((x) =>
                    x.id === existItem.id ? item : x
                );
            } else {
                state.cartItems = [...state.cartItems, item];
            }
            return updateCart(state);
        },
        removeFromCart: (state, action: PayloadAction<string>) => {
            state.cartItems = state.cartItems.filter((x) => x.id !== action.payload);
            return updateCart(state);
        },
        saveShippingAddress: (state, action) => {
            state.shippingAddress = action.payload;
            localStorage.setItem('cart', JSON.stringify(state));
        },
        savePaymentMethod: (state, action) => {
            state.paymentMethod = action.payload;
            localStorage.setItem('cart', JSON.stringify(state));
        },
        clearCartItems: (state) => {
            state.cartItems = [];
            localStorage.setItem('cart', JSON.stringify(state));
        },
    },
});

export const {
    addToCart,
    removeFromCart,
    saveShippingAddress,
    savePaymentMethod,
    clearCartItems,
} = cartSlice.actions;

export default cartSlice.reducer;
