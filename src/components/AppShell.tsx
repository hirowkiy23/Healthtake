import {
  Bike,
  CheckCircle2,
  ChefHat,
  LogIn,
  ShoppingBag,
  Store,
  User,
  X,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { BottomTabBar } from '@/components/BottomTabBar';
import { BrandLogo } from '@/components/BrandLogo';
import { useApp } from '@/context/AppContext';
import { isSupabaseConfigured } from '@/lib/supabase';
import type { UserRole } from '@/types/domain';

export function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, cartCount, orders, switchDemoRole, toast, dismissToast } = useApp();

  const isPartnerRoute =
    location.pathname.startsWith('/partner') ||
    location.pathname === '/restaurant';
  const isDriverRoute = location.pathname.startsWith('/driver');
  const isCustomerRoute = !isPartnerRoute && !isDriverRoute;

  const activeOrderCount = orders.filter(
    (o) => o.status !== 'delivered' && o.status !== 'cancelled'
  ).length;

  const handleRoleSwitch = (role: UserRole, targetPath: string) => {
    switchDemoRole(role);
    navigate(targetPath);
  };

  const roleBtnCls = (active: boolean) =>
    `inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
      active
        ? 'bg-brand-ink text-white shadow-xs'
        : 'text-neutral-600 hover:bg-brand-subtle hover:text-brand-ink'
    }`;

  const desktopTabCls = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
      isActive
        ? 'bg-brand-primary/10 text-brand-primary'
        : 'text-neutral-600 hover:bg-brand-subtle hover:text-brand-ink'
    }`;

  return (
    <div className="min-h-screen bg-brand-surface text-brand-ink">
      <header className="sticky top-0 z-30 border-b border-brand-ink/10 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2">
              <BrandLogo variant="inline" size="md" />
            </Link>

            {isCustomerRoute && (
              <nav
                aria-label="Desktop customer links"
                className="hidden items-center gap-1 md:flex"
              >
                <NavLink to="/" end className={desktopTabCls}>
                  Home
                </NavLink>
                <NavLink to="/browse" className={desktopTabCls}>
                  Browse
                </NavLink>
                <NavLink
                  to="/build-meal"
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                      isActive
                        ? 'bg-brand-primary text-white shadow-2xs'
                        : 'bg-brand-cream text-brand-primary hover:bg-brand-primary/15'
                    }`
                  }
                >
                  <ChefHat className="h-3.5 w-3.5" />
                  Build Meal
                </NavLink>
                <NavLink to="/cart" className={desktopTabCls}>
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Carts{cartCount > 0 ? ` (${cartCount})` : ''}
                </NavLink>
                <NavLink to="/orders" className={desktopTabCls}>
                  Orders
                  {activeOrderCount > 0 && (
                    <span className="h-2 w-2 rounded-full bg-brand-dot" />
                  )}
                </NavLink>
                <NavLink to="/account" className={desktopTabCls}>
                  Account
                </NavLink>
              </nav>
            )}
          </div>

          <div className="flex items-center gap-2">
            <nav
              aria-label="Role switcher"
              className="flex items-center rounded-full bg-brand-subtle p-1"
            >
              <button
                type="button"
                onClick={() => handleRoleSwitch('customer', '/')}
                className={roleBtnCls(isCustomerRoute)}
              >
                <User className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Customer</span>
              </button>
              <button
                type="button"
                onClick={() => handleRoleSwitch('restaurant_partner', '/partner')}
                className={roleBtnCls(isPartnerRoute)}
              >
                <Store className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Partner</span>
              </button>
              <button
                type="button"
                onClick={() => handleRoleSwitch('driver', '/driver')}
                className={roleBtnCls(isDriverRoute)}
              >
                <Bike className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Driver</span>
              </button>
            </nav>

            <Link
              to={user ? '/splash' : '/auth'}
              className="hidden items-center gap-1.5 rounded-full border border-brand-ink/10 bg-white px-3 py-1.5 text-xs font-semibold text-brand-ink transition hover:bg-brand-subtle sm:inline-flex"
              title="Preview Splash, Welcome & Auth flow"
            >
              <LogIn className="h-3.5 w-3.5 text-brand-primary" />
              {user ? 'Intro / Auth' : 'Sign In'}
            </Link>

            <span
              className={`hidden rounded-full px-2.5 py-1 text-[11px] font-semibold lg:inline-flex ${
                isSupabaseConfigured
                  ? 'bg-emerald-100 text-brand-accent'
                  : 'bg-brand-cream text-neutral-600'
              }`}
            >
              {isSupabaseConfigured ? 'Supabase' : 'Demo Mode'}
            </span>
          </div>
        </div>
      </header>

      <main
        className={`mx-auto max-w-6xl px-4 pt-4 sm:px-6 sm:pt-6 ${
          isCustomerRoute ? 'pb-24 md:pb-12' : 'pb-12'
        }`}
      >
        {children}
      </main>

      {isCustomerRoute && <BottomTabBar />}

      {toast && (
        <div className="fixed right-4 bottom-20 left-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl bg-brand-ink px-4 py-3 text-xs font-semibold text-white shadow-xl md:bottom-6">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-splash" />
            <span>{toast}</span>
          </div>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Close notification"
            className="text-white/70 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
