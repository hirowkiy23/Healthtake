import { NavLink, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ReceiptText,
  UtensilsCrossed,
  History,
  Store,
  Settings,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { OverviewPage } from '../../pages/OverviewPage';
import { OrdersPage } from '../../pages/OrdersPage';
import { MenuManagementPage } from '../../pages/MenuManagementPage';
import { OrderHistoryPage } from '../../pages/OrderHistoryPage';
import { RestaurantProfilePage } from '../../pages/RestaurantProfilePage';
import { SettingsPage } from '../../pages/SettingsPage';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/orders', label: 'Orders', icon: ReceiptText },
  { to: '/menu', label: 'Menu Management', icon: UtensilsCrossed },
  { to: '/history', label: 'Order History', icon: History },
  { to: '/profile', label: 'Restaurant Profile', icon: Store },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function DashboardLayout() {
  const { session, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-neutral-200 bg-white md:flex">
        <div className="flex h-16 items-center gap-2 border-b border-neutral-100 px-5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-solid text-sm font-bold text-white">
            H
          </span>
          <span className="text-base font-bold tracking-tight">Healthtake</span>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-brand-subtle text-brand-strong'
                    : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-neutral-100 p-3">
          <div className="mb-2 px-3 text-xs text-neutral-400">{session?.email}</div>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <header className="flex items-center justify-between border-b border-neutral-200 bg-white px-4 py-3 md:hidden">
          <span className="flex items-center gap-2 text-base font-bold">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-solid text-sm font-bold text-white">
              H
            </span>
            Healthtake
          </span>
          <button type="button" onClick={handleSignOut} aria-label="Log out">
            <LogOut className="h-5 w-5 text-neutral-500" />
          </button>
        </header>

        {/* Mobile nav */}
        <nav className="flex overflow-x-auto border-b border-neutral-200 bg-white md:hidden">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-1.5 px-3 py-2.5 text-xs font-medium ${
                  isActive ? 'text-brand-strong' : 'text-neutral-500'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label.split(' ')[0]}
            </NavLink>
          ))}
        </nav>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Routes>
            <Route index element={<OverviewPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/menu" element={<MenuManagementPage />} />
            <Route path="/history" element={<OrderHistoryPage />} />
            <Route path="/profile" element={<RestaurantProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}