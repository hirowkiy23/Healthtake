import { ChefHat, Home, ReceiptText, Search, ShoppingBag, User } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useApp } from '@/context/AppContext';

export function BottomTabBar() {
  const { cartCount, orders } = useApp();
  const hasActiveOrder = orders.some(
    (o) => o.status !== 'delivered' && o.status !== 'cancelled'
  );

  const tabs = [
    { to: '/', label: 'Home', icon: Home, end: true },
    { to: '/browse', label: 'Browse', icon: Search, end: false },
    { to: '/build-meal', label: 'Build', icon: ChefHat, highlight: true, end: false },
    { to: '/cart', label: 'Carts', icon: ShoppingBag, badge: cartCount, end: false },
    {
      to: '/orders',
      label: 'Orders',
      icon: ReceiptText,
      dot: hasActiveOrder,
      end: false,
    },
    { to: '/account', label: 'Account', icon: User, end: false },
  ];

  return (
    <nav
      aria-label="Customer bottom navigation"
      className="fixed inset-x-0 bottom-0 z-30 h-16 border-t border-brand-ink/10 bg-white/95 backdrop-blur-md md:hidden"
    >
      <div className="mx-auto grid h-full max-w-lg grid-cols-6 items-center px-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                `relative flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] transition ${
                  isActive
                    ? 'font-bold text-brand-primary'
                    : tab.highlight
                      ? 'font-semibold text-brand-primary/85 hover:text-brand-primary'
                      : 'font-medium text-neutral-500 hover:text-brand-ink'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="relative">
                    <Icon
                      className="h-5 w-5"
                      strokeWidth={isActive ? 2.4 : 1.9}
                    />
                    {tab.badge !== undefined && tab.badge > 0 && (
                      <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-primary px-1 text-[10px] font-bold text-white">
                        {tab.badge}
                      </span>
                    )}
                    {tab.dot && (
                      <span className="absolute -top-0.5 -right-1 h-2 w-2 rounded-full bg-brand-dot ring-2 ring-white" />
                    )}
                  </div>
                  <span>{tab.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
