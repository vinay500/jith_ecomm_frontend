import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { CartProvider } from "@/context/CartContext";
import { AuthProvider, useAuth } from "@/context/AuthContext";

import { ReviewProvider } from "@/context/ReviewContext";
import ErrorBoundary from "@/components/ErrorBoundary";
import LoginModal from "@/components/LoginModal";

// Pages
import Index from "./pages/Index";
import ProductDetail from "./pages/ProductDetail";
import CartPage from "./pages/CartPage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import DeliveryLogin from "./pages/DeliveryLogin";
import ForgotPassword from "./pages/ForgotPassword";
import Shipping from "./pages/Shipping";
import Payment from "./pages/Payment";
import PlaceOrder from "./pages/PlaceOrder";
import OrderScreen from "./pages/OrderScreen";
import MyOrders from "./pages/MyOrders";
import MyPayments from "./pages/MyPayments";
import PaymentScreen from "./pages/PaymentScreen";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import ContactUs from "./pages/ContactUs";
import FAQ from "./pages/FAQ";
import InfoPage from "./pages/InfoPage";
import DealsPage from "./pages/DealsPage";

// Admin
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/Dashboard";
import ProductList from "./pages/admin/ProductList";
import ProductEdit from "./pages/admin/ProductEdit";
import OrderList from "./pages/admin/OrderList";
import AdminPaymentList from "./pages/admin/AdminPaymentList";
import UserList from "./pages/admin/UserList";
import PurchaseList from "./pages/admin/PurchaseList";
import DeliveryTeam from "./pages/admin/DeliveryTeam";
import Returns from "./pages/admin/Returns";
import OtpList from "./pages/admin/OtpList";
import WarehouseList from "./pages/admin/WarehouseList";
import AdminReviews from "./pages/admin/AdminReviews";
import CategoryList from "./pages/admin/CategoryList";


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

        <ReviewProvider>
          <CartProvider>
            <Toaster />
            <Sonner />
            <LoginModal />
            <BrowserRouter>
              <ErrorBoundary>
                <Routes>
                  {/* Public */}
                  <Route path="/" element={<Index />} />
                  <Route path="/product/:slug" element={<ProductDetail />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/admin/login" element={<Navigate to="/login" replace />} />
                  <Route path="/delivery/login" element={<DeliveryLogin />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />

                  {/* Info Pages */}
                  <Route path="/contact" element={<ContactUs />} />
                  <Route path="/faq" element={<FAQ />} />
                  <Route path="/privacy-policy" element={<InfoPage slug="privacy-policy" />} />
                  <Route path="/terms-of-service" element={<InfoPage slug="terms-of-service" />} />
                  <Route path="/refund-policy" element={<InfoPage slug="refund-policy" />} />
                  <Route path="/shipping-info" element={<InfoPage slug="shipping-info" />} />
                  <Route path="/returns" element={<InfoPage slug="returns-info" />} />
                  <Route path="/deals" element={<DealsPage type="deals" />} />
                  <Route path="/new-arrivals" element={<DealsPage type="new-arrivals" />} />

                  {/* User Protected */}
                  <Route element={<PrivateRoute />}>
                    <Route path="/shipping" element={<Shipping />} />
                    <Route path="/payment" element={<Payment />} />
                    <Route path="/placeorder" element={<PlaceOrder />} />
                    <Route path="/order/:id" element={<OrderScreen />} />
                    <Route path="/myorders" element={<MyOrders />} />
                    <Route path="/mypayments" element={<MyPayments />} />
                    <Route path="/payment-detail/:id" element={<PaymentScreen />} />
                    <Route path="/profile" element={<Profile />} />
                  </Route>

                  {/* Admin - with sidebar layout */}
                  <Route element={<AdminRoute />}>
                    <Route element={<AdminLayout />}>
                      <Route path="/admin/dashboard" element={<AdminDashboard />} />
                      <Route path="/admin/productlist" element={<ProductList />} />
                      <Route path="/admin/product/:slug/edit" element={<ProductEdit />} />
                      <Route path="/admin/orderlist" element={<OrderList />} />
                      <Route path="/admin/paymentlist" element={<AdminPaymentList />} />
                      <Route path="/admin/userlist" element={<UserList />} />
                      <Route path="/admin/purchaselist" element={<PurchaseList />} />
                      <Route path="/admin/delivery-team" element={<DeliveryTeam />} />
                      <Route path="/admin/returns" element={<Returns />} />
                      <Route path="/admin/otps" element={<OtpList />} />
                      <Route path="/admin/warehouses" element={<WarehouseList />} />
                      <Route path="/admin/reviews" element={<AdminReviews />} />
                      <Route path="/admin/categories" element={<CategoryList />} />

                    </Route>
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

      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
