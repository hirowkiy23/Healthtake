import { Bike, CheckCircle2, ChefHat, LogIn, Megaphone, Store, User, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { BottomTabBar } from '@/components/BottomTabBar';
import { SeasonalPromoPopup } from '@/components/SeasonalPromoPopup';
import { BrandLogo } from '@/components/BrandLogo';
import { useApp } from '@/context/AppContext';
import type { UserRole } from '@/types/domain';

export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { cartCount, orders, switchDemoRole, toast, dismissToast } = useApp();
  const partner = pathname.startsWith('/partner') || pathname === '/restaurant';
  const driver = pathname.startsWith('/driver');
  const customer = !partner && !driver;
  const activeOrders = orders.filter(o => !['delivered', 'cancelled'].includes(o.status)).length;
  const role = (r: UserRole, path: string) => { switchDemoRole(r); navigate(path); };
  const linkClass = ({ isActive }: { isActive: boolean }) => `rounded-full px-3.5 py-2 text-sm font-medium transition ${isActive ? 'bg-black text-white' : 'text-neutral-500 hover:bg-brand-subtle hover:text-black'}`;

  return <div className="min-h-screen bg-white text-brand-ink">
    <header className="sticky top-0 z-30 border-b border-black/5 bg-white/95 backdrop-blur-lg">
      <div className="mx-auto flex min-h-[68px] max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link to="/" aria-label="Healthtake home"><BrandLogo /></Link>
          {customer && <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            <NavLink to="/" end className={linkClass}>Home</NavLink>
            <NavLink to="/browse" className={linkClass}>Browse</NavLink>
            <NavLink to="/build-meal" className={linkClass}><ChefHat className="mr-1 inline h-4 w-4" />Build</NavLink>
            <NavLink to="/cart" className={linkClass}>Cart{cartCount ? ` (${cartCount})` : ''}</NavLink>
            <NavLink to="/orders" className={linkClass}>Orders{activeOrders > 0 && <span className="ml-1 inline-block h-1.5 w-1.5 rounded-full bg-brand-dot" />}</NavLink>
          </nav>}
          {!customer && <span className="hidden text-sm text-neutral-500 sm:block">{partner ? 'Restaurant workspace' : 'Driver workspace'}</span>}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-full bg-brand-subtle p-1" aria-label="Switch demo role">
            {([['customer', '/', User, 'Customer'], ['restaurant_partner', '/partner', Store, 'Partner'], ['driver', '/driver', Bike, 'Driver']] as const).map(([r, path, Icon, label]) => <button key={r} type="button" title={`Open ${label} demo`} onClick={() => role(r, path)} className={`flex h-8 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium transition ${(r === 'customer' && customer) || (r === 'driver' && driver) || (r === 'restaurant_partner' && partner) ? 'bg-black text-white' : 'text-neutral-500 hover:text-black'}`}><Icon className="h-3.5 w-3.5" /><span className="hidden sm:inline">{label}</span></button>)}
          </div>
          <Link to="/admin" title="Manage seasonal promotions" aria-label="Admin promotions" className={`flex h-9 w-9 items-center justify-center rounded-full ${pathname === '/admin' ? 'bg-black text-white' : 'hover:bg-brand-subtle'}`}><Megaphone className="h-4 w-4" /></Link>
          <Link to="/splash" className="hidden h-9 w-9 items-center justify-center rounded-full hover:bg-brand-subtle sm:flex" title="Preview intro"><LogIn className="h-4 w-4" /></Link>
        </div>
      </div>
    </header>
    <main className={`app-main mx-auto w-full max-w-6xl px-4 pt-5 sm:px-6 sm:pt-8 ${customer ? 'pb-24 md:pb-12' : 'pb-12'}`}>{children}</main>
    {customer && <BottomTabBar />}
    <SeasonalPromoPopup />
    {toast && <div role="status" className="fixed right-4 bottom-20 left-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-xl bg-black px-4 py-3.5 text-sm text-white shadow-xl md:bottom-6"><span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400" />{toast}</span><button onClick={dismissToast} aria-label="Dismiss notification"><X className="h-4 w-4" /></button></div>}
  </div>;
}
