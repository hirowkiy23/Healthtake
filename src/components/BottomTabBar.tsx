import { ChefHat, Home, ReceiptText, Search, ShoppingBag, User } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useApp } from '@/context/AppContext';

export function BottomTabBar() {
  const { cartCount, orders } = useApp();
  const active = orders.some(o => !['delivered', 'cancelled'].includes(o.status));
  const tabs = [
    { to: '/', label: 'Home', icon: Home, end: true },
    { to: '/browse', label: 'Browse', icon: Search },
    { to: '/build-meal', label: 'Build', icon: ChefHat },
    { to: '/cart', label: 'Carts', icon: ShoppingBag, badge: cartCount },
    { to: '/orders', label: 'Orders', icon: ReceiptText, dot: active },
    { to: '/account', label: 'Account', icon: User },
  ];
  return <nav aria-label="Customer navigation" className="fixed inset-x-0 bottom-0 z-30 border-t border-black/10 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
    <div className="mx-auto grid h-[66px] max-w-lg grid-cols-6 px-1">
      {tabs.map(({ to, label, icon: Icon, ...tab }) => <NavLink key={to} to={to} end={tab.end} className={({ isActive }) => `flex flex-col items-center justify-center gap-1 text-[10px] font-medium ${isActive ? 'text-black' : 'text-neutral-500'}`}>
        {({ isActive }) => <><div className="relative"><Icon className="h-[22px] w-[22px]" strokeWidth={isActive ? 2.5 : 1.8} fill={isActive && label === 'Home' ? 'currentColor' : 'none'} />{!!tab.badge && <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-primary px-1 text-[9px] font-bold text-white">{tab.badge}</span>}{tab.dot && <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-brand-dot ring-2 ring-white" />}</div><span>{label}</span></>}
      </NavLink>)}
    </div>
  </nav>;
}
