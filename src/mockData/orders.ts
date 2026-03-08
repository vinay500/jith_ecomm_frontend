export interface Order {
  id: string;
  userId: string;
  items: { productId: string; name: string; price: number; quantity: number; image: string }[];
  totalPrice: number;
  shippingAddress: { fullName: string; address: string; city: string; state: string; pincode: string; phone: string };
  paymentMethod: 'online' | 'cod';
  isPaid: boolean;
  paidAt?: string;
  status: 'confirmed' | 'processing' | 'shipped' | 'out_for_delivery' | 'delivered' | 'cancelled' | 'returned';
  deliveryBoyId?: string;
  createdAt: string;
  deliveredAt?: string;
}

export const mockOrders: Order[] = [
  {
    id: 'ORD-2026-001',
    userId: 'u1',
    items: [
      { productId: 'ep-001', name: 'NC ProBass X1 Wireless Earbuds', price: 1999, quantity: 1, image: 'https://images.unsplash.com/photo-1590658268037-6bf12f032f55?w=100&q=80' },
      { productId: 'ms-004', name: 'NC MiniVibe Handheld Massager', price: 899, quantity: 2, image: 'https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?w=100&q=80' },
    ],
    totalPrice: 3797,
    shippingAddress: { fullName: 'John Doe', address: '123 MG Road', city: 'Bengaluru', state: 'Karnataka', pincode: '560001', phone: '9876543210' },
    paymentMethod: 'online',
    isPaid: true,
    paidAt: '2026-03-01T10:30:00Z',
    status: 'delivered',
    deliveryBoyId: 'd1',
    createdAt: '2026-03-01T10:25:00Z',
    deliveredAt: '2026-03-05T14:00:00Z',
  },
  {
    id: 'ORD-2026-002',
    userId: 'u1',
    items: [
      { productId: 'ms-001', name: 'NC DeepRelief Massage Gun Pro', price: 3999, quantity: 1, image: 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=100&q=80' },
    ],
    totalPrice: 3999,
    shippingAddress: { fullName: 'John Doe', address: '123 MG Road', city: 'Bengaluru', state: 'Karnataka', pincode: '560001', phone: '9876543210' },
    paymentMethod: 'cod',
    isPaid: false,
    status: 'out_for_delivery',
    deliveryBoyId: 'd1',
    createdAt: '2026-03-06T09:00:00Z',
  },
  {
    id: 'ORD-2026-003',
    userId: 'u1',
    items: [
      { productId: 'ep-003', name: 'NC AirPods Max Clone', price: 3499, quantity: 1, image: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=100&q=80' },
    ],
    totalPrice: 3499,
    shippingAddress: { fullName: 'John Doe', address: '123 MG Road', city: 'Bengaluru', state: 'Karnataka', pincode: '560001', phone: '9876543210' },
    paymentMethod: 'online',
    isPaid: true,
    paidAt: '2026-03-07T16:00:00Z',
    status: 'processing',
    createdAt: '2026-03-07T15:55:00Z',
  },
];
