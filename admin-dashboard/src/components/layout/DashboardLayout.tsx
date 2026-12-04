import { NavLink, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, Bike, ReceiptText, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { OverviewPage } from '../../pages/OverviewPage';
import { UsersPage } from '../../pages/UsersPage';
import { DriversPage } from '../../pages/DriversPage';
import { OrdersPage } from '../../pages/OrdersPage';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/users', label: 'Users', icon: Users },
  { to: '/drivers', label: 'Drivers', icon: Bike },
  { to: '/orders', label: 'Orders', icon: ReceiptText },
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
      <aside className="hidden w-60 shrink-0 flex-col border-r border-line bg-surface md:flex">
        <div className="flex h-16 items-center gap-2 border-b border-line px-5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-solid text-sm font-bold text-white">H</span>
          <span className="text-base font-bold tracking-tight">Healthtake</span>
          <span className="ml-1 rounded bg-brand-subtle px-1.5 py-0.5 text-[10px] font-semibold text-brand-strong">Admin</span>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive ? 'bg-brand-subtle text-brand-strong' : 'text-ink-muted hover:bg-canvas hover:text-ink'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-line p-3">
          <div className="mb-2 px-3 text-xs text-ink-faint">{session?.user?.email}</div>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-ink-muted hover:bg-canvas hover:text-ink"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-line bg-surface px-4 py-3 md:hidden">
          <span className="flex items-center gap-2 text-base font-bold">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-solid text-sm font-bold text-white">H</span>
            Healthtake Admin
          </span>
          <button type="button" onClick={handleSignOut} aria-label="Log out">
            <LogOut className="h-5 w-5 text-ink-muted" />
          </button>
        </header>
        <nav className="flex overflow-x-auto border-b border-line bg-surface md:hidden">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-1.5 px-3 py-2.5 text-xs font-medium ${isActive ? 'text-brand-strong' : 'text-ink-muted'}`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Routes>
            <Route index element={<OverviewPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/drivers" element={<DriversPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
