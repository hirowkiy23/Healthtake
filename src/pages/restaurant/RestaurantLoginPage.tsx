import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BrandLogo } from '@/components/BrandLogo';
import { DEMO_RESTAURANT_AUTH } from '@/data/restaurantDashboardData';

export const RESTAURANT_AUTH_STORAGE_KEY = 'healthtake_restaurant_session';

export function RestaurantLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState<string>(DEMO_RESTAURANT_AUTH.email);
  const [password, setPassword] = useState<string>(
    DEMO_RESTAURANT_AUTH.password
  );
  const [error, setError] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // TODO (Supabase): Ganti pengecekan demo ini dengan `supabase.auth.signInWithPassword({ email, password })`
    // lalu pastikan user memiliki role `restaurant_partner`.
    if (
      email.trim() === DEMO_RESTAURANT_AUTH.email &&
      password === DEMO_RESTAURANT_AUTH.password
    ) {
      sessionStorage.setItem(RESTAURANT_AUTH_STORAGE_KEY, 'true');
      setError('');
      navigate('/restaurant', { replace: true });
      return;
    }

    setError('Wrong email or password. Use the demo account shown above.');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4 py-12 text-brand-ink">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[400px] space-y-4 rounded-[20px] bg-brand-subtle p-6"
      >
        <BrandLogo />

        <div>
          <h1 className="text-[22px] font-bold tracking-[-0.02em] text-brand-ink">
            Restaurant partner login
          </h1>
          <p className="mt-1 text-xs text-neutral-500">
            Demo account: {DEMO_RESTAURANT_AUTH.email} /{' '}
            {DEMO_RESTAURANT_AUTH.password}
          </p>
        </div>

        <label className="grid gap-1 text-xs font-semibold text-neutral-600">
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm font-normal text-brand-ink outline-none focus:border-brand-primary"
          />
        </label>

        <label className="grid gap-1 text-xs font-semibold text-neutral-600">
          Password
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm font-normal text-brand-ink outline-none focus:border-brand-primary"
          />
        </label>

        <p className="min-h-[18px] text-xs font-medium text-rose-600">
          {error}
        </p>

        <button
          type="submit"
          className="w-full rounded-full bg-brand-primary py-2.5 text-sm font-semibold text-white transition hover:bg-brand-primary-hover"
        >
          Sign in
        </button>
      </form>
    </div>
  );
}
