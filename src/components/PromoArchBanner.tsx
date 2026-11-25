import { Leaf, X } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';

export function PromoArchBanner() {
  const [dismissed, setDismissed] = useState(false);
  const { applyPromoCode, appliedPromoCode, cartCount, showToast } = useApp();
  const navigate = useNavigate();

  if (dismissed) return null;

  const handleApplyOffer = () => {
    if (cartCount > 0) {
      const res = applyPromoCode('UMNSEHAT');
      showToast(res.message);
      navigate('/cart');
    } else {
      applyPromoCode('UMNSEHAT');
      showToast('Code UMNSEHAT saved! Add Rp 30.000+ to claim Rp 15.000 off.');
      navigate('/browse');
    }
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-16 z-20 md:bottom-0">
      <div className="pointer-events-auto relative mx-auto w-full max-w-xl overflow-visible pt-6">
        {/* Floating fresh leaf badge on apex matching Figma UI kit donut/offer badge */}
        <div className="pointer-events-none absolute top-0 left-1/2 z-10 -translate-x-1/2">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-white bg-amber-300 text-brand-accent shadow-sm">
            <Leaf className="h-6 w-6 fill-brand-primary text-brand-primary" />
          </div>
        </div>

        {/* Curved green arch banner docked flush above BottomTabBar */}
        <div className="relative overflow-hidden rounded-t-[100%_56px] bg-brand-primary px-6 pt-8 pb-4 text-center text-white shadow-lg">
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss promo banner"
            className="absolute top-4 right-4 flex h-7 w-7 items-center justify-center rounded-full text-white/80 transition hover:bg-white/15 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>

          <p className="text-xl font-bold tracking-tight">Rp 15.000 off</p>
          <button
            type="button"
            onClick={handleApplyOffer}
            className="mt-0.5 inline-flex items-center gap-1.5 text-xs font-medium text-white/95 underline-offset-4 hover:underline"
          >
            {appliedPromoCode === 'UMNSEHAT'
              ? 'Code UMNSEHAT active · Browse meals'
              : 'Use code UMNSEHAT · See offer'}
          </button>
        </div>
      </div>
    </div>
  );
}
