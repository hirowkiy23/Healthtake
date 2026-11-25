import { ArrowLeft, Bike, ChevronDown, Store, User } from 'lucide-react';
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

  return <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-white px-6 pt-8 pb-8">
    <BrandLogo />
    <div className="mt-8 flex rounded-full bg-brand-subtle p-1 text-xs font-medium"><button onClick={() => setAuthMethod('phone')} className={`flex-1 rounded-full py-2 ${authMethod === 'phone' ? 'bg-black text-white' : 'text-neutral-500'}`}>Mobile</button><button onClick={() => setAuthMethod('email')} className={`flex-1 rounded-full py-2 ${authMethod === 'email' ? 'bg-black text-white' : 'text-neutral-500'}`}>Email</button></div>
    <div className="mt-5 grid grid-cols-3 gap-2">{([{id:'customer',label:'Customer',icon:User},{id:'restaurant_partner',label:'Partner',icon:Store},{id:'driver',label:'Driver',icon:Bike}] as const).map(r => <button key={r.id} onClick={() => setRole(r.id)} className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-medium ${role === r.id ? 'bg-brand-primary text-white' : 'bg-brand-subtle'}`}><r.icon className="h-3.5 w-3.5" />{r.label}</button>)}</div>
    <h1 className="mt-9 max-w-xs text-[32px] leading-[1.15] font-normal tracking-[-.04em]">{authMethod === 'phone' ? 'Masukan No. Telp' : emailMode === 'login' ? 'Welcome back.' : 'Join HealthTake.'}</h1>
    {authMethod === 'phone' ? <form onSubmit={handlePhoneContinue} className="mt-6">
      <div className="relative flex gap-3"><button type="button" onClick={() => setCountryOpen(!countryOpen)} className="flex h-[62px] items-center gap-2 rounded-xl bg-brand-subtle px-4"><span className="text-2xl">{selectedCountry.flag}</span><ChevronDown className="h-4 w-4" /></button><div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl bg-brand-subtle px-4"><span>{selectedCountry.code}</span><input aria-label="Phone number" required type="tel" value={phoneNumber} onChange={e=>setPhoneNumber(e.target.value)} placeholder="812 3456 7890" className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-neutral-400" /></div>
      {countryOpen && <div className="absolute top-[70px] left-0 z-20 w-full overflow-hidden rounded-xl bg-white shadow-xl ring-1 ring-black/5">{COUNTRY_CODES.map((c,i)=><button type="button" key={c.code} onClick={()=>{setCountryIndex(i);setCountryOpen(false)}} className="flex w-full items-center justify-between px-4 py-3 text-sm hover:bg-brand-subtle"><span>{c.flag} {c.country}</span><span>{c.code}</span></button>)}</div>}</div>
      <button className="primary-button mt-4 min-h-[58px] w-full">Continue</button>
    </form> : <form onSubmit={handleEmailSubmit} className="mt-6 space-y-3">{emailMode==='register' && <input required value={fullName} onChange={e=>setFullName(e.target.value)} placeholder="Full name" className="field min-h-[58px]" />}<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email address" className="field min-h-[58px]" /><input required type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" className="field min-h-[58px]" /><button className="primary-button min-h-[58px] w-full">{emailMode==='login'?'Sign in':'Create account'}</button><button type="button" onClick={()=>setEmailMode(m=>m==='login'?'register':'login')} className="w-full text-center text-sm text-neutral-500">{emailMode==='login'?'New here? Create an account':'Already have an account?'}</button></form>}
    <p className="mt-7 text-xs leading-5 text-neutral-500">By proceeding, you agree to receive order updates from Healthtake. This prototype uses demo authentication; no SMS or real account is created.</p>
    <div className="my-6 flex items-center gap-3 text-xs text-neutral-400"><span className="h-px flex-1 bg-black/10" />or explore a demo<span className="h-px flex-1 bg-black/10" /></div>
    <div className="grid grid-cols-3 gap-2">{([{r:'customer',label:'Student',icon:User},{r:'restaurant_partner',label:'Partner',icon:Store},{r:'driver',label:'Driver',icon:Bike}] as const).map(x=><button key={x.r} onClick={()=>handleDemoLogin(x.r)} className="rounded-xl bg-brand-subtle py-3 text-xs font-medium"><x.icon className="mx-auto mb-1.5 h-4 w-4" />{x.label}</button>)}</div>
    <div className="mt-auto flex items-center justify-between pt-8"><button onClick={()=>navigate('/welcome')} aria-label="Go back" className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-subtle"><ArrowLeft className="h-5 w-5" /></button><span className="text-[10px] text-neutral-400">HealthTake · UMN Gading Serpong</span></div>
  </main>;
}
