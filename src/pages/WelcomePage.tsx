import { ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { BrandLogo } from '@/components/BrandLogo';
import { useApp } from '@/context/AppContext';

export function WelcomePage() {
  const navigate = useNavigate();
  const { completeIntro } = useApp();

  const handleSkip = () => {
    completeIntro();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-white text-brand-ink">
      <div className="relative mx-auto flex w-full max-w-md flex-1 flex-col justify-between overflow-hidden bg-white shadow-sm sm:my-6 sm:rounded-3xl sm:border sm:border-brand-ink/10">
        {/* Top-left stacked branding + right/bottom food photography collage matching Image 4 */}
        <div className="relative min-h-[520px] flex-1">
          <img
            src="/images/onboarding-collage.jpg"
            alt="Healthy bowls, pesto pasta, and grilled herb salmon"
            className="h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-white via-white/85 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-white via-white/90 to-transparent" />

          <div className="absolute top-8 left-7">
            <BrandLogo variant="stacked" size="lg" />
            <p className="mt-2 max-w-[170px] text-xs font-medium text-neutral-600">
              Curated nutritious meals within 1–2 km of UMN Gading Serpong.
            </p>
          </div>
        </div>

        <div className="bg-white px-6 pt-2 pb-8">
          <h1 className="text-2xl font-bold tracking-tight text-brand-ink">
            Get started with Healthtake
          </h1>
          <p className="mt-1 text-xs text-neutral-500">
            100% healthy kitchens. Zero fast-food chains.
          </p>

          <button
            type="button"
            onClick={() => navigate('/auth')}
            className="mt-5 flex w-full items-center justify-between rounded-md bg-brand-primary px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-primary-hover"
          >
            <span className="flex-1 text-center">Continue</span>
            <ArrowRight className="h-5 w-5" />
          </button>

          <div className="mt-3 flex items-center justify-between text-xs text-neutral-500">
            <button
              type="button"
              onClick={handleSkip}
              className="font-semibold text-brand-primary hover:underline"
            >
              Skip to Demo App
            </button>
            <Link to="/splash" className="hover:underline">
              Replay Splash
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
