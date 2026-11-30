import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/AppShell';
import { AppProvider } from '@/context/AppContext';
import { AccountPage } from '@/pages/AccountPage';
import { AdminPromotionsPage } from '@/pages/AdminPromotionsPage';
import { AuthPage } from '@/pages/AuthPage';
import { BrowsePage } from '@/pages/BrowsePage';
import { BuildMealPage } from '@/pages/BuildMealPage';
import { CartPage } from '@/pages/CartPage';
import { CheckoutPage } from '@/pages/CheckoutPage';
import { CustomerHomePage } from '@/pages/CustomerHomePage';
import { DriverDashboardPage } from '@/pages/DriverDashboardPage';
import { OrdersPage } from '@/pages/OrdersPage';
import { PartnerDashboardPage } from '@/pages/PartnerDashboardPage';
import { RestaurantDetailPage } from '@/pages/RestaurantDetailPage';
import { RestaurantDashboardPage } from '@/pages/restaurant/RestaurantDashboardPage';
import { RestaurantLoginPage } from '@/pages/restaurant/RestaurantLoginPage';
import { SplashPage } from '@/pages/SplashPage';
import { WelcomePage } from '@/pages/WelcomePage';

export default function App() {
  return (
    <AppProvider>
      <Routes>
        <Route path="/splash" element={<SplashPage />} />
        <Route path="/welcome" element={<WelcomePage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/restaurant/login" element={<RestaurantLoginPage />} />
        <Route path="/restaurant" element={<RestaurantDashboardPage />} />

        <Route
          path="/*"
          element={
            <AppShell>
              <Routes>
                <Route path="/" element={<CustomerHomePage />} />
                <Route path="/browse" element={<BrowsePage />} />
                <Route path="/build-meal" element={<BuildMealPage />} />
                <Route path="/restaurants/:id" element={<RestaurantDetailPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/orders" element={<OrdersPage />} />
                <Route path="/orders/:orderId" element={<OrdersPage />} />
                <Route path="/account" element={<AccountPage />} />
                <Route path="/partner" element={<PartnerDashboardPage />} />
                <Route path="/driver" element={<DriverDashboardPage />} />
                <Route path="/admin" element={<AdminPromotionsPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </AppShell>
          }
        />
      </Routes>
    </AppProvider>
  );
}
