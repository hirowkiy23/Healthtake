import { ArrowLeft, Bike, ChevronDown, Mail, Phone, Store, User } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BrandLogo } from '@/components/BrandLogo';
import { COUNTRY_CODES } from '@/constants/serviceArea';
import { useApp } from '@/context/AppContext';
import type { UserRole } from '@/types/domain';

export function AuthPage() {
  const navigate = useNavigate();
  const { login, loginWithPhone, register, switchDemoRole, showToast } = useApp();

  const [role, setRole] = useState<UserRole>('customer');
  const [authMethod, setAuthMethod] = useState<'phone' | 'email'>('phone');
  const [emailMode, setEmailMode] = useState<'login' | 'register'>('login');

  const [countryIndex, setCountryIndex] = useState(0);
  const [countryOpen, setCountryOpen] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const selectedCountry = COUNTRY_CODES[countryIndex];

  const routeForRole = (r: UserRole) => {
    if (r === 'restaurant_partner') return '/partner';
    if (r === 'driver') return '/driver';
    return '/';
  };

  const handlePhoneContinue = (e: React.FormEvent) => {
    e.preventDefault();
    loginWithPhone(selectedCountry.code, phoneNumber, role);
    navigate(routeForRole(role));
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (emailMode === 'register') {
      register(fullName, email, `${selectedCountry.code} ${phoneNumber}`, role);
    } else {
      login(email, password, role);
    }
    navigate(routeForRole(role));
  };

  const handleDemoLogin = (targetRole: UserRole) => {
    switchDemoRole(targetRole);
    const label =
      targetRole === 'customer'
        ? 'Demo Student (Customer)'
        : targetRole === 'restaurant_partner'
          ? 'Bowl & Greens Partner'
          : 'Budi Santoso (Driver)';
    showToast(`Signed in as ${label}`);
    navigate(routeForRole(targetRole));
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-white px-5 py-6 sm:items-center sm:justify-center sm:bg-brand-surface">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-between rounded-3xl bg-white sm:flex-initial sm:border sm:border-brand-ink/10 sm:p-7 sm:shadow-sm">
        <div>
          <div className="flex items-center justify-between">
            <BrandLogo variant="inline" size="md" />
            <div className="flex rounded-full bg-brand-subtle p-1 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setAuthMethod('phone')}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition ${
                  authMethod === 'phone' ? 'bg-white text-brand-ink shadow-2xs' : 'text-neutral-500'
                }`}
              >
                <Phone className="h-3 w-3" />
                Mobile
              </button>
              <button
                type="button"
                onClick={() => setAuthMethod('email')}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 transition ${
                  authMethod === 'email' ? 'bg-white text-brand-ink shadow-2xs' : 'text-neutral-500'
                }`}
              >
                <Mail className="h-3 w-3" />
                Email
              </button>
            </div>
          </div>

          {/* Role selector */}
          <div className="mt-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              Sign in as
            </p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'customer', label: 'Customer', icon: User },
                  { id: 'restaurant_partner', label: 'Partner', icon: Store },
                  { id: 'driver', label: 'Driver', icon: Bike },
                ] as const
              ).map((r) => {
                const Icon = r.icon;
                const active = role === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRole(r.id)}
                    className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition ${
                      active
                        ? 'bg-brand-primary text-white shadow-xs'
                        : 'bg-brand-subtle text-brand-ink hover:bg-neutral-200'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {r.label}
                  </button>
                );
              })}
            </div>
          </div>

          {authMethod === 'phone' ? (
            <form onSubmit={handlePhoneContinue} className="mt-6">
              <h1 className="text-xl font-semibold text-brand-ink">
                Enter your mobile number
              </h1>

              {/* Country picker + phone field matching Figma UI Kit Images 2 & 3 */}
              <div className="relative mt-3 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setCountryOpen((o) => !o)}
                  className="flex items-center gap-2 rounded-lg bg-brand-subtle px-3.5 py-3 text-sm font-medium text-brand-ink hover:bg-neutral-200"
                >
                  <span className="text-lg">{selectedCountry.flag}</span>
                  <ChevronDown className="h-4 w-4 text-neutral-600" />
                </button>

                <div className="flex flex-1 items-center gap-2 rounded-lg bg-brand-subtle px-3.5 py-3">
                  <span className="text-sm font-semibold text-brand-ink">
                    {selectedCountry.code}
                  </span>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="812 8490 2210"
                    className="w-full bg-transparent text-sm text-brand-ink placeholder:text-neutral-400 focus:outline-none"
                  />
                </div>

                {countryOpen && (
                  <div className="absolute top-14 left-0 z-20 w-full overflow-hidden rounded-xl border border-brand-ink/10 bg-white shadow-xl">
                    {COUNTRY_CODES.map((c, idx) => (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => {
                          setCountryIndex(idx);
                          setCountryOpen(false);
                        }}
                        className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-sm transition hover:bg-brand-subtle ${
                          idx === countryIndex ? 'bg-brand-subtle font-semibold' : ''
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <span className="text-lg">{c.flag}</span>
                          <span className="text-brand-ink">{c.country}</span>
                        </span>
                        <span className="text-neutral-500">{c.code}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="mt-4 w-full rounded-lg bg-brand-ink py-3.5 text-sm font-bold text-white transition hover:bg-neutral-800"
              >
                Continue
              </button>
            </form>
          ) : (
            <form onSubmit={handleEmailSubmit} className="mt-6 space-y-3">
              <div className="flex items-center justify-between">
                <h1 className="text-xl font-semibold text-brand-ink">
                  {emailMode === 'login' ? 'Sign in with email' : 'Create account'}
                </h1>
                <button
                  type="button"
                  onClick={() =>
                    setEmailMode((m) => (m === 'login' ? 'register' : 'login'))
                  }
                  className="text-xs font-bold text-brand-primary hover:underline"
                >
                  {emailMode === 'login' ? 'Register instead' : 'Have an account?'}
                </button>
              </div>

              {emailMode === 'register' && (
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Full name (e.g., Nadia Putri)"
                  className="w-full rounded-lg bg-brand-subtle px-3.5 py-3 text-sm text-brand-ink placeholder:text-neutral-400 focus:ring-2 focus:ring-brand-primary focus:outline-none"
                />
              )}

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email (e.g., nadia@student.umn.ac.id)"
                className="w-full rounded-lg bg-brand-subtle px-3.5 py-3 text-sm text-brand-ink placeholder:text-neutral-400 focus:ring-2 focus:ring-brand-primary focus:outline-none"
              />

              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full rounded-lg bg-brand-subtle px-3.5 py-3 text-sm text-brand-ink placeholder:text-neutral-400 focus:ring-2 focus:ring-brand-primary focus:outline-none"
              />

              <button
                type="submit"
                className="w-full rounded-lg bg-brand-ink py-3.5 text-sm font-bold text-white transition hover:bg-neutral-800"
              >
                {emailMode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            </form>
          )}

          {/* Divider */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-neutral-200" />
            <span className="text-xs font-medium text-neutral-400">or</span>
            <div className="h-px flex-1 bg-neutral-200" />
          </div>

          {/* 3 soft-gray quick demo buttons matching Image 3 */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => handleDemoLogin('customer')}
              className="flex w-full items-center justify-center gap-2.5 rounded-lg bg-brand-subtle py-3 text-sm font-semibold text-brand-ink transition hover:bg-neutral-200"
            >
              <User className="h-4 w-4 text-brand-primary" />
              Continue as Demo Student (Customer)
            </button>
            <button
              type="button"
              onClick={() => handleDemoLogin('restaurant_partner')}
              className="flex w-full items-center justify-center gap-2.5 rounded-lg bg-brand-subtle py-3 text-sm font-semibold text-brand-ink transition hover:bg-neutral-200"
            >
              <Store className="h-4 w-4 text-brand-primary" />
              Continue as Restaurant Partner
            </button>
            <button
              type="button"
              onClick={() => handleDemoLogin('driver')}
              className="flex w-full items-center justify-center gap-2.5 rounded-lg bg-brand-subtle py-3 text-sm font-semibold text-brand-ink transition hover:bg-neutral-200"
            >
              <Bike className="h-4 w-4 text-brand-primary" />
              Continue as UMN Driver
            </button>
          </div>

          <p className="mt-5 text-[11px] leading-relaxed text-neutral-500">
            By proceeding, you agree to receive order updates from Healthtake for deliveries within 1–2 km of Universitas Multimedia Nusantara (UMN), Gading Serpong.
          </p>
        </div>

        <div className="mt-6 flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={() => navigate('/welcome')}
            aria-label="Back to welcome screen"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-subtle text-brand-ink transition hover:bg-neutral-200"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <span className="text-[11px] text-neutral-400">
            Sample Prototype Auth · Role-based Access
          </span>
        </div>
      </div>
    </div>
  );
}
