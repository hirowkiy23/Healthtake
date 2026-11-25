import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BrandLogo } from '@/components/BrandLogo';

export function SplashPage() {
  const navigate = useNavigate();
  useEffect(() => { const timer = window.setTimeout(() => navigate('/welcome', { replace: true }), 1800); return () => clearTimeout(timer); }, [navigate]);
  return <main onClick={() => navigate('/welcome')} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') navigate('/welcome'); }} role="button" tabIndex={0} aria-label="Continue to Healthtake" className="flex min-h-dvh cursor-pointer items-center justify-center bg-white">
    <div className="page-enter"><BrandLogo variant="splash" /></div>
    <div className="fixed bottom-3 h-1 w-32 rounded-full bg-black/80" />
  </main>;
}
