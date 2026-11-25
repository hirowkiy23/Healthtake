import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BrandLogo } from '@/components/BrandLogo';
import { useApp } from '@/context/AppContext';

export function WelcomePage() {
  const navigate = useNavigate();
  const { completeIntro } = useApp();
  const skip = () => { completeIntro(); navigate('/'); };
  return <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col overflow-hidden bg-white">
    <div className="relative min-h-0 flex-1">
      <img src="/images/onboarding-collage.jpg" alt="Fresh pasta, colorful salad, and herb salmon" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute top-8 left-6 rounded-2xl bg-white/90 p-2 backdrop-blur-sm"><BrandLogo variant="stacked" /></div>
    </div>
    <div className="relative bg-white px-6 pt-5 pb-10">
      <h1 className="text-[21px] font-medium tracking-[-.03em]">Mari mulai dengan HealthTake</h1>
      <p className="mt-1.5 text-sm text-neutral-500">Healthy food, made for your campus life.</p>
      <button onClick={() => navigate('/auth')} className="green-button mt-6 w-full text-lg"><span className="flex-1">Continue</span><ArrowRight className="h-5 w-5" /></button>
      <button onClick={skip} className="mx-auto mt-4 block text-xs font-medium text-neutral-500 hover:text-black">Explore the demo</button>
    </div>
    <div className="fixed bottom-3 left-1/2 h-1 w-32 -translate-x-1/2 rounded-full bg-black/80" />
  </main>;
}
