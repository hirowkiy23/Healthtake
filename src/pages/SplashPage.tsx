import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BrandLogo } from '@/components/BrandLogo';

export function SplashPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      navigate('/welcome', { replace: true });
    }, 1700);
    return () => window.clearTimeout(timer);
  }, [navigate]);

  return (
    <div
      onClick={() => navigate('/welcome')}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') navigate('/welcome');
      }}
      className="flex min-h-screen cursor-pointer flex-col items-center justify-between bg-brand-splash px-6 py-12 text-brand-ink"
    >
      <div />
      <div className="flex flex-col items-center gap-4">
        <BrandLogo variant="splash" />
        <p className="rounded-full bg-white/25 px-4 py-1 text-xs font-semibold tracking-wide text-brand-ink">
          Healthy food around UMN · 1–2 km
        </p>
      </div>
      <div className="flex flex-col items-center gap-3">
        <div className="h-1 w-28 overflow-hidden rounded-full bg-black/15">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-brand-ink" />
        </div>
        <span className="text-[11px] font-medium text-brand-ink/70">
          Tap anywhere to continue
        </span>
      </div>
    </div>
  );
}
