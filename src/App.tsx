import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { CartProvider } from "@/context/CartContext";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { AdminProvider } from "@/context/AdminContext";
import { ReviewProvider } from "@/context/ReviewContext";
import ErrorBoundary from "@/components/ErrorBoundary";

// Pages
import Index from "./pages/Index";
import ProductDetail from "./pages/ProductDetail";
import CartPage from "./pages/CartPage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminLogin from "./pages/AdminLogin";
import DeliveryLogin from "./pages/DeliveryLogin";
import ForgotPassword from "./pages/ForgotPassword";
import Shipping from "./pages/Shipping";
import Payment from "./pages/Payment";
import PlaceOrder from "./pages/PlaceOrder";
import OrderScreen from "./pages/OrderScreen";
import MyOrders from "./pages/MyOrders";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";

// Admin
import AdminDashboard from "./pages/admin/Dashboard";
import ProductList from "./pages/admin/ProductList";
import ProductEdit from "./pages/admin/ProductEdit";
import OrderList from "./pages/admin/OrderList";
import UserList from "./pages/admin/UserList";
import PurchaseList from "./pages/admin/PurchaseList";

// Delivery
import DeliveryDashboard from "./pages/delivery/Dashboard";

const queryClient = new QueryClient();

// Route guards
const PrivateRoute = () => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};

const AdminRoute = () => {
  const { user } = useAuth();
  return user?.role === 'admin' ? <Outlet /> : <Navigate to="/admin/login" replace />;
};

const DeliveryRoute = () => {
  const { user } = useAuth();
  return user?.role === 'delivery' ? <Outlet /> : <Navigate to="/delivery/login" replace />;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <AdminProvider>
        <ReviewProvider>
        <CartProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <ErrorBoundary>
              <Routes>
                {/* Public */}
                <Route path="/" element={<Index />} />
                <Route path="/product/:id" element={<ProductDetail />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/delivery/login" element={<DeliveryLogin />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />

                {/* User Protected */}
                <Route element={<PrivateRoute />}>
                  <Route path="/shipping" element={<Shipping />} />
                  <Route path="/payment" element={<Payment />} />
                  <Route path="/placeorder" element={<PlaceOrder />} />
                  <Route path="/order/:id" element={<OrderScreen />} />
                  <Route path="/myorders" element={<MyOrders />} />
                  <Route path="/profile" element={<Profile />} />
                </Route>

                {/* Admin */}
                <Route element={<AdminRoute />}>
                  <Route path="/admin/dashboard" element={<AdminDashboard />} />
                  <Route path="/admin/productlist" element={<ProductList />} />
                  <Route path="/admin/product/:id/edit" element={<ProductEdit />} />
                  <Route path="/admin/orderlist" element={<OrderList />} />
                  <Route path="/admin/userlist" element={<UserList />} />
                  <Route path="/admin/purchaselist" element={<PurchaseList />} />
                </Route>

                {/* Delivery */}
                <Route element={<DeliveryRoute />}>
                  <Route path="/delivery/dashboard" element={<DeliveryDashboard />} />
                </Route>

                <Route path="*" element={<NotFound />} />
              </Routes>
            </ErrorBoundary>
          </BrowserRouter>
        </CartProvider>
        </ReviewProvider>
        </AdminProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
